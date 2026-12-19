# 작업 지침

## 코스튬 목록 현재 규칙(2026-12-07)
게임·애니 코스튬은 공방의 성인 인물이 자신의 얼굴과 몸으로 입는다. `data/game-cosplay.json` · `data/anime-cosplay.json`의 캐릭터별 `modest` 지정은 모두 제거했다. 모든 목록 항목은 일반 의상·자세·프롬프트 규칙을 따른다. `modest_ok`는 재단 분류와 선택 무게에 쓰는 별도 필드이며 캐릭터 제한이 아니다. 옛 기록용 호환 코드·검사 자료는 현재 목록의 제한 근거로 쓰지 않는다. 원본은 game-atelier, 사본은 pkm·element·sam·city·bestiary에 동기화한다.

코스튬 의상 구조(2026-12-07): 활성 재단 21개 → 실제 후보 65개. 새 계획은 `cosplay.outfit` 스냅샷과 `item`을 함께 보존한다. 예전 세 수영복 재단은 기록용으로 유지하고 새 선택은 `swim`으로 통합한다. 원본·파생 데이터는 game-atelier `tools/cosplay-outfits.cjs sync`로 다섯 공방에 동기화하며 일반 의상은 건드리지 않는다. 세부 계약은 `../game-atelier/docs/COSPLAY_OUTFITS.md`.

놀이의 **뼈대는 정해졌고 규칙은 아직**이다. 무엇이 정해졌고 무엇이 안 정해졌는지는
`docs/GAME_CONCEPT.md` 에 있다. 코드는 `atelier` 에서 실제로 돌려 본 것을 가져왔다.

## 먼저 읽을 것

| 문서 | 무엇 |
|---|---|
| 이 문서 | 규칙과 자리 |
| `docs/PORT_NOTES.md` | 어디서 무엇을 가져왔고, 무엇을 일부러 뺐나 |
| `docs/GAME_CONCEPT.md` | 게임 구조 — 정해진 것과 아직 시험할 것 |
| `docs/PROMPT_REWRITE.md` | 포켓몬 메카 생성 규칙 — 첫 절이 지금 규칙(간결화), 아래는 옛 기록 |
| `docs/SURVEY_GAME.md` | 독립 배치 게임 탐사 작전 — 적성·폼·에너지·저장·검사 |
| `docs/LANE_GAME.md` | 진화 결투 — 세 줄 1 대 1·진화·교체·폼·보상·저장·검사 |
| `docs/GWENT_GAME.md` | 폼 결투 — 세 줄 합·줄이 폼·상성 타격·결속·개방·날씨판·저장·검사 |
| `docs/HOME_CAPSULE_PLAN.md` | 집 화면 정비 캡슐 줄 — 작업 계획서(gpt 가 맡음) |
| `docs/PATCH.md` | 무엇을 고쳤나 — 고친 쪽이 직접 적는다 (아래 규칙 5) |

## GPT 세션이 손대면 안 되는 파일 · 칸

(2026-11-30 — GPT 세션이 지시문 글을 잘못 고친 일이 있어서.) 세계컷(① 경장) 글 원본 · 설계 자료는 **Claude 세션만** 고친다. 작성자가 `Claude` · `github-actions[bot]` 이 아닌 커밋(GPT 세션 · 사용자 이름 `polos0117`)이 아래를 바꾸면 워크플로 `.github/workflows/guard.yml` 이 **그 칸만** 커밋 앞 글로 되돌리고 `가드: GPT 세션이 바꾼 글 원본을 되돌림 — …` 커밋을 남긴다(push 마다 · 매시).
- 파일 통째: `data/face-design.json` · `docs/CHARACTER_FACE_DESIGNS.md` · `data/concept-mecha.json` · `data/style.json` · `data/source-appearance.json` · `data/source-appearance-corrections.json` · 가드 자신(`tools/guard-check.cjs` · `.github/workflows/guard.yml`)
- `lib/prompt-spec.js` 의 칸(파일 통째가 아니다): 얼굴 · 머리 · 체형 낱말(`PARAM_DEFS` · `PARAM_GUIDES` · `VOCAB_EN` · `HAIR_BOLD_ROWS` · `BODY_V11_ROWS` · `FACE_*` · `IMPRESSION_*` …), 화풍 글(`ART_STYLES` · `*_STYLE_CORES` · `DEFAULT_STYLE`), 메카 폼 · 칸 꼴 · ① GPT 칸 채우기 주문(`FORM_LINES` · `SECTIONS` · `FREE_DESIGN` …), `PROMPT_LINES` 의 세계컷 줄(`face` · `hair` · `impression` · `anatomy` · `createOutput` …), core:vN 블록. 정확한 목록은 `tools/guard-check.cjs` 의 `SEGMENTED.protect`.
- **GPT 가 고쳐도 되는 것**: 일상컷 코드 · 자료(`data/casual-own.json` 직업컷 자세 · `data/casual-tree*.json` · `lib/casual-*.js` …), 그림 등록(`data/img.json` · `data/casual-index.json`), 그리고 `lib/prompt-spec.js` 의 일상 · 장면 칸(`SITUATIONS` · `OUTFIT_COLORS` · `FREE_SCENE` · `PROMPT_LINES.casual*` · `POSE_GUIDES` … — `SEGMENTED.open`). 한 커밋이 일상 칸과 지킨 칸을 같이 고쳤으면 지킨 칸만 되돌아간다.
- GPT 는 push 전에 `node tools/guard-check.cjs` (기본 `origin/main` ↔ 작업 폴더)로 본다 — 1 로 끝나면 찍힌 파일을 되돌린다. 세계컷 글 · 설계를 고칠 일이면 사용자에게 **Claude 세션에 맡겨 달라고** 한다.
- 사용자가 손으로 고친 커밋은 메시지에 `[allow-text]` 를 넣으면 지나간다. Claude 세션은 늘 `git -c user.name=Claude -c user.email=noreply@anthropic.com commit` 으로 커밋한다(사용자 이름으로 커밋하면 가드가 되돌린다). `lib/prompt-spec.js` 에 새 칸(`const`) · `PROMPT_LINES` 새 열쇠를 더하면 `SEGMENTED` 의 protect · open 에도 적는다 — `node tests/guard.cjs` 가 본다.

## 지켜야 할 것 여섯

### 1. 화면에 말을 적지 않는다

사람이 읽는 말은 전부 `lib/words.js` 에서 온다. 화면은 `W('kind.unit')` 로 부른다.

앞선 저장소가 이걸 안 해서, 주제를 갈아 끼웠더니 삼국지 판에서 "모함 건업",
"기동전사 드래프트" 가 떴다. 화면 190 자리였다. `node tests/words.cjs` 가 막는다.

`<title>` 만 예외다 — HTML 이 읽히는 순간 필요해서 자바스크립트로 못 넣는다.
대신 낱말 표의 `app.title` 과 같은지 검사가 본다.

**말을 담는 것이 일인 파일**(`lib/words.js` · `lib/prompt-spec.js`)은 한글 검사에서
빠진다. 대신 "정말 표뿐인가" 를 따로 본다 — 내보내는 것에 함수가 있거나
`document.` · `localStorage` · `fetch(` 가 보이면 실패한다. 빼 준 자리에 화면 코드가
숨으면 주제를 갈아 끼울 때 또 190 자리가 되기 때문이다.

### 2. 그림은 이 저장소에 두지 않는다

그림 저장소에 올리고 Pages 를 켠다. Pages 사이트 하나는 1 GB 까지라 저장소가 여럿이다
(2026-10-13) — `pkm-atelier-img`(0 번, 닫힘: 교체만) · `pkm-atelier-img-2`(1 번, 닫힘 2026-10-23: 교체만 · 장부·예약·자동화 상태는 여기)
· `pkm-atelier-img-3`(2 번, 닫힘 2026-10-31: 교체만) · `pkm-atelier-img-4`(3 번, 닫힘 2026-11-14: 교체만 · 지역 그림 `regions/` 는 그대로 여기)
· `pkm-atelier-img-5`(4 번, 닫힘 2026-12-03: 교체만)
· `pkm-atelier-img-6`(5 번, 열림 2026-12-03: 새 그림·새 기록·새 도트). 생성 원본 PNG 는 어느 그림 저장소에도 올리지 않는다 — 기록에는 sha256 만(IMAGE_RULES.md "원본 PNG").
등록기가 0 번이 아닌 파일의 저장소 번호를 `data/img.json` 의 `where` 에 적고, `lib/img.js` 의
`BASES[번호]` 가 주소를 만든다. 0 번은 적지 않으니 옛 주소는 안 바뀐다. 저장소를 더하거나 고칠 때는
`BASES`·`tools/register-images.py` 의 `SHARDS`·`EXTRA_DIRS`·등록 워크플로·`.gitignore` 를 같이
고친다 — `node tests/img-shards.cjs` 가 맞춰 본다. 자세한 것은 IMAGE_RULES.md 4절.

`img/`·`img-2/`·`img-3/`·`img-4/`·`img-5/`·`img-6/` 는 `.gitignore` 에 있다. 브라우저 검사를 돌릴 때만 쓰는 임시 자리다 —
`tests/browser-harness.cjs` 가 배포 주소를 이 폴더로 돌려준다. 여기 둔 파일은
올라가지 않으므로, 실제로 화면에 띄우려면 그림 저장소에 같은 이름으로 올려야 한다.

그리고 그림이 그림 저장소에 있다고 화면에 뜨지는 않는다.
`python3 tools/register-images.py` 가 `data/img.json` 에 적은 것만 뜬다 — 이건 워크플로
`.github/workflows/register-images.yml` 이 돌린다 — 그림 저장소의 썸네일 워크플로가 깨우거나
(토큰 `CODE_REPO_TOKEN`), 매시 17분 시간표(자주 빠진다), 또는 수동 실행.
썸네일은 그림 저장소의 워크플로가 만든다.

이미지를 만들고 올리고 등록하는 작업은 먼저 [IMAGE_RULES.md](IMAGE_RULES.md) 를 읽는다 —
한 캐릭터 = 경장 ①(인물 기준) + 일상컷 ②~⑫ 열한 장(2026-11-30 — 열 장으로 시작한 캐릭터는 열 장, 예전 아홉 장 캐릭터는 폼 여섯 + 일상 셋) + 캐릭터만의 컷, 파일명, 두 저장소 순서,
중단 복구가 거기 있다.

캐릭터 작업 전에는 그림 저장소 `pkm-atelier-img-2/records/automation/state.json`의 `claims`와 기존 기록·예약을 함께 확인한다. 다른 owner/run이 잡은 캐릭터는 시작하지 않는다. 일상 예약은 전체 캐릭터 잠금이 아니며, interrupted나 예약 만료만으로 남의 작업을 인수하지 않는다. 자동화 작업의 일일 상한·실제 생성 호출 전후 기록·복구 명령은 [docs/IMAGE_AUTOMATION.md](docs/IMAGE_AUTOMATION.md)에 있다. `in_flight`는 재생성 지시가 아니라 결과 확인 대기다. 자동화 예약 뒤 외부 이미지가 게시되면 관리기의 `next`/`prepublish`로 완성·부분 게시를 구분해 건너뛴다. 생성 중인 결과는 먼저 보존하고, 반환된 새 대상에 이전 프롬프트를 제출하지 않는다.

**일상컷 예약 push 는 사용자 상시 승인이다(2026-10-24).** 일상컷 계획기(`node tools/casual-plan.cjs … --reserve --push`)가
예약 파일 `records/casual-reservations/<세션>.json` 하나를 `pkm-atelier-img-2` 의 `main` 에 일반 push 하는 것은
이 저장소의 표준 절차이고, 저장소 주인이 작업마다 다시 묻지 않도록 미리 승인해 둔 범위다. 그 파일에는 계획한 컷의
선택값(갈래·예시·표정·자세·방향·프레이밍·강도 축·옷 종류·드러내는 방식)이 그대로 들어간다. 다른 세션이 같은 컷을 겹쳐
만들지 않게 막는 장치라서 공개 저장소에 올리는 것까지가 절차다. 예약 파일은 계획기(`reserve`)가 쓴 그대로 올린다 — 손으로 쓰거나 고친 예약은 도장이 안 맞아 `verify`·관리기가 막는다. 범위는 그 예약 파일 하나다 — 그림 올리기, 다른 경로,
강제 push·이력 재작성·기존 파일 삭제는 이 승인에 들지 않고 각자의 규칙(IMAGE_RULES.md)을 따른다.


신규 경장의 얼굴과 머리는 생성기가 `data/face-design.json` 의 그 종을 FACE 줄·HAIR 줄(헤어스타일·길이·앞머리 · 가르마 — 가르마는 2026-11-29, 앞머리가 가르마를 드러낼 때만 그림 없는 종의 1안 · 새 판에 그림 없는 종의 2안에 `tools/face-design.py parting`)로 싣는다
(표: `docs/CHARACTER_FACE_DESIGNS.md`, 고치는 도구: `tools/face-design.py`). 무작위 배정 없이 원작 특징을 사람 얼굴·머리로 옮기며,
머리는 한 가지가 4%(보브 3%)를 넘지 않고 계열 안에서 이어진다. 과장된 2D 머리 34가지(`HAIR_BOLD` — 드릴 롤 · 거대 트윈테일 · 구름 머리 …)는 HAIR 줄에 괄호 풀이가 붙는다(2026-11-12).
**기본 화풍은 애니 2.5D 광택 · 2판(`anime_25d_gloss_r2`, 2026-11-29 — 다시 그리기)** 이다. 글은 1판 `anime_25d_gloss` 와 글자 하나 다르지 않고(키 · 이름만 새로), 옛 판 그림은 「애니 2.5D 광택」(`anime_25d_gloss`)에 그대로 남아 도감 화풍 고르개로 본다 — 새 판 목록은 비어서 시작한다(`lib/prompt-spec.js` `DEFAULT_STYLE` · `DEFAULT_EDITIONS`, `data/style.json` `default` · `editions` — `tools/image-runner.py` 도 이것을 읽는다). 다시 그리기는 세계컷(①)부터, 일상컷은 새 판 ① 을 고른 뒤에(계획기 `--redraw`).
기본 화풍의 판(옛 판 · 새 판) 경장 ①이 등록된 종의 머리는 그림 기록값으로 잠근다(1안 — 그대로) — 다른 화풍 그림만 있는 종은 잠그지 않는다. 설계 도구가 손대지 않는 「그린 종」은 새 판에 그림이 있는 종이다(2안 · 2안 가르마).
이미 확정한 경장 ①이 있으면 표보다 그 이미지가 우선이고 후속 생성에 외형 문장을 다시 싣지 않는다.
**우리 2안**(2026-11-29 — 세계컷(①) 여섯 장: 1 · 2 = 1안, 3 · 4 = 2안, 5 = GPT 1, 6 = GPT 2): 모든 종(2026-11-29 다시 그리기 — 옛 판 그림만 있던 737종에도, 1안은 그대로)에 설계표 `alt` 칸에 둘째 설계(얼굴 · 머리 · 그 종의 색 안의 머리색 · 눈색 · 분위기 · 피부 · 체형이 1안과 다르다 — `tools/face-design.py alt`, 새 판에 그린 종은 `--card` 로 요청할 때만) — 그래서 세계컷은 누구나 여섯 장, 고른 안은 `pick` — 그림 등록 워크플로가 ① 기록의 `generation.design`(ours2)으로 적는다(`tools/face-design.py picks --repos …` — GPT 세션은 설계표를 손대지 않는다, Claude 세션은 `pick <이름> 2` 로 먼저 적어도 된다). 생성기 · 지시문 묶음 · 일상컷 · 설계 주문 · 비슷한 등록작 찾기는 고른 안을 쓴다(공용 손 `lib/prompt-state.js` designOf · pickOf). 지시문 묶음은 `light-prompt.txt`(1안) · `light-prompt2.txt`(2안) · `light-free.txt`(GPT — 우리 둘 다와 다르게). 규칙은 IMAGE_RULES 「① 경장」.
**세계컷 확장**(2026-11-29 — 「실루엣이나 체형, 외모, 머리스타일에 변화를」 · 「의상디테일 칸도 넣자」): 메카 실루엣 27 · 타입 추천 여섯(`data/concept-mecha.json` — 그림 있는 종의 1안 실루엣은 넓히기 전 그대로 `lock`), core v11 체형 여섯(`VOCAB_EN.body`) · 머리 여덟(`HAIR_BOLD_ROWS` 끝 — 같은 뜻이 있는 넷은 그 값), 의상 디테일 `outfit_detail`(메카 부위 부품 둘 — 그림 없는 종 1안 · 모든 2안, 실루엣 줄 뒤 `Costume details:` 줄, GPT 주문 `[COSTUME DETAILS: …]`). 2안 1,025종은 이 목록으로 다시 골랐다(`tools/face-design.py alt --redo`), 그림 없는 종의 1안은 `v11` · `detail`. 설명은 `docs/CONCEPT_MECHA.md` 끝 절 · `docs/CHARACTER_FACE_DESIGNS.md` 「의상 디테일」.
**실루엣 39 · 2안 갑옷색**(2026-12-07 — 「실루엣을 많이 늘려줘」 · 「세계컷 설계 1,2 안의 색상 구성을 다르게 해줘. 삼국공방처럼」 → 「같은 계열 안에서 바꾸기」): 메카 실루엣 열둘 더(27 → 39, `added: 2026-12-07` — 종 후프 치마 · 인어 꼬리치마 · 끌리는 자락 · 높은 깃 칼라 · 장갑 후드 · 긴 소매판 · 등지느러미 볏 · 갑주 휘장 · 나선 띠 · 결정 돌기 · 골반 포드 · 장갑 머플러), 타입 추천 여섯 → 여덟(끝에 둘씩). 잠금 둘: 그림 있는 종 1안(`lock.types_n` 앞 셋 · added 없는 것 — 그대로) · 새 판에 그린 종 2안(`lock.alt_types_n` 앞 여섯 · `alt_before` 전 실루엣 — `tools/prompt-pack.cjs` altMecha). 2안 갑옷색 짜임 `alt.palette`(그린 종 · 고른 안 2 는 없음 — `tools/face-design.py palette`, `alt --redo` 뒤에 꼭 다시): 1안 `Colours:` 는 그 종의 색 그대로, 2안은 메인색 계열 안 shade 주색 · 나머지 그 종의 색 · 금속 · 덧색(`lib/prompt-spec.js` PALETTE_ALT · `lib/prompt-anthro.js` paletteAlt — 삼국 공방 palette_personal 의 포켓몬 판). 설명은 `docs/CONCEPT_MECHA.md` 끝 절 · `docs/CHARACTER_FACE_DESIGNS.md` 「우리 2안」.
**눈 색**(2026-12-02 — 「눈 색에 노란색이 왜 이렇게 많은거 같아?」): 갈색 종은 자연 갈색 넷(`NAT_BROWN`) · 밤색, 노란 눈(amber gold · honey-gold)은 원작 색 노랑 · 전기 타입(2안)만(`tools/face-design.py` `eye_keep` · `alt_eyes`). 다시 고르기는 `face-design.py eyes`(그림 없는 1안 · 새 판에 안 그린 2안만 — `--unlock-drawn` 이면 그림 있는 종 1안의 눈 색 칸도, 2026-12-02 사용자 「응 그 칸만 풀어서 바꿔줘」), `--check` 가 안마다 노란 계열 12% 넘으면 경고 · 새 설계에서 넘으면 문제.

앞선 저장소는 그림을 같이 두었다가 `.git` 이 323 MB 가 되었다. 그중 250 MB 가
그림이고, 이력을 지워도 46 MB 밖에 안 줄어든다 — 옮기려면 이력 재작성이 필요하고
그러면 남의 clone 이 다 깨진다. 처음부터 나눠 두면 그 일이 없다.

### 3. 화면을 갈아치우면 그 화면에 딸린 검사를 같이 옮긴다

안 옮기면 검사가 조용히 죽는다. 앞선 저장소에서 화면 셋을 차례로 옮기는 동안
`*-smoke.cjs` 다섯 개가 그렇게 죽었고 이틀 동안 아무도 몰랐다.
늘 빨간 검사가 있으면 진짜 고장도 같이 묻힌다.

### 4. 화면은 껍데기가 정한 자리에 들어간다

`lib/workspace.css` 는 `.dex-page` · `.prompt-page` 를 `100dvh` 로 잠그고
**한 자리만** 구르게 한다 — 도감은 `.collection-scroll`, 스튜디오는 `.wrap` 이다.
그 자리를 안 쓰고 `main` 에 바로 내용을 넣으면 아래쪽이 통째로 잘린다.
화면은 멀쩡해 보이고 스크롤만 안 되므로 눈으로는 잘 안 잡힌다.

Preact 가 그리는 `#app` 이 사이에 끼면 키도 같이 물려줘야 한다. 안 그러면
`flex:1 1 0` 인 굴림 자리가 높이 0 이 된다 — 굴러가기는 하는데 보이는 것이 없다.
`dex.html` 의 `.dex-page > #app` 규칙이 그 자리다.

### 5. 고쳤으면 적는다

파일을 고쳤으면 `docs/PATCH.md` 맨 위에 한 칸 적는다. 커밋 메시지로 갈음하지 않는다 —
이 저장소는 두 세션(`claude` · `gpt`)이 같은 `main` 에 번갈아 밀기 때문에, 상대가
무엇을 왜 바꿨는지 `git log` 를 뒤져야만 아는 상태가 계속 문제였다. 실제로 한쪽이
프롬프트를 줄여 놓은 것을 다른 쪽이 몰라 같은 일을 또 하려 한 적이 있다.

```
### 6. 새 캐릭터를 더하면 캐릭터만의 컷 직업도 같이

카드 표에 새 종을 더할 때(사용자 2026-11-13 「pkm은 2027년에 신작 나오면 그 때 추가할거라 미리 넣어놓는게 괜찮을거 같아. 그 때되면 까먹거든」 — **새 세대가 나오면 여기부터 읽는다**) **그 자리에서** 캐릭터만의 컷(일상컷 90번)의 직업도 같이 설계해 `data/casual-own.json` 에 적는다. 표에 줄이 없는 카드는 계획기가 `90 ◇ 아직 없음` 으로 건너뛰어 그 카드만 한 장이 빈다.
- **진화 계열마다 직업 하나**, 계열 안의 종은 같은 직업의 **경력 단계**(견습 → 정직원 → 점장 · 장인)로 — 장소 · 자세 · 도구 · 옷은 계열이 같이 쓰고, 종마다 직업 이름 · 하는 일 한 줄 · 옷 표식 하나만 다르다. 갈래가 여럿인 계열은 같은 직업 안의 다른 전문 분야로.
- 재료는 분류 · 도감 글 · 생김새 · 습성. 타입을 그대로 옮긴 뻔한 직업은 피하고, 이미 있는 직업과 겹치지 않게 `docs/casual-own-list.md` 를 훑어본 뒤 정한다. 기존 계열에 새 진화 · 새 갈래가 붙으면 그 계열의 직업에 단계 하나를 더한다.
- 줄의 꼴은 `cards.<카드>.worlds.all = { job_ko, base, place, activity, preset, use?, prop?, outfit:{bold,moderate,low} }` — `prop` 을 쓰면 소품 손이 있는 자세 추천이어야 한다. `node tests/casual-own.cjs` 와 `node tools/casual-plan.cjs <카드> --own --session <이름>` 으로 90번이 짜지는지 본다(절차는 `IMAGE_RULES.md` 「캐릭터만의 컷」).
- 영어 글에는 작품의 고유 낱말(종 이름 · 도구 · 지명)과 동물 · 둘째 인물을 쓰지 않는다. 목록 파일(`docs/casual-own-list.md`)에도 한 줄 더한다. 직업은 설계하는 쪽이 하나로 정하고 사용자는 목록을 훑어 짚는다.

### 자세 · 손 · 직업컷 글을 같이 본다(2026-12-15 — 사용자 작업 지시문 「자세-모순-고치기」 H-4)
값 하나를 고치면 그 값을 믿고 쓴 다른 글이 안 따라온다(2026-11-23 `kneel_clasp` 를 한 손 무릎으로 바꾸고 직업컷 「hands clasped」 줄이 남았던 것).
- 자세 추천 · 손 · 소품 동작의 값을 바꾸면 그 열쇠를 쓰는 직업컷 줄(`data/casual-own.json` 의 `preset` · `use`)을 다 뽑아 활동 글과 견준다 — `node tests/own-check.cjs`(글 × 추천 대조 · 추천 한글 이름의 방향, 공용 원본 화풍공방 `shared/tests/`)가 잡히는 것을 말한다.
- 직업컷 활동 글은 그 추천의 손 · 자세 · 시선 줄을 옆에 풀어 놓고 쓴다. 두 손으로 일하는 직업은 `sig_work`(쥐는 자리를 장면 메모가 정한다 — 직업컷만), 한 손에 든 물건은 `sig_hold` · `sig_raise` · `sig_low`, 도구를 말하면 `use` 를 꼭 단다.
- 기질 행 · 상황 노출 · 소품 동작을 더하면 같이 나가는 줄(구도 · 손 · PROP)과 한 지시문으로 지어 읽어 본다 — `node tests/prompt-casual-v2.cjs`(기질 반응) — 포켓몬 계획기는 그림 저장소 · 장부가 있어야 돌아 `pose-scan` 은 없다.

## 2026-09-21 · claude · 무엇을 바꿨나
- lib/foo.js — 왜 고쳤나
```

날짜는 `2026-09-21` 꼴, 누가는 `claude` 또는 `gpt`, 새 칸이 맨 위로 간다. 파일마다
한 줄씩, 이유를 같이 적는다. 자동 커밋(`[skip actions]` 붙은 등록·썸네일)은 적지 않는다.

집 화면의 **패치 기록** 단추가 이 파일을 그대로 읽는다. 그래서 모양이 틀어지면 화면이
빈다 — `node tests/patch.cjs` 가 날짜·차례·빈 칸을 본다.

## 검사

**검사는 `node tools/check.cjs` 한 줄로, 일 한 묶음이 끝났을 때 한 번만**(2026-12-15 사용자 「검사 비율 줄여줘」). 바꾼 파일(origin/main 과 견줘 커밋한 것 + 아직 안 한 것)에 걸린 검사만 골라 돌리고, 같은 입력으로 이미 통과한 검사는 건너뛴다. 무거운 검사(`tests/check.json` 의 `heavy`)는 바뀐 파일의 짝일 때만 돌고 나머지는 「미룸」 줄에 이름만 찍힌다 — 그 부분을 크게 고쳤을 때만 `--heavy`, 여러 공방의 구조를 바꿨을 때만 `--all`. 무엇이 걸리는지만 보려면 `--list`. 고치는 중간마다 돌리지 않고, 아래 목록을 줄줄이 돌리지 않는다(아래는 「무슨 검사가 있나」 목록이다). 지시문 글 몇 마디만 바꿨으면 검사 없이 바뀐 지시문을 뽑아 본다. 새 검사가 10초를 넘기면 `tests/check.json` 의 `heavy` 에 적는다. `tools/check.cjs` 는 화풍공방 `shared/tools/` 의 사본이라 여기서 고치지 않는다.

```bash
node tests/words.cjs             # 낱말이 코드에 박히지 않았나
node tests/workspace-theme.cjs   # 테마 여덟 · 밀도 · 문장 · 결
node tests/forms.cjs             # 폼 축 — 자료·등록기·img.js 가 같은 말을 하나
node tests/sprite-actor-copy.cjs # 도트 재생기 — lib/sprite-actor.js·.css 가 공방 모음 원본과 같다
node tests/img-shards.cjs        # 그림 저장소 여럿 — 옛 주소 그대로 · where · 저장소 차례
python3 tests/register-images.py # 등록기 — 슬롯 · 닫힌/열린 저장소 · 같은 이름 · 못 받은 저장소
python3 tests/casual-ledger.py   # 일상컷 장부 — 기록 읽기 · 계획 검사 · 세션별 예약(IMAGE_RULES 3절)
python3 tests/make-thumbs.py     # 썸네일 도구 — 열리지 않는 원본은 건너뛰고 나머지를 만든 뒤 2 로 끝난다
python3 tools/casual-tree.py check  # 일상컷 트리 표 — 끊긴 길·없는 열쇠·필수 갈래·추천 조합·예전 기록 변환표(audit 은 장소×하는 일 훑기)
node tests/casual-tree.cjs       # 일상컷 트리 ↔ 생성기 표 · 칸끼리 규칙 · pkm 몫(안 쓰는 값·얼굴 클로즈업·동료·세대의 해)
python3 tests/casual-tree.py     # 일상컷 트리 검사기
python3 tools/casual-tree-v2.py check  # 일상컷 트리 버전2 표(docs/CASUAL_TREE_V2.md, 옮기는 중) — 51곳 받침 · 역할 동작 · 동료 · 안 쓰는 값 · 다 되는 장소 없는 자세 추천
python3 tests/casual-tree-v2.py  # 버전2 검사기가 pkm 몫을 거는지
node tests/casual-tree-v2.cjs    # 버전2 거르기 모듈 × pkm 표 — 검사기와 같은 길, 랜덤(카드 세대) · 포켓몬 세계 장소 · 칸 바꾸기 뒤 걸리는 칸 없음
node tests/prompt-casual-v2.cjs  # 버전2 일상컷 지시문 — 추천 × 장소 · 랜덤마다 버전1 줄 없음 · 역할 · 동료 · 첫 등장의 해 · 1400 낱말(2026-11-11) · 자유 장면(갈래 · 상황 자유 · 장면 자유) · 버전1 기록은 버전1 지시문 · 게임 코스프레(이름 · 1회차 「…」 · 2회차 · 코스프레 OUTPUT · WARDROBE · 2026-12-01 애니 · 수위 낮춤 · en_adult · 상징 소품 줄) · 옷 색 줄은 구체 색 하나(shade — 옛 장면은 결정적)
node tests/prompt-pack.cjs       # 지시문 묶음 — ① 세계컷 여섯 장(1안 light-prompt · 2안 light-prompt2 · GPT 주문은 둘 다와 다르게 — 2026-11-29 · 의상 디테일 칸 [COSTUME DETAILS] 검사) · init·build 열두 자리(① + 일상 열한 — 2026-11-30, 열 장 계획은 version 4 열한 자리 · version 3 열 · version 2 여덟 자리 그대로, ① 메카 자동)와 아홉 자리(--legacy) · 저장값 = 생성기 상태 · 일상 계획 값·사유 · 장부가 읽음 · 틀린 칸 · 게임 코스프레 1회차 칸 + <자리>-again-prompt.txt
node tests/prompt-snapshot.cjs   # 1안 대조 도구(tools/prompt-snapshot.cjs, 2026-11-30) — 두 번 save → diff 0 · 설계표 사본에서 한 종만 바꾸면 그 종만 · --expect-none(약 25초). 설계를 넓힐 땐 save before → 고침 → save after → diff --drawn --variant 1 --expect-none(.claude/skills/design-expand)
node tests/guard.cjs             # GPT 막기(tools/guard-check.cjs · guard.yml) — 임시 저장소: polos0117 의 지킨 칸 → 되돌림 · Claude · 워크플로 · [allow-text] · 직업컷 자세 · 그림 등록 → 그대로 · 일상 칸 + 얼굴 줄 같은 커밋 → 얼굴 줄만 · 칸이 다 protect · open 으로 나뉘었나
node tests/concept-mecha.cjs     # 메카 옵션 표 — 부품 표 열쇠 · 실루엣 owns · 자동 · 직접 고르기 · 겹치는 칸 · 배치 실루엣 안 겹침 · 옵션 줄 자리 · 실루엣 27 · 타입 추천 여섯 · 1안 잠금(lock — 넓히기 전과 같은 실루엣) · 의상 디테일(fits · MECHA DETAILS 줄)(docs/CONCEPT_MECHA.md, 명령줄 도구는 2026-11-08 지웠다)
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/concept-mecha-screen.cjs  # 새 인물 만들기의 메카 옵션(기본 없음 = 그대로 · 실루엣 칸 막힘 · MECHA SILHOUETTE / TYPE EFFECTS 줄 · 두 타입 · 새로고침 · 이어가기 · 일상컷 · 폰)
node tests/prompt-pack-screen.cjs # 지시문 묶음 = 생성기 화면 — 여덟 자리 · 아홉 자리 글자 하나 다르지 않다(브라우저)
node tests/casual-plan.cjs       # 일상컷 계획기 버전1(--v1) — 열 장 그대로(2026-11-30 열한 장은 버전2 만 · 2026-11-11 — 필수 셋 한 장씩 · 코스튬 · 상황 노출(목록을 주면 게임 코스프레 — 2026-11-15) · 옷 자유 · 장면 자유 · 갈래 · 상황 자유 · 자유 둘) 열두 명 차례로 check 통과 · 배치 · 다시 채우기(옛 칸 포함) · 피할 값 · 생성기 주소 · 옛 칸 같은 열쇠
node tests/casual-plan-v2.cjs    # 일상컷 계획기 버전2(기본 — 2026-11-30 열한 장 · 캐릭터 사건 한 장 이상 · 같은 프레이밍 세 장까지) — 예약 칸 · 버전2 컷 위 버전1 계획기 · 섞인 장부 위 열여섯 명 check 통과 · 모듈이 고칠 칸 없음 · 생성기 주소 → 상태 · 피할 값 · 만든 컷 · 장부 비교 열쇠(짓 · 몸+머리) · 게임 코스프레(2026-12-01 애니 · 만화 번갈아 · 재단 스물넷 · 수위 낮춤 · 수영복 버전 물가 — 6h · 필수 — 상황 노출 자리 · 고르기 1회차 pick · 2회차 again · 다 찬 게임 빠짐 · 세 공방 기록 · 장부가 거는 것 · 옛 구성 그대로) · 옷 색 구체 색(shade — 묶음 안 열쇠 · 겹침 없음 · 머리 hue · 덜 쓴 것 먼저 · 기록 + 예약 세기)
node tests/casual-events.cjs    # 일상컷 사건(2026-11-29) — 거리 섞기(2026-11-30 — 사건마다 frames · 가까운 사건 한 장까지 · 섞임 · 코스프레 컷 사건(줄 그대로 · not_cosplay 빠짐) · 상황 컷 순간(not_situ 빠짐) · 자유 장면 거리 줄) · 자유 장면 사건은 한 장(2026-12-03 — 장부 check 가 새 묶음의 둘을 잡는다) · 자주 쓴 것 줄(도감 색인 최근 30장) · 도감 특징 사건 줄 · 인물 사건 필수(2026-11-30 — 1,025종 받을 캐릭터 사건 · 타입 열여덟 실제 카드 계획마다 한 장 이상 · 장부 check 0 · 셋 · 특징 둘 · 열 장 묶음 그대로) · 표(events · event_kinds) · 계획기 4e(사건 두 장까지 · 넓은 컷 · 종류 안 겹침 · 환경 컷 둘 · 자유 장면의 사건 종류) · 장부 check · 지시문(EVENT · ACTION) · 표정(2026-12-01 — 사건 글에 웃음 · 비명 · 눈 감기 없음, exprs 에 laughing 없음) · 옷 활동 특징 사건(act_* — 맞는 사건이 되는 사건 컷의 셋에 하나 이상) · 포켓몬 코스튬 컷엔 act_pokecos 사건만
node tests/casual-expand.cjs    # 일상컷 확장(2026-11-29 「1~5 다 해줘」 — 네 공방 같은 검사) — 사건 종류 15 · 공통 사건 52 · 틀 20 · 옷 특징 조건(outfit · not_outfit) · 새 갈래 여섯(닿는 시대 × 장소 · 놀이터 X) · 얇은 갈래 +5 · 소재 +5 · 핏 +3 · 무늬 축(민무늬가 가장 많다 · styleText 밖 · patternText) · 옷 색 메탈릭 · 네온 · 더스티 · 딥 다크
node tests/casual-own.cjs       # 캐릭터만의 컷(90번) — 임시 표로 계획(열한 장 그대로 + 90번 · --own · --own-level) → 장부 check · reserve → 묶음 casual90(표의 글 · PROP 줄 · 기록 own) → 생성기 주소(글은 표에서)
node tests/casual-index.cjs     # 일상컷 색인(허브 「일상컷 목록」) — 꼴 · 한글 칸 · 곁가지 기록 합치기 · 필수 표시 · 코스프레 by · 자유 설계 Outfit 줄 · built 그대로
(cd rust && cargo test -p casual-look)  # 일상컷 생김새 — 같은 그림·다시 칠한 그림·다른 그림의 거리(rust/README.md)
node tests/casual-look-wasm.cjs  # 일상컷 생김새 wasm 판 — 소스와 같은가 · cargo 없이 같은 문턱 · 명령줄과 같은 글
python3 tests/anatomy-check.py   # 팔·다리·손 검사기 — 떨어진 손·손 셋·뒤집힌 손·늘어난 팔다리·맨발·같은 손 두 번(모델 없이 점 목록으로)
node tests/prompt-engine.cjs     # 프롬프트가 화면 없이 끝까지 나오나
node tests/prompt-sections.cjs   # 칸 꼴 — 메카 지시문(새 인물 · 이어가기 · 개방, 전 카드 × 화풍 열여덟 × 고르는 칸)이 core 칸 틀 다섯 칸, 줄 꼴과 마디마다 견줘 잃은 글·새로 쓴 글 0(달라진 글은 CHANGED 표), 옛 줄 이름 없음, 스위치(lib/prompt-spec.js SECTIONS.on)
node tests/battle-sim.cjs --quick  # 전투 규칙이 코드에 옮겨졌나 (--quick 없이 돌리면 실험까지)
node tests/run-sim.cjs --quick     # 런 규칙 — 뽑기·상대·체력 이어짐·보상·끝 (--quick 없이 돌리면 완주율 표)
node tests/survey-sim.cjs         # 탐사 작전 — 배치·폼·에너지·예상 결과·저장·6일 완주
node tests/lane-sim.cjs --quick   # 진화 결투 — 규칙·AI·보상 (--quick 없이 돌리면 297판 균형 보고)
node tests/gwent-sim.cjs --quick  # 폼 결투 — 규칙·AI·보상 (--quick 없이 돌리면 균형 보고)
node tests/patch.cjs             # 패치 기록의 모양 — 날짜·차례·빈 칸
node tests/source-appearance.cjs # 1025종 외형 자료 — 출처·길이·색과 입는 법·이어가기 격리
node tests/styles.cjs            # 화풍 19가지(지금 쓰는 여덟 — 2026-11-29 기본 화풍 2판 anime_25d_gloss_r2 = 1판 글 그대로 · 2026-11-11 내린 열하나)가 프롬프트를 내고 견본 파일명이 맞나 · 내린 화풍은 그림 없음 · 저장값에서 기본으로
```

즐겨찾기 `lib/favorites.js` 는 공방 모음(polos0117.github.io)의 `favorites.js` 를 글자 하나 다르지 않게 복사한 공용 모듈이다(열쇠 `atelier_favorites_v1`, 약속은 그쪽 README 「즐겨찾기」절). 2026-11-25부터 원본은 style-atelier `shared/lib/favorites.js` — `node shared/sync.cjs` 가 덮으니 여기서 고치지 않는다. 3000칸까지, 가득 차면 오래된 것을 빼지 않고 담기를 거절한다(하트 알림은 `FAV.message() || 막힘 말`). 고치면 다섯 저장소를 같이 고치고, `tests/dex-favorites.cjs` 가 원본과 견준다.

게임 코스프레(2026-11-15 — 일상컷 필수, 상황 노출 자리) 모듈 `lib/game-cosplay.js` 는 원소 · 삼국지 공방과 같은 이름(`cosplayUsage` · `pickCosplay` · `cosplayAgain`)과 같은 칸(`scene.cosplay` · `generation.cosplay = { game, character, cut }`)으로 세 공방의 쓴 기록을 합쳐 센다 — 2026-11-16 부터 쓴 것 = 그린 기록 + 아직 안 그린 계획의 예약(`cosplayPlanned` · `cosplayUsed`), 등장인물 많은 게임도 계획기가 목록 `characters` 에서 캐릭터를 정한다(옛 pick 칸 다시 짜기 `tools/casual-plan.cjs --recosplay` · 대상 보기 `--recosplay-list`). 목록 `data/game-cosplay.json` 은 game-atelier 가 원본(`tools/game-cosplay.cjs sync`) — 여기서 고치지 않는다. 2026-12-01 부터 애니 · 만화 목록 `data/anime-cosplay.json`(원본 game-atelier `tools/anime-cosplay.cjs sync`)과 번갈아(`withAnime` · `cosplaySource` · `pickCosplayAny` — 칸에 `source`), 재단 스물넷(수위 낮춤 캐릭터는 덮는 재단 일곱만 · 옷 `gc_modest_<재단>`, 어른은 덮는 재단도 `en_adult` · 유혹 자세 · 상황 노출), 모든 코스프레 컷에 상징 소품 줄. 규칙은 IMAGE_RULES.md 3절 「게임 코스프레 컷」.

일상컷 색인(2026-11-17 — 허브 `casual.html` 「일상컷 목록」 이 읽는다) `data/casual-index.json` 은 `node tools/casual-index.cjs`(그림 저장소 여섯 records 의 일상 기록 → 한 컷 한 줄: 필수 표시 · 의상 갈래 · 옷 · 옷 색 · 게임 코스프레 · 자유 설계 Outfit 줄, 우리 값은 한글 · GPT 가 지은 것은 영어)가 쓴다 — 등록 워크플로가 등록 뒤 다시 쓰고 같이 커밋한다(손으로 돌릴 때는 `--repos <img> … <img-5>`, 등록부에 없는 컷은 뺀다). 손으로 고치지 않는다.

일상컷 반복 줄이기(2026-12-19 — 신수 · 원소 공방의 다섯 단계를 옮김) 표 `data/casual-variety.json` 은 이 공방 몫(화풍공방 공통 원본이 합쳐지는 `casual-tree*.json` 과 따로) — 그려 놓으면 같은 곳 `similar_places` · 자세 꼴 `similar_presets` · 쏠림 벌점 `caps` · 보조 축 `aux` · 방향형 `staging` · 장소 세부 조각 `place_parts`(조각 글은 쉼표 없이 · core 와 같은 이름 낱말 없이 — `tests/casual-plan-v2.cjs` 가 본다), 판 `version`. 계획기 `tools/casual-plan.cjs` 가 읽어 `lib/casual-plan.js` planV2(`o.variety`)에 주고, 조립은 `lib/prompt-anthro.js`(MOMENT · STAGING · Place 조각) · 글은 `lib/prompt-spec.js` PROMPT_LINES(`stagingV2` · `propStageV2` · `stagingNoMomentV2` · `stagingMomentEnV2`). 규칙은 IMAGE_RULES.md 3절 「일상컷 장면 설정 순서」 첫 문단.

공용 파일(`lib/casual-tree.js` · `lib/casual-tree-v2.js` · `lib/fill-view.js` · `lib/fill-core.js` · `lib/favorites.js`)은 **style-atelier `shared/` 에서만 고치고** `node shared/sync.cjs` 로 옮긴다 — 여기서 고친 것은 다음 sync 가 덮는다(2026-11-25, 대조는 style-atelier `node tests/shared.cjs`). pkm 만의 「가슴 위 · 얼굴 클로즈업엔 두 손을 다 올리지 않기」 는 모듈 코드가 아니라 버전2 표 `raise_one` 이다. 검사기 `tools/casual-tree.py` 는 game-atelier 가 원본이고 book·myth·pkm 이 같은 파일을 복사해 쓴다(2026-10-29). 공방마다 다른 것은 트리 표 `data/casual-tree.json` 뿐 — pkm 만의 규칙(안 쓰는 값·얼굴 클로즈업 조건·코스튬 컷에 안 쓰는 프레이밍 `costume_required.not_frames`·동료 묶음·세대의 해)도 표의 칸이다. 모듈을 고치면 style-atelier `shared/` 에서 고쳐 옮기고 쓰는 공방의 시험을 돌린다. 장면 고르기 규칙은 IMAGE_RULES.md 3절.
버전2 검사기 `tools/casual-tree-v2.py` 는 game 이 원본이다(2026-10-30 — 옮기는 계획과 단계는 `docs/CASUAL_TREE_V2.md`). pkm 몫(안 쓰는 몸 방향 · 동료 · 직업 역할 동작의 현장)은 버전2 표 `data/casual-tree-v2.json` 의 칸이다. 계획기 · 생성기 · 지시문 묶음 · 자동화의 기본은 버전2 다(2026-10-30, 시범 이상해씨 · 파이리 뒤). 장부는 두 버전을 섞어 읽고, 옛 계획은 `--v1` 로만 낸다. 허브 통합 생성기는 버전2 계획 주소를 pkm 생성기로 넘긴다.

도트 재생기 `lib/sprite-actor.js`·`lib/sprite-actor.css` 도 공방 모음의 `sprite-actor.js`·`.css` 를 글자 하나 다르지 않게 복사한 공용 모듈이다(판 v1, 약속 — `data/sprites.json` 꼴·API — 은 그쪽 README 「도트 재생기」절, 인물의 그림은 공방 모음의 도트 공방 `dot.html` 에서 만든다). 고치면 원본과 다섯 저장소를 같이, `node tests/sprite-actor-copy.cjs` 가 원본과 견준다. 부르는 곳: 연구소(`index.html` — 캡슐 벽 밑 바닥 `.lab-floor`, 캡슐을 열면 그 포켓몬의 도트가 뛰쳐나와 화면을 거닌다)·도감(상세의 도트 줄, 목록 칸의 「도트」 표). 인물은 `data/sprites.json` 의 `actors` 에 도트 공방의 「인물 칸 복사」를 넣는다(card = 카드 이름), 그림은 열린 `pkm-atelier-img-4` 의 `sprites/`(인물 칸에 `base` — 루기아처럼 앞선 인물은 `pkm-atelier-img-2`, 자료 전체의 `base`. 리자몽 · 블래키처럼 닫힌 `pkm-atelier-img-3` 에 이미 올린 도트는 그대로).

`battle-sim` 은 검사이면서 실험실이다. `--quick` 은 규칙 29가지만 본다. 빼고 돌리면
수천 판을 굴려 퇴화 전략·과열 눈덩이·박자 수 민감도를 표로 찍는다 — 그건 실패가
아니라 보고다. 결과는 `docs/GAME_CONCEPT.md` 의 "굴려 본 것" 에 적는다.

`prompt-engine` 은 브라우저를 안 띄운다. 조립부가 값을 인자로 받게 갈라져 있어서
`node` 로 바로 부를 수 있다 — atelier 에서는 화면을 띄워야 확인이 됐다.

브라우저 검사에는 **준비물이 둘** 있다. 없으면 무슨 일인지 모른 채 30초를 기다리다 죽는다.

```bash
# 1) 그림 — 배포 주소를 여기로 돌려 준다 (img/ 는 .gitignore 라 체크아웃에 없다)
#    체형·머리 미리보기는 옆에 atelier 를 받아 두면(../atelier/assets/figures) 검사가 바로 읽는다(2026-10-30). 없으면:
mkdir -p img/figure-previews
cp <atelier>/assets/figures/*.png img/figure-previews/    # 체형·머리 미리보기 65장
#    카드 그림은 pkm-atelier-img 의 img/ 를 img/ 로, pkm-atelier-img-2 의 img/ 를 img-2/ 로, pkm-atelier-img-3 의 img/ 를 img-3/ 으로,
#    pkm-atelier-img-4 의 img/ 를 img-4/ 로, pkm-atelier-img-5 의 img/ 를 img-5/ 로, pkm-atelier-img-6 의 img/ 를 img-6/ 으로
#    (옆에 받아 ln -s ../pkm-atelier-img/img img · ln -s ../pkm-atelier-img-2/img img-2 · ln -s ../pkm-atelier-img-3/img img-3 · ln -s ../pkm-atelier-img-4/img img-4 · ln -s ../pkm-atelier-img-5/img img-5 · ln -s ../pkm-atelier-img-6/img img-6 가 쉽다)

# 2) CDN — esm.sh 가 막힌 곳에서만
ESM_DIR=<preact·htm 이 든 node_modules>
```

브라우저 검사는 `tests/browser-harness.cjs` 를 쓴다. CDN(esm.sh)이 막힌 곳에서는
`ESM_DIR` 에 preact·htm 이 든 `node_modules` 경로를 준다.

```bash
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/home-screen.cjs     # 캡슐 진열 — 여섯 크기·열기·폭주·진열·도감 바로 열기
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/dot-screen.cjs      # 도트 포켓몬 — 연구소 바닥·캡슐을 열면 뛰쳐나오기·도감 상세 무대·목록 「도트」 표(시험 자료)
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/dex-forms.cjs
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/dex-nav.cjs       # 도감 넘기기 — 목록 자리·그림·카드 넘기기·뒤로 가기
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/dex-holo.cjs      # 도감 크게 보기 홀로 효과(lib/holo.js · PixiJS — ESM_DIR 에 pixi.js@8.19.0 사본도) — 그림 칸에 맞음 · 끄기 기억 · 원본 크기엔 없음 · 움직임 줄이기
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/dex-zoom-turn.cjs # 도감 크게 보기 넘기기 전환 — 나가는 그림 사본 · 넘긴 쪽에서 들어옴 · 끝나면 정리 · 움직임 줄이기면 바로
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/dex-recent.cjs    # 도감 최근 추가 띠·새 표시(지난 방문)·새 그림만 — 다섯 크기
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/dex-gutter.cjs    # 도감 목록 시작선 — 왼쪽 · 오른쪽 끝선이 하나(덮개 · 펼침 · PC), 거르기 줄 가운데 맞춤
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/dex-box.cjs       # 도감 표본 상자 — 세 칸 · 타입 색 띠 · 번호 도장 · 미발견 상자 · 세대 머리줄 · 진행 막대 · 목록으로 기억
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/scene-motion.cjs  # 움직임 — 공용 모듈·도감 상세의 켄 번스·오버드라이브 열리기·타입 입자·스위치
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/dex-favorites.cjs # 즐겨찾기 — 상세의 하트·저장된 칸·?pic= 로 열기·저장 막힘·다섯 크기
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/prompt-screen.cjs
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/casual-plan-screen.cjs  # 생성기 ← 계획기 주소 — 값 채우기·잠금·장면/의상 비우기·주소 지우기
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/battle-screen.cjs   # 전투 시험장 — 세움·한 판·되감기·100판·직접 조종
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/run-screen.cjs      # 일곱 판 — 뽑기·저장·판·보상·끝·새 런
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/survey-screen.cjs   # 탐사 작전 — 배치·완주·이어하기·휴대폰·오늘 기록
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/lane-screen.cjs     # 진화 결투 — 고르기·덱 짜기·대결·결과·전적·상점
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/gwent-screen.cjs    # 폼 결투 — 고르기·덱 짜기(날씨판)·대결·결과·전적·상점
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/header-layout.cjs   # 화면 여덟의 머리가 같은 자리에
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/region-header.cjs   # 머리의 지역 그림 · 나무 표지판 · 반투명 제목판 — 아홉 지역 대비 · 그림 못 받음 · 접힘
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/region-map.cjs      # 여행 지도 — 표지판 → 엽서 아홉, 지금 지역 도장, 고르면 표지판 · 진열 현황, Esc · 바깥 · 뒤로 닫기, ⚙ · 진열도 한 길 · 세 크기
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/patch-screen.cjs    # 패치 기록 단추 — 열고 읽고 닫기
node tests/face-design.cjs              # 종별 얼굴·머리 설계 — 1025종 겹침 규칙·머리 분포와 계열 잇기·새 인물에만 FACE/HAIR 줄·문서=엔진 · 우리 2안(새 판에 그림 없는 종 전부 · 1안과 모든 칸 다름 · 1안 + 2안 겹침 · 그 종의 색 머리색 · 고른 안 · 그린 종 = 새 판) · 의상 디테일(그림 없는 종 1안 · 모든 2안 · 부위 둘 · 2안은 1안과 안 겹침 · 실루엣 줄 바로 뒤 · 문서=엔진 — 2026-11-29)
python3 tools/face-design.py --check  # 같은 규칙을 도구 쪽에서
NODE_PATH=<jsdom·preact 가 든 node_modules> node tests/prompt-appearance-dom.cjs   # 생성기 화면(jsdom) — 외형·입는 법·머리 특징·개방·저장
NODE_PATH=<같은 경로> node tests/source-appearance-dom.cjs                        # 자료 자동 채움·수동 보정·자료 실패
```

`run.html` 은 놀 수 있는 게임이다 — 규칙은 `lib/run.js`(런: 공유 팩 드래프트·AI 여섯·
성격·성장 보정·체력 이어짐·보상)와 `lib/battle.js`(한 판, 성격 `NATURE`)에만 있다.
맡긴 판에서 운용은 스스로 열지 않는다(`managedWith({openInLight:false, openHeatMax:-1})`) —
오버라이드는 사람 것이라 판이 멈춰 묻는다. 그 멈춤도 화면이 엔진의 `can().open` 을 보고
멈추는 것이지 규칙을 따로 셈하는 것이 아니다. 난이도 값(`RUN.DIFF`)은
`tests/run-sim.cjs` 로 잰다: 자동 운용으로 완주율이 성장형·완성형 뽑기 모두 반 언저리,
성장형이 조금 위(성장 보정이 뜻한 바). 한쪽이 죽으면 뽑기가 선택이 아니다.
전투 화면 조각(`lib/battle-ui.js`)은 `battle.html` 과 같이 쓴다.

`battle.html` 은 `lib/battle.js` 의 얼굴이다. 규칙은 엔진에만 있고 화면은 굴리고
보여 주기만 한다 — 판을 되감는 것은 엔진이 `snapshots` 로 박자마다 떠 둔 자리를
읽는 것이지 화면이 다시 계산하는 것이 아니다. 직접 조종도 같다: 화면의 단추는
엔진의 `can()` 이 켜고 끄고, 고른 것은 `reserve()` 로 넘기며, `step()` 이 한 박자를
굴린다. "이 폼으로 갈 수 있나" 를 화면이 따로 셈하면 규칙이 두 곳이 된다.

`dex-forms` 는 자료를 세 벌로 돌린다 — 등록된 그대로, 폼 둘을 지운 것,
연출컷을 한 장 붙인 것. 채워진 자료만으로는 "빈 폼" 쪽을 볼 수가 없어서다.
갈아 끼우기는 `browser-harness` 의 `init` 으로 `fetch` 를 감싸서 한다.

**검사를 고칠 때는 일부러 어겨 실패하는 것을 먼저 본다.** 통과하는데 아무것도
안 보는 검사가 제일 나쁘다.

## 자료

`data/*.json` 은 머리말 `note` 에 **모양을 적어 둔다.** 앞선 저장소에서 레코드
모양을 몰라 배열로 만들었다가 터진 적이 있다.

`data/card.json` 과 `data/group.json` 은 **손으로 고치지 않는다.** 만드는 것은
`tools/fetch-cards.py` 다 — 다시 돌리면 손으로 넣은 것은 날아간다.

```bash
python3 tools/fetch-cards.py --check      # 무엇이 달라지는지만
python3 tools/fetch-cards.py              # 받아서 덮어쓴다
```

PokéAPI 가 제 저장소에 올려 둔 CSV 아홉 장을 받는다. REST API 를 한 마리씩
부르지 않는 까닭은 1,025종이면 호출이 1,025번이기 때문이다. CSV 는 합쳐서 0.5 MB 다.

**카드 이름(`name`)은 그림 파일 이름이다.** `<카드>_<폼>_<화풍>_<성별>.webp` 가
여기서 만들어지므로 한 번 정하면 못 바꾼다 — 바꾸면 이미 올린 그림이 미아가 된다.
그래서 이 도구는 한국어 이름이 비거나 이름이 겹치면 파일을 안 쓰고 선다.

### 기질(2026-12-03) — 네 공방 같은 사본

`data/temper.json`(표) 과 `lib/temper.js`(고르기 · 줄 만들기) 는 **pkm · sam · element · city 네 공방이
글자 하나 다르지 않은 사본**이다. 한 곳에서 고치면 넷 다 같은 글로 덮는다(표는 손으로 고치지 말고
`python3 tools/temper-table.py data/temper.json` 으로 다시 쓴다 — 행은 한 줄씩, 이 도구도 네 공방 같은 사본). 공방마다 다른 것은 캐릭터 기질 `data/temper-cast.json`
(`{ <카드 이름>: { base, second, src } }` — 따로 만든다)과 부르는 자리뿐이다.

- 계획기 `tools/casual-plan.cjs` 의 `temperCuts` 가 컷마다 `temper`(쌍) · `reaction`(행 id · ko · en · lead · gap)을 적고,
  반응의 표정을 `expr` 로 쓴다(장부 「표정은 서로 다르게」 그대로). 기질이 없는 카드는 아무것도 안 적는다.
- 조립부 `lib/prompt-anthro.js` 는 계획의 행 id 를 표에서 다시 지어(주소로 글이 들어오지 않게), 지금 카드 기질과
  맞을 때만 그 행이 대신하는 손 · 시선 · 표정 줄을 빼고 `REACTION:` 한 줄을 넣는다. 사건 컷은 몸만 된 행(손은 사건 줄 몫)이고
  사건 글의 기질 말(표 `strip`)을 뺀다. 자유 장면(sfree · xfree)은 `Temperament:` 한 줄. 세계컷(새 인물)은 base 의 `world.empty`
  행이 기본 자세 줄을 대신하고 턱 줄(「chin neither raised nor tucked」)을 뺀다 — 기질이 있는 카드면 계획 없이도 바뀐다.
- 기질이 없거나 계획에 반응이 없으면 지시문은 글자 하나 안 바뀐다.
- **2판(2026-12-03, 실제 묶음 시험 뒤)**: 행마다 `needs` · `forbid`(컷 꼴 `cutTags` — 앉음 · 누움 · 기댐 · 가까움 · 옆 · 뒤 · 두 손 · 브이 · 사건 바쁨 · 입 · 조용 · 사람 · 장난 친 쪽)로 꼴과 안 맞는 행은 안 고른다, 얼굴만 행(`face`) · 사람 없는 사건 행 · 기분 반전(`gap`) 행을 더해 427행. 시선이 카메라면 camera 상황. 반응은 일상컷의 **70%**(`rate.casual` 0.7, 상황별 덮어쓰기 없음 — 사용자 「70%로 하고 카메라 앞 컷은 늘 안나와도 될 것 같아」), 몫 밖 컷은 `reaction: null` · `reactionWhy: 'rate'` 로 원래 줄 그대로. 한 묶음 안 같은 행 되풀이 없음, 계획 표정은 반응 표정. 반응이 있으면 사건 글 · 장면 메모 · ACTION 「Her face shows …」 의 기분 말과(눈 감는 반응이면) 응시 말도 뺀다. 세계컷 든 것은 `heldKind`(무기 · 도구 · 그릇 · 작은 물건 · 빈손)로 쥐는 법을 고른다.
- **4판(2026-12-03, 다시 그리기 뒤 — 사용자 「그렇게 해줘」)**: 세계컷 쥐는 법은 높이 + 물건이 놓인 꼴(입구가 땅으로 기울었다 · 가슴에 납작 · 어깨에 눕힘)로 적고 몸짓 말(loosely · lightly · as if)은 안 쓴다 — 졸린 그릇은 「dangling at her hip from the slack fingertips of one limp hand, rim tipped toward the ground, its contents about to slop over the edge」, 졸린 도구 · 그릇 · 작은 물건 행엔 「her eyelids drooping half shut」. 쥐는 법이 붙은 세계컷(`TM.worldGrips` — grip 이 있고 빈손 · placed 가 아님)은 든 것 글에서 받침 · 수평 말(표 `strip_prop` — 「… glowing softly beneath it」 · 「balanced on her palm」 · 「held level」 · 「carefully」, `TM.stripProp`)을 빼고, 눈에 기대는 기질(졸린 · 수줍은 · 시크 — 표 `strip_face`)이면 얼굴 줄(표 `strip_face_lines` 로 시작하는 줄)의 어긋나는 눈 말(「eyes fully open」 · 「bright eyes」 · 「fully open with the iris clearly visible, not squinting」 · 「a direct, steady gaze」)을 뺀다(`TM.worldFace`). 일상컷 얼굴 줄은 첨부 그림 얼굴이라 뺄 설계 말이 없다. 이 공방은 빈손이라 받침 말 빼기는 없고 `worldTemper` 가 FACE · IMPRESSION 줄만.
