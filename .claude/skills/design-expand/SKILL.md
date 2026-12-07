---
name: design-expand
description: 포켓몬 공방 세계컷(① 경장) 설계를 넓힐 때 쓴다 — 새 외형 값(얼굴 · 체형 · 헤어 · 앞머리 · 가르마 · 머리색) · 새 설계 칸 · 메카 실루엣 · 부위 부품 · 의상 디테일 · 타입 추천을 더하거나 우리 2안을 다시 지을 때. 「새 값 넣어줘」, 「실루엣 늘려줘」, 「체형 · 헤어 더」, 「설계 칸 추가」, 「2안 다시」, 「외형 문구 늘리기」, 「의상 디테일 늘려줘」, 「core 새 판」 같은 말이 오면 이 차례대로 한다.
---

# 설계 넓히기 — 포켓몬 공방(pkm-atelier)

2026-11-29 ~ 30 커밋에서 실제로 밟은 차례: 외형 문구 core v9 `0dae83f` · 우리 2안 `ee7ce88` · 가르마 core v10 `3e7dbf3` · 기본 화풍 새 판 `acf7e7e` · 세계컷 확장 core v11 `9aa7e02`. 규칙 원문은 `AGENTS.md` · `IMAGE_RULES.md` 「① 경장」 · `docs/CHARACTER_FACE_DESIGNS.md` · `docs/CONCEPT_MECHA.md` — 여기 베끼지 않는다.

**그린 종** 두 가지(사람 = 카드 이름, `data/img.json`):
- 1안 잠금 = 어느 판 · 화풍이든 그림 있음(`img.json` 에 이름이 있다 — 지금 737종). 이 종의 1안은 **글자 하나도** 안 바뀐다.
- 2안 잠금 = 새 판 기본 화풍 `anime_25d_gloss_r2` 에 그림 있음(`face-design.py` `drawn_new` — 2026-12-07 91종, 고른 안 2 인 15종은 다 여기). 그 밖의 종은 2안을 다시 지어도 된다. 2안 실루엣도 잠근다(`lock.alt_types_n` · `alt_before` — `tools/prompt-pack.cjs` altMecha).

## 0. 먼저
- `git pull --rebase origin main`. 사용자에게는 한국어 반말.
- 검사는 바꾼 만큼만(CLAUDE.md). 브라우저 검사는 이 환경에서 자주 시간 초과 — 못 돌리면 PATCH 에 「못 한 것」 으로 적는다.

## 1. 공통 낱말이면 core 먼저(style-atelier)
- 값이 여러 공방에 같이 쓰이는 낱말(얼굴형 · 눈 · 눈썹 · 코 · 입 · 체형 `VOCAB_EN.body` · 헤어 · `FACE_DESIGN.*`)이면 `../style-atelier/core/vN+1/vocab.json` 을 새로 만든다(옛 판은 얼린다) → `core/README.md` 판 표에 한 줄 → `node tests/core.cjs`(style-atelier, 몇 초).
- **core 블록은 공방에 이미 있는 열쇠만 덮는다.** 그래서 pkm 쪽 표에 열쇠를 먼저 넣는다(2절) — 안 넣으면 새 값이 조용히 안 실린다(v11 체형 여섯은 `VOCAB_EN.body` + `BODY_V11_ROWS`, 헤어 열둘 가운데 같은 뜻이 있던 넷은 pkm 의 옛 값을 썼다).
- `node ../style-atelier/core/sync.cjs ../pkm-atelier` 다음 `… --check`. pkm 은 `look-spec.js` 가 없어 블록이 `lib/prompt-spec.js` 끝 하나다(블록 안은 손으로 안 고친다).
- core 는 **일곱 공방**(sam · element · city · pkm · game · book · myth)을 다 sync 한 뒤에 style-atelier 를 커밋한다.

## 2. 이 공방 표 · 한글 · 도구 · 검사기
- 낱말 표 `lib/prompt-spec.js`: pkm 은 낱말이 **제 표에 있다** — 외형 칸 선택지 `PARAM_DEFS`(값 + 한글 「값 — 풀이」) · 풀이 · 영어 `PARAM_GUIDES` · 체형 `VOCAB_EN.body` + `BODY_V11_ROWS`(v6 꼴 — 값 + 「 — 」 + 풀이 = core 글) · 과장 머리 `HAIR_BOLD_ROWS`(괄호 풀이 · 길이 고정 · 여성만 `ONLY`) · `HAIR_LENGTH_LIMITS` · `HAIR_FIG` · `BODY_FIG`(그림 수치) · `EYE_CONTOURS` · `HAIR_KEYS`. 설계 칸 목록 한글은 `lib/words.js`.
- 메카: `data/concept-mecha.json`(실루엣 `silhouettes` · 부위 부품 `parts`(`not_with` · `skin`) · 타입 추천 `types[t].silhouette` · 의상 디테일 `detail` · 잠금 `lock.types_n`), 조립 `lib/concept-mecha.js`(`choose` · `fits` · `lines`). **타입 추천을 늘리면 그림 있는 종 1안은 `lock`(넓히기 전 앞 셋 · 옛 실루엣)으로 고정** — `tools/prompt-pack.cjs` `autoMecha` 가 `data/img.json` 으로 정한다.
- 설계 도구 `tools/face-design.py`: 고르는 목록 · 무게(`BODIES` · `BODY_BAL2` · `V11_HAIR` · 단서 점수 `CUES`), 머리 상한 `HAIR_CAP` 4% · `BOB_CAP` 3% · 계열 `FAMILY`, 얼굴 상한 `FACE_CAP`, 근육 굴곡형은 격투 · 드래곤 · 땅 · 바위 · 강철 가족만 3%.
- 검사기 규칙: `python3 tools/face-design.py --check`(1,025종 어느 둘도 다섯 묶음 중 넷 이상 같지 않다 · 같은 계열은 셋 이상 달라야 · 1안 + 2안 2,050 얼굴 서로 다름 · 머리 상한 · 가족 체형 · 피부 · 가르마 · 디테일).
- 새 `const` 칸 · `PROMPT_LINES` 새 열쇠를 더하면 `tools/guard-check.cjs` `SEGMENTED` 의 protect(세계컷 글) · open(일상 · 장면 · 화면)에 적는다 — `node tests/guard.cjs` 가 본다.

## 3. 자료를 고치기 전에 대조 저장
```bash
node tools/prompt-snapshot.cjs save /tmp/before.json      # 화풍 여덟 · world · form · gpt · casual — 약 45초 · 17 MB
```

## 4. 설계표(data/face-design.json) — 누가 바뀌어도 되나
- **1안은 그림 없는 종(288종)만.** `python3 tools/face-design.py v11`(새 값을 가족 해시 · 종 해시 몫만큼, 규칙을 다 지킬 때만) · `reface`(비슷한 옛 값 → 새 값) · `parting` · `detail` · `spread`. 새 값 판마다 `v11` 같은 명령을 새로 둔다(옛 판 명령은 두고).
- **2안은 새 판에 안 그린 종 전부(지금 1,025종).** `alt --redo`(2안 다시 — `pick` 이 2 인 종이 있으면 먼저 사용자에게), `parting --redo` · `detail --redo`. 한 종만은 `--card <이름>`(그린 종도 `--card` 로 부를 때만 2안).
- 2안 갑옷색(2026-12-07 — 삼국 공방 palette_personal 의 포켓몬 판): `alt.palette` = 메인색 계열 안 shade 주색 · 나머지 그 종의 색 · 금속 · 덧색. 새 2안 · `alt --redo` 뒤에 꼭 `palette`(`--redo`), 그린 종은 건너뛴다. 어휘 `lib/prompt-spec.js` PALETTE_ALT, 글 `lib/prompt-anthro.js` paletteAlt.
- 눈 색(2026-12-02): 1안은 `imp_eyes` · 2안은 `alt_eyes` — 노란 계열은 원작 색 노랑 · 전기만(`eye_keep`). 노란 눈이 늘었으면 `python3 tools/face-design.py eyes`(그린 종 1안은 안 건드린다 — 사용자가 부탁할 때만 `--unlock-drawn` 으로 눈 색 칸 하나만, 2026-12-02 「응 그 칸만 풀어서 바꿔줘」), `--check` 의 노란 계열 12% 규칙.
- 그린 종의 머리는 `hair_locked`(그림 기록값) — 도구가 손대지 않는다. `build` 를 다시 돌리면 alt · pick 이 지워지지 않는지 본다(3e7dbf3 에서 고침).
- 고른 안 `pick` 은 등록 워크플로가 `picks` 로 적는다 — 손으로는 `pick <이름> 2` 만.
- 다 되면 `python3 tools/face-design.py --check` 문제 0 → `python3 tools/face-design.py render`(**문서 = 엔진** — `docs/CHARACTER_FACE_DESIGNS.md` 는 손으로 안 고친다, `tests/face-design.cjs` 가 렌더와 견준다).

## 5. 대조
```bash
node tools/prompt-snapshot.cjs save /tmp/after.json
node tools/prompt-snapshot.cjs diff /tmp/before.json /tmp/after.json                              # 묶음별 수(그린/안 그린 × 안 × 종류)
node tools/prompt-snapshot.cjs diff /tmp/before.json /tmp/after.json --drawn --variant 1 --expect-none      # 반드시 0 — 그림 있는 737종 1안(① · 일상 고른 안)
node tools/prompt-snapshot.cjs diff /tmp/before.json /tmp/after.json --drawn-new --variant 2 --expect-none  # 새 판에 그린 종의 2안도 0
```
- 사용자가 1안 변경을 허락했으면 그 몫만 본다: `--card <이름>` · `--kind world` · `--style <키>` 로 좁혀 바뀐 것이 허락한 종뿐인지 확인하고, 숫자와 종 이름을 PATCH 에 적는다.
- GPT 주문(`--variant g`)은 우리 목록이 늘면 그린 종도 바뀐다 — 정상. 낱말 수는 create 550 ~ 1200(`tests/prompt-sections.cjs` WORDS) 안인지.
- 견본 글(번호 % 100 == 1 인 카드, `--texts <카드>` 로 더)은 diff 가 줄 차이를 찍는다.

## 6. 검사 — 바꾼 것만
| 바꾼 것 | 검사 |
|---|---|
| core 낱말 | style-atelier `node tests/core.cjs` 하나 |
| 설계표 · face-design.py | `python3 tools/face-design.py --check` · `node tests/face-design.cjs` (머리 잠금이면 `python3 tests/face-design-hair-lock.py`) |
| concept-mecha 표 · 조립 | `node tests/concept-mecha.cjs` (화면은 `ESM_DIR=… CHROMIUM_PATH=… node tests/concept-mecha-screen.cjs`) |
| 지시문 조립(칸 순서 · 줄) | `node tests/prompt-sections.cjs` · `node tests/prompt-pack.cjs` · `node tests/prompt-engine.cjs` |
| 낱말 표 한글 · words.js | `node tests/words.cjs` |
| 생성기 화면 | `ESM_DIR=… CHROMIUM_PATH=… node tests/prompt-screen.cjs` |
| 지시문 글 몇 마디 | 검사 없음 — 바뀐 지시문을 직접 뽑아(`prompt-snapshot diff --card` 의 줄 차이) 본다 |

## 7. 기록 · 올리기
- 화면이 읽는 js 를 고쳤으면 `prompt.html` 의 그 `<script src="lib/….js?v=…">` 값을 바꾼다(예: `?v=worldx`).
- `docs/PATCH.md` 맨 위 `## YYYY-MM-DD · claude · 무엇` + `- 파일 — 무엇 · 왜`, 대조 숫자(「그림 있는 737종 × 화풍 여덟 1안 글자 그대로」) → `node tests/patch.cjs`.
- `AGENTS.md` 「세계컷 확장」 근처에 한 줄, 필요하면 `IMAGE_RULES.md` · `docs/CONCEPT_MECHA.md`.
- 커밋: `git -c user.name=Claude -c user.email=noreply@anthropic.com commit` (사용자 이름으로 하면 가드가 설계표를 되돌린다), 한국어 메시지 끝 빈 줄 뒤 `Co-Authored-By:` · `Claude-Session:` 두 줄.
- `git pull --rebase origin main`(`--autostash`, PATCH 충돌은 두 칸 다 살린다) → `git push origin HEAD:main`. 강제 push 안 한다.

## 오늘 밟은 함정
- 그린 종의 판: 1안 잠금은 두 판(옛 `anime_25d_gloss` + 새 `_r2`)의 ① 을 다 센다, 「그린 종」(2안 잠금)은 새 판만 — 둘을 섞으면 737종 1안이 바뀐다.
- core 블록이 새 열쇠를 안 들여 새 값이 안 실린 줄 모르고 지나갈 뻔했다 — 표에 열쇠 먼저.
- 머리 상한(4% · 보브 3%) · 계열 잇기 · 1025 겹침 규칙 때문에 새 값을 「몫」 만큼만 넣는다 — 다 못 들어가면 `--check` 가 막는다(억지로 풀지 말고 몫을 줄인다).
- 타입 추천을 셋 → 여섯으로 늘리면 그림 있는 종의 자동 실루엣이 바뀐다 — `lock.types_n` 으로 막았다. 여섯 → 여덟(2026-12-07)은 새 판에 그린 종의 2안 실루엣도 바꾼다 — `lock.alt_types_n` · `alt_before` 로 막았다(새 실루엣엔 늘 `added` 날짜).
- 2안 디테일은 1안과 안 겹치고 고른 실루엣과 맞아야(`fits`) — 안 맞으면 2안 실루엣을 다시 고른다(`altMecha`).
- 일상컷 고른 안(pick 2)은 2안 머리색을 쓴다 — 2안을 다시 지으면 pick 2 인 종의 일상컷 글도 바뀐다.
- GPT 세션은 설계표 · 낱말 칸을 고치지 않는다(가드가 되돌린다) — GPT 가 찾은 글 문제는 여기서 고친다.

## 어두운 피부 입술

어두운 피부엔 도톰한 입술 · 붉은 립 없음(2026-12-07 사용자 「어두운톤 계열 피부일때는 도톰한입술과 붉은 립스틱 느낌은 안하는게 좋을거 같아 … 다른 곳도 마찬가지」): 피부 `deep` · `bronze` 이면 입술은 `full lips` · `fuller lower lip` 말고(1안 · 2안 모두). 설계표는 `tools/face-design.py` 검사(`DARK_SKIN` · `DARK_NO_LIPS`)가 막고, 생성기에서 피부를 직접 deep · bronze 로 고르면 `lib/prompt-anthro.js` faceItems 가 설계 입술을 `medium lips` 로 싣는다. 이 공방엔 립스틱 칸이 없다.
