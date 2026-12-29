# 패치 기록

파일을 고친 쪽이 직접 한 칸 적는다. 규칙은 `AGENTS.md` 의 "5. 고쳤으면 적는다" 에 있다.
집 화면(`index.html`)의 **패치 기록** 단추가 이 파일을 그대로 읽어 보여 준다.

모양은 두 줄이 전부다. 한 칸은 `##` 으로 시작하고 `날짜 · 누가 · 무엇을 바꿨나` 를
가운뎃점으로 나눈다. 그 아래 `-` 줄에 `파일 — 왜/무엇` 을 파일마다 하나씩 적는다.
날짜는 `2026-09-21` 꼴, 누가는 `claude` 또는 `gpt`, 새 칸이 위로 간다.
이 안내글은 첫 `##` 앞이라 화면이 읽지 않는다. `node tests/patch.cjs` 가 모양을 본다.

여기서부터 적기 시작했다. 그 전 것은 `git log` 에 있다.




## 2026-12-29 · gpt · 일상컷 필수 의상 36벌과 공방 체험 세 곳
- data/casual-tree-v2.json — 새 장소에서 일어나는 사건 9개, 소품과 동작 4쌍, 의상과 장소 특징을 동기화했다.
- data/casual-tree.json — 화풍공방 원본에서 필수 세 갈래 옷을 각 12벌씩, 체험 장소 세 곳과 할 일을 동기화했다.

## 2026-12-29 · gpt · 겨울 옷의 노출 단계 유지
- lib/casual-tree-v2.js — winter_wear.covered에 등록된 옷도 선택한 노출 단계와 상황 노출 · 드러내기 · 데니어를 유지한다.

## 2026-12-29 · claude · 필수 갈래 옷 — 겨울 · 연말 역할극 열둘 · 수영복 넷
- data/casual-tree.json · data/casual-tree-v2.json — 사용자 「일상쪽 의상을 변형해서 필수 갈래 의상쪽에 추가할 수 있는지도 검토해줘」 → 「둘 다 넣기」. 화풍공방 공통 표에서 옮긴 역할극 열둘 · 수영복 넷, 크리스마스 파티 옷은 겨울 옷으로(더운 자리 · 더운 철에 안 나온다)
- lib/casual-tree-v2.js — 덮는 옷(표 winter_wear.covered)은 노출 단계를 낮추고 상황 노출을 뺀다. 화면 번호 ?v=wear2
- tests/casual-events.cjs — 민무늬 확인에서 배색 위치 글(대비 테두리)을 무늬로 착각하지 않는다

## 2026-12-29 · claude · 공통 일상컷 1순위 — 직업 체험 장소 · 사건 · 소품
- data/casual-tree.json · data/casual-tree-v2.json — 사용자 「각 공방만의 컷들중에 공통 일상컷으로 만들만한 장면들이 있으면 검토해줘」 → 「main 올리고 1순위도 진행」. 화풍공방 공통 표에서 옮긴 것: 장소 열 · 사건 열(이마 쿵 · 연 · 찻잔 같은 사건과 소품은 이 공방에 원래 있다)
- data/casual-variety.json — 그려 놓으면 같은 곳(보석 세공 · 시계방, 대장간 · 유리 공방, 조향실 · 향초 공방)
- tests/casual-events.cjs — 무늬 글 뒤에 `; ` 도 본다(포인트 한 색 묶음 글이 원래 그 꼴인데 표본에 처음 걸렸다)

## 2026-12-28 · claude · 일상컷 옷 · 꾸밈 · 옷 색 늘리기, 겨울 옷 자리
- data/casual-tree.json · data/casual-tree-v2.json — 사용자 「일상컷 의상이랑 색상등도 더 늘려줘. … 드레스, 털옷,털모자,목도리,귀마개,장갑 등등」. 화풍공방 공통 표에서 옮긴 옷 69 · 꾸밈 42 · 겨울 자리 표(winter_wear)
- lib/casual-tree-v2.js — 겨울 옷 · 겨울 소품은 물가 · 목욕 · 더운 철에 안 붙는다(화풍공방 사본)
- lib/prompt-spec.js — 옷 색 묶음 셋과 구체 색을 더한 casual-colors 블록(화풍공방 shared/sync-casual.cjs 가 쓴다)
- lib/casual-plan.js — 계획기가 겨울 옷을 물가 · 목욕 자리에서 안 고른다
- tests/casual-expand.cjs · tests/prompt-casual-v2.cjs — 구체 색 수 위쪽 한도 뺌
- tests/prompt-pack.cjs · tests/casual-plan-v2.cjs — 여러 색 묶음 줄도 보고, 색 고르기 기대값은 색 표에서 센다
- prompt.html — 바뀐 js 의 캐시 번호 wear1

## 2026-12-22 · claude · 일상컷 — GPT 세션이 지은 장면에서 장소 열 · 사건 열, 피하기 소재 넷
- data/casual-tree.json · data/casual-tree-v2.json — 사용자 「각 공방의 gpt 세션 작업 일상컷 내용을 검토해서, 많이 사용됐거나, 독특한 느낌의 장면이 있으면 우리 일상컷 계획기로 옮기는 안 검토해줘.」 → 「셋 다 진행」. 다섯 공방에서 GPT 가 장소 · 하는 일까지 지은 7,266장면을 우리 표와 견줘, 자주 지었는데 표에 없던 장소 아홉(아침 식탁 창가 · 페리 대합실 · 인형극장 · 푸니쿨라 · 바다 풀 · 음악 감상실 · 식당칸 · 미니 골프 · 조각 공원 — 화풍공방 공통 원본)과 궤도 묶음의 무중력 놀이방, 독특한 장면을 사건 열(gpt_* — 두 손 그림자 다리 · 큰 메아리 · 무빙워크 · 문에 끼인 인형 · 철수한 장터 · 잼 방울 · 선 달걀 · 팝콘 · 꽃 포장지 · 멈춘 회전 벨트)로
- data/casual-variety.json — 비슷한 장소에 케이블카 · 푸니쿨라
- lib/prompt-spec.js — 자유 칸의 「자주 쓴 것 피하기」 에 넷 더(붙잡기 · 옷자락 걸림 · 페리 · 아침 식탁 — 12월 장면의 22 · 11 · 9 · 8%). 이 공방 최근 자유 컷에서 세 번 넘게 나올 때만 실린다

## 2026-12-19 · claude · 방향형 컷 — 뒤쪽 몸 방향은 고정형으로
사용자 「뒤 3/4 방향은 고정형으로 돌리게 고쳐줘」 — 삼국 관우 방향형 다섯 장을 그려 보니 뒤 3/4 을 준 두 장이 모두 앞을 보고 그려졌다(손 · 다리 · 받침을 맡기면 모델이 몸까지 앞으로 돌린다).
- `data/casual-variety.json` — 방향형 설정에 `fixed_rear`: 뒤쪽 몸(뒤 3/4 · 뒷모습)은 고정형.
- `lib/casual-plan.js` — 추천의 몸이 뒤쪽인 컷은 방향형으로 돌리지 않고(손 · 다리 · 받침 줄을 그대로 싣는다), 방향형 컷의 다시 뽑기는 뒤쪽 몸을 고르지 않는다. 이미 짠 계획 · 기록은 그대로.

## 2026-12-19 · claude · 일상컷 반복 줄이기 다섯 단계(신수 · 원소 공방에서 옮김) — 기록 읽기 구멍 · 비슷한 장소 · 자세 꼴 · 쏠림 벌점 · 보조 축 · 방향형 컷 · 장소 조각
- data/casual-variety.json — 사용자 「같은 옵션이 배정되더라도 장면이 다르게 구성되도록 생성룰을 개선」 → 「일전에 신수, 원소공방에 일상컷 반복을 줄이는 5단계 개선안을 도시, 삼국지, 포켓몬에도 적용해줘」. 이 공방 몫 새 표(판 version 1): similar_places(원소 묶음 가운데 이 공방 장소 23 + 포켓몬 세계 · 직업 현장 · 나무열매 짝 15 = 38 묶음) · similar_presets(신수 · 원소와 같은 잣대) · caps(재기 24 묶음 평균 언저리 — 서기 4 · 받침 없음 6 · 눈높이 3 · 카메라 보기 3 · 머리 = 몸 3, 벌점 2) · aux(원소와 같은 축 · 부딪힘) · staging(원소와 같은 고정형 갈래 + 시선 카메라 무게 4) · place_parts(색인 장면 컷 4,645 장의 많이 쓰는 34 곳 + 원소 조각 가운데 장소 글이 같은 14 곳 — 쓰임의 약 35%)
- lib/casual-plan.js — planV2 에 o.variety 가 오면(다시 채우기 빼고) 컷에 vary: 장소 고르기에서 그려 놓으면 같은 곳은 한 묶음에 하나 · 식구 쓴 횟수 반, 몸 고르기에서 같은 자세 꼴 하나(둘째 걸음까지) · 쏠림 벌점, 4f 단계(따로 된 난수 셋) — stagize(방향형 — 장부 조건(몸+머리 두 장 · 짝 · 비교 대상 · 새 값) 안에서 몸 · 머리 · 카메라 · 시선을 고르게, 시선은 값마다 몫을 고르게 · 사건 · 자유 설계 칸은 세지 않음, 카메라 쪽으로 기우는 자세는 카메라 · 시선 그대로) · auxize · partize. 생성기 주소에 vary · staging · placeParts(VARY_FIELDS — V2_FIELDS 는 그대로). 표 없이 부르면(검사 · 화면 · 옛 길) 예전과 같다
- tools/casual-plan.cjs — 표를 읽어 planV2 에 주고 묶음에 vary, 기록 읽기 구멍(readGaps — 장부 자리나 모든 그림 저장소가 기록 꼴 없이 비면 멈춤, 나머지는 알림) · 계획 파일 read(읽은 저장소 · 칸 수)
- lib/prompt-anthro.js · lib/prompt-spec.js · lib/prompt-state.js — 방향형 컷은 받침 · 다리 · 손 줄 대신 MOMENT · STAGING · 소품 「she …」(원소 글 그대로 — 시키지 않은 소품 막는 글 없음) · 기질 반응은 손 좌우 없이, placeParts 면 Place 줄 「core, layout — d1 and d2」. 장면 칸 vary · staging · placeParts 는 넘기되 잠그지 않는다. 옛 계획 264 컷 지시문이 고치기 전 코드와 글자까지 같음
- tools/casual-ledger.py — 기록 · 예약에 vary · staging · placeParts 를 칸이 있을 때만 싣는다(계획기가 보조 축 · 조각의 쓴 횟수를 센다 — 장부 비교 · 도장은 그대로)
- tests/casual-plan-v2.cjs · tests/prompt-casual-v2.cjs — 표(묶음 장소 · 조각 쉼표 · 메아리 · 장소 글), 판이 적힌 다섯 명(장부 check · 같은 곳 · 자세 꼴 · 방향형 대상 · 뒷모습 방향 · 보조 축 부딪힘 · 조각 길이 · 주소), 표 없는 옛 길, readGaps, 방향형 · 조각 지시문 줄
- IMAGE_RULES.md · AGENTS.md — 규칙 한 문단 · 표 자리

## 2026-12-15 · claude · 검사 고르개 — 바꾼 파일에 걸린 검사만(사용자 「검사 비율 줄여줘」)
- tools/check.cjs — 새 도구(화풍공방 `shared/tools/` 사본). `node tools/check.cjs` 한 줄이 바꾼 파일(origin/main 과 견줘 커밋한 것 + 아직 안 한 것)에 걸린 검사만 골라 돌린다. 걸린 파일은 검사 글에 적힌 파일 이름을 따라가 찾고(실제로 읽는 파일과 견줘 놓친 것 없음), 같은 입력으로 이미 통과한 검사는 건너뛰고(`.git/atelier-check.json` — 커밋 안 됨), 무거운 검사는 바뀐 파일의 짝일 때만 돌고 나머지는 「미룸」 으로 이름만 알린다(`--heavy` · `--all` · `--list` · `--why`). 전체 95개 21분(계획기 v2 검사 9분 반 포함) — 트리 표 하나를 바꾸면 70개 20분 → 52개 102초
- tests/check.json — 이 공방 설정: 무거운 검사(10초 넘는 것) 23개와 잰 시간 · 짝(pair) — lib/prompt-*.js → prompt-* · 혼자 안 도는 도우미 — browser-harness.cjs · prompt-dom-harness.cjs · 폴더를 통째로 읽는 검사 — words.cjs(*.html lib/*.js) · workspace-theme.cjs(*.html lib/*.js lib/*.css)
- AGENTS.md — 「검사」 절 머리에 규칙: 검사는 이 한 줄로 일 한 묶음 끝에 한 번, 고치는 중간마다 돌리지 않고 아래 목록을 줄줄이 돌리지 않는다(「바꾼 만큼만」 이 CLAUDE.md 에만 있어 GPT 세션이 읽는 이 문서에는 검사 목록만 있었다)
- CLAUDE.md — 같은 규칙 한 줄

## 2026-12-15 · claude · 검사 손질 — 느린 곳 둘 · 낡은 단언(사용자 「검사 수정 실제로 진행해줘」)
- lib/casual-tree-v2.js — 공용 원본(화풍공방 shared/) 맞춤: `by()` 가 표 배열을 처음 볼 때 열쇠 색인을 지어 둔다(줄 하나 찾을 때마다 배열을 훑던 것 — tests/casual-events.cjs 185초 → 121초). `freeCheck` 의 틀린 것 글은 영어로 — 화면이 싣는 모듈에 한글 문장이 들어가 tests/words.cjs 가 깨져 있었다
- tools/casual-tree-v2.py — `preset_places` 가 소품 · 동작의 장소 목록을 추천마다 한 번만 편다(장소마다 다시 펴고 있었다). `places-all` 출력은 그대로, tests/casual-tree-v2.py 36초 → 3초 · `check` 2초 → 0.3초
- tests/casual-expand.cjs — 새 갈래 옷 수의 위쪽 한도(20벌)를 뺐다. 옷을 더 넣으며(스트리트 21 · 클럽 22) 깨져 있었다 — 모자라지 않은지만 본다

## 2026-12-15 · claude · 자세 모순 고치기 5 — 남은 직업컷 줄 · 시선(C-7)(사용자 「남은것 작업해줘」)
- tests/own-check.cjs — 공용 원본(화풍공방 shared/tests) 맞춤: C-7 시선 규칙을 더했다. 자세 추천 시선이 카메라인데 글이 「watching · surveying · looking over …」, 든 것인데 「watching the …」, 위인데 「looking down」 이면 틀림(하이픈 낱말 「bird-watching」 은 뺀다)
- data/casual-own.json — 시선 어긋난 직업컷 57줄(hip_contra · clasp_low 「looking over …」 → 장면은 남기고 카메라, 다꼬리 손전등 · 사다이사 모래시계는 든 것을 본다)

## 2026-12-15 · claude · 자세 모순 고치기 4 — 쥐는 법(G) · 뒷모습 코스프레 상징 줄 · jog_env 이름(사용자 「추천대로 진행」)
- data/temper.json · lib/temper.js — 공용 원본 동기화: (G) held.placed 에 「over the shoulder · held tightly · clutched tight/close · held close」 — 든 것 글이 손 자리를 정하면 세계컷 기질 쥐는 법을 안 붙인다(삼국 주창 「a heavy guandao carried over the shoulder」 · 원술 「the imperial jade seal held tightly」 — 다른 공방 설계표엔 해당 없음). 원술은 지금 화풍 1안을 그렸고 1안 지시문의 쥐는 법 말이 빠진다 — 사용자 결정, 새로 그릴 때만
- lib/casual-tree-v2.js — 공용 원본 동기화: farSignTail — 뒤쪽 몸(뒤 3/4 · 등) 코스프레 컷의 상징 줄 끝에 「뒤에서 보이는 것으로만(머리 장식 · 등 문장 · 망토 · 메거나 든 것), 앞을 렌즈로 비틀지 않는다」
- lib/prompt-anthro.js — 코스프레 상징 줄에 farSignTail
- data/casual-tree-v2.json — jog_env 한글 이름 「조깅 — 풍경 속 옆모습」 → 「조깅 — 풍경 속 뒷모습, 어깨 너머 돌아보기」(값이 뒤 3/4 + 어깨 너머)
- tests/own-check.cjs — 공용 원본 동기화: jog_env 를 빼던 줄을 없앰
- prompt.html — ?v=pose4

## 2026-12-15 · claude · 자세 모순 고치기 3 — 직업컷 글 · 소품 동작(C-3 · C-4 · C-5) · 재발 방지 검사와 일하는 법(H-1 · H-3 · H-4)(사용자 작업 지시문 「자세-모순-고치기」)
- lib/casual-tree-v2.js · data/casual-tree-v2.json — 공용 원본 동기화: 소품 동작 sig_work(「works with {prop}」 · 손 자리는 직업컷 장면 메모가 정한다, own_only — 직업컷만), useFits 가 own_only 동작은 ownProp 있는 컷만
- data/casual-own.json — (C-4) sig_both → sig_work 69줄, (C-5) tool_fix 인데 드라이버 일이 아닌 줄 45 → sig_work + prop 「the piece in front of her」
- data/casual-tree-v2.json — 추천 한글 이름에 방향 더함(mg_isle 「(뒷모습)」, 어깨 너머 돌아보기 추천 uw_glass_side · sp_balloon · cp_roof_rail · curtain_open_waist · conduct_beat_three 「(어깨 너머 돌아보기)」), kneel_clasp note(열쇠 이름은 옛 뜻)
- tests/own-check.cjs — 새 검사(공용 원본): 직업컷 활동 글 × 자세 추천 · 소품 동작(두 손 모음 · 두 손 · 허리 손 · 무릎 · 앉기 · 웅크림 · 걷기 · 돌아보기 · 도구인데 소품 동작 없음) + 추천 한글 이름의 방향(H-3)
- AGENTS.md — 「자세 · 손 · 직업컷 글을 같이 본다」 절(H-4), CLAUDE.md — 검사는 바꾼 만큼만 목록에 own-check · pose-scan 한 줄
- prompt.html — casual-tree-v2.js ?v=pose3

## 2026-12-15 · claude · 자세 모순 고치기 2 — 뒷모습 상황(D) · 옆모습 카메라 쪽 소품(E) · 이것만 든다 × 반응 물건(F) · 조립 지시문 검사(H-2)(사용자 작업 지시문 「자세-모순-고치기」)
- lib/casual-tree-v2.js — 공용 원본 동기화: (D) situOk — 상황 표 front 줄(앞에서만 보이는 상황)은 뒤쪽 몸(뒤 3/4 · 등) 컷에 안, (E) useFits — 「toward / at the camera」 소품 동작(건배 · 내밀기 · 전단 · 물총 · 의자 돌리기)은 옆모습 컷에 안
- lib/temper.js · data/temper.json — 공용 원본 동기화: (F) tags.gives — 다른 물건을 쥐여 주는 행 · 덧손 25(폰 · 페이스트리 · 물 한 잔 · 수첩 · 동전 · 찻잔 …)은 소품을 든 컷(hold · work)에 안
- lib/prompt-spec.js — 상황 노출 undone · knot · tie_loose · sleeves_up · snow_flurry · dryer_gust 에 front: true
- tests/casual-events.cjs — 틀 + 갈래 사건 3 → 2(열두 명 1 + 1 — 서른여섯 명으론 틀 8 → 10 · 갈래 3 → 3, 무작위 차례 몫)
- prompt.html — ?v=pose2

## 2026-12-15 · claude · 자세 모순 고치기 1 — 기질 반응 방향 · 뒤쪽 몸 손(A · B) · 직업컷 반응 몸만(C-6) · 직업컷 글 맞추기(C-1 · C-2)(사용자 작업 지시문 「자세-모순-고치기」)
- lib/temper.js · data/temper.json — 공용 원본(화풍공방 shared) 동기화, 7판: (A-1) 뒤 3/4 컷에서 반응은 카메라 쪽 팔만 쓴다(nearArm — 공용 rearNear 와 같은 셈, 먼 팔은 몸 뒤로 숨는다) · (A-2 · B) 컷 꼬리표 square · headfront · angled · rear · lookback 과 표 tags.dir_square · dir_look_back · dir_turn 으로 반응 글의 몸 · 고개 방향이 구도 줄과 부딪히는 행을 거른다(뒤 3/4 컷엔 얼굴 행도 안) · (C-6) 직업컷은 반응이 몸 · 얼굴 행만, 덧손 없이. 표본(삼국 1008 · 도시 738장): A-1 22 · 10 → 0, A-2 16 · 9 → 0, B 26 · 18 → 0, 반응 붙는 컷 수 그대로
- lib/prompt-anthro.js — dropSides 에 t.v2
- data/casual-own.json — (C-1) kneel_clasp 8 · ankles_sit 3 손 글을 추천 손에 맞춤, (C-2) pocket_look 42 「a hand on her hip / at her waist」 → 「her free hand tucked in her pocket」, stand_inspect 5 허리 손 말 뺌
- tests/prompt-casual-v2.cjs — dropSides 에 표를 넘긴다
- prompt.html — ?v=pose1

## 2026-12-15 · claude · 새 다리 자세 열 — 공통 v2 자세 · 장소 특징 · 추천(사용자 「새 다리 자세 진행」)
- data/casual-tree-v2.json — 공통 원본(shared/sync-casual.cjs) 동기화: 자세 열 — 한쪽 다리 뒤로 접어 서기 · 징검다리 건너기 · 웅덩이 뛰어넘기 · 해먹에 누워 흔들리기 · 벤치에 누워 한쪽 무릎 세우기 · 빙글 돌기 · 신나서 뛰어오르기 · 달리기 · 얕은 물에서 물 차기 · 앉아 구두 신기(다리가 보이는 무릎 위 · 전신 · 배경 구도만, 해먹 · 벤치는 전신 · 배경만), 장소 특징 stones · hammock · bench · wade(그 공방에 있는 장소에만), 두 팔 균형 손 · 하이힐 신기 손이 새 자세를 받고, 추천 열(달리다 뒤돌아보기 포함). 시험 계획(도시 810 · 삼국 540 · 원소 540 · 신수 1620컷)에서 새 자세 31 · 12 · 10 · 59컷
- tests/casual-events.cjs — 허리 사건은 허리 위만 둬도 된다(3묶음에서 바꾼 sp_tkd_belt · wear_sari_pleats 를 이 검사가 못 받았다), 종 특징 사건 셋에 하나 → 넷에 하나 + 타입 · 특징 합은 캐릭터마다(특징 6 · 타입 7 → 3 · 10, 합 13 그대로 — 서른여섯 명으로 보면 17 → 16), 갈래 사건 하나 이상은 빼고 틀 + 갈래 셋 이상만(열두 명 2 → 0, 서른여섯 명 5 → 3, 틀 8 · 8)
- tests/prompt-casual-v2.cjs — 추천 × 장소 검사가 빠진 추천 이름을 찍는다

## 2026-12-15 · claude · 지시문 검토 5묶음 — 시간 · 날씨 · 재질 · 소품 글 순서(사용자 「응 진행해줘」)
- lib/casual-tree-v2.js — 공용 원본 동기화: propAction(소품 동작 글의 {prop} 자리가 문장 가운데면 소품 글 첫 마디만 넣고 쉼표 · 「 — 」 뒤 꾸밈은 문장 끝에 — 검토 C433), 사건 틀 {her_gift} · {her} 는 소품 글 첫 쉼표 앞까지
- lib/prompt-anthro.js — PROP 줄을 propAction 으로(꾸밈은 문장 끝 — 「…, its brim edge glowing faintly at chest height」 같은 것)
- prompt.html — ?v=audit5

## 2026-12-15 · claude · 지시문 검토 4묶음 — 자유 설계 제출본 분리 · 비율 · 구도 규칙(사용자 「4번 묶음 진행」)
- lib/casual-tree-v2.js — 공용 원본 동기화: freeSubmit(채운 자유 설계 지시문에서 설계 주문 줄 — 머리 · 피할 최근 장면 · 자주 쓴 소품 · 사건 종류 · 사건 거리 · 기질 · 옷 갈래 · 같은 묶음 옷 말고 · 열린 상황 목록 — 을 뺀 제출본), freeCheck(안 채운 줄, Framing 이 Output · FRAME 줄과 다른 비율 · 방향 — 검토 I118)(포켓몬은 자유 설계 칸이 없어 쓰지 않는다)
- prompt.html — ?v=audit4

## 2026-12-15 · claude · 지시문 검토 3묶음 — 구도 범위 + 구도 비율(사용자 「3번 묶음 진행」 · 구도 제안 · 「전신 하나를 줄이고 허리 위를 하나 늘려줘」)
- lib/casual-tree-v2.js — 공용 원본 동기화: 구도 몫 frameQuota · frameAlloc · frameCap(가까이 13 · 허리 22 · 무릎 25 · 전신 25 · 배경 15 — 여덟 장 1 · 2 · 2 · 2 · 1, 열한 장 1 · 2 · 3 · 3 · 2), 발이 안 보이는 구도면 옷 글에서 신발 조각 빼기(fitOutfit), 얼굴 클로즈업엔 팔 한 줄(armText) 없음, 다리가 특징인 옷(미니 · 반바지 · 높은 트임 · 스타킹)은 가까운 컷에 안 고름(코스프레 빼고)
- lib/temper.js — 공용 원본 동기화: 얼굴 클로즈업이면 기질 반응의 팔 줄 없음
- data/casual-tree-v2.json — 허리 · 무릎에서 일어나는 사건(매듭 다시 묶기 · 벨트 · 무릎 위 뜨개 · 고양이 …)은 그 부위가 보이는 구도만, 걷기는 무릎 위 이상 · 한 발 올리기는 허리 위 빼고, 전신 구도 글에 「화면 높이를 크게 채운다」
- lib/casual-plan.js — 후보 점수에 구도 몫(frameAlloc)을 넣어 몫을 넘는 구도는 뒤로(하반신이 보이는 구도 58% → 72%)
- lib/prompt-anthro.js - 조립부 — Outfit 줄에 fitO(발이 안 보이는 구도면 신발 조각 빼기 — 직업컷 · 코스프레 원문은 그대로), 얼굴 클로즈업이면 팔꿈치 꼬리 없음
- tests/prompt-casual-v2.cjs — 기질 팔 줄 검사는 얼굴 클로즈업 빼고
- prompt.html — ?v=audit3

## 2026-12-15 · claude · 지시문 검토 2묶음 — 눈 · 손 · 기질 반응(사용자 「2번 묶음 진행」)
- lib/temper.js · data/temper.json — 화풍공방 공용 원본(shared)에서 동기화: 「her own thing(s)」 반응은 소품을 들거나 쓰는 컷만, 장면 메모가 손을 말하면 손을 대신하지 않음, 물건을 머리에 얹는 반응은 두 손 찬 컷 금지(검토 P044 · P001 — 직업컷 20,500 재현: P044 꼴 397→0, P001 꼴 509→0)
- data/casual-tree-v2.json — 눈 감은 사건 셋(book_doze · x_boulder_bask · x_strap_doze) 표정 후보에서 눈 뜬 calm 빼기(book_doze 는 soft_smile 더함)

## 2026-12-15 · claude · 지시문 검토 1묶음 — 작은 확실한 수정(사용자 「1번부터 시작」)
- lib/prompt-spec.js · lib/prompt-anthro.js — 크롭 줄 끝 「Both shoulders and upper arms show…」 를 casualCropArms 로 떼어 가슴 위 · 허리 위만(얼굴 클로즈업 「어깨 아래는 안 보인다」 와 107/107 부딪혔다 — 검토 P005)
- lib/prompt-spec.js — 일상컷 화풍 글(CASUAL_STYLE_CORES) 「FACE line below」 → 「FACE line」(일상컷은 FACE 가 STYLE 위 — 검토 610건, 세계컷은 그대로)
- lib/prompt-spec.js — 상황 knot · waist_tied 는 허리 위 이상 구도만(frames), waist_tied 의 옷 조건에서 coat · parka · trench 빼기(검토 S008 — 코트 입은 채 허리에도 묶음)
- data/casual-tree-v2.json — 손 hip 글 「rests on her hip」 → 「rests at her waist, elbow out」(허리 위 컷의 「골반은 화면 밖」 과 부딪혔다)
- tools/guard-check.cjs — 새 칸 casualCropArms 를 일상컷 칸(open)에
- prompt.html — prompt-spec.js · prompt-anthro.js ?v=audit1

## 2026-12-14 · claude · 동물 무늬 · 가죽 · 페이크 퍼 옷 열일곱(사용자 「레오파드 가죽이랑 털옷 넣어줘. 비슷한 계열 옷 더 넣어도 좋을거 같은데」)
- data/casual-tree.json · data/casual-tree-v2.json — 화풍공방 공통 원본 동기화(레오파드 아홉 · 지브라 · 파이톤 · 스네이크 · 크록 · 타이거 · 카우 · 화이트 폭스 · 밍크 — 털은 faux-fur, start_median)

## 2026-12-14 · gpt · 게임과 애니·만화 코스튬 921명 추가
- data/game-cosplay.json — 붕괴 두 작품·명조·니케·젠레스 존 제로·페그오·원신 400명을 포함해 561명 추가(472 → 1,033명). 주인공 고정 6작품은 이전 기록과 의상 문구를 보존하도록 추가 인물을 코스튬 전용 목록으로 분리했다.
- data/anime-cosplay.json — 메구밍을 포함한 코노스바 14명·DC 55명·마블 85명 등 360명 추가(203 → 563명). 두 작품의 기존 키를 유지하고 표시 이름을 영화에서 전체 시리즈로 넓혔다.

## 2026-12-14 · claude · 코스튬 고르기 캐릭터 위주(사용자 「케릭터 위주로 변경해줘」)
- lib/game-cosplay.js — pickCosplayBase 가 게임마다 후보 하나를 지어 cosplayWeight(제곱근)로 고르던 것을 캐릭터 후보 한 줄로: 안 입은 캐릭터 가운데 여자 2 · 남자 1, 다 입었으면 덜 입은 캐릭터(2회차로 넘긴 게임 opts.full 은 입은 캐릭터만). 재단은 고른 캐릭터에만 chooseCut. cosplayWeight 뺌
- data/game-cosplay.json — 게임공방 원본 사본(주인공 female)
- tests/casual-plan-v2.cjs — 무게 고르기 검사를 캐릭터 위주로
- prompt.html — game-cosplay.js ?v=charfirst1

## 2026-12-14 · claude · 공통 옷 11 · 장소 4 · 자세 · 세계 원단 · 배색 위치(사용자 xlsx 검토 「응 순서대로 진행해줘」 2번)
- data/casual-tree.json · data/casual-tree-v2.json — 화풍공방 공통 원본 동기화(장소 4 · 옷 11 · 자세 · 손 · 추천 · start_median), 배색 위치 축(세계가 없어 세계 원단은 안 넣음)
- lib/casual-tree-v2.js — 공용 모듈 사본
- tests/casual-plan.cjs — 한 색 고르기 쏠림 한도 3×최소+2 → +3(아이보리는 자유로 안 뽑혀 최소가 0 — 새 옷 열하나로 한 색 컷이 22→26 이 되어 한 칸 넘침)
- prompt.html — casual-tree-v2.js ?v=wfab1

## 2026-12-13 · claude · 공방 공통 일상컷 장소 16 · 옷 20 넣기
- data/casual-tree.json — 공통 장소 16(라벤더 들판 · 벚꽃 길 · 은행나무 길 · 과수원 · 포도밭 · 등대 절벽 · 항구 잔교 · 갯바위 · 도예 공방 · 피아노 연습실 · 레코드 가게 · 빈티지 옷가게 · 옥상 영화관 · 천문관 · 와인 셀러 · 향초 공방)을 같은 묶음 뒤에, 하는 일 places 에 그 장소, 옷 갈래 끝에 공통 옷(작업복 · 실내복 · 평상복 — 비옷 둘 · 계절 넷). 사용자 「공통 배경이랑 의상도 다른 공방에 넣어줘」. 원본은 화풍공방 shared/data/casual-common.json, node shared/sync-casual.cjs 가 쓴다 — 손으로 고치지 않는다
- data/casual-tree-v2.json — 그 장소의 장소 특징(places), 옷의 손 · 활동 특징(outfit_features.add)
- tests/casual-own.cjs — 럭키 계획에 앞서 예약한 잠만보 컷(장부 view)을 비교 대상으로 넘긴다(계획기 solve 와 같은 길 — 전엔 비교 대상 없이 짜고 장부 겹침에 운으로 맞췄는데 40번 안에 안 맞았다)

## 2026-12-13 · gpt · 테라파고스 전용 직업컷 자세 수정
- data/casual-own.json — 테라리움을 한 손에 들고 다른 손을 허리에 두는 설명에 맞춰 pocket_look을 stand_hold_full로 변경. 앞치마 의상에서 주머니 자세가 유효하지 않던 문제를 해결.

## 2026-12-09 · claude · 일상컷 운동복 · 운동 장소 · 운동 동작 · 운동 중 상황 · 귀여운 포즈(도시 공방과 같이)
- data/casual-tree.json — 운동복 11(태권도 · 크롭 도복 · 검도복 · 유도복 · 주짓수 도복 · 레슬링 싱글렛 · 사이클 스킨슈트 · 헬스 크롭 · 스트링어 · 체조 · 리듬체조 레오타드) · 운동 장소 6(도장 · 검도장 · 레슬링장 · 웨이트장 · 체조장 · 벨로드롬)
- data/casual-tree-v2.json — 장소 특징 7 · 운동 자세 12 · 손 2 · 운동 추천 14 · 운동 중 상황 19 · 귀여운 추천 10(입술 내밀기 눈 뜨고 · 감고 · 볼 콕 · 한 손 하트 · 양손 하트 · 머리 위 하트 · 꽃받침 · 고양이 손) · 표정 pout · pout_kiss · outfit_features.venue(양머리 규칙은 표에만 — 이 공방 일상컷엔 머리 연출이 없다)
- lib/prompt-spec.js — 표정 pout · pout_kiss 글
- lib/casual-plan.js — planV2 운동 컷: 묶음마다 SPORT_RATE(0.5)로 마지막 자유 칸을 운동 자세가 열리는 곳 · 운동복으로, 몸은 그 운동 추천 먼저, 사건은 그 운동의 상황 먼저. 운동 장비 옷은 그 운동 자세가 열리는 곳에서만. 입술 내밀기 표정은 그 추천에서만(exprPool)
- tools/casual-plan.cjs — 입술 내밀기 컷은 기질 반응 대신 표정 줄 그대로
- tools/casual-tree-v2.py — 자세 outfit 에 act_* 허용, outfit_features.venue 검사
- data/casual-tree-v2.json — 초크 구름 사건은 헬스(sp_lift_chalk · act_lift) · 체조(sp_gym_chalk · act_gymn) 둘로 — 옷 조건은 옷 하나가 다 가져야 열린다

## 2026-12-09 · claude · 즐겨찾기 removeMany · restore — 공방 모음의 골라서 빼기

- lib/favorites.js — 화풍공방 shared 원본에서 맞춤(sync.cjs). 여러 칸을 한 번에 빼고(한 번 읽고 한 번 쓴다 · 사건 한 번) 되돌리는 removeMany · restore 를 더했다. 허브 favorites.html 「골라서 빼기」 가 쓴다 — 공방 도감 동작은 그대로

## 2026-12-09 · claude · 가슴 재단 메카 줄 다듬기 — 가슴 창은 창 자리만 바꾼다

- 왜 — 사용자 「응 메카 줄 다듬어줘」. 「…no cleavage line framed by the chest plates」 · 「open by design only at the top cut short…」 처럼 어색하게 이어졌다.
- lib/prompt-spec.js — CHEST 에 window(가슴 창 자리 명사구 — 언더붑 「an underbust opening, …」 · 사이드붑 「side openings from the underarm, …」).
- lib/prompt-anthro.js — chestCut 이 「a deep neckline window with cleavage」 를 window 글로 — 「open by design only at bare shoulders …, and side openings from the underarm, …」 처럼 「only at」 뒤에 명사구로 이어진다. 그 밖엔 꼬리 「framed by …」 · 「and …」 를 쉼표로(다섯 공방 같은 규칙).
- tests/face-design.cjs · tests/prompt-screen.cjs — 기대 글 · 바뀐 노출 줄에 en 이나 window.

## 2026-12-09 · claude · 일상컷 옷에 언더붑 · 사이드붑 아홉 벌

- 왜 — 사용자 「세계컷, 일상컷 공통 의상중에 언더붑이나 사이드붑의상도 있음 좋겠는데」 → 범위 「모든 공방」. 신수 · 도시 · 삼국 · 원소 · 포켓몬 다섯 공방에 같은 옷을 넣었다.
- data/casual-tree.json — 수영복 언더붑 컷 비키니(cutout) · 사이드붑 트라이앵글 비키니(bikini), 클럽 · 파티 언더붑 컷아웃 크롭 + 새틴 미니 · 사이드 오픈 홀터 미니, 화보 쿠튀르 사이드 오픈 칼럼 가운 · 언더붑 조형 뷔스티에 + 롱스커트, 스트리트 언더붑 크롭 티 + 카고, 운동복 사이드 트임 머슬 탱크, 홈웨어 깊은 암홀 박스 탱크. 모두 start_median(쓴 옷 가운데 값에서 시작 — 한꺼번에 쏠리지 않게).
- data/casual-tree-v2.json — outfit_features: 두 비키니는 cleavage(가슴 사이 소품 동작) 빼기, 홀터 미니는 strap 더하기.

## 2026-12-09 · claude · 세계컷 가슴 재단 — 설계마다 언더붑 · 사이드붑(비면 지금 그대로)
- 왜 — 사용자 「세계컷, 일상컷 공통 의상중에 언더붑이나 사이드붑의상도 있음 좋겠는데」 → 「모든 공방」. 공방 공통 규칙(글 · 바꾸는 법 · 나누기)대로 이 공방 세계컷(① 경장, 우리 1안 · 2안) 몫. 일상컷 옷 목록(data/casual-tree*.json)은 다른 손이 다섯 공방에 같이 넣는다 — 여기선 안 건드렸다.
- lib/prompt-spec.js — CHEST(underboob 언더붑 · sideboob 사이드붑, 영어 글은 다섯 공방이 같다). tools/guard-check.cjs protect 에도 CHEST.
- lib/prompt-anthro.js — chestCut(글, 값): 쉼표 · 세미콜론 · 「 — 」 마디 가운데 (natural )cleavage 가 든 첫 마디를 CHEST 글로, 낱말 뒤 꼬리는 살린다(cleavage 없으면 그대로). 이 공방 노출 줄은 메카 노출(네 곳 가운데 두 곳)이라 가슴 창(chest) 마디에만 건다 — mechaExposureCut(from · text · swapped). 다른 줄 · 가슴 창 없는 종은 글자 그대로. GPT 설계 주문의 「Exposure (fixed — ours)」 는 우리 지시문 줄을 그대로 옮기니 바뀐 글이 간다.
- lib/prompt-state.js — designOf 2안: alt.chest 만 쓴다(비면 1안 값을 물려받지 않고 cleavage).
- data/face-design.json — 1안 chest · 2안 alt.chest(다른 설계 칸과 같은 자리). tools/face-design.py chest 로 나눴다: 가슴 창이 열린 설계 1,052 안을 번호 · 안 차례로 세며 다섯에 하나 underboob · 하나 sideboob(잠근 설계도 세기만 — 그림이 늘어도 다른 값이 안 바뀐다). 그림 있는 설계(1안 — 경장 ① 등록 종, 2안 — 새 판에 그린 종 · 고른 안 2) 440 안은 그대로. underboob 120(1안 26 · 2안 94) · sideboob 122(1안 27 · 2안 95) — 나눈 사이 자동 등록이 텅구리 2안을 고른 안으로 적어(그 그림은 가슴 재단 전 지시문) 텅구리 2안은 손으로 비웠다. 같은 종 두 안이 같은 값 없음 · 낱말 상한(prompt-sections 1200/800 · face-design 1안 700)을 넘는 것 없음.
- tools/face-design.py — chest 명령 · check_chest(값은 CHEST 열쇠 · 노출 줄에 cleavage 마디가 있어 정말 바뀌나 · 두 안 같은 값 아님) — --check 에 들어간다.
- lib/prompt-ui.js · lib/words.js — 설계 칸에 「가슴 재단 · 언더붑/사이드붑」 한 줄(값이 있을 때만). prompt.html 다섯 스크립트 ?v=chest1.
- tests/face-design.cjs — 8-2 가슴 재단(chestCut 낱낱 · 전 종 두 안 · 끄면 없음 · GPT 주문 노출 · 도구 검사가 틀린 값 · 닫힌 가슴 창 · 같은 값을 건다). 가슴 재단을 받은 뒤 그려진 설계는 그 값이 맞으니 「그림 있는 설계는 비었나」 는 검사에서 안 본다 — 나누는 도구가 잠근다.
- tests/prompt-screen.cjs — 2안에 가슴 재단이 있는 종: 1안엔 줄 없음 · 2안을 고르면 「가슴 재단 · …」 한 줄과 노출 줄 CHEST 글.
- 검사: face-design(8-2 까지 통과 — 9 「고오스 그린 종 · 고른 안 2 는 2안 갑옷색을 안 받는다」 는 바꾸기 전에도 실패, 자동 등록으로 새 판에 그린 종이 갑옷색을 쥔 채) · prompt-sections · prompt-engine · prompt-pack · prompt-screen(ESM_DIR Preact 사본) · guard · words · patch 통과. concept-mecha-screen 은 바꾸기 전에도 「두 타입 = lines · 오라는 비행」 에서 실패.

## 2026-12-07 · claude · 종 특징 사건 몫 — 첫 캐릭터 사건도 종 특징 쪽으로 조금
- 왜 — 사용자 「포켓몬 casual-events도 고쳐줘」. tests/casual-events.cjs 「종 특징 사건이 캐릭터 셋에 하나는 — 3」(5191583 부터). 커밋마다 돌려 보면 9fecdf3 · c8f0109 통과, f723033 은 타입 쪽(5)에서, 5191583 은 특징 쪽(3)에서 실패 — 열두 명 견본이 기준에 걸쳐 난수 흐름만 바뀌어도 뒤집혔다. 36 명 견본으로 세면 종 특징 사건 12 / 36(딱 셋에 하나) · 타입 32: 타입 사건 줄(72)이 종 특징 사건 줄(37)의 두 배라 쓰임만으로 고르면 종 특징이 적고, 「둘째 장은 종 특징 쪽으로」 는 캐릭터 사건이 둘인 묶음(열둘에 하나)에서만 듦
- lib/casual-plan.js — 사건 고르기 점수에 첫 캐릭터 사건도 종 특징 사건을 0.25 먼저. 36 명 견본 0 · 0.25 · 0.5 · 0.75 → 특징 12 · 17 · 20 · 22 / 타입 32 · 26 · 25 · 23 — 0.25(둘 다 기준에 여유). prompt.html casual-plan.js ?v=traitfirst1
- tests/casual-events.cjs — 무늬 단언이 여러 색 묶음(2026-12-07) 줄 꼴 「<색들> with <무늬>, <묶음 글> — 」 도 받게(앞 단언에 가려 있던 것)
- 검사: casual-events(타입 10 · 특징 6) · casual-plan · casual-plan-v2 · prompt-pack 통과. casual-plan-screen · prompt-pack-screen 은 esm.sh 가 막힌 곳에서 ESM_DIR(Preact 사본) 없이 돌려 시간 초과 — 바꾸기 전도 같고, ESM_DIR 을 주면 둘 다 통과

## 2026-12-07 · claude · 깨진 검사 넷 + DOM 검사 — 코스튬 의상 후보 꼴 따라가기 · 덧손 되풀이 · --own 기질 앞 컷
- 왜 — prompt-pack · prompt-casual-v2 · casual-plan · casual-own 이 c8f0109(코스튬 재단 ↔ 실제 의상 후보) 뒤로 실패(f723033 에서는 통과, fb455c1 · 5191583 에서 실패 — prompt-pack 은 fb455c1 에서 앞 단언, 5191583 뒤로 483줄). 둘은 검사가 새 꼴을 못 따라온 것, 둘은 c8f0109 가 바꾼 트리로 씨앗이 달라져 드러난 코드 구멍.
- tests/prompt-pack.cjs — assigned 칸은 이제 cosplay.outfit 을 실어 text.variant(「<캐릭터> from Overwatch, reinterpreted as <후보>; …」)를 쓴다. 옷 칸 = outfit.key, Outfit 줄 = cosplayText 그대로를 본다.
- tests/casual-plan.cjs — 버전1 코스프레 컷의 옷 칸은 gc_<재단> 이 아니라 의상 후보 열쇠(gc_<재단>__<후보>): item = outfit.key = itemOf, cutOfItem(item) = cosplay.cut.
- lib/temper.js — 덧손(둘째 기질 accent, 기질마다 한 줄)이 한 묶음에 두 번 붙던 것(묶음 열에 하나 꼴 — 300 묶음 시험에서 35)을 막는다. 「한 묶음 안 같은 행 되풀이 없음」 규칙대로 이미 쓴 덧손이면 안 붙인다. 씨앗 차례(R())는 그대로라 다른 고르기는 안 바뀐다. prompt.html ?v=accentonce1. **sam · element · city 사본은 아직 옛 글** — 다른 세션이 그 공방에서 작업 중(element 는 prompt.html 을 stage 해 둠)이라 건드리지 않았다. 이 파일을 그대로 복사하고 ?v=accentonce1 로 올리면 된다(새 사본으로 세 공방 casual-events · 원소 prompt-temper 를 돌려 통과를 확인해 뒀다).
- tools/casual-plan.cjs — --own(90번 한 장)이 기질 반응을 고를 때 등록된 묶음 컷을 앞 컷으로 넘긴다(묶음과 같이 정한 90번과 같게 — 묶음이 쓴 행 · 표정을 피함). 전에는 빈 목록이라 표정(relieved)이 달라졌다.
- tests/prompt-casual-dom.cjs(jsdom 24.1.3 · preact 10.24.3 을 NODE_PATH 로) — 한 명 줄은 figureCasual(2026-11-23), 게임을 안 고른 코스프레 칸은 상황도 막힘(생성기 · 조립부가 같은 조건 — f723033 에서 뒤집힌 단언을 되돌림), 재단 옷 칸은 gc_leotard__dance_leotard · variant 글.
- 대조 — 그림 저장소 기록 10,590장(일상 7,094 · 반응 있는 238)의 storage 로 다시 지은 지시문, 예약 계획 6,122컷의 지시문 — 바꾸기 전(5191583) 코드와 바뀜 0.
- 검사: prompt-pack · prompt-casual-v2 · casual-plan · casual-own · prompt-casual-dom · patch 통과. tests/casual-events.cjs 는 바꾸기 전(5191583)에도 「종 특징 사건이 캐릭터 셋에 하나는 — 3」 에서 실패 — 이번 일과 따로.

## 2026-12-07 · claude · 일상컷 여러 색 조합 — 투톤 · 톤온톤 · 포인트 · 컬러 블록
- 왜 — 사용자 「일상컷에 단색 의상이 많은데 이걸 여러 색상을 조합하는 것도 검토해줘」 → 「응 진행해줘」. 새로 짜는 계획에서 옷 색 붙는 컷의 절반쯤이 여러 색이 되게(공통 명세 2판 — 무게 대신 한 묶음 안 반반). 그린 기록 · 있는 계획은 그대로.
- lib/prompt-spec.js OUTFIT_COLORS — 끝에 여러 색 묶음 넷(twotone 8 · tonal 6 · pop 7 · block 5 shade, multi: true, words 빈 목록, line). shade 에 hues(든 색 갈래 전부, 첫 갈래 = hue). 이 공방은 무늬 묶음이 없다(무늬는 옷 꾸밈 축 — 그대로). 기존 묶음 · shade 글은 한 글자도 안 바꿨다.
- lib/prompt-anthro.js — colorLine: 묶음 line 이 있으면 「Outfit colours: 」 뒤가 그 글(앞 「 — 」 뗌, {color} = shade en + 무늬). outfitShade: shade 없는 장면의 머리 갈래 피하기를 hues 로, 여러 색 묶음은 색 고정 옷(옷 이름에 색 낱말)이면 줄 없음 · 묶음 글을 {color} 에 넣는 길 없음(늘 shade — 없으면 카드 | 세계 | 번호 해시).
- lib/casual-plan.js — chooseColors: 한 묶음 안 여러 색 · 한 색 반반(적은 쪽, 같으면 난수), 그 쪽 안은 지금 규칙(안 쓴 것 · 최근 덜 쓴 것). balanceMulti(새): 옷 자유 · 갈래 자유 컷이 색을 비운 뒤 차이가 둘 이상이면 한 컷을 적은 쪽으로(따로 씨앗 multi|…). chooseShades: 머리 갈래 · 한 계획 안 같은 갈래 피하기를 hues 로, 여러 색 묶음은 막히면 묶음을 안 바꾸고 그 단계만 건너뜀, 한 색 묶음이 막혀 바꿀 때는 한 색 묶음으로.
- tools/prompt-pack.cjs colorCheck — 낱말이 없는 묶음(여러 색)은 옷 직접 쓰기 낱말 검사를 안 한다. prompt.html ?v=multicolor1(prompt-spec · prompt-anthro · casual-plan).
- 잰 값(그림 · 파일 없이 메모리에서 200명 planV2, 기록 쌓으며) — 옷 색 붙은 컷 1200 중 여러 색 598 = 49.8%, 짜는 순서 4등분 50.0 · 49.7 · 50.0 · 49.7%, 한 묶음 33 ~ 50%(99% 가 35 ~ 65%), 머리 갈래 든 shade 0. 반반 다시 맞추기 전엔 전체 49.7% 지만 한 묶음 17 ~ 83% 로 쏠렸다.
- 대조 — 그림 저장소 일상컷 기록 7,600여 장의 storage 로 다시 지은 지시문 · 옛 묶음 shade 없는 장면 해시 길(1025종 × 16묶음 × 3컷)이 바꾸기 전 코드와 바뀜 0.
- tests/prompt-casual-v2.cjs(여러 색 줄 · hues · 같은 말 두 번 없음 · 머리 갈래 피함 · 색 고정 옷 줄 없음) · tests/casual-plan-v2.cjs(반반 · 한 색 hue 겹침 없음 · 분홍 머리 hues) · tests/casual-plan.cjs(쪽마다 고르게 · 비율 35~65%). 검사: casual-plan-v2 · prompt-engine · prompt-casual · casual-index · casual-expand · guard · prompt-snapshot 통과. prompt-casual-v2 · casual-plan · casual-own 은 바꾸기 전과 같은 자리에서 실패(표정 반응 행 · 버전1 코스프레 · 같은 세션 같은 컷 — 색과 무관, 색 단언은 그 앞에서 통과), prompt-pack 은 바꾸기 전 실패(코스프레 1회차) 자리를 지나 뒤 코스프레 assigned 단언에서 실패(씨앗 따라 사건 컷이 걸림 — 색 없음 컷), prompt-casual-dom 은 jsdom 없어 전과 같이 못 돈다.

## 2026-12-07 · claude · 2안 갑옷색 — 덧색이 묻히는 자리 고침
- 왜 — fb94129 검토: 덧색 hue 가 나머지 색과 같다 44종 · 덧색이 금속 갈래와 같다 33종(pale gold + yellow 같은) · 덧색 hue 를 못 읽어 계열 피하기가 안 됐다 42종(sandy ochre · tan · beige — 텅구리 갈색 계열에 sandy ochre).
- lib/prompt-spec.js PALETTE_ALT — metals[].hue(금 · 놋쇠 yellow, 로즈골드 pink, 구리 orange, 청동 brown, 은 · 크롬 · 백금 · 건메탈 grey, 흑강 black) · accentHues(tan · beige · ochre · khaki · sand → brown, maroon → red — 나머지 색 · 머리색을 견줄 때만, 머리 hue 표 HAIR_HUES 는 그대로라 머리 쪽은 안 흔들린다) · 글 틀의 덧색 조각 accent(덧색이 없으면 빈 글).
- tools/face-design.py — 덧색은 HAIR_HUES 로 읽히는 낱말만, hue 가 계열 · 2안 머리색 · 나머지 색 · 금속 갈래와 다르게(pal_acc_bad — 고르기 · check_palette 같은 손). 어느 덧색도 묻히는 종(색이 다 무채색 — 철화구야 · 배우르 · 퍼퓨돈 · 두리쥐)은 덧색 없이(accent '' — 검사는 묻히지 않는 덧색이 있으면 건다). lib/prompt-anthro.js paletteAlt 가 덧색 '' 를 읽는다.
- 나머지 색 안 같은 hue(cream/white · green/dark green — 49종)는 그대로 둔다: 나머지 색은 1안 색 낱말을 차례 그대로 옮긴 것이라 원작 무늬 구분(흰 바탕 · 크림 배)을 줄이면 1안이 가진 정보가 2안에서 빠지고, 덧색은 이제 그 hue 와 늘 다르니 묻히지 않는다.
- palette --redo(그린 종 91 건너뜀 그대로) — 2안 갑옷색 934종 가운데 240종의 Colours 줄이 바뀜(옛 판 그림만 158 · 그림 없음 82). 대조: 그림 있는 737종 1안 · 새 판에 그린 91종 2안 · 일상 · GPT · 폼 바뀜 0, 기본 화풍 1025종 글을 줄마다 견줘 바뀐 줄은 2안 Colours 뿐.
- 검토 스크립트(S.HAIR_HUES) 기준 남은 수 — 덧색 = 나머지 hue 0 · 덧색 = 금속 갈래 0 · 덧색 = 주색 0 · hue 못 읽음 4(덧색 없음 '' 인 위 네 종).
- tests/face-design.cjs — 덧색 묻힘 세 규칙 · 금속 갈래 표 · accentHues, 망가뜨린 표 셋(나머지 색과 같은 hue · 금 금속에 golden yellow · sandy ochre)을 도구 검사가 건다. prompt.html ?v=palalt2. 검사: face-design(+ --check 문제 0) · prompt-engine · prompt-sections · source-appearance · words · guard · patch 통과.

## 2026-12-07 · claude · 메카 실루엣 39 · 2안 갑옷색 짜임
- 왜 — 사용자 「실루엣을 많이 늘려줘」 · 「세계컷 설계 1,2 안의 색상 구성을 다르게 해줘. 삼국공방처럼」 → 「같은 계열 안에서 바꾸기」. 앞서 넣은 의상 구조 · 마감 문장은 그림에서 거의 안 보여 되돌렸으니, 전신 크기에서 읽히는 큰 외곽과 색 짜임으로 차이를 낸다.
- data/concept-mecha.json — 큰 실루엣 열둘 더(27 → 39, added 2026-12-07): 종 후프 치마 bell_hoop · 인어 꼬리치마 fishtail_skirt · 끌리는 자락 gown_train · 높은 깃 칼라 tall_collar · 장갑 후드 hood_cowl · 긴 소매판 furisode_sleeves · 등지느러미 볏 dorsal_fins · 갑주 휘장 tabard_panels · 나선 띠 spiral_bands · 결정 돌기 crystal_shards · 골반 포드 hip_pods · 장갑 머플러 scarf_plates. 타입 추천 여섯 → 여덟(끝에 둘씩, 실루엣마다 세 타입), 맞지 않는 부품 not_with, 2안 잠금 lock.alt_types_n 6 · alt_before.
- tools/prompt-pack.cjs — altMecha: 새 판에 그린 종(91)은 넓히기 전 추천 여섯 · 실루엣 스물일곱에서만(2안 글 그대로).
- lib/prompt-spec.js — PALETTE_ALT(2안 갑옷색 어휘 — 계열 열 hue 마다 shade 여섯 · 금속 열하나(어울리는 계열) · 무채색 덧색 넷 · 글 틀). 삼국 공방 PALETTE(계열 · shade · 금속 · 덧색)의 포켓몬 판. tools/guard-check.cjs SEGMENTED protect 에 더함.
- lib/prompt-anthro.js — paletteAlt(한 손): 2안 설계에 palette 가 있으면 PALETTE(Colours) 줄을 「mostly <shade>, with <나머지> as secondary colours, <금속> trim and a touch of <덧색>」 로, 아니면 1안 줄 그대로. lib/prompt-state.js designOf 가 alt.palette 를 싣는다.
- tools/face-design.py — palette 명령 · check_palette · 문서 렌더(2안 「갑옷색」 칸 · Colours 줄). 계열 = 메인 hue(도감 색), 주색 shade 는 1안 색 낱말이 아니고 같은 hue 면 밝기를 바꾸고, 1안 첫 색이 다른 hue 면 둘째 색으로 내린다. 덧색은 그 종의 색 · 타입색 · 무채색 결 가운데 계열 · 2안 머리색 hue · 1안 첫 색 · 금속 낱말이 아닌 것. 계열 안 (주색, 금속, 덧색) 짝 겹침 없음 · 같은 진화 계열 (주색, 금속) 되도록 다름.
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 2안 갑옷색 934종(새 판에 안 그린 2안 전부). 그린 종 91(고른 안 2 인 15종 포함)은 건너뜀. 1안엔 없다.
- 대조(tools/prompt-snapshot.cjs, 화풍 여덟) — 그림 있는 737종 1안 글자 그대로(바뀜 0) · 새 판에 그린 91종 2안 그대로(바뀜 0) · 일상컷 견본 바뀜 0. 바뀐 것: 안 그린 1안 187종(실루엣) · 2안 934종(갑옷색 · 실루엣) · GPT 주문(추천 목록). 새 실루엣은 그림 없는 1안 288 가운데 77종 · 2안 934 가운데 254종.
- 예: 귀뚤뚜기 1안 「Colours: pale yellow, black, dark red.」 → 2안 「Colours: mostly bright scarlet red, with pale yellow as a secondary colour, bronze trim and a touch of black.」
- tests/concept-mecha.cjs · tests/face-design.cjs — 실루엣 39 · 추천 여덟 · 2안 잠금 견주기, 2안 갑옷색 규칙 · 1안 Colours 그대로 · 문서=엔진. prompt.html 스크립트 ?v=palalt1. AGENTS.md · IMAGE_RULES.md · docs/CONCEPT_MECHA.md · design-expand 스킬에 한 줄씩.
- 검사 — concept-mecha · face-design(+ face-design.py --check 문제 0) · prompt-sections · prompt-engine · prompt-action · source-appearance · words · guard · patch 통과. prompt-pack 은 전부터 깨진 코스프레 칸 단언(456줄)에서 같은 자리로 멈춘다(2안 실루엣 단언은 그 앞에서 통과). 못 한 것 — 브라우저 검사(concept-mecha-screen · prompt-screen)는 이 환경에서 안 돌렸다.

## 2026-12-07 · claude · 세계 의상 변형 · 일상컷 의상 꾸밈 되돌림

- lib/prompt-anthro.js · lib/prompt-ui.js · tools/prompt-pack.cjs · prompt.html · IMAGE_RULES.md · tests/world-wardrobe-screen.cjs — 세계 의상 변형 빼기, data/casual-tree-v2.json · lib/casual-tree-v2.js · lib/casual-plan.js · tests/outfit-variations-screen.cjs · casual-expand — 옛 꾸밈으로
- 왜 — 사용자 「일상컷, 세계컷 다 되돌리고」. 시험 그림(공방 화풍 · 2.6)에서 마감 문구가 그림에 안 드러나고, 새 꾸밈이 옛 꾸밈(outfit_style — 소재 · 입은 모양 · 핏 · 겹쳐 입기 · 장신구 · 무늬)을 밀어내 새 계획에 안 쓰였다. 위 두 gpt 칸은 기록으로 남긴다. 코스튬 재단 연결(같은 날 06:00)은 그대로

## 2026-12-07 · gpt · 세계 의상 구성과 마감 선택

- 프롬프트 조립기와 화면 — 세계 의상 변형을 선택하고 원문과 결과를 저장. 기존 설계·노출·인물·옛 기록 유지.
- `tools/prompt-pack.cjs`, `IMAGE_RULES.md` — 새 세계 작업 묶음의 자동 변형, 동일 엔진과 기록 재현. GPT 자유 설계에는 기준 의상 변형을 상속하지 않음.

## 2026-12-07 · gpt · 기본 의상을 유지하는 꾸밈과 저장 호환
- 의상별 보호 정보와 21개 마감·솔기·테두리·기존 부품 꾸밈을 연결했다. 새 계획은 최대 두 개(정체성 의상은 하나), 같은 축·부위 중복과 형태 변경을 제외한다.
- 새 ostyle 스냅샷에 의상 설명·특징·꾸밈 문구를 저장한다. 옛 기록은 유지하고 의상 변경 시 이전 꾸밈을 지운다.
- 기존 의상 목록·코스튬 후보는 보존했다. 공통 원본·동기화·검사 계약은 style-atelier/docs/OUTFIT_VARIATIONS.md.
- 포켓몬 계획기의 마지막 후보 완화에서도 음료 소품은 한 묶음 한 장을 유지한다.

## 2026-12-07 · gpt · 코스튬 재단과 실제 의상 후보 연결
- data/game-cosplay.json · data/anime-cosplay.json · data/casual-tree.json · data/casual-tree-v2.json — 공용 코스튬 재단 21개·의상 후보 65개와 실제 의상 특징. 일반 의상은 보존.
- lib/cosplay-outfits.js · lib/game-cosplay.js · lib/casual-tree-v2.js — 실제 후보 선택, 수영복 묶음 균형, 재단 사이 같은 디자인 사용량 합산, 선택 스냅샷과 이전 기록 호환.
- lib/prompt-anthro.js · lib/prompt-state.js · lib/prompt-ui.js · tools/prompt-pack.cjs · tools/casual-index.cjs · tools/casual-ledger.py — 선택한 의상이 화면·프롬프트·설계표·장부·기록에 일치. 예전 템플릿은 새 선택에서 숨김.
- tests/casual-plan-v2.cjs · tests/cosplay-outfits-screen.cjs · tests/prompt-dom-harness.cjs · prompt.html — 활성 재단과 후보 저장 검증, 실제 생성기의 변경·재불러오기 검사, 스크립트 캐시 갱신.

## 2026-12-07 · gpt · 게임·애니 전체 코스튬의 캐릭터별 제한 해제
- data/game-cosplay.json · data/anime-cosplay.json — 남아 있던 게임 1명·애니 20명의 modest 지정을 제거하고 게임공방 원본과 동기화. 현재 규칙과 과거 이력을 구분.
- AGENTS.md — 모든 코스튬에 일반 규칙을 적용하는 현재 정책과 재단 분류 필드의 차이를 명시.
- tests/cosplay-catalog.cjs — 전체 목록에 제한 지정이 없고 원본과 사본이 일치하는지 검사.
- tests/ — 실제 목록의 제한을 전제하던 검사를 일반 의상·프롬프트 동작에 맞게 변경하고 옛 기록 호환 검사는 유지.
- tests/cosplay-controls.cjs — 실제 생성기에서 기존 제한 항목의 일반 프롬프트·상황 선택·제한 표시 해제를 확인.

## 2026-12-07 · claude · 어두운 피부 — 도톰한 입술 빼기(설계표 · 생성기)
- 사용자 「어두운톤 계열 피부일때는 도톰한입술과 붉은 립스틱 느낌은 안하는게 좋을거 같아. 이거는 다른 곳도 마찬가지야」 — 공방 공통 규칙: 어두운 피부(bronze · deep_brown / pkm deep · bronze / 신수는 피부 글)엔 도톰한 입술 · 붉은 립 없음
- tools/face-design.py — DARK_SKIN(deep · bronze) · DARK_NO_LIPS(full lips · fuller lower lip): 검사가 1안 · 2안을 막는다(이 공방엔 립스틱 칸이 없다)
- data/face-design.json — 걸린 38칸 입술을 보통 · 곧은 · 얇은 · 활 · 작은 · 내린 · 고양이 입 가운데 계열 · 겹침 규칙에 맞는 것으로(2안 넷 · 데스마스 1안은 1안과 같음 · 넷 이상 같은 쌍 피해 다시). docs/CHARACTER_FACE_DESIGNS.md 는 render 로 다시
- lib/prompt-anthro.js faceItems — 생성기에서 피부를 deep · bronze 로 직접 고르면 설계 입술(full lips · fuller lower lip)을 medium lips 로. prompt.html ?v=darklip1
- .claude/skills/design-expand/SKILL.md — 규칙 한 절. 검사: face-design --check 문제 0, tests/face-design.cjs · prompt-engine · prompt-sections 통과

## 2026-12-07 · claude · 사건 행동 ↔ 기질 반응 · 계획 자세 충돌 고침
- 사용자 타이베이 판타지 2판 검수 — 일상컷 5번(바닥에서 미끄러지며 문틀을 잡는 사건인데 반응은 「꼼짝 않고 고개만」, 계획 자세 sit_lean) · 4번(고양이에게 쪼그려 손 내밀기인데 계획 자세 sit_floor). 사건 행동과 기질 반응 · 계획 자세가 부딪히지 않게.
- lib/temper.js · data/temper.json — 기질 5판(네 공방 같은 사본): 「가만히 · 굳음 · 고개만」 반응(tags.still)은 움직이는 사건 컷(busy — 쪼그림 · 무릎 · 미끄러짐 · 뛰기 … 낱말 넓힘)에 못 붙는다. 사건 컷 REACTION 줄은 「사건이 시키는 행동은 그대로, 기질은 그 행동을 물들일 뿐 멈추거나 대신하지 않는다」(lines.reaction_event).
- lib/casual-tree-v2.js — eventPose(사건 글에서 그녀 몸의 자세 갈래 — 서기 · 움직임 · 쪼그림 · 무릎 · 앉기 · 눕기 · 헤엄 · 떠 있음, 사물 · 남의 동작은 빼고) · eventRepose(계획 자세가 그 갈래가 아니면 같은 장소 · 옷 · 프레이밍에서 되는 자세로 바꾸고, 사건이 정하는 칸 — 손 · 다리 · 시선 · 몸 돌림 — 을 비우고 poseBy: 'event' · eventPose 를 적는다).
- tools/casual-plan.cjs — reposeEvents(기질 앞, 나무 모듈을 스스로 부른다). lib/prompt-anthro.js · lib/casual-plan.js(V2_FIELDS) · lib/prompt-state.js(PLAN_V2 — 잠금 · 다시 검사 비교에선 뺌) — poseBy · eventPose. prompt.html ?v=eventpose1.
- tests/casual-events.cjs — 기질 견본: 사건 컷에 반응이 붙는 씨앗까지 돌린다(이번 일 전부터 「사건 0」 으로 걸리던 줄).
- docs/IMAGE_AUTOMATION.md — 사건 컷 검수 기준.

## 2026-12-06 · claude · 지시문 묶음 검사 — 기질 · 무늬 뒤로 낡은 기대값 바로잡기
- 사용자 「실패하던 검사들도 다 고쳐줘」 — `node tests/prompt-pack.cjs` 가 피카츄 묶음(도구가 쓴 light-prompt.txt)과 다시 지은 글이 Hands · Pose 줄에서 달라 멈췄다. 도구 · 조립부는 맞고 검사가 낡았다: 도구(tools/prompt-pack.cjs)와 화면(prompt.html)은 2026-12-03 기질(lib/temper.js)을 싣는데 검사만 안 실어, 세계컷 기본 자세 · 손 줄을 기질 없이 다시 지었다. 그림 · 묶음 자료는 손대지 않았다
- tests/prompt-pack.cjs — lib/temper.js 를 도구와 같은 차례로 싣는다. 「① 메카 줄」 은 기질이 타입 효과 「One open hand」 뒤에 붙이는 쥐는 법(12-03 · 12-04 worldTemper)까지 넣어 견주고, GPT 칸 채우기에서 우리 타입 효과를 쓸 땐 쥐는 법을 뗀 표 글로(주문 목록 · freeFillErrors 는 표 글을 본다 — 붙인 채 넣던 검사가 틀렸다). 옷 색 줄 두 곳은 2026-11-29 무늬 축(colorLine 「<색> with <무늬>」)을 넣어 견준다. 검사를 끄거나 뺀 칸은 없다

## 2026-12-06 · claude · 나이 저장 통일(FACE_DESIGN.age) · 19세 · 동안 넣어 재분배
- 사용자 「공방마다 나이저장방식도 통일해줘. 삼국,원소,도시 쪽에 맞추면 돼.」 · 「설계표에 19세랑 동안 값도 같이 넣고 기존 이미지 있는것도 포함해서 재분배 시켜줘」
- data/face-design.json — 나이를 impression.age(early 529 · mid 496)에서 faces[번호].age(FACE_DESIGN.age 열쇠)로 옮겼다. 그림 있는 종까지 1,025종 모두 nineteen 205 · baby_faced 205 · early_20s 256 · mid_20s 205 · late_20s 154(20 · 20 · 25 · 20 · 15%). 2안(alt)은 나이 칸이 없어 1안 나이를 쓴다. note 도 새 설명으로
- tools/face-design.py — age 명령(어린 차례: 옛 early < mid → 진화 단계 처음 < 가운데 < 홀로 < 마지막 → 번호 해시, 분위수대로 — 다시 돌리면 바뀌는 것 0). build · impression 도 같은 design_age 를 써서 되돌아가지 않는다. --check 가 옛 impression.age · 없는 열쇠 · 배분과 다른 값을 건다. 문서 인상 칸은 FACE_AGE_KO 한글, DATA_NOTE · 「인상」 절 고침
- lib/prompt-spec.js — FACE_DESIGN.age(일곱 열쇠, 글 = core v15 — 블록이 이 표가 있어야 덮는다) · FACE_AGE_KO 새 칸, PROMPT_LINES.impression 의 나이 자리는 옛 값 설계만(「 in her early twenties」). IMPRESSION_AGES 는 옛 값 읽기용으로 남김
- lib/prompt-anthro.js — ageLine: 새 인물 ①에 IMPRESSION 줄 바로 앞 AGE 줄(표 글 그대로, 칸 꼴 2칸 「Age:」). 나이(apparent age)를 직접 고르면 빠진다. IMPRESSION 줄은 분위기 · 피부 · 눈빛 · 눈색 · 아이라인 그대로
- lib/prompt-state.js — designOf 가 alt.age 도 덮는다(지금은 없음)
- tools/guard-check.cjs — FACE_DESIGN · FACE_AGE_KO 를 지키는 칸에
- tests/face-design.cjs · tests/prompt-sections.cjs — 나이 칸 · 몫 · AGE 줄 자리 · 직접 고르면 빠짐 · 옛 값 설계 글, 칸 대조표에 AGE → Age
- docs/CHARACTER_FACE_DESIGNS.md(render) · IMAGE_RULES.md — 나이 설명. 옛 그림 기록의 지시문은 그대로
- prompt.html — ?v=age1(prompt-spec · prompt-anthro · prompt-state)

## 2026-12-06 · claude · core v15 — 나이 baby_faced(동안)
- 사용자 「설계표에 19세랑 동안 값도 같이 넣고 기존 이미지 있는것도 포함해서 재분배 시켜줘. 다른 공방도 마찬가지야」
- lib/prompt-spec.js — style-atelier core v15 블록(나이 baby_faced), prompt.html ?v=core15

## 2026-12-06 · claude · core v14 — 나이 nineteen(열아홉 성인)
- 사용자 「성인 나이 지시에 nineteen years old adult 도 만들어줘」
- lib/prompt-spec.js — style-atelier core v14 블록(나이 nineteen — 이 공방 나이 표엔 열쇠가 없어 글은 그대로), prompt.html ?v=core14

## 2026-12-04 · claude · 기질 세계컷 가볍게 — 몸 자세는 기질 전 그대로, 쥐는 법 · 엷은 표정만
- tools/temper-table.py · data/temper.json · lib/temper.js(네 공방 같은 파일) — 사용자 「기질은 세계컷에서 자세랑 표정을 너무 과하게 안넣는게 나을것 같아. 아님 기질 넣기전으로 바꾸거나」 · 「기본서기도 이전 자세로 해줘. 정면보는 포즈말고」: 세계컷 행 60개를 `{pose}, {held}, 표정 한마디` 로 바꿨다 — 몸 자세는 그 공방이 기질 전에 쓰던 기본 자세 글(worldPose basePose), 기질은 허리~가슴 높이 쥐는 법과 엷은 표정만. 구도 줄 턱 말(chin neither raised nor tucked)도 다시 둔다. lib/prompt-anthro.js — 기본 자세 「a standing, card-ready pose」 에 붙인다. tests/prompt-engine.cjs 고침. ?v=worldlight1.

## 2026-12-03 · claude · 기질 세계컷 — 던져 올리기 · 머리 위로 들기도 고개를 세운다
- tools/temper-table.py · data/temper.json(네 공방 같은 파일) — 사용자 「세계컷에 아직도 고개 치켜드는게 있는데. 애든버러 스팀펑크 백발로 된 케릭터에」: 에든버러 스팀펑크(장난기)의 「도구를 손바닥 위로 던져 올린 채」를 눈이 따라가 턱이 들렸다. 장난기 쥐는 꼴을 「한 손가락 끝에 가슴 높이로 돌리기 · 눈은 보는 이에게」 · 「가슴 높이에서 툭 튕기기」 · 「볼 옆에 들고 웃음은 다 보이게」로, 머리 위로 드는 행(명랑 · 맹렬)엔 「얼굴은 그대로 보는 이 쪽」을 붙인다. 표를 지을 때 「tossed up · flicked up」 도 막는다

## 2026-12-03 · claude · 기질 반응 — 고개를 어깨에 기대기도 손이 얼굴에 없을 때만
- tools/temper-table.py · data/temper.json(네 공방 같은 파일) — 셀레늄 스팀펑크 일상 1번을 다시 뽑자 「고개를 제 어깨에 기대고 졸린 반웃음」(drowsy.camera.4)이 볼에 손 컷에 왔다 — 어깨 · 손 · 얼굴이 또 한데 몰린다. 그 행도 forbid face_hand(어깨 꼴 정규식에 「head resting against her own shoulder」)

## 2026-12-03 · claude · 기질 반응 — 어깨로 얼굴 가리기는 손이 얼굴에 없을 때만
- lib/temper.js(`?v=facehand1`) · tools/temper-table.py · data/temper.json(네 공방 같은 파일) — 사용자 「셀레늄 스팀펑크일상1번은 어깨랑 얼굴이랑 팔이 엉켜서 이상하게 나왔어」: 클로즈업에 반응 「들어 올린 어깨 뒤로 얼굴 아래 반 가리기」(손 줄은 두는 행)와 손 「볼에 손끝」이 겹쳐 어깨 · 팔 · 얼굴이 엉켰다. 컷의 꼴에 face_hand(손이 볼 · 턱 · 입 · 머리 · 얼굴 옆 브이 · 손 흔들기 등 얼굴에 — 표 hands.face)를 두고, 어깨를 얼굴 앞 · 너머로 가져가는 행(shy.camera.3 · 4 · aloof.camera.3)은 그 꼴을 피한다(forbid face_hand). 검사 꼴 목록에 face_hand

## 2026-12-03 · claude · GPT 세계컷 설계 — 고개는 수평
- lib/prompt-spec.js(`?v=headrule1`) — GPT 설계 주문의 「바꿔도 되는 칸」(표정 · 자세와 손 · 장면 줄) 뒤에 「무엇을 쓰든 고개는 수평, 얼굴은 보는 이 쪽 — 턱 들기 · 숙이기 · 갸웃 · 눈 돌리기 없이(세계 그림이 일상컷의 참고라 고개를 따라간다)」 한 줄. 사용자 「응」(GPT 가 그 칸에 턱 들기 · 갸웃을 다시 쓰는 구멍을 막을까 → 응)

## 2026-12-03 · claude · 기질 세계컷 — 턱 들기도 빼기
- tools/temper-table.py · data/temper.json(네 공방 같은 파일) — 사용자 「고개를 들어올리는 것도 있고 황충처럼」: 황충(대담) 최신판 세 세계컷이 「chin raised toward the viewer」로 턱을 들어 일상컷이 다 따라 들었다. 대담 세계컷은 「고개는 수평, 당찬 눈길은 보는 이에게 곧게」, 도도는 「턱 살짝 들기」를 「고개 수평」으로. 표를 지을 때 세계컷 행에 턱 들기 · 숙이기 · 갸웃 · 내려다보기 · 돌아보기 · 들여다보기 말이 있으면 멈추게 했다

## 2026-12-03 · claude · 기질 세계컷 — 고개는 세우고 얼굴은 보는 이 쪽
- tools/temper-table.py · data/temper.json(네 공방 같은 파일) — 사용자 「세계컷에서는 너무 고개 돌리는건 안될거 같은데. 샌프란시스코 판타지 보면 일상컷이 다 세계컷 고개돌린 이미지를 따라가」: 세계컷은 일상컷의 참고 그림이라 고개 자세가 옮는다. 세계컷 행에서 「턱 숙이고 눈 비끼기」(수줍음) · 「눈꼬리로 내려다보기」(도도) · 「고개 갸웃」(다정 · 호기심) · 「고개 늘어뜨리기」(졸림) · 「4분의 3 돌아서 어깨 너머 보기」 · 「그것을 들여다보기 · 안 보기」를 빼고, 얼굴은 보는 이 쪽에 기질은 몸 · 손 · 표정(수줍은 웃음 · 볼 홍조 · 한쪽 눈썹 · 부드러운 웃음 · 반짝이는 눈 · 시큰둥한 눈길)으로. 얼굴 가리는 쥐는 꼴(수줍음 소품 「입 앞에서 얼굴 반 가리기」)과 눈높이로 드는 꼴(호기심 그릇 · 소품)도 가슴 · 어깨 높이로. 일상컷 행은 그대로

## 2026-12-03 · claude · 옆으로 누운 다리 — 등 보일 땐 곧게 겹치기
- data/casual-tree-v2.json — 사용자 「무릎 방향이 반대야」: 옆으로 눕기 다리 글에서 「무릎을 앞으로」를 빼고 몸 방향에 맡김. 등을 보이는(far) 컷은 「두 다리를 곧게 겹치기 — 굽힌 무릎 없음」, 앞을 보이는(near) 컷만 「위 무릎을 카메라 쪽으로 살짝」. 「종아리 뒤 · 발바닥이 보인다」 꼴은 엎드리기로 그려져 뺐다(시험 그림 넷)

## 2026-12-03 · claude · 기질 4판 — 세계컷 쥐는 꼴 · 받침 말 · 눈 말 빼기
- data/temper.json · tools/temper-table.py · lib/temper.js(네 공방 같은 사본) — 다시 그리기 시험(sam 유선 잔은 엉덩이 높이로 내려왔는데 거의 안 기울고, city 하노이 국수 그릇은 Prop 줄 「a warming ring glowing softly beneath it」 때문에 손바닥 위 수평, 유선 FACE 줄 「eyes fully open」 이 졸음과 싸움) 뒤 사용자 「그렇게 해줘」. 세계컷 그릇 · 작은 물건(과 haughty · aloof · mischievous 의 무기 · 도구 · 빈손 몇) 쥐는 법을 높이 + 물건이 놓인 꼴로(졸린 그릇 「dangling at her hip from the slack fingertips of one limp hand, rim tipped toward the ground, its contents about to slop over the edge」), 졸린 도구 · 그릇 · 작은 물건 행에 「her eyelids drooping half shut」, curious 그릇 행 겹말 꼬리 뗌. 표 strip_prop(받침 · 수평 말) · strip_face{drowsy · shy · aloof}(어긋나는 눈 말) · strip_face_lines, 엔진 stripProp · stripFace · worldFace · worldGrips
- lib/prompt-anthro.js — 새 인물 세계컷 기질이면 FACE · IMPRESSION 줄의 어긋나는 눈 말을 뺀다(worldTemper — 빈손이라 받침 말은 없다). 기질 없는 종은 1025종 글자 그대로
- prompt.html — temper.js · prompt-anthro.js ?v=temper4
- AGENTS.md — 기질 4판

## 2026-12-03 · claude · 누운 자세 다리 · 누운 몸 방향 · 아이 자리 배경 사람
- lib/casual-tree-v2.js(공용 — style-atelier shared 에서 sync) — 다리 줄 글 `legText`(누운 자세는 다리 칸 by_posture, 다리 칸이 비면 자세 legs_en, 몸 방향마다 legs_turn), 자세 not_bodies(why body) · lookback_not_bodies(why head), 아이가 나오는 사건(events kids)은 드러내는 옷 계열 · 특징 · 상황 노출 컷엔 안 고름(`kidsOutfitOk` — 표 kids_place.event_not_ofams · event_not_features · event_not_words). 사용자 「몸은 뒤를 보고 누웠는데 … 다리도 이상하네」 → 「아 정확히는 다리가 이상한거네」(삼국 유선 일상7 — 옆으로 누운 뒷태에 「one knee drawn up, the other leg resting flat」 만 있어 다리가 엉켰다)
- data/casual-tree-v2.json — 다리 by_posture: 옆으로 눕기(왼쪽으로 누움 — 아래 왼다리 곧게 · 위 오른무릎 살짝 앞 · 두 발 끝에 모음), 엎드리기 · 기대 눕기 다리 뻗기, feet_up 은 무릎을 바닥에. 자세 legs_en(옆으로 눕기 · 엎드리기 · 기대 눕기 · 무릎 꿇기 · 바닥에 앉기), 옆으로 눕기 legs_turn(앞쪽 몸 무릎은 카메라 쪽 · 뒤쪽 몸은 엉덩이 따라 저쪽). 등을 대고 눕는 자세(기대 눕기 · 공기매트 · 물 위)는 뒤 3/4 · 뒤 몸 안 됨, 옆으로 · 엎드려 누운 몸은 등을 다 보이면(back) 어깨 너머 돌아보기 안 됨(누운 돌아보기 자체는 뒤 3/4 에서 그대로 — LOOK-BACK 사분의 일 규칙)
- data/casual-tree-v2.json — kids_place.people: 놀이터엔 배경 사람 없음(예전 「아이들은 배경에 작게만」 → 빈 놀이터), people_own: 아이들 자리인 캐릭터만의 컷 장소 글도 빈 곳. 아이가 나오는 사건 kids 표시 · 그 사건이 안 받는 옷(event_not_ofams — 란제리 · 수영복 · 목욕 · 역할극 · 코스튬 · 코스프레 · 동탄 · 파티, event_not_features — 목선 · 핀업 · 수영복 · 속옷, event_not_words — 옷 글의 크롭 · 비침 · 미니 · 홀터 · 코르셋 …)(아이가 나오는 사건 없음)
- lib/prompt-anthro.js — 놀이터 · 아이 자리 캐릭터만의 컷 장소 글(KIDS_TEXT — 유치원 · 어린이집 · 보육실 · 장난감 가게 · children's …)엔 People 빈 곳 줄, 아이 사건 컷은 노출 적게 · 덮인 옷 줄만, 아이 자리엔 비치는 데니어 줄을 뺀다, LEGS 줄은 legText
- lib/prompt-spec.js — ONE MAIN FIGURE 배경 사람은 어른(a few adult background people)
- tools/casual-tree-v2.py — 자세 not_bodies · lookback_not_bodies 를 추천에서 보고, 다리 by_posture 는 그 다리가 받는 자세만
- tests/prompt-casual-v2.cjs · tests/casual-plan-v2.cjs — 놀이터 줄 대조를 빈 놀이터 글로, 수위 낮춤 코스프레 대조 컷은 상황 노출도 비움(고정 씨앗 묶음이 바뀌어 코스프레 컷에 상황이 붙었다)
- prompt.html — ?v=posefix1

## 2026-12-03 · claude · 기질 3판 — 끊긴 사건 글 · 반응 없는 사건 컷 표정 · 세계컷 손 높이
- data/temper.json · lib/temper.js · tools/temper-table.py — 기질 3판(v2 다시 짓기에서 남은 것, 사용자 「응 고쳐주고」, 네 공방 같은 사본): 사건 글 기분 · 응시 말 빼기가 자리표(\u0001)를 남기고 그 자리에서만 문장을 다듬는다 — 꼬리 and · then · is · she is · while · 쉼표, 「and ,」 · 겹친 띄어쓰기, 기능어 끝이면 절째로 뺌. 다른 사람 · 둘레 것들(all · everyone)의 말은 안 뺌(주어 찾기), 응시를 빼면 반이 안 남으면 응시는 남김. 반응 없는 사건 컷 표정은 그 사건 줄 exprs 안에서(묶음이 안 쓴 것, 없으면 비움 — pkm 핑복 11번). 세계컷 그릇 · 작은 물건 줄과 도구 · 무기 손 몇 줄을 높이 · 자리 말로(「held at chest height …」), 든 것 글이 스스로 손 자리를 정하면(held.placed — held up · over her shoulder · at her belt …) 손 말을 안 붙임. 먹보 사건 행 둘(볼 가득 · 먹을 것 쪽으로 고개 — 몸 · 얼굴 닻), 무언가 하는 중인 가까운 사이 행 열둘은 needs work(컷 꼴 work · hold — 드는 것만인 컷엔 안 나옴). 표 428행
- tools/casual-plan.cjs — 반응 없는 사건 컷 표정도 그 사건 줄 exprs · 표정 표 안에서(웃음 laughing 빼고)
- prompt.html — ?v=temper3
- tests/casual-events.cjs · tests/prompt-casual-v2.cjs — 사건 행 모두 × 보통 · 눈 감은 반응 + ACTION 틀 빼기(기능어 끝 · 깨진 구두점 0), 반응 없는 사건 컷 표정, 꼴 열쇠 work · hold, 응시 견본

## 2026-12-03 · claude · 기질 2판 — 꼴에 맞는 반응 · 반응 몫 70% · 남은 기분 말 빼기 · 든 것 갈래
- data/temper.json · lib/temper.js · tools/temper-table.py — 기질 2판(실제 묶음 시험에서 드러난 것, 사용자 「응 고쳐주고」, 네 공방 같은 사본): 행마다 needs · forbid 를 컷 꼴(`cutTags` — 앉음 · 누움 · 기댐 · 가까움 · 옆 · 뒤 · 두 손 · 브이 · 사건 바쁨 · 입 · 조용 · 사람 · 장난 친 쪽)과 견줘 자세 · 받침이 안 맞는 행은 안 고름, 얼굴만 행 · 사람 없는 사건 행 · 둘째 기질 행(2~3 → 7~8) · 기분 반전 행 더해 248 → 427행, 시선이 카메라인 컷은 camera, 날씨 사고 → mishap · 조용한 일 · 손일 사건엔 큰 웃음 없음 · 장난 친 쪽은 ev.prank, 세계컷 든 것을 무기 · 도구 · 그릇 · 작은 물건 · 빈손으로(`heldKind`), 한 묶음 안 같은 행 되풀이 없음 · 계획 표정 = 반응 표정
- data/temper.json — 반응 몫 0.7(일상컷 70%, 상황별 덮어쓰기 없음 — 카메라 컷도 70%) 사용자 「70%로 하고 카메라 앞 컷은 늘 안나와도 될 것 같아」. 몫 밖 컷은 reaction null · reactionWhy rate 로 원래 줄 그대로
- lib/prompt-anthro.js — 반응이 있으면 사건 글(눈 감는 반응이면 응시 말도) · 장면 메모(캐릭터만의 컷 포함) · ACTION 「Her face shows …」 의 기분 말을 뺌
- tools/casual-plan.cjs — temperCuts 에 묶음 안 쓴 행 · 컷 꼴 넘김, TM · TREE2 내보냄
- tools/api-fill.cjs — shrinkRef 임시 파일 이름을 pid + 난수로(여럿이 같이 돌 때 서로 덮던 것), PNG 로 쓰고 rename
- prompt.html — ?v=temper2
- tests/prompt-casual-v2.cjs · tests/casual-events.cjs — 표 2판(꼴 · 몫 0.7 · 되풀이 없음 · 장난 · 조용한 사건 · 빼는 말)
- AGENTS.md — 기질 2판 한 줄

## 2026-12-03 · claude · 기질 공유 사본 맞춤 — 사건 글 끊김 고침(도시 판)
- tools/temper-table.py · data/temper.json — 도시 공방이 고친 공유 사본을 그대로 받음: 기질 말 빼기(STRIP)가 「biting back a smile」 · 「into a … smile」 꼴에서 사건 글을 끊던 것 바로잡음. lib/temper.js 는 같음

## 2026-12-03 · claude · 기질 엔진 — 반응 표 · 분배기 · 일상 · 세계컷 줄
- data/temper.json · lib/temper.js · tools/temper-table.py(표를 짓는 도구) — 사용자 「이대로 분배기랑 성향 만들어서 다른 공방에도 같이 적용해줘」: 기질 낱말(base 12 · second 15)과 반응 248행(camera 30 · stranger 24 · familiar 27 · 사건 다섯 갈래 60 + 둘째 8 · 두루 24 · 세계컷 36 · 기분 반전 12 · 덧손 27), 고르기(base 0.7 · camera 반반 · 남들 앞 · 만남 · 실수 base +0.2 · familiar · 그 캐릭터 사건 둘째 +0.3 · 열두에 하나쯤 기분 반전 · 씨앗 · 묶음 안 되풀이 없음). pkm · sam · element · city 네 공방 같은 사본
- tools/casual-plan.cjs — 계획 끝에 컷마다 temper · reaction(행 id · ko · en · lead · gap), 반응의 표정을 expr 로(장부 check 그대로). 보여 주기에 「기질」 줄
- lib/prompt-anthro.js — 반응이 있으면 대신하는 손 · GAZE · EXPRESSION 줄을 빼고 REACTION 한 줄(팔 줄 · 얼굴 지킴), 사건 글의 기질 말 빼기, 자유 장면 Temperament 한 줄, 세계컷 기본 자세 · 턱 줄을 base 의 world.empty 행으로
- lib/prompt-state.js · lib/casual-plan.js — temper · reaction 칸(생성기 주소 · 지시문 묶음으로 넘긴다, 잠그지 않는다)
- lib/prompt-ui.js · prompt.html · tools/prompt-pack.cjs — 표 · 기질 읽기(없으면 지금 그대로), `?v=temper1`
- tests/prompt-casual-v2.cjs · tests/casual-events.cjs · tests/prompt-engine.cjs — 표 모양, 무게, 반응이 줄을 대신(덧붙이지 않음), 기질 없으면 글자 그대로, 낱말 상한
- AGENTS.md — 「기질」 네 공방 같은 사본

## 2026-12-03 · claude · 기질 쌍 배역 — 카드 1025장에 기질 둘
- data/temper-cast.json — 새 기질 체계(사용자 허락)의 배역표: 카드 이름(일상 · 세계컷이 카드를 부르는 그 열쇠) → {base, second, src}. base 12(수줍음 · 대담 · 침착 · 명랑 · 도도 · 다정 · 장난 · 호기심 · 나른 · 다혈질 · 시크 · 성실), second 15(먹보 · 우아 · 맞받아침 · 삐침 · 날렵 · 경계 · 허세 · 절제 · 애교 · 집념 · 덜렁 · 깔끔 · 수집욕 · 겁 · 보살핌) 또는 제 base 아닌 base. src 는 판단이 나온 도감 글 한 문장(글 없는 899~1025 번 127장은 분류 + 「도감 글 없음」). 엔진(data/temper.json · lib/temper.js)은 따로 만든다
- tools/temper-cast.py — 낱말 규칙이 먼저 고르고(base 100장 · second 127장에 걸림), 카드 1025장을 다 읽고 정한 판단 표(JUDGE)가 위에 얹힌다 — 몸짓 · 소품으로 보이는 기질을 앞에 두고 진화 줄은 base 를 나누되 second 를 글 따라 갈랐다. 분포: base 가장 많은 침착 11.2% · 가장 적은 호기심 3.7%, 가장 많은 쌍 다정+보살핌 2.2%. `--check` 가 적힌 파일의 낱말 · base≠second · 빠진 카드 · 쏠림(base 15% · 쌍 3%) · 표와 같은지를 본다

## 2026-12-03 · claude · 일상컷 낱말 상한 1450 → 1550
- tests/prompt-casual-v2.cjs · tests/casual-events.cjs — 사용자 「포켓몬은 글자 상한을 높이기로 하고」: 일상컷 지시문 상한 1550(묶음 자유 장면이 1472 까지 나와 1450 을 넘었다). 글은 줄이지 않는다

## 2026-12-03 · claude · 자유 칸 사건 — 거리 · 공방 안 겹침 피하기
- lib/prompt-spec.js — 자유 장면 사건 줄에서 「삼분의 일」 문장을 뺐다, 「born from her own species, type or personality」 → 「born from her species' own Pokédex traits and abilities, her type or her personality」(사용자 「너무 많아서 종마다 사건은 gpt 설계 컷에서 지금처럼 만들게 시킬까?」 · 「응 진행해줘」) · 자주 쓴 것 줄 틀 · 표
- lib/prompt-anthro.js · lib/prompt-state.js — avoid 줄 바로 뒤에 「Used often lately in this atelier — …」(사용자 「겹치는 소품 피하기는 그 공방내에서만 피하게 하면 되지 않나?」) · 장면 칸 · 주소 열쇠 `often`
- lib/casual-plan.js — 자유 장면 둘(sfree · xfree) 가운데 한 장(따로 된 씨앗으로 반반)에만 사건 종류, 다른 장은 일상의 한 순간(사용자 「응 1장은 일상순간으로 해주고, 1장은 사건인데…」) — 종류는 전처럼 두 칸 다 뽑아 씨앗 흐름이 그대로(다른 컷 안 바뀜)
- tools/casual-plan.cjs · tools/casual-ledger.py — 도감 색인 `data/casual-index.json` 의 GPT 자유 장면 최근 30장에서 세 번 넘게 나온 소품(`freeOften` — `--repos` 땐 없음) · 새 묶음 `freeEvents: 1` 이면 check 가 사건 있는 자유 장면 둘을 잡는다(옛 묶음 그대로)
- tests/casual-events.cjs · tests/prompt-casual-v2.cjs · tests/casual-plan-v2.cjs — 자유 사건 한 장 · 자주 쓴 것 줄 · 길이(묶음 자유 장면은 전부터 1474 — 새 줄을 빼고 1450 안) · 수위 낮춤 코스프레 컷 드러내기 없음 · prompt.html `?v=often1` · IMAGE_RULES.md · AGENTS.md

## 2026-12-03 · claude · 도감 색인 — GPT 자유 칸 설계 읽기
- tools/casual-detail.cjs — 장면 자유 · 갈래 · 상황 자유 646 컷 가운데 440 컷(2026-11-30 ~ 12-02 는 114 컷 중 107)이 도감에서 하는 일이 비었다 — GPT 가 장면을 `Place:` · `Activity:` 줄이 아닌 꼴로 적어서. 하는 일이 비면 `proseDesign` 이 장면 글을 더 읽는다: 「Place and event」 · 「Event」 · 「Scene note」 · 「Activity and pose」 · 「Composition」 칸, 한 줄에 이은 칸, 칸 이름 없는 글 덩이(SCENE (chosen) 아래 · manual_inputs.scene). 장소 = Place 칸 첫 문장(글 첫머리 「At … on <장소>,」), 하는 일 = 사건 · 활동의 첫 한두 문장(팔 · 손 자리 · 옷 안전 · 구도 문장 · 마디는 뺀다), 구도 = Composition 칸 · 구도 낱말 문장. 우리 글(FREE_SCENE 주문 · 표의 장소 · 자세 · 구도 글)과 같은 줄, 괄호 붙은 우리 칸(「Outfit (yours)」 · 「Event (required — …)」), 대문자 우리 칸(POSTURE · SUPPORT · GAZE …)은 버린다. 예전 꼴로 하는 일이 나온 컷은 한 글자도 안 바뀐다 — 빈 칸 440 → 40(남은 것은 기록에 GPT 장면 글이 없는 컷)
- tools/casual-index.cjs — 장면 풀이에 그 컷의 곁 파일 글(casualN-*.txt — free-submitted → final → filled → free-prompt → submitted → prompt 차례, 막힌 시도 blocked · bold 는 빼고)을 넘긴다
- tests/casual-index.cjs — 곁 파일 글 · 막힌 시도 빼기, 다른 꼴 여섯(주문만 · Place and event · 글 덩이 · Place 줄 통째 · Scene note · manual_inputs.scene)과 예전 Place · Activity 꼴 그대로
- data/casual-index.json — 다시 썼다(자유 칸 400 줄의 s 만 달라짐)

## 2026-12-03 · claude · 그림 저장소 여섯째 pkm-atelier-img-6 연결
- 사용자 「응 둘 다 옮겨줘」 — 다섯째(pkm-atelier-img-5)가 거의 차서 새 그림 · 새 기록 · 새 도트는 이제 `pkm-atelier-img-6`(where 5)에 올린다. 다섯째는 닫혀 교체만 받는다. 여섯째 저장소엔 README · .nojekyll · 썸네일 워크플로 · img/.gitkeep 뼈대(img-5 와 같은 꼴)를 올렸다
- lib/img.js — BASES 여섯째 주소. html 여덟의 `lib/img.js?v=img6`
- tools/register-images.py — SHARDS · EXTRA_DIRS 에 pkm-atelier-img-6 · img-6(5 번, 열림)
- .github/workflows/register-images.yml — 여섯째 받기(img-repo-6 · img-6 잇기), 일상컷 색인 · 고른 안 --repos 에 img-repo-6
- .gitignore — /img-6 · /img-repo-5 · /img-repo-6
- tools/image-runner.py(IMAGE_REPOS — 끝이 열린 저장소) · tools/casual-plan.cjs · tools/casual-ledger.py · tools/casual-index.cjs · tools/prompt-pack.cjs · tools/face-design.py(RECORD_DIRS · IMG_REPOS) · tools/design-near.cjs — 저장소 목록 끝에 여섯째
- lib/game-cosplay.js — COSPLAY_REPOS 에 여섯째. prompt.html `game-cosplay.js?v=img6`
- README.md · AGENTS.md · IMAGE_RULES.md(표에 5 번 줄 · 올리는 자리 · 저장소 더할 때 고칠 곳) · docs/IMAGE_AUTOMATION.md · rust/README.md — 열린 저장소 표기를 img-6 으로
- tests/image-runner-external.py · tests/casual-plan-v2.cjs — 여섯째

## 2026-12-02 · claude · 그린 설계 겹침 고치기 · 스킬 정리
- .claude/skills/design-expand/SKILL.md — 눈 색 줄 「그린 종은 안 건드린다」 가 오늘 `eyes --unlock-drawn`(사용자 「응 그 칸만 풀어서 바꿔줘」 — 그린 종 1안 눈 색 칸만)과 어긋나 고침: 그린 종 1안은 사용자가 부탁할 때만 `--unlock-drawn`. 사용자 「그리고 이거 skills 에도 정의되어 있지 않았나? 거기도 수정해야지?」

## 2026-12-02 · gpt · 고른 GPT 경장 체형 이어가기
- tools/prompt-pack.cjs — settings.reference_body에 표의 체형 문장과 선택 근거를 적으면 일상컷 생성기 상태의 체형으로 전달한다. GPT 설계를 골랐을 때 설계표 기본 체형으로 되돌아가지 않게 한다.
- tests/prompt-pack-reference-body.cjs — 기본값 유지 · 선택 체형 전달 · 다른 줄 불변 · 잘못된 체형/근거 누락 거부를 확인한다.

## 2026-12-02 · claude · 눈 색 — 그림 있는 종 1안 눈 색 칸만 풀기
- tools/face-design.py — 사용자 「응 그 칸만 풀어서 바꿔줘」(원소 공방에서 허락 — 같은 것을 pkm 에도): `eyes --unlock-drawn` — 그림 있는 종의 1안도 **눈 색 칸 하나만** 같은 규칙(`imp_eyes` · 노랑 남김 `eye_keep` — 원작 색 노랑 · 전기)으로 다시 고른다. 다른 칸 · 2안은 그대로.
- data/face-design.json — 그림 있는 종 1안 53종(갈색 종 warm hazel → dark brown 19 · soft medium-brown 12 · deep black-brown 12 · taupe grey-brown 10). 원작 색 노랑 65종의 amber gold · honey-gold 는 남김. 1안 노란 계열 141 → 88(13.8% → 8.6%, 경고 없어짐). docs/CHARACTER_FACE_DESIGNS.md render.
- 대조 — 바뀐 53종 글을 견본으로 떠서(`--texts`) 견줌: 그린 종 1안 world 1,272 열쇠 · GPT 주문 424 열쇠가 바뀌었고 줄마다 눈 색 낱말(Impression 줄 「… eyes」 · GPT EYE COLOUR 목록 첫 항목)만 다르다(다른 차이 0). 2안 0. face-design --check 문제 0 · tests/face-design.cjs 통과.

## 2026-12-02 · claude · 눈 색 — 노란 계열 줄이기
- tools/face-design.py — 사용자 「4개공방 눈 색에 노란색이 왜 이렇게 많은거 같아?」 → 「눈 색 작업해줘」. 갈색 종 눈의 첫 칸 warm hazel → 자연 갈색 넷(`NAT_BROWN` dark brown · soft medium-brown · taupe grey-brown · deep black-brown — core v13 eye_color 갈색 열쇠와 같은 뜻, 이름 해시 `eye_word`), 색 없는 종 기본도 갈색. 노란 눈(amber gold · honey-gold)은 원작 색 노랑(1안 · 2안)과 전기 타입(2안)만 남긴다(`eye_keep`), 2안의 노랑 hue 는 갈색으로(`alt_eyes` — alt 가 같이 쓴다). 새 명령 `eyes`(`--dry`) — 노란 계열 눈 가운데 남길 것이 아닌 것만, 1안은 그림 없는 종 · 2안은 새 판에 안 그린 종만 다시 고른다(다시 돌리면 0). `impression` 은 그림 있는 종의 눈 색을 그대로 둔다. 검사 `check_eyes` — 안마다 노란 계열 12% 넘으면 경고, 새 설계만 세어 넘거나 남길 것이 아닌 노란 눈이면 문제.
- data/face-design.json — 1안 17종(그림 없는 갈색 종의 warm hazel) · 2안 129종(새 판에 안 그린 종 — 옛 판 그림만 있는 90 · 그림 없는 39)을 다시 골랐다 — 갈색 120 · 그 밖 26. 노란 계열 1안 158 → 141(15.4% → 13.8% — 그림 있는 737종의 잠근 118 이 남아 경고, 새 설계 288종은 40 → 23 = 8.0%) · 2안 150 → 21(14.6% → 2.0%). 노랑 남김 42(원작 색 노랑 · 전기 — 도구 `eyes` 가 이름을 찍는다).
- docs/CHARACTER_FACE_DESIGNS.md — render(문서 = 엔진).
- lib/prompt-spec.js — 눈동자 색 · 둘째 눈 색 선택지에 짙은 갈색 · 밤색 · 흑갈색 · 부드러운 중간 갈색 · 회갈색(GPT 주문 EYE COLOUR 목록 17 → 22, 노랑 amber · gold 둘 = 9%), `COLOR_HEX` 견본 색. prompt.html `?v=eyes1`.
- 대조 — 그림 있는 737종 × 화풍 여덟 1안 글자 그대로(`--drawn --variant 1` 0) · 새 판에 그린 45종 2안 0. 바뀐 것 — 안 그린 1안 world 17종 · 2안 world 129종 · GPT 주문 전 종(눈색 목록). 검사 — face-design --check 문제 0(1안 경고 하나) · face-design · prompt-appearance · prompt-sections · words · guard 통과, prompt-pack 은 눈색 단언까지 통과 후 360줄 「옷 색 줄 = shade 글」 에서 멈춤(이 작업 전에도 같다 — 일상 옷 색 쪽).

## 2026-12-02 · claude · core v13 — 갈색 눈(노랗게 그리지 않게)
- 사용자 「4개공방 눈 색에 노란색이 왜 이렇게 많은거 같아?」 → 「응 대전 먼저 올리고 눈 색 작업해줘」
- lib/prompt-spec.js — style-atelier core v13 블록: dark_brown 「…, not amber or gold」, hazel 「green-brown, not yellow」(이 공방 표에 있는 열쇠만 덮는다 — 새 열쇠 chestnut_brown · black_brown · soft_brown · grey_brown 은 공방 표에 넣을 때 쓴다)
- prompt.html — ?v=core13

## 2026-12-02 · gpt · 직업컷 데이터 누락 복구
- data/casual-own.json — 잘린 도구 출력 문자열 구간만 마지막 정상 Git 데이터에서 복구하고 픽시 자세 수정은 보존.

## 2026-12-02 · gpt · 픽시 전용컷 자세 조건 수정

- data/casual-own.json — 주머니 조건이 없는 천문대 의상에 맞게 픽시의 자세를 별자리표 살펴보기(stand_inspect)로 변경.

## 2026-12-01 · gpt · 피죤 직업컷 자세 수정
- data/casual-own.json — 주머니가 없는 직업 의상에서 pocket_look 자세가 검사를 통과하지 못해, 계열 내 다른 자세와 겹치지 않는 raise_chest로 소포 확인 동작을 유지한다.

- tools/prompt-pack.cjs — 열한 번째 일상컷도 submitted 원문·해시 기록을 남길 수 있도록 SLOTS11을 허용한다.

## 2026-12-01 · claude · 코스프레 — 애니 · 만화 번갈아 · 재단 스물넷 · 상징 소품
- 사용자 「A안으로 해줘」 · 「성인케릭터는 더 풀어줘」 · 「원작 그대로 재단을 모두에게 … 가끔」 · 「성인케릭터는 덮는재단 의상쪽의 수위를 기존 성인케릭 재단정도로 높여서도 나오게 해줘.」 · 「그래 그렇게 해줘」(마이 · 블루 메리를 못 알아봄) — 코스프레 한 칸을 게임 / 애니 · 만화가 번갈아, 재단 스물넷, 수위 낮춤 캐릭터, 상징 소품 줄
- data/game-cosplay.json · data/anime-cosplay.json — game-atelier 에서 sync 한 두 목록(게임: FGO 토오사카 린 modest · 에미야(아처) aka · 재단 스물넷 · text.modest · modest_text · 덮는 재단 en_adult / 애니 · 만화: 작품 35 · 캐릭터 203 · modest 27) — 여기서 고치지 않는다
- lib/game-cosplay.js — withAnime(두 목록 한 값) · sourceOf · cosplaySource(그 카드가 덜 쓴 출처 → 출처 적힌 새 칸 전체 → 카드 이름 해시) · pickCosplayAny(칸에 source) · cutsFor(modest 는 덮는 재단만) · 재단 무게(덮는 재단 COVER_P 0.25 · 원작 그대로 세 배 · 덜 쓴 것) · isModest · itemOf(gc_ · gc_modest_) · 글은 modest → text.modest, 어른 → en_adult. 옛 칸 · 기록(source 없음)은 게임
- lib/casual-plan.js — 코스프레 고르기를 장소 고를 때로(그 재단이 설 장소가 남은 것만) · pickCosplayAny · 수영복 버전은 물가에서만(water_only) · 어른 코스프레 컷도 상황 노출 후보 · SEDUCE 표정, 수위 낮춤은 WARM 표정 · 드러내기 없음
- data/casual-tree.json — game_cosplay 옷 열셋 더함(gc_<새 재단> — 덮는 재단은 en_adult 글) + 수위 낮춤 옷 일곱(gc_modest_<덮는 재단> — en 글) · cosplay_required water_cuts 에 마이크로 비키니 · 수영복 버전, water_only 수영복 버전
- data/casual-tree-v2.json — outfit_features.add: 어른 gc_ 옷 스물넷에 allure(+ 수영복 · 목선 · 끈 · 속옷 · 하이힐 · 스타킹 · 운동복 맞는 대로), 수위 낮춤 옷은 유혹 특징 없이(운동복 · 수영복 · 주머니만)
- lib/prompt-spec.js · tools/guard-check.cjs — PROMPT_LINES casualOutputCosplayAnime · casualWardrobeCosplayAnime · casualOutputCosplayModest · casualWardrobeCosplayModest · casualCosplaySignature(open 칸)
- lib/prompt-anthro.js — 코스프레 Outfit 줄 뒤 Signature item 줄 · 애니 / 수위 낮춤 OUTPUT · WARDROBE · 어른 코스프레 컷은 Situation 줄, 수위 낮춤은 Cut · 노출 · 강도 줄 없음
- lib/prompt-ui.js · lib/words.js · prompt.html · *.html — 생성기 코스프레 고르개에 애니 · 만화 작품 · 캐릭터 「수위 낮춤」 표시, 어른 캐릭터 코스프레 컷은 상황 고르개가 열린다, anime-cosplay.json 을 읽는다(?v=cos2 — words.js 는 화면 일곱 다)
- tools/casual-plan.cjs · tools/prompt-pack.cjs · tools/casual-index.cjs — 두 목록(withAnime), 계획 · 묶음 안내에 출처 · 수위 낮춤 · 캐릭터 한글, 색인은 애니 작품 · 캐릭터 한글
- tools/casual-ledger.py — 수위 낮춤 캐릭터의 노출 재단 · 상황 노출 · 드러내기, 수영복 버전 물가 밖, 옷 ≠ itemOf 를 건다. 어른 코스프레 컷의 상황 노출은 통과
- tests/casual-plan-v2.cjs · tests/prompt-casual-v2.cjs · tests/casual-index.cjs · tests/prompt-casual-dom.cjs — 번갈아(카드 × 묶음 표본 고르게 · 둘째 묶음 다른 출처) · 어른 덮는 재단 비율 · 원작 그대로 가장 많음 · 수위 낮춤 덮는 재단만 · 수영복 버전 장소 · 어른 + street → en_adult / 수위 낮춤 + street → en · 상징 소품 줄 · 애니 색인 한글 · 옛 기록 그대로
- tests/casual-events.cjs · tests/prompt-pack.cjs — 두 목록 · 애니 / 수위 낮춤 OUTPUT 줄 · 어른 재단 글(en_adult) · 차례표 캐릭터 한글, 틀 · 갈래 사건 수는 둘씩 이상 · 합쳐 다섯(열두 명 표본이 무작위 차례에 흔들림)
- IMAGE_RULES.md · AGENTS.md — 게임 코스프레 절에 애니 · 만화 · 수위 낮춤 · 재단 스물넷 · 상징 소품

## 2026-12-01 · claude · 일상컷 사건 넓히기 — 의상 · 장소 · 표정
- 사용자 「이전에 삭제한 눈을 감고 크게 웃는 등의 과도한 표정 등을 덜 써줬으면 해」 → 「위에 적어준 추가 안에 다가 세부 의상별 사건과 행동 등도 추가해줘」 → 「이대로 진행해주고」
- data/casual-tree-v2.json — 공통 몫(네 공방 같은 글): 공통 사건 · 틀 82줄 표정 다듬기, 새 사건 166(의상 계열 28 · 사건 적던 장소 15 · 고요 · 설렘 · 발견 · 얼굴 클로즈업 15 · 옷마다 109 — vending_alley 가 없어 pl_vending_two 하나 건너뜀), 옷 활동 특징 act_* 55가지(outfit_features defaults · add, 옷 418벌)
- data/casual-tree-v2.json — pkm 자기 사건 59줄 다듬기(글 13칸 — 웃음 · 헉 · 눈 감기 → 입꼬리 · 눈이 조금 커짐, exprs 에서 laughing 빼고 laughing_open 은 작은 반응으로), 새 사건 16: 포켓몬 코스튬 다섯(act_pokecos — 꼬리 장식 문에 낌 · 귀 머리띠 · 거울 뒤태 · 진짜 같다는 말 · 장식 꿰매기), 첫 등장 무렵 다섯(인화 사진 · 스티커 사진 띠 · 종이 지도 · 손편지 우표 · 엉킨 이어폰 줄), 포켓몬 세계 안 여섯(회복 기계 소리 · 리본 훈장 · 풀숲 · 수족관 유리 · 가격표 · 배지)
- lib/casual-plan.js — 4e: 포켓몬 코스튬 컷도 사건을 받는다(코스튬 특징 act_pokecos 사건만 — cosRow), 옷 활동 특징 사건 먼저(맞는 옷마다 특징 사건이 있으면 85% · 계열 특징만이면 60% — 묶음에 타입 사건이 없으면 타입 사건은 같이 후보, 고를 컷도 그런 컷을 먼저 · 첫 캐릭터 사건은 그런 컷이 아닌 컷부터 — 다른 공방 계획에서 옷마다 사건이 145장 중 1장뿐이라, 견본 36명: 맞는 컷 28 가운데 19). 묶음 규칙은 그대로
- tests/casual-events.cjs — 사건 · 틀 글에 과한 표정 낱말 없음 · exprs 에 laughing 없음, 포켓몬 코스튬 컷엔 act_pokecos 사건만(그 사건은 코스튬 컷에만) · 다섯 줄, 옷 특징 사건이 되는 사건 컷의 셋에 하나 이상
- tools/casual-tree-v2.py · tests/casual-expand.cjs — 옷 특징의 act_*(사건 전용)는 FEATURES 검사에서 뺀다
- prompt.html — lib/casual-plan.js ?v=evx1
- IMAGE_RULES.md · AGENTS.md — 옷마다 사건 · 옷 활동 특징 · 코스튬 컷 사건 · 표정 규칙
- data/game-cosplay.json — 게임 코스프레 목록 sync — 페이트/그랜드 오더

## 2026-11-30 · claude · core v12 — 길고 가는 눈은 뜬 눈으로
- 사용자 「이거봐봐 완전 못생겼잖아」(GPT 세션 베이징 사이버펑크 · 제갈량 메카 1안 — 긴 홑꺼풀 눈이 실눈 · 눈 감은 웃음으로) → 「응 고쳐서 다시 그리는데 gpt 세션에서도 그려봐야겠어」
- lib/prompt-spec.js — style-atelier core v12 블록(core/sync.cjs): 눈 monolid_long · fox · phoenix 에 「fully open … not squinting」, half_smile 에 「eyes open」, 인상 decadent 의 heavy-lidded → 뜬 눈
- prompt.html — prompt-spec.js · look-spec.js ?v=core12

## 2026-11-30 · claude · 눈 감은 웃음 사건 컷에서도 빼기
- 사용자 「소리내어 웃는 · 눈 감김 이 표정 다시 들어갔네? 표정 기괴해서 뺐던거 같은데.」 — 삼국 · 원소에선 뺐는데 이 공방은 일상컷 후보 · 의상 계열 표정에도 남아 있었고 사건 컷이 사건 줄의 exprs 에서 그대로 골라 다시 나왔다
- lib/casual-plan.js — 일상 표정 WARM · 의상 계열 EXPR_FOR 의 laughing → laughing_open(눈 뜬 웃음), 사건 컷 표정에서 laughing 뺌. 환경 컷 두 장(WIDE_MIN)이 모자라면 다른 씨앗으로 다시 짠다(_wideTries, 표정 후보가 바뀌자 한 묶음이 환경 컷 한 장으로 나왔다) · prompt.html ?v=nolaugh

## 2026-11-30 · claude · 사건 컷 거리 섞기 · 코스프레 컷 사건
- data/casual-tree-v2.json — 사용자 「액션이라고 해서 몸 전체가 나오는 구도만 쓰는것도 좀 심심할거 같기한게」 → 「코스프레컷도 다른 필수컷처럼 전신 장면까지같이 포함시켜주고, 1~3번 추천대로 해줘.」. 사건 238 · 틀 20 모두 frames — 가까운 사건 113(44% — 가슴 위 · 허리 위도, 얼굴만으로 읽히는 다섯은 얼굴 클로즈업도) · 넓은 사건 145(넓은 셋). not_cosplay 21(옷을 덮거나 바꾸는 사건 · 작은 포켓몬 무리), cosplay_event_prop_skip(가면 · 머리띠 · 모자 · 게임기 · 무기 …). 순간 not_situ 13(젖음 · 눈 · 비 · 옷 · 신발 · 무중력 머리)
- lib/casual-plan.js — 4e: 좁은 컷은 넓히지 않고 그 프레이밍을 받는 사건(CLOSE_EVENT_FRAMES · 묶음에 CLOSE_EVENT_MAX 한 장 — 캐릭터 사건 다음에 먼저), 게임 코스프레 컷도 사건(reqLikeOf — 필수 셋과 REQ_EVENT_MAX 두 장을 같이, eventCosplayOk), 포켓몬 코스튬은 그대로. 4d: 상황 노출 컷도 순간(확률 0.5 · 묶음 세 장 한도 그대로 · not_situ 빼고, 사건은 그대로 없음)
- tools/casual-ledger.py — 새 열한 장 묶음의 가까운 프레이밍 사건 두 장 이상을 막는다
- lib/prompt-spec.js · lib/prompt-anthro.js — 사용자 「응 자유칸 주문에도 넣어줘」: 자유 장면 사건 주문 뒤에 거리 줄 FREE_SCENE.eventDistance(가까운 사건도 · 묶음의 다른 사건 컷과 섞기). 다른 줄 · 코스프레 줄 · 상황 줄은 그대로. prompt.html ?v=frames1
- tests/casual-events.cjs — frames 꼴 · 가까운 30 ~ 50% · 계획의 사건 프레이밍이 그 사건 frames 안 · 가까운 사건 한 장까지 · 섞임 · 코스프레 컷 사건(뺀 줄 없음 · 코스프레 줄 그대로 · EVENT 줄) · 상황 컷 순간(겹치는 순간 없음 · 상황 줄 그대로) · 자유 장면 거리 줄 · 장부 check 가까운 둘. 견본 40명: 사건 컷 112 중 가까운 40, 사건 둘 이상 40묶음 모두 섞임, 코스프레 컷 사건 19/40, 상황 컷 순간 15/40. 세계컷 · 폼 · GPT 주문 그대로(prompt-snapshot diff 0)
- IMAGE_RULES.md · AGENTS.md — 「거리 섞기 · 코스프레 컷 사건」 · 상황 컷 순간 · 자유 장면 거리 줄, 넓은 사건 줄 · 사건 안 얹는 컷 목록 바로잡기
- lib/prompt-spec.js · lib/prompt-anthro.js · tools/guard-check.cjs — 뒤따라: 자유 장면 거리 줄 스무 낱말로(뜻 그대로), 가까운 사건 컷(얼굴 · 가슴 위 · 허리 위)엔 다리 · 무게 · 서는 꼴 말 없는 ACTION 줄 casualEventActionClose(넓은 컷 줄 그대로, 가드 open 칸에 더함). 실제 묶음(prompt-pack) 낱말 — 상황 + 순간 가장 긴 것 1397 · 코스프레 + 사건 1373 · 가까운 사건 1411로 상한 1450 안. 자유 장면 가장 긴 것 1482 는 거리 줄(20) 없이도 1462 라 그 전부터 넘던 것(보통 컷 1516 · 넓은 사건 1480 도 그 전부터) — 상한은 안 올렸다
- tests/casual-events.cjs — 가까운 컷 ACTION 줄 · 넓은 컷 원래 줄, 실제 묶음에서 상황 + 순간 1450 안 · 거리 줄 스무 낱말까지 · 묶음의 ACTION 줄

## 2026-11-30 · claude · 일상컷 인물 사건 필수 · 한 장 더
- lib/casual-plan.js — 사용자 「인물 사건은 필수로 나오게 하는게 좋을거 같고, 갈래나 의상 등의 늘은거에 비해 일상컷 수가 적으니 최대 생성 이미지수를 한장씩 더 만드는걸로 할까?」. 새 묶음 열 장 → 열한 장(CUTS 11 · TEN_CUTS 10 · ELEVEN_SINCE — 보통 계획 장면 한 장, 필수 · 자유 설계 칸 수 그대로). 4e 가 캐릭터 사건이 없으면 먼저 한 장(같은 차례 — 필수 갈래 컷 → 넓은 컷, 프레이밍 넓히기 · 자유 장면과 맞바꾸기), 설 컷이 없으면 다른 씨앗으로 다시 짜기(여덟 번까지) · charRows · charable. 열한 장은 같은 프레이밍 세 장까지(frameLimit — 쓰는 프레이밍이 여섯뿐). 열 장 다시 채우기(refillCount — ELEVEN_SINCE + 24시간 앞 등록분)는 열 장, 자유 장면 · 갈래 자유 · 사건 · 환경 컷은 열 장 이상이면. 버전1 계획기는 열 장 그대로
- tools/casual-plan.cjs — 새 계획 count 11(계획 칸에 count 를 적는다), 열 장 예약의 --keep 은 열 장, 버전1 은 열 장, 받을 캐릭터 사건이 없는 카드는 바로 멈춘다(1,025종 모두 있다)
- tools/casual-ledger.py — CUTS 11 · TEN_CUTS · frame_limit · 계획의 count(없는 옛 계획 파일은 열 장 이하면 열 장). 새 열한 장 묶음(버전2)의 캐릭터 사건 0 · 셋 이상 · 특징 사건 둘 이상을 막는다. 열 장 묶음 · 다시 채우기는 그대로
- tools/prompt-pack.cjs — settings version 5 열두 자리(casual11 ⑫), 계획이 열 장이면 init 이 version 4 열한 자리
- tools/image-runner.py — 새 차례 slot_set light11 · light11own(casual1~11 + casual90), light10 · light10own 차례는 그대로
- tools/prompt-snapshot.cjs — 일상 견본은 열한 장(settings version 5). 세계컷 · 폼 · GPT 주문은 diff 0
- tests/casual-events.cjs · casual-plan-v2.cjs · casual-own.cjs · casual-ledger.py · prompt-pack.cjs · image-runner.py — 열한 장 · 캐릭터 사건 한 장 이상(타입 열여덟 실제 카드 · 1,025종 받을 사건) · 장부 check 0 · 셋 · 특징 둘 · count · 열 장 묶음 · 계획 · 차례 그대로
- IMAGE_RULES.md · docs/IMAGE_AUTOMATION.md · AGENTS.md — 3절 ①+②~⑫+◆, 열한 장 구성 · 바꾼 장부 수(프레이밍 세 장) · 인물 사건 필수 · 열 장 묶음 그대로 · light11
- lib/words.js · prompt.html 외 html — 옷 색 도움말 「열 장」 → 「묶음의 컷」, ?v=casual8

## 2026-11-30 · claude · 일상컷 인물 · 세계 사건
- 사용자 「지금 다른 세션에서 사건을 추가했더니, 좀 더 재밌는 장면들이 많이 나오던데, 이걸 다듬고 더 추가하는것도 좋을거 같아」 → 1 ~ 5 의 마지막 — 그 캐릭터 · 그 종에게서 나오는 사건.
- data/casual-tree-v2.json — 타입 사건 +28(열여덟 타입 모두 넷 이상 — 토스트에 붙은 불 · 어깨에서 김이 되는 비 · 스프링클러 · 저절로 넘치는 물잔 · 손바닥 전구 · 재채기 눈송이 · 샌드백 · 보랏빛 수프 · 피해 가는 흙탕물 · 재채기 돌풍 · 저절로 따라지는 찻주전자 · 개미 행렬 · 나방 후광 · 물수제비 · 흐릿한 사진 · 그을린 케이크 · 한밤 냉장고 · 수저 탑 · 무지갯빛 웅덩이 · 하트 거품 …, 44 → 72). 종 특징 표 event_traits 스물여덟(생김새 shape · 알 그룹 egg · 키 · 몸무게 · 가장 높은 능력치 · 전설 · 환상 · 분류 + 도감 글 rx · 도감 번호)과 특징 사건 37(traits — 재채기 깃털 · 물속 미끄러지기 · 강아지처럼 몸 털기 · 공처럼 구르기 · 맨 위 칸 · 낮은 문틀 · 튀어 오른 소파 끝 · 번쩍 들린 몸 · 찻잔 받기 · 자판기 캔 · 돌풍 속 꼿꼿이 · 혼자 춤 · 몰려든 휴대폰 · 해를 보듯 돈 화분 · 손잡이 잡고 졸기 · 다 잠든 노래방 · 빈 그릇 탑 · 거울 마임 …). 글은 en + world 36 낱말까지(옛 사건 가장 긴 것 45).
- lib/casual-plan.js — traitsOf(카드 → 특징), eventOk · eventCands 가 traits 를 본다(공용 모듈 위에서 거른다 — 공용 모듈은 그대로), 캐릭터 사건(타입 · 특징) TYPE_EVENT_MAX 두 장 · 특징 사건 TRAIT_EVENT_MAX 한 장, 둘째 캐릭터 사건은 특징 사건 쪽으로 조금 먼저. tools/casual-plan.cjs subjectOf 에 traits. prompt.html ?v=events4
- tests/casual-events.cjs — 특징 표(규칙 칸 · 생김새 · 알 그룹 · 특징마다 종 다섯 이상 · 사건 하나 이상), 잠만보 · 푸린 · 메타몽 · 피카츄 특징, 캐릭터 사건마다 맞는 캐릭터에게 되는 자리가 있고 안 맞으면 안 됨, 계획(특징 사건은 그 특징 캐릭터에게만 · 한 장까지 · 캐릭터 사건 두 장까지 · 묶음마다 다름), 타입마다 넷 이상. tests/casual-plan-v2.cjs subject 기대값에 traits.
- IMAGE_RULES.md — 「인물 · 세계 사건」 한 줄. 세계컷 지시문은 그대로(tools/prompt-snapshot.cjs diff — world · form · gpt 바뀜 0), 사건 지시문 가장 긴 것 1341 낱말(상한 1450).

## 2026-11-30 · claude · 설계 확장 스킬 · 1안 대조 도구 · GPT 막기
- 사용자 「gpt 에 작업을 맡길 때나 지금 같은 반복적인 작업을 할 때, 우리 공방에 skill 을 만들어서 넣어놓으면 더 작업에 수월한게 있을까?」 → 「추천대로 1, 2랑 GPT 막기 먼저 만들어줘」 · 「응 일상컷 문구는 고칠 수 있게 풀어줘」.
- tools/prompt-snapshot.cjs(새) — save: 1,025종 × 화풍 여덟 × ① 1안 · 2안 × 노출 셋(world) · 이어가기 폼 다섯(form) · GPT 설계 주문(gpt) · 일상 견본 21종 × 고정 씨앗 열 장 + 90번(casual)을 생성기와 같은 길(prompt-pack stateOf · ST.prompt · buildFree)로 뽑아 {열쇠: sha256} + 그린 종(어느 판 · 새 판) + 견본 글. diff: 그린/안 그린 × 안 × 종류 묶음 수 · 바뀐 열쇠 · 줄 차이 · --expect-none. 전부 열쇠 131,431 · 약 40초 · 16.6 MB. 어제(acf7e7e) → 오늘 대조: 그린 종 1안 바뀜 0(세계컷 확장 기록과 같다). 막힌 열쇠 하나 — 마기아나 90번(표의 left 손이 버전2 트리에 안 맞는다, 일상 표 몫)
- tools/prompt-pack.cjs — figureOf · extras 를 내보낸다(대조 도구가 init 과 같은 체형 글을 쓰게)
- .claude/skills/design-expand/SKILL.md(새) — 설계 넓히기 차례(core → pkm 표 · 메카 표 · face-design.py → save before → 1안은 그림 없는 종만 · 2안은 새 판에 안 그린 종 → diff --drawn --variant 1 --expect-none → 바꾼 것만 검사 → ?v= · PATCH · 커밋)와 오늘 함정
- tools/guard-check.cjs(새) · .github/workflows/guard.yml(새) — GPT 막기: 기준점 뒤 커밋 가운데 작성자가 Claude · github-actions[bot] 이 아니고 [allow-text] 도 없는 커밋이 지킨 파일(설계표 · 설계표 문서 · 메카 표 · 화풍 · 원작 외형 · 가드 자신)이나 lib/prompt-spec.js 의 세계컷 칸(얼굴 · 머리 · 체형 낱말 · 화풍 글 · 메카 폼 · 칸 꼴 · GPT 칸 채우기 · PROMPT_LINES 세계 줄 · core 블록)을 바꾸면 그 칸만 커밋 앞 글로 되돌려 github-actions[bot] 커밋(Guard-Reverted 줄로 두 번 안 되돌림). 일상 칸 · 일상 자료 · 직업컷 자세 · 그림 등록은 그대로. push 마다 + 매시(그림 등록 push 는 [skip actions] 라 안 깨우므로). 이력 대조 — 일상컷 커밋 열 개는 지킨 칸 0, 세계컷 커밋 셋은 걸린다. 로컬 검사 `node tools/guard-check.cjs`
- AGENTS.md — 「GPT 세션이 손대면 안 되는 파일 · 칸」 절 · 검사 두 줄. IMAGE_RULES.md — 머리에 한 줄
- tests/prompt-snapshot.cjs(새) · tests/guard.cjs(새)

## 2026-11-29 · claude · 일상컷 확장 — 사건 다듬기 · 사건 · 갈래 · 색 · 무늬 · 옷 결
- 사용자 「일상컷 쪽에는 어떤걸 더 추가하는게 좋을까? 지금 다른 세션에서 사건을 추가했더니, 좀 더 재밌는 장면들이 많이 나오던데, 이걸 다듬고 더 추가하는것도 좋을거 같아. 그리고 갈래나 의상, 색상등을 더 늘릴 수 있음 좋을것 같아.」 → (제안 1 ~ 5) → 「1~5 다 해줘.」 — 포켓몬 · 원소 · 삼국지 · 도시 네 공방 같은 글(공통 몫은 한 번 써서 같은 손으로 넣었다).
- data/casual-tree-v2.json — 사건 121 → 173: 종류 9 → 15(설렘 · 로맨스 — 상대는 손 · 어깨만 · 장난 · 몰래 · 요리 · 손재주 실패 · 고장 · 길 잃음 · 계절 행사 — 종교 의식 없이 · 일하다 생긴 일 — 일터 k_work 만), 공통 사건 +52(옛 종류 20 · 새 종류 32, 한 장면에서 보이는 순간 · 오늘의 기계 없이), 틀 12 → 20(얼굴 숨기기 · 몰래 맛보기 · 부서짐 · 손재주 실패 · 수줍게 건네기 · 계절 선물 포장 · 일하다 보여 주기 · 갑자기 안 됨).
- data/casual-tree-v2.json — 다듬기: 그림으로 안 읽히던 사건(소리 · 화면 밖 원인)을 보이는 순간으로(탄 토스트 연기 · 문 두드리는 손 · 무대 옆 손짓 · 코스튬 대회 런웨이 · 창밖 등불 · 놓친 정거장 · 터진 튜브 — 공방이 고쳐 쓴 글은 그대로), 조건 조이기 — 옷 특징 outfit · not_outfit(다이빙 = 수영복 특징 · 질주 · 정상 · 슛 · 풍선 · 막차 · 지각 · 낚시에 하이힐 X · 돌 틈 굽 = 하이힐), 날씨 · 시간대(폭풍 창 = 비 · 선크림 · 아이스크림 · 스프링클러는 낮), 무지개는 실내 X, 틀 소품(높이 걸린 것은 가벼운 것만 · 질주 · 되찾기엔 쏟는 것 · 무거운 것 X).
- data/casual-tree-v2.json — 빈도(검사에 숫자): 열 장 묶음 계획 장면 사건 2 ~ 4장(검사 12명 343333333322 — 일곱 장당 3장 안팎) + 자유 장면 두 칸의 사건 종류, 한 캐릭터 안 종류 겹침 0. 사용자가 앞서 정한 「4 ~ 6장」(자유 칸 포함)은 그대로 두었다.
- data/casual-tree-v2.json — 옷 결: 소재 16 → 21(워싱 데님 · 크러쉬드 벨벳 · 시퀸 · 비닐 · 페이크 퍼 — 추운 철에만), 핏 7 → 10(오버사이즈 크롭 · 바디콘 · 릴랙스 와이드), 무늬 축 새로(민무늬 · 체크 · 스트라이프 · 도트 · 꽃무늬 · 레이스 · 퀼팅 · 애니멀 · 페이즐리 · 하운드투스 · 그라데이션 — 무늬 · 레이스 · 비침 · 갑옷이 든 옷엔 없음, 코스프레 · 무대 · 할로윈은 민무늬만, 민무늬 무게 6 — 옷 색 줄이 있는 컷 넷에 셋쯤). 새 갈래 옷 특징 기본값 · 옷마다 더하기 · outfit_rules(여섯 다 놀이터 X · 클럽은 직업 현장 X · 고딕은 직업 현장 X · 오피스 · 겨울옷은 물가 X · 아웃도어는 바깥만) · awkward 넷 · 옛 꾸밈 fams 에 새 갈래.
- data/casual-tree.json — 갈래 22 → 28(스트리트 · 테크웨어 17 · 오피스 · 비즈니스 16 · 아웃도어 · 캠핑 15 · 클럽 · 파티 17 · 겨울 아우터 · 니트 16 · 고딕 · 다크 16), 얇은 갈래 열셋 +5벌(홈웨어 · 목욕 · 운동복 · 저녁 · 서브컬처 · 화보 · 웨딩 · 레트로 · 동탄룩 · 모험가 · 드레이프 · 휴양지 · 직업복 work 15 → 20) — 옷 598 → 760, 새 옷은 start_median. 시대(지금 · 현실 쪽, 파티 · 고딕은 무대 · 환상도)와 어울리는 장소 outfits 에 붙였다(버전1 길 · 검사기).
- lib/prompt-spec.js — 옷 색 묶음 12 → 16(메탈릭 · 네온 · 더스티 · 딥 다크 — 어스톤 · 모노 · 주얼 색은 이미 카멜 · 블랙 · 에메랄드 같은 갈래 안에 있다).
- lib/casual-tree-v2.js — 공용 모듈(style-atelier shared — sync): eventOutfitOk(outfit · not_outfit) · patternText(무늬 축 line color 는 styleText 밖) · spreadStyles 의 값 무게(weight).
- lib/prompt-anthro.js — 옷 색 줄(Outfit colours)에 무늬 — 「<색> with <무늬>」(색 글에 with 가 있으면 and), 줄 수 그대로.
- tools/casual-detail.cjs — 도감 장면 풀이에 민무늬(글 없는 값)는 안 적는다.
- lib/casual-plan.js — 새 갈래(옷이 다 start_median)는 쓴 갈래의 가운데 값에서 시작(freshFams — 원소 · 삼국지 · 도시 계획기의 FAMS 와 같다, 안 그러면 한동안 옷 자유 칸마다 새 갈래).
- prompt.html — prompt-spec · casual-tree-v2 · prompt-anthro · casual-plan ?v=casualx.
- IMAGE_RULES.md · AGENTS.md — 일상컷 확장 한 줄 · 검사 줄. tests/casual-expand.cjs(새) · tests/casual-events.cjs — 옷 색 줄 무늬.

## 2026-11-29 · claude · 세계컷 확장 — 실루엣 · 체형 · 헤어 · 의상 디테일
- 사용자 「가장 눈에 띄는 변화는 실루엣이나 체형, 외모, 머리스타일에 변화를 주는거라 그쪽도 더 늘려보자」 → 「응 추천대로해주고, 실루엣은 아까 위에 추천한거처럼 의상디테일 칸도 넣자」.
- lib/prompt-spec.js — core v11 체형 여섯(`VOCAB_EN.body` athletic_hourglass · soft_plush · long_legged_curvy · muscular_curvy · wasp_waist · top_heavy_slim, 글은 core 글) · 외형 칸 body type 선택지 · 풀이 · 그림 수치(`BODY_V11_ROWS`, v6 꼴 — 값 + 「 — 」 + 풀이 = core 글). 헤어스타일 열둘의 pkm 판: 같은 뜻이 있는 넷은 그 값(high ponytail · twin braids · buns with tails · blunt cut), 나머지 여덟을 `HAIR_BOLD_ROWS` 끝에(french braid · bubble ponytail · butterfly layers · crimped waves · bob with front locks · wavy bob · half-up buns · side-shaved braid — 보브 둘은 짧게 고정, 나머지는 긴 · 아주 긴). 칸 머리 `MECHA DETAILS` → `Costume details`. GPT 칸 채우기 `fill.det` · `detailParts` · 검사 말 여섯. core:v11 블록(style-atelier `core/sync.cjs`, `--check` 같음)
- data/concept-mecha.json — 큰 실루엣 19 → 27(무대 프릴 · 사무라이 소데 · 잠수 압력복 · 레이싱 에어로 · 대형 방패 팔 · 투명 캐노피 · 리본 추진기 · 등껍질 돔, `added`), 타입 추천 셋 → 여섯(앞 셋 = 옛 추천 — `lock.types_n`), 부위 부품 부위마다 여섯(어깨 · 흉부 · 팔 · 허리·골반 · 다리 · 등 · 머리 +13, `not_with` · `skin` — 드러난 어깨 · 쇄골 흉갑 · 하이컷은 노출이라 디테일로 안 고른다), 의상 디테일 칸 `detail`(부위 일곱 · 둘)
- lib/concept-mecha.js — `fits`(디테일이 실루엣과 맞나 — owns · not_with · skin), `lines(C, types, sel, detail)` 가 실루엣 줄 바로 뒤 `MECHA DETAILS:` 줄(실루엣이 쥔 부위 · 직접 고른 부위는 빠진다), `choose` 의 `lock`(그림 있는 종 1안 — 넓히기 전과 같은 실루엣) · `detail`(디테일과 맞는 실루엣만)
- lib/prompt-anthro.js — 설계표 `outfit_detail` 이 있으면(설계를 켰을 때) 디테일 줄, 칸 꼴은 3칸 Silhouette 줄 바로 뒤 `Costume details: …; ….`. GPT 주문 `[COSTUME DETAILS: …]` 칸(우리 줄이 없으면 실루엣 줄 뒤에 칸만) · 부위 목록 · 실루엣이 쥔 부위 · 검사 `detErrors`(목록 글 둘 · 다른 부위 · 우리 1안 · 2안 짝 아님 · 고른 실루엣과 맞게)
- lib/prompt-state.js — designOf 가 2안 `outfit_detail` 을 잇는다. lib/prompt-ui.js · lib/words.js — 설계 칸에 의상 디테일 목록. prompt.html — prompt-spec · prompt-anthro · prompt-state · concept-mecha · prompt-ui `?v=worldx`
- tools/prompt-pack.cjs — 1안 자동 실루엣: 그림 있는 종(data/img.json)은 `lock`, 그림 없는 종은 1안 디테일과 맞는 실루엣. 2안 `altMecha` 는 타입 추천 여섯에서 2안 디테일과 맞는 것
- tools/face-design.py — 체형 열여덟(`BODIES` + v11 여섯 · 점수 표, 근육 굴곡형은 격투 · 드래곤 · 땅 · 바위 · 강철 가족만 3% 까지), 머리 여덟(묶음 · 길이 · 공들임 · 앞머리 · 가르마 · 단서 점수), 의상 디테일(`detail` · `check_detail` — 원작이 쥔 부위 빼고 · 같은 계열 같은 둘 없음 · 2안은 1안과 안 겹침 · 맞는 타입 추천 실루엣 셋 이상), `v11`(그림 없는 종 1안 — 가족 해시 35% 체형 · 종 해시 30% 머리를 새 값으로, 규칙을 다 지킬 때만), 2안 체형을 열여덟에 고르게(`BODY_BAL2`), `rules.hair` 를 `hair_rules()` 로, 문서 「의상 디테일」 절 · 1안 · 2안 디테일 줄
- data/face-design.json — 그림 없는 종 1안: 체형 52종 · 머리 53종이 v11 새 값, 디테일 288종. 2안 1,025종 다시(`alt --redo` — pick 은 아무도 없었다): 새 체형 318종(롱다리 굴곡 89 · 말랑 풍만 59 · 탄탄한 모래시계 57 · 개미허리 46 · 상체 볼륨 37 · 근육 굴곡 30) · 새 머리 142종, 디테일 1,025종. `--check` 문제 0 — 1안 + 2안 얼굴 2,050개 서로 다름 · 넷 이상 같은 쌍 0 · 같은 계열 · 머리 상한 · 가족 체형 · 피부 · 디테일
- docs/CHARACTER_FACE_DESIGNS.md — `render` 다시(의상 디테일 절 · 칸 · Costume details 줄, 체형 · 머리 v11). docs/CONCEPT_MECHA.md 「세계컷 확장」 절. AGENTS.md · IMAGE_RULES.md — 짧게
- tests/concept-mecha.cjs(27 · 여섯 · lock 800번 같음 · detail · fits · 디테일 줄) · face-design.cjs(8. 의상 디테일) · prompt-pack.cjs(디테일 칸 · 틀린 디테일 다섯 가지 · 2안 디테일이면 걸린다) · prompt-sections.cjs(대조표에 MECHA DETAILS) · concept-mecha-screen.cjs(설계 칸 디테일 · 줄 자리)
- 대조 — 그림 있는 737종 × 화풍 여덟의 1안 지시문(묶음 ① 1안 · 생성기 ① · 일상컷) 5,896 × 3 가 글자 하나 다르지 않다. 그림 없는 288종의 1안과 2안 전부는 바뀌었다(낱말 최대 1,002 · 2안 983 — 상한 안)

## 2026-11-29 · claude · 기본 화풍 새 판 · 그린 사람에게도 2안
- lib/prompt-spec.js — 기본 화풍 2판 `anime_25d_gloss_r2`(「애니 2.5D 광택 · 2판」) — ART_STYLES 풀이 · ACTION/CASUAL_STYLE_CORES 는 `anime_25d_gloss` 와 글자 하나 다르지 않다. `DEFAULT_STYLE` 을 새 키로, 판 차례 `DEFAULT_EDITIONS`(옛 판 → 새 판). 사용자 「처음 이미지 그릴 때보다 설계 규칙도 많이 바꼈지? 그러면 새로 받는게 좋을 거 같아. 2안을 추가 했으니 1안은 그대로 두고, 2안만 설계쪽에 추가하는걸로 하자」
- tools/sync-styles.cjs · data/style.json — 화풍 열아홉, `default` · `editions` 칸(파이썬 도구가 읽는다). 옛 판 그림은 「애니 2.5D 광택」 그대로, 새 판 목록은 빈 채로(도감 화풍 고르개에 둘 다)
- tools/image-runner.py — 새 차례의 화풍 STYLE 을 `data/style.json` default 에서(하드코딩 빼기)
- tools/prompt-pack.cjs · prompt.html — 기본 화풍 말 · `prompt-spec.js?v=redraw`(묶음 기본 화풍은 S.DEFAULT_STYLE 그대로 따라간다)
- tools/face-design.py — 1안 잠금(hair_locked · build 얼굴 무게 · spread 체형 · 피부)은 두 판의 ① 을 다 센다(1안 그대로). 「그린 종」 `drawn_new` = 새 판에 그림이 있는 종 — alt 기본 대상 · parting 2안 · check_alt 가 이것으로. parting 은 그림 있는 종(어느 판이든)의 1안을 손대지 않는다. 문서 그리기 말
- data/face-design.json — `alt` 로 옛 판 그림만 있던 737종에 2안(288 → 1,025종, 1안 · 기존 2안 288종은 그대로, 2안 가르마는 alt 가 같이). `--check` 문제 0 — 1안 + 2안 얼굴 2,050개 서로 다름 · 넷 이상 같은 쌍 0 · 같은 계열 · 머리 상한 · 가족 체형 · 피부
- docs/CHARACTER_FACE_DESIGNS.md — `render` 다시(2안 1,025종 · 2안 절 · 머리 잠금 판 말)
- tools/casual-ledger.py — 등록분에 화풍(`style` — 생성기 상태, 없으면 그림 이름), 예약에 화풍(계획기가 적으면 도장에도), 화풍을 적은 예약은 같은 화풍 등록분이 올라와야 끝난다(다시 그리기 예약이 옛 판 등록분으로 지워지지 않게 — 화풍 없는 예약은 전과 같이)
- tools/casual-plan.cjs — `--redraw`(옛 판 일상컷이 있는 카드는 새 판 세계컷 ① 을 고른 뒤 열 장 + 90번 새로 — 없으면 멈춘다), 계획 캐릭터에 `style`, 90번 있음(ownDone)은 새 판 것만
- tools/api-fill.cjs — 2안 없는 묶음 말
- IMAGE_RULES.md · AGENTS.md · docs/IMAGE_AUTOMATION.md — 기본 화풍 2판 · 옛 판은 「애니 2.5D 광택」 에 그대로 · 세계컷 먼저 → 고른 뒤 일상컷(`--redraw`) · 누구나 여섯 장 · 「그린 종」 = 새 판
- tests/styles.cjs · prompt-engine.cjs · prompt-screen.cjs · prompt-pack.cjs · image-runner.py · face-design.cjs · face-design-hair-lock.py · casual-ledger.py · casual-own.cjs — 2판 = 1판 글 · 기본 · 판 차례, 피카츄 2안 고르기, 2안 없는 종 길은 설계표 사본으로, 그린 종 = 새 판(옛 판만 그린 종은 2안만 받고 1안 그대로), 화풍 있는 예약 · 다시 그리기 계획
- 대조 — 1,025종 × 화풍 여덟(새 키 포함)의 1안 지시문(① 경장 새 인물 1안 · 일상컷 고른 안) 7,175개가 고치기 전과 글자 하나 다르지 않고, 새 키 1,025개는 옛 기본 화풍 것과 같다. 견본 15종의 묶음 `light-prompt.txt` 도 그대로(다른 것은 settings · ui 의 화풍 키뿐)


## 2026-11-29 · claude · 가르마 · 머리 길이 설계
- tools/face-design.py — 사용자 「머리길이, 가르마는 설계에서 안들어갔구나」 → 「둘 다 넣어주고」. pkm 은 길이 칸이 이미 있어 가르마(parting)만 더했다: 앞머리가 가르마를 드러낼 때만(없음 · 옆머리 아무거나, 뒤로 넘긴 앞머리 가운데 · 없음, 옆 · 긴 옆 · 한쪽 눈 · 비대칭은 비낀 · 깊은 옆, 일자 · 베이비 · 삐침 · 시스루 · 커튼 · 가운데 가른 앞머리는 없음), 헤어스타일이 좁힌다(넘긴 머리 없음 · 한쪽 민 머리 깊은 옆 · 둘로 묶는 머리 가운데 쪽 · 숱이 덮는 머리 없음). 새 명령 `parting`(그림 없는 종의 1안 · 2안, 종 이름 · 안 해시 + 앞머리별로 쓴 수가 적은 쪽, `--card` · `--redo`), `alt` 가 새 2안에 같이 넣고, `build` 는 머리가 그대로면 가르마를 지키고 빠진 것은 채운다(그리고 2안 alt · 고른 안 pick 을 지우던 것도 이어받게 고쳤다). check: 값은 생성기 열쇠 넷 · 앞머리 · 헤어스타일에 맞게 · 그림 없는 종은 맞으면 꼭 · 길이를 말하는 헤어스타일 글(픽시 · 보브 · 한쪽 민 긴 머리 · 무릎 · 바닥 · 허리 …)과 길이 칸이 맞는다(지금 위반 0 — 고칠 것 없음). 문서 머리 칸 · 규칙 · 분포
- data/face-design.json — 그림 없는 288종에 가르마: 1안 128 · 2안 111(가운데 21 · 살짝 비낀 100 · 깊은 옆 100 · 안 보임 18). rules.hair.parting · note. 그림 있는 737종의 머리는 그대로
- lib/prompt-spec.js — HAIR_KEYS 에 parting. GPT 칸 채우기 fill.hair 에 「그 글에 길이와, 앞머리가 가르마를 드러내면 가르마도」 한 마디(칸은 그대로 자유 글)
- lib/prompt-anthro.js — hairItems: 설계 가르마를 앞머리 뒤 「a … part」(안 보임은 관사 없이), 가르마나 앞머리를 직접 고르면 빠진다. 그림 있는 종 지시문은 글자 하나 그대로(737종 견줌)
- lib/prompt-ui.js — 설계 머리 목록: 앞머리를 고르면 가르마도 「직접 고른 값」 표시
- prompt.html — prompt-spec · prompt-anthro · prompt-ui ?v=hair10
- tests/face-design.cjs — HAIR_KEYS 넷 · 머리 항목 셋 + 가르마 · 가르마 규칙(앞머리 · 헤어스타일 · 그림 없는 종 · 넷 다 쓰임) · HAIR 줄 자리 · 고르면 빠짐 · 도구 검사가 가르마 위반을 건다
- docs/CHARACTER_FACE_DESIGNS.md — 다시 그림(문서 = 엔진)
- AGENTS.md · IMAGE_RULES.md — HAIR 줄에 가르마

## 2026-11-29 · claude · 일상컷 사건 — 풀이를 공용 모듈로
- lib/casual-tree-v2.js(공용 모듈 sync) — 사건 풀이 · 조건 · 후보(eventRowOf · eventOk · eventCands · propFits)가 공용 모듈로 갔다(사용자 「다른 공방에도 적용해줘」). lib/casual-plan.js 는 같은 이름으로 공용 모듈을 부른다. lib/prompt-anthro.js · tools/casual-detail.cjs(네 공방 같은 글)도 공용 모듈 eventRowOf 로 푼다.

## 2026-11-29 · claude · 일상컷 사건 — 캐릭터 타입 사건
- 사용자 「케릭터 특징에서도 넣어줘. 넣으면 재밌는 컷들이 더 나올거 같네」.
- data/casual-tree-v2.json — 타입 사건 44(types — 열여덟 타입마다 두세 개: 전기 손대자 켜진 불빛 · 정전기 머리 · 폰 충전 줄, 불꽃 저절로 켜진 촛불 · 재채기 불꽃, 물 혼자만 내리는 비, 풀 걸음마다 피는 꽃, 얼음 얼어 버린 음료, 격투 한 손으로 받은 상자, 에스퍼 떠오른 물건들, 고스트 문 반쯤 통과, 악 졸졸 따라오는 고양이들, 강철 손에 붙는 열쇠 …). 「kids-free」 같은 어색한 반응 글을 다듬었다.
- lib/casual-plan.js — eventOk · eventCands 가 subject.types 를 본다(타입 사건은 그 타입 캐릭터에게만), 첫 타입 사건만 조금 먼저, 캐릭터당 TYPE_EVENT_MAX 두 장. tools/casual-plan.cjs subjectOf 에 types(카드 element · element2). prompt.html ?v=event4
- tests/casual-events.cjs — 타입 표 · 타입이 다르면 안 붙음 · 계획(타입 사건 · 두 장까지), tests/casual-plan-v2.cjs subject 기대값에 types. API 시험(헬가 · 핫삼, 올리지 않음) — 촛불 · 별빛 · 반딧불이 · 실 해먹 모두 타입이 읽힌다.

## 2026-11-29 · claude · 일상컷 사건 늘리기 — 필수 갈래 사건 · 틀 × 소품 · 4 ~ 6장
- 사용자 「사건 컷 종류랑 비율을 더 늘려도 좋겠는데 … 따로 설계문 없이 늘린 방법도 있으려나?」 → 「필수컷에도 넣으면 좋을거 같은데. 기존 사건에 이제 필수컷에 어울리는 사건들도 같이해서」 · 「6장 이내인데 … 4-6장 범위로」 · 「필수 갈래별 사건 · 틀 × 소품 자동 조립」.
- data/casual-tree-v2.json — 필수 갈래 사건 31(ofams — 수영복 11 · 란제리풍 10 · 롤플레이 10, 노출을 일으키는 사건은 없다), event_templates 12(틀 × 소품 — 미끄러진 것 잡기 · 부딪혀 날아감 · 바람에 날아감 · 안에서 찾은 것 · 한아름 짐 · 물에 빠뜨림 · 높이 걸림 · 새가 채 감 · 처음 써 보기 · 선물 · 잃어버린 줄 알았던 것 · 쥐고 질주), event_prop_skip(손에 쥐는 물건이 아닌 소품). 수영복 컷이 물가 아닌 곳에도 놓여 수영복 사건 몇은 물가 조건을 풀고 「불다가 터진 튜브」 를 더했다. 침대 사건은 개인 공간만(하맘에 붙었다).
- lib/casual-plan.js — eventRowOf(틀 사건 「<틀>.<소품>」 풀이) · propFits · eventCands(손으로 쓴 사건 + 틀마다 하나), 계획 장면 사건 2 ~ 4장(EVENT_MIN · EVENT_N) — 자유 장면 둘과 합쳐 4 ~ 6장, 필수 갈래 컷 먼저(REQ_EVENT_MAX 두 장), 그 옷 갈래 사건은 조금 먼저, 틀은 틀 하나로 센다.
- lib/prompt-anthro.js · tools/casual-detail.cjs(네 공방 같은 글) — 틀 사건도 계획기 eventRowOf 로 푼다(도감은 계획기를 못 읽는 공방이면 예전대로). prompt.html ?v=event3
- tests/casual-events.cjs — 필수 갈래 사건 · 틀 표 · 풀이 · 계획(4 ~ 6장 · 필수 둘까지). API 시험(쟝고, 올리지 않음) — 튜브 터짐 · 찾은 안경 · 무대로 뛰기 모두 사건이 읽힌다.

## 2026-11-29 · claude · 도감 장면 풀이 — 사건 컷은 사건 이름
- 사용자 「도감 보기에서 그림 밑에 장면 설명칸이 있는데, 사건이 있는 컷에 바닥에 앉기 같은 자세 설명이 들어가 있어. 그림 자체는 사건으로 만들어졌는데, 이 부분 때문에 내용이 헷갈릴거 같아」.
- tools/casual-detail.cjs(네 공방 같은 글) — 사건 컷(scene.event 가 그 공방 표 events 에 있을 때)은 하는 일 = 사건 이름, 시선 · 몸 방향 · 순간은 안 싣는다(지시문이 그 줄들을 안 쓴다 — 계획의 몸 칸은 장부 비교용). 색인 data/casual-index.json 은 다음 그림 등록 때 워크플로가 다시 만든다.
- tests/casual-events.cjs — 도감 장면 풀이 검사.

## 2026-11-29 · claude · 사건 컷 — 행동 · 시선 · 표정 줄 강화(API 시험)
- 사용자 「자유장면 말고 필수컷에도 넣을 수 있나? api로 몇 장 테스트 이미지 만들어줘」 → 「두 가지 다 테스트해줘」 → 「응 다음 시험까지 해줘」. 필수 컷엔 이미 들어간다(가상 20명 — 사건 40개 중 28개가 필수 갈래 컷). 쟝고 ① 을 붙여 API(gpt-image-2.5-sunburst, medium)로 13장 — 그림 저장소엔 안 올렸다.
- 첫 4장: 셋은 사건 한가운데로 나왔는데 노출 큰 수영복 컷(우산 뒤집힘)은 다리 벌린 보여주기 자세 · 카메라 보며 웃음.
- lib/prompt-spec.js casualEventAction — 카메라를 보거나 연기하지 않고, 보여주기 자세(다리 넓게 · 골반 꺾기 · 허리 젖히기) 없이 다리 · 무게가 사건을 따른다, 얼굴은 사건의 감정. 같은 컷 두 장: 다리는 버티기 · 걷기로 바뀜, 얼굴은 여전히 카메라 · 웃음. 빛 사건 셋(정전 촛불 · 첫눈 · 첫 불꽃)은 빛이 바뀌고 동작이 나옴 — 불꽃은 하늘을 덜 봄.
- 사건 컷에 시선 줄 casualEventGaze(눈은 사건 쪽, 보는 사람이 아니다) · lib/prompt-anthro.js 사건 컷 표정 끝 「Show it clearly」(보통 컷은 그대로 「mildly」). 다시 두 장씩: 불꽃은 고개를 들어 하늘을 봄, 우산은 이를 악문 힘쓰는 얼굴로 우산 쪽을 봄(사용자 「우산쪽 잘 보는데」 — 처음엔 「눈은 아직 보는 사람 쪽」 으로 잘못 적었다).
- tests/casual-events.cjs — 사건 컷은 시선 줄 하나 · 표정 「clearly」, 보통 컷은 그대로. prompt.html ?v=event2

## 2026-11-29 · claude · 일상컷 사건 — 「무슨 일이 일어나고 있나」 층
- 사용자 「각 공방 일상컷 구분을 엄청 많이 해놨는데도 겹치는 느낌이 많은 원인이 무엇일까 … 특별한 상황에 대한 설정이 없는것 같아」 → 검토 다섯 가지(사건 칸 · 캐릭터에서 나오는 사건 · 주변의 반응 · 넓은 컷 보장 · 사건 종류로 겹침 보기) → 「5가지 다 넣어도 좋을 거 같은 아이디어네」. 최근 일상컷 1,892장: 장소 252곳 · 옷 · 표정은 고르게 퍼졌는데 소품 동작 없음 65% · 양손 「자연스럽게」 33% · 시선 카메라 39% · 순간 없음 93% — 그림의 뼈대가 늘 「장소 앞에서 포즈 잡은 한 사람」. 포켓몬공방 먼저.
- data/casual-tree-v2.json — events 46개 · event_kinds 아홉(날씨 돌발 · 실수 사고 · 만남 작별 · 축제 행사 · 승부 도전 · 발견 · 서두름 · 축하 · 뜻밖의 고요) · note_events. 조건은 순간(moments)과 같은 꼴(needs · needs_any · not_has · places · eras · weather · times), world(주변의 반응) · exprs(표정 후보).
- lib/casual-plan.js — planV2 4e: 계획 장면 두 장까지 사건(event), 자유 장면(sfree · xfree)엔 사건 종류(evkind), 한 캐릭터 안 종류 안 겹침, 덜 쓴 사건부터(바로 앞 세 명이 쓴 사건은 다른 후보가 있으면 건너뜀). 사건은 넓은 컷에서만 — 좁은 컷이면 프레이밍을 넓히거나 자유 장면 컷과 맞바꾼다(모듈 repair 로 다시 맞춤). 환경 컷 두 장 보장(4 — 후보 더하기 · 점수 · 남은 자리). 사건 컷은 순간을 안 겹치고 움직임 축 mostly active, 표정은 exprs 에서(없으면 빈 칸), 날씨 · 시간대가 사건과 안 맞으면 비운다. V2_FIELDS 에 event · evkind, eventOk · eventKind 내보냄.
- lib/prompt-anthro.js · lib/prompt-spec.js · lib/prompt-state.js — 사건 컷은 자세 · 받침 · 손 · 소품 · 다리 · 시선 · 돌아보기 줄 대신 EVENT · ACTION 두 줄, COMPOSITION 은 프레이밍 · 카메라 · 화면 자리만(환경 컷이면 「인물은 삼분의 일까지」), world 가 있으면 ONE MAIN FIGURE 줄이 figureEvent. 자유 장면 주문에 FREE_SCENE.event(캐릭터에게서 나오는 사건 · 진행 중 · 주변 반응 · 넓은 구도). 계획 칸(PLAN_V2 · SCENE_V2)에 event · evkind. prompt.html ?v=event1
- tools/casual-ledger.py V2_KEYS 에 event · evkind(다음 계획이 덜 쓴 사건을 고르게). tools/casual-plan.cjs — 컷 줄에 「◆ 사건 …」 · 「◆ 사건 종류 …」, --avoid 칸 event · evkind.
- tests/casual-events.cjs(새) — 표 · 계획(열두 명 모두 사건 두 장 · 종류 안 겹침 · 환경 컷 둘 · 장부 check · 피할 값) · 지시문. IMAGE_RULES.md 일상컷 절 · AGENTS.md 검사 목록.
- 못 한 것: 화면 검사(prompt-pack-screen · casual-plan-screen)는 이 환경에서 변경 전에도 시간 초과라 못 돌렸다. 도감 일상컷 상세(tools/casual-detail.cjs)에 사건 표시는 아직 없다. 원소 · 삼국지 · 도시는 다음 — 공용 모듈로 올릴 때 eventOk 를 style-atelier shared 로 옮긴다.
## 2026-11-29 · claude · 우리 2안 · 세계컷 6장
- data/face-design.json — 그림 없는 288종에 우리 2안(alt — 얼굴 열세 칸 · 헤어스타일(다른 묶음) · 앞머리 · 그 종의 색 안의 머리색 · 눈색 · 분위기 · 피부 · 체형이 1안과 다르다), 1안은 그대로. 고른 안은 pick {light: 2}
- tools/face-design.py — alt(그림 없는 종 · --card 로 그림 있는 종) · pick · picks(그림 저장소 ① 기록 generation.design 으로 고른 안 맞추기 — 등록 워크플로가 돌린다) · 2안 검사(1안 + 2안 얼굴 겹침 · 같은 계열 · 머리 상한 · 가족 체형 · 피부) · 설계표 문서에 2안 칸
- docs/CHARACTER_FACE_DESIGNS.md — 다시 그림: 「우리 2안」 절 · 종마다 2안 칸과 FACE · HAIR · HAIR COLOR 줄(문서 = 엔진)
- lib/prompt-state.js — 공용 손 designOf · pickOf(고른 안 · st.design 으로 다른 안), 생성기 입력이 고른 안의 설계를 쓴다
- lib/prompt-anthro.js — 2안 머리색 줄(HAIR COLOR: her hair is …) · 그 종의 색(creatureColours · mainHue · hairColourChoices) · 일상컷 체형 · 옷 색 머리 hue 는 고른 안 · GPT 칸 채우기 B6~B9(우리 1안 · 2안 둘 다 뺀 목록, [HAIR COLOUR] 칸, 얼굴 칸 아홉 — 광대 · 눈매 디테일, 체형 반드시 다르게, 눈색은 우리 것도, 머리 갈래는 2안 갈래도 뺀다)
- lib/prompt-spec.js — hairColor 줄 · FREE_DESIGN.fill 글(both · hcol · body · face · two) · 검사 말 hcol_*
- tools/prompt-pack.cjs — ① light-prompt2.txt · light-ui2.json(2안 — settings light.mecha_alt 실루엣 · 2안 체형), 설계 주문은 둘 다와 다르게, INDEX 여섯 장(1 · 2 1안 · 3 · 4 2안 · 5 GPT 1 · 6 GPT 2), 고른 종도 light-prompt.txt 는 1안, submitted --slot light2
- tools/world-fill-check.cjs — 묶음의 2안 · 그 종의 색까지 읽어 GPT 칸 검사
- tools/api-fill.cjs — world(여섯 장 차례 ours1 · ours2 · alt1 · alt2 · gpt1 · gpt2) · sheet 여섯 장 이름표
- tools/design-near.cjs · tools/casual-plan.cjs — 고른 안의 설계 · 머리색(subject.hair), 기록 gpt1 · gpt2 도 GPT 설계로
- lib/prompt-ui.js · lib/words.js — 생성기 「설계 안」 1안 · 2안 고르기(2안이 있는 종)
- .github/workflows/register-images.yml — 「고른 안」 단계(picks → 설계표 검사 · 문서 다시 그리기, 깨지면 설계표만 되돌림) · 되커밋에 설계표 · 문서
- IMAGE_RULES.md · docs/IMAGE_AUTOMATION.md · AGENTS.md — ① 여섯 장 · 번호 · 기록 generation.design(ours1 · ours2 · gpt1 · gpt2) · GPT 세션 길은 워크플로가 고른 안을 적는다
- tests/face-design.cjs · prompt-pack.cjs · prompt-engine.cjs · prompt-sections.cjs · prompt-screen.cjs · casual-plan-v2.cjs — 2안 규칙 · 여섯 장 묶음 · GPT 칸 · 머리색 줄 · 칸 꼴 · 화면 고르기 · 고른 안(가짜 기록) (prompt-screen 의 얼굴 항목 수 · 피카츄 머리 줄은 옛 기대값이라 고침)
- prompt.html · index.html · dex.html · battle.html · gwent.html · lane.html · run.html · survey.html — ?v=alt2

## 2026-11-29 · claude · 외형 문구 늘리기 — core v9 의 pkm 판(새 얼굴 값 · 광대 · 눈매 디테일, 보조개 없음) · 그림 없는 288종 다듬기
- lib/prompt-spec.js — 얼굴 항목에 새 값: 눈매 fox · doe · sleepy half-lidded · double-lidded, 눈썹 셋 · 코 둘 · 입 셋 · 얼굴형 youthful baby-cheeked(한글 이름 · 풀이 · 눈매 윤곽), 새 칸 cheeks(광대 · 볼) · eye detail(눈매 디테일)을 FACE_KEYS 에(사용자 「보조개는 없는게 낫겠어. 나머지는 넣어줘.」 — 영어는 core v9 글). 화장 표식(sun_kissed · mole_cheek)은 pkm 에 표식 칸이 없어 뺐다. core v9 블록
- lib/prompt-anthro.js — FACE 줄: 광대는 턱 바로 뒤, 눈매 디테일은 눈 묶음 바로 뒤, 빈 값이면 없다
- tools/face-design.py — 광대 · 눈매 디테일을 윤곽 · 눈 묶음에(빈 값 허용), 새 값 맞춤 규칙(compatible), 한 번만 도는 `reface`(그림 없는 종만 — 비슷한 옛 값을 종 이름 해시 몫으로 새 값으로, 인상 분위기 · 원작 단서가 쪽을 정함, 광대 · 눈매 디테일 더함, 고칠 때마다 1,025종 규칙을 봄), 문서 FACE 줄 · 칸
- data/face-design.json — reface: 그림 없는 288종 중 268종이 바뀜. 그림 있는 737종(img.json)은 FACE 줄 그대로(빈 광대 · 눈매 디테일만)
- docs/CHARACTER_FACE_DESIGNS.md — render 로 다시 그림
- tests/face-design.cjs — 묶음에 광대 · 눈매 디테일 · 빈 값 허용 · 모든 얼굴 값에 풀이 · 앵커 예산 680 → 700
- prompt.html — ?v=face9

## 2026-11-29 · claude · 얼굴 줄 보통 값 빼기 · 화풍 얼굴 말 · core v8
- lib/prompt-anthro.js — FACE 줄에서 보통 값(얼굴 길이 balanced · 폭 medium · 눈 크기 medium)을 싣지 않는다(사용자 2026-11-29 「얼굴이 다 비슷비슷한 느낌」 → 네 공방 시험 A~G(72장) → 「e로 할건데」 → 「e넣고 2번만 먼저하자」)
- lib/prompt-spec.js — anime_25d_gloss 화풍 「A bright, adorable adult anime face」 → 「An adult anime face」(갑주 · 일상), core v8 블록
- tools/face-design.py — 문서 FACE 줄도 같이, docs/CHARACTER_FACE_DESIGNS.md 다시 그림(11-26 머리 잠금 값도 반영)
- tests/face-design.cjs — 보통 값은 FACE 줄에 없음
- prompt.html — ?v=face8

## 2026-11-29 · gpt · 직업표 잘림 복구
- data/casual-own.json — 도구 생략 문자열로 사라진 구간만 정상 이력에서 복구하고 미꾸리 자세 수정은 보존.

## 2026-11-29 · gpt · 미꾸리 전용 컷 자세 수정
- data/casual-own.json — 주머니 없는 스파 의상에서 막힌 미꾸리 90번을 그릇을 들고 다른 손을 허리에 두는 전신 자세로 수정.

## 2026-11-29 · claude · 배 위에선 물속 자세 없음
- data/casual-tree-v2.json — 사용자 「고쳐줘」(새 도시 설계 에이전트가 남긴 공용 틀 문제 셋): 장소 특징 aboard(배 · 탈것 위)를 카약 · 래프트 · 바나나보트 · 오리배 · 운하 곤돌라에, 물에 몸 담그기 · 물에 뜨기 · 헤엄 · 물속에 떠 있기 · 의자 거꾸로 앉기 자세에 not_has ['aboard'](암스테르담 운하 배에서 「물에 몸 담그기」 가 뽑혔다). 물 특징(water)은 배 옆 물에 손 담그기 때문에 둔다
- lib/casual-tree-v2.js · tools/casual-tree-v2.py — placeOk · place_ok 에 not_has, 자세의 not_has 를 특징 열쇠로 확인. casual-tree-v2 ?v=aboard1

## 2026-11-29 · claude · 생성기 낱말 — 새 옷 특징 · 카메라 사유
- lib/words.js — 2026-11-27 에 더한 옷 특징(allure · undies · heels · legwear · 그 앞의 underlayer)과 카메라 프레이밍 사유(why.frame)의 한글 낱말이 빠져 있었다(prompt.v2.feature.* · prompt.v2.why.frame — 새 도시 설계 에이전트가 screen 검사 「생성기 콘솔」 실패로 찾았다). words.js ?v= 올림

## 2026-11-27 · claude · 크게 올려다보는 전신 구도 · 뒷태는 살짝 튼 쪽으로
- data/casual-tree-v2.json — 사용자 「전신샷인데 카메라가 아래에서 위로 찍는 구도가 없었나?」 → 「응 넣어줘. 그리고 뒷태구도도 완전 뒤로 나오는 비율을 줄이고, 살짝 틀은 뒷태가 더 많이 나오게 해줘.」 카메라 worm(무릎 아래에서 크게 올려다봄 — 다리가 렌즈 쪽으로 길게, 뒤로 하늘 · 천장. 서기 · 걷기, 3/4 · 전신 · 풍경 속)과 추천 일곱(서 있는 전신 · 풍경 속 · 걸어오기 · 돌아보는 뒷태 · 벽에 기대 · 머리 넘기며 · 허리 젖혀).
- lib/casual-tree-v2.js — 공용 모듈 나눔(카메라 frames). prompt.html casual-tree-v2 ?v=worm1
- tools/casual-tree-v2.py — 추천의 카메라 frames 확인

## 2026-11-27 · claude · 일상컷 핀업 자세 · 옷 입고 벗기 · 악기
- data/casual-tree-v2.json — 사용자 「뭔가 도발적이고 뇌쇄적인 포즈나 의상등이 없을까」 → 「1~4다 넣어주고, 순간중에 스타킹, 신발 등을 신고 벋는 다거나, 속옷이 있는채로 윗옷을 입거나 벋는 다거나 그런것도 있을테고. 별개로 소품이나 동작중에 악기가 없는거 같아.」 자세 넷(허리 젖혀 서기 · 문틀에 기대 서기 · 의자에 거꾸로 앉기 · 무릎 꿇고 허리 젖히기 — 도발적인 옷 allure 에서만), 손 열넷(두 손으로 머리 쓸어 올리기 · 손끝으로 입술 쓸기 · 손끝 깨물기 · 어깨끈 걸어 내리기 · 허벅지 쓸기 · 머리 위 벽에 팔 · 기지개 · 등받이에 두 팔 · 옷깃 풀기 · 스타킹 끌어올리기 · 하이힐 신기 · 벗기 · 속옷 위로 윗옷 입기 · 벗기), 다리 넷(한쪽 무릎 안으로 · 다리 꼬고 하이힐 대롱 · 의자 양옆 · 무릎 벌려 꿇기), 순간 넷(막 바른 립스틱 · 쇄골 물방울 · 벗어 던진 하이힐 · 발치의 가운), 소품 일곱(립스틱 · 손에 든 하이힐 · 바이올린 · 플루트 · 색소폰 · 탬버린 · 우쿨렐레 — 원래 있던 건 그대로)과 동작, 옷 꾸밈 넷(한쪽 어깨로 흘러내림 · 남자친구 셔츠 · 시스루 가운 · 스타킹과 가터), 추천 열넷(핀업 아홉 · 옷 입고 벗기 넷 · 하이힐 대롱), 표정 셋(입술 깨물기 · 나른한 눈 · 비웃는 미소). 옷 특징 allure · undies · heels · legwear(heels · legwear 는 글에 그 말이 든 옷에 add)
- lib/casual-plan.js — 표정 셋은 란제리 · 수영복 · 목욕 · 저녁 · 화보 · 역할극 계열의 표정 풀에만(SEDUCE). ?v=allure1
- tests/prompt-casual-v2.cjs — 추천의 옷 특징에 다리도 넣고, 계열 기본엔 없는 특징(스타킹 · 하이힐)은 그 특징을 가진 옷으로 본다
- lib/prompt-spec.js — 표정 목록 · 글에 셋(손으로 고르는 칸 · 세계 그림)
- lib/casual-tree-v2.js — 공용 모듈 나눔(다리 · 순간의 옷 특징). prompt.html casual-tree-v2 ?v=allure1
- tools/casual-tree-v2.py — 새 특징 넷, 다리 · 순간의 outfit 확인
- tests/casual-tree-v2.cjs — 추천의 옷 특징에 다리 특징도

## 2026-11-27 · claude · 일상컷 모자 · 안경 — 종류를 늘리고 걸치거나 드는 장면도
- data/casual-tree-v2.json — 사용자 「응 모자종류,안경등의 종류를 더 늘리고 쓰는것만 아니라 걸치거나 드는 장면 등도 넣으면 좋을거 같아.」 장신구(컷마다 하나)에 모자 열(야구 모자 · 거꾸로 쓴 캡 · 버킷햇 · 비니 · 리본 밀짚모자 · 페도라 · 클로슈 · 뉴스보이 캡 · 선캡 · 등에 늘어뜨린 밀짚모자)과 안경 · 선글라스 아홉(큰 선글라스 · 캣아이 · 스포츠 · 동그란 금속테 · 검은 뿔테 · 투명테 · 머리에 올린 선글라스 · 옷깃에 건 선글라스 · 안경줄 안경). 선글라스 · 밀짚모자는 하늘 아래 · 밤 아님, 현대 물건은 현대 시대만, 머리 · 눈 자리는 하나씩. 드는 소품 넷(챙 넓은 밀짚모자 · 야구 모자 · 선글라스 · 안경)과 동작 열여덟(옆에 들기 · 가슴에 안기 · 부채질 · 바람에 누르기 · 챙 올려 보기 · 챙 눌러 쓰기 · 두 손으로 쓰기 · 콧등에서 내려 보기 · 머리 위로 올리기 · 다리를 입가에 · 손끝에 걸기 · 밀어 올리기 · 벗어 접어 들기 · 안경알 닦기 …). 소품은 물가 · 자연 · 거리 · 일터 · 방 쪽만(#특징), 새 소품은 쓴 횟수 가운데 값에서 시작(start_median)
- (pkm) 이미 있던 챙모자 · 선글라스 소품엔 자리 · 겹침 말만 더하고 동작은 없는 것만(옆에 들기 · 가슴에 안기 · 부채질 · 바람에 누르기 · 두 손으로 쓰기 · 손끝에 걸기). 원래 동작 hat_brim · shades_lower 는 쓰고 있는 동작(wear). 야구 모자는 직업 · 열매 묶음(!@work · !@berry), 안경은 방(#k_private)만 — 직업 역할 동작과 다투지 않게
- tests/casual-plan-v2.cjs — 「역할 동작」: 뽑혔거나 역할 동작 63개가 다 제 장소에서 맞는 자세 · 구도가 있으면 통과(160컷에 두세 장이라 소품을 더하자 씨앗 하나의 난수 길이 바뀌어 0 이 됐다 — 새 소품은 직업 장소에 닿지 않는다)
- lib/casual-tree-v2.js — 공용 모듈 나눔(장소 #특징, 장신구 · 소품의 자리 · 장소 · 시간대 조건). prompt.html ?v=hat1
- tools/casual-tree-v2.py — 장소 목록의 #특징 · !#특징 · !@묶음을 펼치고 장소 특징 · 묶음 열쇠로 확인

## 2026-11-27 · claude · 캐릭터를 더 귀엽게 — 7등신 · 화풍 얼굴 줄 · 20대 초반 위주
- 사용자 「포켓몬공방은 케릭터들이 좀 귀염귀염 해야되는데, 키크고 성숙한 인상들이 많이 나오는거 같아」 → 비율 · 화풍 얼굴 줄 · 나이 셋. 최근 경장 지시문 455장 중 349장이 7.5등신, 나이는 20대 후반 91 · 초반 88 · 중반 41, 체형은 모래시계형 269. 일상컷에 노출 컷이 있어 아이 같은 비율 · 얼굴로는 가지 않는다(성인인데 귀여운 인상).
- lib/prompt-spec.js — ANATOMY 「about 7.5 heads tall」 → 「about 7 heads tall」(경장 · 일상 같은 줄). 화풍 anime_25d · anime_25d_gloss(갑주 · 일상) 「A refined adult anime face」 → 「A bright, adorable adult anime face」. prompt.html ?v=pkmcute1
- tools/face-design.py — 인상 나이: 진화 전 · 중간 초반, 최종 진화 중반 / 진화 없는 종은 희귀 · 능력치 합 500 이상만 중반(20대 후반 없앰). data/face-design.json — 나이만 다시(후반 496 → 0 · 초반 529 · 중반 496). impression 을 다시 돌리면 분위기 42종도 바뀌어서 분위기는 그대로 두고 나이 칸만 옮겼다.
- 새로 그릴 그림부터 — 이미 올린 그림은 그대로. 일상컷은 경장 ① 을 붙여 그리므로 그 그림을 따른다. docs/CHARACTER_FACE_DESIGNS.md 는 다시 만들지 않았다(11-23 뒤 머리 잠금 등 다른 변경이 쌓여 있어 같이 섞인다 — 얼굴 규칙 위반 105 도 전부터 있던 것). IMAGE_RULES.md 두 줄.

## 2026-11-27 · claude · 유리 너머 추천 — 물속 관찰창 · 우주에서 창 너머로
- data/casual-tree-v2.json — 사용자 「응 만들어줘. 우주공간이나 다른 장면에서도 될 거 같은데. 우주 엘리베이터나 우주공간 밖에서 안에 떠 있는 사람을 본다거나 그런거」(앞서 GPT 자유 설계 — 베이징 이화원 사이버펑크 일상10, 수중 관찰창 너머): 자세 underwater_float(완전히 물속에 떠 있기 — 수영복, 받침 underwater 「물이 온몸을 감싸 수면 아래 떠 있다」), 장소 water_dive_pool(관찰창이 있는 깊은 다이빙 풀), 우주 엘리베이터 꼭대기 객차(orbit_elevator_top — 궤도 끝 무중력, 파노라마 창), 궤도 휴게실 · 관측창에 glass_wall. 구도 glass_water(물 밖에서 관찰창 너머로) · glass_space(우주 밖 어둠에서 두꺼운 창 너머로, 그녀는 불 켜진 객실 안에 떠 있음). 추천 여섯 — 물속에 떠서 · 유리에 손 뻗기 · 옆으로 떠가며(관찰창 너머), 떠 있는 그녀를 우주에서 · 창 너머 우주로 손 흔들기 · 행성을 내려다보는 그녀를 우주에서 — 추천이 구도를 못박는다(presets[].view)
- lib/casual-tree-v2.js — 공용(style-atelier/shared): presets[].view
- prompt.html — casual-tree-v2.js ?v=glass1
- lib/casual-plan.js — 짓이 몇 개뿐인 장소(회전목마)가 최근 10명 안에 다 차면 후보가 비교 대상과 겹치는 짝 하나만 남아 장부 검사에 40번 걸렸다(tests/casual-plan-v2 B15): 장소 점수에 최근 쓴 짓 수(1.5 ×), 추천이 적은 장소는 막 뽑은 장면을 더(8 → 24 - 추천 수). ?v=cand3

## 2026-11-27 · claude · 유리 너머 구도 — 밖에서 안을 들여다봄
- data/casual-tree-v2.json — 사용자 「이런거 느낌 괜찮다. 유리나 건물 밖에서 안쪽의 사람을 보는거」(도시 베이징 이화원 사이버펑크 일상10 — 수중 관찰창 너머의 GPT 자유 설계): 구도 view glass 를 「카메라가 밖에서 큰 유리 너머로 — 유리 틀 가장자리 · 옅은 반사, 그녀는 불 켜진 안쪽」 으로 다시 쓰고, 가슴 위 · 허리 위 · 3/4 에 더해 전신 · 환경 컷에도. 창(window)에 더해 새 장소 특징 glass_wall(유리벽 · 관찰창 — 수족관 · 녹음실 · 버스 · 트램 정류장 · 쇼핑몰 · 실내 수영장 · 돔 · 잠수종)에서도. 창 특징을 바로 달면 창밖 시선 · 창빛 조명까지 붙어 따로 둔다

## 2026-11-26 · claude · 일상컷 검토 — 장소 둘 · 안 쓰이던 구도 · 몸이 어긋나는 글
- 사용자 「두 가지 장소가 등장하는 경우와, 선반 위 카메라 처럼 실제로는 쓸 수 있는데, 조건을 세게 잡아서 안쓰이는 구도 및 자세가 있는지 검토해서 수정해줘. 그리고 한 장면에서 신체구조적으로 안되는 자세, 중복된 손동작으로 인한 추가팔 생성, 다리 움직임, 신체구조의 비틀림 등이 발생하는 자세 등도 찾아서 수정해줘.」 네 공방 같이. 추천 · 자세 · 손 · 다리 · 소품 동작 · 순간 · 상황 글을 다 읽고, 추천마다 쓸 수 있는 장소 · 한 번도 안 맞는 소품 동작 · 자세 × 카메라 · 몸 방향 빈칸을 셌다.
- data/casual-tree-v2.json (장소 둘) — 세계 추천 이름에 든 장소 · 소품을 못박거나(places · uses) 이름에서 뺐다: 「섬 가장자리에서 구름바다」 · 「열기구 …」 · 「잠수종 …」 · 「튜브 우편 받기」 · 「옥상 난간 …」 · 「캡슐 …」 · 「메카 손바닥 …」 · 「작전 테이블 …」 · 「연꽃 호수 수면 딛기」 는 그 장소에서만, 「퉁소 불기」 · 「고쟁 타기」 · 「마법서 읽기」 · 「헬멧 끼고 서기」 · 「캔 음료」 … 는 그 소품 동작만(전엔 두 손 소품이면 아무거나 — 퉁소 추천에 찻잔). 순간도 그 장면이 있는 곳에만(발끝 파문은 호수 · 폭포, 떠다니는 책은 서고, 톱니 그림자는 시계탑 · 작업실, 콜로니 하늘빛은 콜로니 …). 손 holo_map 은 작전 테이블(holo_table)에서만, 자세 water_step 은 물 위(water_surface)에서만, 튜브 통 받기 · 드론 택배 · 빛나는 우산은 맞는 곳에만. 옛 추천 이름의 「선베드」 · 「벤치」 · 「카운터」 를 뺐다
- data/casual-tree-v2.json (안 쓰이던 것) — 추천 스물여덟(pkm 스물셋 — 등 돌린 몸 없음): 서서 소품 든 전신 · 높이 든 3/4 · 걸터앉아 소품(한 손 · 두 손) · 무릎 꿇고 · 한쪽 무릎 · 바닥에 앉아 · 앉아서 두 손 일 · 물에 담그고 소품(한 손 · 두 손) · 떠서 소품 — 이 꼴의 추천이 없어 소품 동작 열둘 ~ 열일곱이 한 번도 안 맞았다(→ 하나 ~ 둘). 빈 카메라 · 몸 방향: 난간 · 서서 · 바닥에 앉아 풍경 보는 뒷모습, 벽 · 의자 · 걸터앉기 아래에서, 난간 · 숙이기 · 걷기 · 서기 위에서, 바닥 · 기대 눕기 · 옆으로 눕기 바로 위에서, 걸터앉아 풍경 속 옆모습, 계단 오르다 돌아보기, 창가에 서서 창밖, 쪼그려 앉아 눈높이. 망원경 동작 gaze · 장소 특징 빠진 곳(잔도 난간 · 탈의실 · 대기실 사물함 · 연무장 벤치 · 풍력 언덕 풀밭 · 달밤 지붕 앉기)
- data/casual-tree-v2.json (몸) — 자세 글이 손 · 다리 · 몸 방향 칸과 겹쳐 말하던 것: 옆으로 걸터앉기 「torso turned toward the camera」(뒤 3/4 · 옆 몸과 부딪쳐 비틀림), 앉아 기울이기 「forearms near its edge」(팔 겹침), 쪼그려 앉기 「on her heels」 ↔ 다리 「on the balls of her feet」, 경공 도약 「arms open」 ↔ 손 · 다리 float_tucked ↔ 자세 글. 한 손 동작인데 두 팔을 쓰던 sketch_measure 는 두 손 동작으로(잡는 자리 적음). 무협 우산 돌아보기는 뒤 3/4(가슴 높이 소품 금지) → 옆 몸
- lib/prompt-anthro.js — 바로 위 카메라(camera no_body)엔 몸 방향 글을 뺀다(엎드린 몸에 「body facing the camera」)
- lib/casual-tree-v2.js · tools/casual-tree-v2.py — 공용 모듈 받기(places · uses · 돌아보기 글), 검사기도 같은 규칙
- lib/casual-plan.js — 직업 현장 역할 동작 앞세우기 1.5 → 2.5(추천이 늘어 표본에서 밀렸다), prompt.html ?v=role2
- prompt.html 들 — casual-tree-v2.js ?v=audit1 · 조립기 ?v 올림

## 2026-11-26 · claude · 세계 장면 추천은 그 세계 장소에서만
- data/casual-tree-v2.json — 사용자 「피티룸에 정령의 숲 발담구기가 왜 나와?」(원소 — 옷가게 피팅룸에 추천 mg_spring 「정령의 샘에 발 담그기」: 추천은 자세 조합뿐이라 걸터앉을 데만 있으면 어디서나 골라졌다): 세계 장면 추천(mg_ · sp_ · cp_ · wx_ · mc_ · zg_)에 needs — 마법 magic · 무중력 zero_g, 정령의 샘은 magic + water. 망원경 들여다보기(spyglass_look)에 gaze into_prop(빠져 있어 sp_spyglass 가 증기 장소에서 한 번도 안 맞았다), mc_catwalk 시선 위 → 먼 곳(위는 하늘이 있어야 — 실내 격납고)
- lib/casual-tree-v2.js — 공용(style-atelier/shared): 추천 needs
- tools/casual-tree-v2.py — places-all 이 추천 needs 를 보고, 검사가 needs 열쇠를 장소 특징 표에서 찾는다
- prompt.html 들 — casual-tree-v2.js ?v=need1

## 2026-11-26 · claude · 등 돌려 걸터앉기 — 다리는 난간 너머
- data/casual-tree-v2.json — 사용자 「이렇게 뒷모습 걸터앉는 씬에서 다리 연결이 부자연스러운데 어떻게 해?」(원소 다이아몬드 판타지 일상2 — 추천 edge_rear: 등을 보이고 걸터앉아 다리를 늘어뜨리고 전신 「발까지 프레임 안」 이라, 난간 너머로 가야 할 다리를 화면 쪽으로 끌어내려 허리에서 꺾였다): 다리 dangle_far(등 돌려 걸터앉으면 다리는 가장자리 너머로 내려 가려진다 — 엉덩이 · 허벅지 위만 걸침, 발 안 보임, 정면 · 3/4 · 옆 몸엔 못 씀), 다리 dangle 은 등(back)과 못 묶는다(not_bodies). 등 · 뒤 3/4 로 걸터앉아 늘어뜨리던 추천(edge_rear · mg_isle)은 dangle_far · 3/4 구도(무릎 위까지)로
- lib/casual-tree-v2.js — 공용(style-atelier/shared): 다리 칸 not_bodies
- tools/casual-tree-v2.py — 다리 not_bodies 를 보고 추천을 잡는다
- prompt.html 들 — casual-tree-v2.js ?v=far1

## 2026-11-26 · claude · 선반 컷 — 위에서 내려다보기(높은 칸 · 아래 칸)
- data/casual-tree-v2.json — 사용자 「선반 위에 물건을 꺼낼때 카메라가 위에서 내려다보고 있는 컷은 없지?」 → 「응 둘 다 넣어줘」(선반 추천 셋은 아래에서 · 눈높이뿐이었다): 추천 셋 — shelf_high_look(높은 선반에 손 뻗다 어깨 너머로 올려다보기, 위에서 · 3/4) · shelf_low_squat(쪼그려 아래 칸에서 꺼내며 올려다보기, 위에서 · 전신) · shelf_low_kneel(한쪽 무릎 꿇고 아래 칸 꺼내기, 위에서 · 3/4). 손 low_shelf(아래 칸에서 물건 꺼내기 — 높은 선반이 있는 곳 shelf_high 에서만, 쪼그려 · 무릎 꿇기 자세)

## 2026-11-26 · gpt · 썬더라이 고유 직업컷 자세 검사 수정
- data/casual-own.json — 전압 테스터를 살피는 서기 자세를 stand_inspect로 지정해 주머니 없는 직접 설계 의상의 pocket 검사 오류를 없앴다.


## 2026-11-26 · claude · 크게 보기 설명 글 — 높이 한도 · 더 보기 겹침 판 · 펼침 기억 끄기
- lib/casual-note.js — 사용자 「이미지 상세보기에서 gpt 설계문이나 길이가 긴 텍스트가 나오면 이미지가 작아지거나 아래로 밀려서 버튼 클릭을 못하는데, 어떻게 하는게 좋을까?」 → 「응 1~3 진행해줘」(네 공방 같은 파일): (1) 두 줄 칸(cnote-body)은 높이 4.8em 한도, 넘치면 그 칸 안에서만 굴림 (2) 「더 보기」 는 body 에 붙는 겹침 판(cnote-sheet — 아래에서 올라오는 판, 옷 글 통째 · 장면 · 더 보기 칸) — 그림 · 단추를 밀지 않는다. 바깥 · 접기 · Esc 로 닫고, Esc 는 판만(모듈을 불러올 때 건 창 키가 크게 보기의 Esc 보다 먼저), Tab 은 판 안, ← → 는 그림을 넘기지 않는다 (3) 펼침을 기억하지 않는다(sessionStorage cnote-open 안 씀) — 다른 그림이면 접힌 채
- dex.html — casual-note.js ?v=3
- tests/dex-zoom-turn.cjs — 상세 · 크게 보기의 판(겹침 · 그림 그대로 · Esc 는 판만, 크게 보기는 그대로)

## 2026-11-26 · claude · 공용 casual-tree.js 받기(세계 장면 장소)
- lib/casual-tree.js — 공용(style-atelier/shared) 그대로: isRequired 가 required.world.scene_places 를 본다(삼국지 2026-11-26). 이 공방 표엔 그 칸이 없어 하는 일은 같다
- prompt.html — casual-tree.js ?v=req1

## 2026-11-26 · claude · 새 판 살피기 — 주소에 시각 붙이지 않기
- lib/fresh.js — 사용자 「공방에서 뒤로가기로 허브 이동한때마다 떠」(GitHub Pages 「Rate limit exceeded」): 새 판을 묻는 HEAD 주소에서 `?_=시각` 을 뺐다. 시각을 붙이면 CDN 캐시를 건너뛰어 화면을 열 때마다 원본까지 갔다. 브라우저 캐시는 그대로 no-store 로 건너뛴다(Pages 가 십 분 캐시하므로 새 판은 늦어도 십 분 안에 보인다)
- *.html — lib/fresh.js ?v=cdn1

## 2026-11-26 · claude · 일상컷 「곁에 포켓몬 없음」 풀기
- lib/prompt-spec.js — 사용자 「응 없애줘」(곁에 포켓몬 없음 규칙): figureCasual 의 「No Pokémon beside her」 → 그 장소에 사는 포켓몬 · 동물 · 생물이 나와도 되고 그녀와 떨어져 제 크기로, casualWorld 의 「No Pokémon unless SCENE names her companion」 → 그곳에 사는 포켓몬이 제 크기로 떨어져 나와도 된다(알려진 트레이너 · 인물 · 로고 · 글자 금지는 그대로)
- prompt.html — prompt-spec.js ?v=pkmok1
- tests/prompt-casual.cjs — 금지 문장이 없고 새 문장이 들어갔는지 본다

## 2026-11-26 · claude · 세계 장면 — 환상 시대 마법 · 정령
- data/casual-tree-v2.json · data/casual-tree.json — 사용자 「판타지랑 스팀펑크,사이버펑크도 이런식으로 추가안 만들어줘. 판타지는 마법이나 정령같은 요소 넣으면 될거같은데」 → 「응 추가안 진행해줘」: 판타지(마법 · 정령) — 장소 떠 있는 섬 가장자리 · 마법 서고 · 정령의 샘 · 달빛 숲 빈터 · 물약 공방, 자세 마법으로 떠오르기 · 떠올라 명상(받침 levitate), 손 빛 구슬 · 빛 글자(마법 장소에서만), 소품 마법서 · 물약 병 · 작은 지팡이 · 별 등불, 순간 혼자 따르는 찻주전자 · 떠다니는 책 · 작은 정령들 · 마법진 · 떠오르는 꽃잎, 추천 11 — 시대 환상(fantasy), 묶음 magic. 계획기는 덜 쓴 묶음부터라 따로 무게를 두지 않는다(300컷에 마법 장소 8)

## 2026-11-26 · claude · 배경 인물은 같은 장면 안에 · 동물 금지 풀기
- lib/prompt-spec.js — 사용자 「동물,다른 생물 없음은 규칙 이제 없애도 될 거 같은데. 배경속 인물들도 보면 메인 인물이랑 컷에서 잘 안어울리게 배치되서 그림이 어색해.」: 배경 인물 줄을 「작고 흐린 엑스트라」 에서 「같은 바닥 · 빛 · 화풍, 거리만큼의 크기, 제 할 일, 카메라를 보거나 그녀 옆에 서지 않음, 조용한 곳엔 아무도 없음」 으로(figureCasual · figurePokemon). figureCasual 의 「No Pokémon, animals or other creatures」 를 「곁에 포켓몬 없음(그녀 자신이 포켓몬) · 그 밖의 동물 · 생물은 떨어져 제 크기로」 로, 환상 시대 줄의 「no creatures」 를 뺀다(카드 그림 ① 의 「곁에 생물 없음」 은 그대로)
- tests/prompt-engine.cjs · tests/prompt-casual-v2.cjs · tests/prompt-casual.cjs — 일상컷 상한 700 → 760 · 랜덤 1400 → 1450, 새 문구
- prompt.html — prompt-spec.js ?v=crowd1

## 2026-11-26 · claude · 무중력 — 포켓몬에도 · 추천 16
- data/casual-tree-v2.json — 사용자 「포켓몬에도 넣고, 추천조합 늘려줘.」: 무중력 — 우주 정거장 휴게실 · 관측창 · 수면 칸(orbit_* — 시대 지금 현실 · 환상, 묶음 orbit), 자세 float_zg · zg_sleep · float_flip · float_curl · float_cross(묶음 float), 받침 zero_g, 다리 둘, 장소 특징 zero_g · berth, 빨대 음료 파우치, 순간 셋(물방울 · 떠오른 머리 · 떠다니는 소품), 추천 16, 목욕 · 수영복 · 웨딩 차림은 정거장에 안 나옴. 정거장엔 시간대 · 날씨가 없다(timed). 계획기는 장소 묶음을 덜 쓴 것부터 고르니 따로 무게를 두지 않는다(묶음 계획 시험 290컷에 7컷)
- data/casual-tree.json — 장소 묶음 orbit(궤도 정거장)

## 2026-11-26 · gpt · 입치트 직업컷 자세
- data/casual-own.json — 치과 위생사 의상에 주머니가 없어 거부되던 pocket_look을 stand_inspect로 바꿔 치과 거울을 살피는 장면을 만들 수 있게 했다.

## 2026-11-26 · claude · 새로 등록된 101종 머리 잠그기 — GPT 설계를 고른 종은 그림 머리로
- data/face-design.json — 사용자 「새로 등록된거는 아마 내가 gpt 설계 이미지를 고른거 같은데」 → 「포켓몬 101종 머리 잠그기 진행해줘」: 경장 ① 이 등록됐는데 안 잠긴 200~300번 101종(기록에 남은 고른 번호 — 우리 설계 29 · GPT 설계 24 · 기록 없음 48)의 정본 그림을 보고, 설계표 머리와 같은 77종은 그대로 잠그고(기록 있으면 그 기록 kind prompt/ui, 없으면 image_checked), 다른 24종(대부분 GPT 설계 — 글라이거 높은 포니테일 · 루브도 단발 · 뽀뽀라 양갈래 땋기 …)은 그림에서 읽은 머리로(kind image). 134종 그림 경로를 실제 파일 자리로
- tools/face-design.py — pick_for: 잠글 때 적은 기록(같은 파일 → 같은 폴더)을 먼저(한 종에 10월 옛 화풍 기록과 지금 정본 기록이 같이 있어 이름 순 첫 기록이 옛 것이었다). 그림 잠금(image · image_checked)은 기록보다 먼저 지키고 검사는 그림 파일만 본다 — GPT 설계를 고른 종도 기록엔 우리 지시문 HAIR 줄이 남아 다시 build 하면 그림과 다른 머리로 덮였다
- tests/face-design.cjs — 그림 잠금은 글 대조 없이 파일만

## 2026-11-26 · claude · 그림이 정본인 134종 머리 — 그림을 보고 읽어 설계표에
- data/face-design.json — 사용자 「포켓몬 우리 머리 못 읽는 것도 고쳐줘」: 경장 ① 이 정본인데 그림 기록에 머리 값이 없어 hair 가 비었던 134종(피카츄 · 이상해씨 …)의 정본 그림을 보고 머리를 읽어 채웠다(생성기 머리 낱말 그대로 — 대부분 긴 웨이브 · 생머리, 양갈래 · 땋기 · 포니테일 · 단발 · 삐죽 일부). hair_record {kind: image, path: 그 그림} · hair_why. 그래서 GPT 설계 주문 「ours is …」 · 우리 경장 지시문 Hair 줄이 생기고, 우리 갈래는 머리 갈래 짝에서 빠진다
- tools/face-design.py — build 가 기록에 머리가 없을 때 그림에서 읽은 값을 지킨다. 그림에서 읽은 머리는 상한 · 계열 잇기 · 같은 계열 · 옆 번호 규칙에 세지 않는다(표가 고른 머리가 아니다 — 전엔 빈 머리, 그림 없는 종 설계는 그대로)
- tests/face-design.cjs — 같은 규칙: 그림에서 읽은 머리는 생성기 낱말 · 그림 경로만 보고 규칙 셈에서 뺀다

## 2026-11-26 · claude · GPT 세계컷 주문서 머리 갈래 — 네 공방 같은 꼴
- lib/prompt-spec.js · lib/prompt-anthro.js — 사용자 「아 gpt 헤어스타일 패치안. 삼국지, 포켓몬, 도시 쪽도 그런지 같이 검토해줘」 → 「꼴 맞추는게 나을거 같아 1-4 다 해줘」: FREE_DESIGN.fill.family · hairFamilies, buildFree 가 두 설계에 다른 갈래(종 이름으로 돌려 가며). 머리 열쇠가 없어 우리 지시문 머리 줄을 갈래 rx 로 맞춰 뺀다(머리 줄을 못 읽으면 — 지금 「ours is see the prompt」 — 빼지 않는다). GPT 설계 등록작은 아직 없다 — 미리
- IMAGE_RULES.md — GPT 설계 기록: free_prompt(채운 지시문) · summary · hair_family
- ?v — prompt-spec · prompt-anthro hairfam1

## 2026-11-26 · claude · 일상컷 머리 연출 13가지 · 짧은 머리 거르기
- lib/casual-tree-v2.js — style-atelier shared 원본에서 sync: ambience — 설계 헤어스타일(opts.hairKey)이 표 short_hairs 가운데면 긴 머리 연출(hair.*.long)을 안 고른다(포켓몬은 일상컷 머리 연출 칸이 없어 바뀌는 것 없음)
- prompt.html — casual-tree-v2.js ?v=hair1

## 2026-11-25 · claude · 팔이 더 생기거나 잘리는 것 막기 — 카메라 쪽 팔 · 한 줄 팔
- lib/casual-tree-v2.js — style-atelier shared 원본에서 sync: 손 줄 끝말 — 뒤 3/4 몸에도 카메라 쪽 팔(일하는 손 쪽 · 화면 그쪽) · 먼 팔(몸 뒤로 거의 숨고 손만 엉덩이 옆), 돌아보는 어깨도 일하는 손 쪽. 소품 · 손짓 손은 「어깨에서 손까지 한 팔, 아래팔을 소매 · 리본 · 장식이 덮지 않음」, 옆에 내려 드는 소품은 「몸 옆에 붙여, 카메라 쪽으로 내밀지 않음」
- prompt.html — casual-tree-v2.js ?v=arm1

## 2026-11-25 · claude · 앉은 · 누운 뒷태
- lib/casual-tree-v2.js — style-atelier shared 원본에서 sync: 옆으로 누운 돌아보기(lie_side)는 위의 오른 어깨 너머로(왼쪽으로 눕는다 — 깔린 어깨 너머로는 못 돈다)
- data/casual-tree-v2.json — 사용자 「앉아서나 누워서도 뒷태가 보이게도 해줘. 모든 의상에서」: 앉은 · 누운 뒷태 추천 다섯 — 걸터앉아 풍경 보는 뒷모습 · 바닥에 앉아 어깨 너머 돌아보기 · 무릎 꿇고 앉아 돌아보기 · 옆으로 누워 등 보이며 돌아보기 · 엎드려 누운 뒷태로 돌아보기(추천은 의상과 무관 — 장소만 맞으면 모든 의상에서). 받침 front_floor(엎드려 팔뚝)에 손 natural — pkm 은 일상컷 몸 방향 back 을 안 쓰므로(banned) 걸터앉기 · 무릎 · 옆으로 눕기도 뒤 3/4
- prompt.html — casual-tree-v2.js ?v=back3

## 2026-11-25 · claude · 자연스러운 돌아보기 · 뒷태 · 카메라 쪽으로 숙인 상체
- lib/casual-tree-v2.js — style-atelier shared 원본에서 sync: 돌아보기 머리 줄(backLook.head) — 턱이 가까운 어깨 위 · 그 어깨가 살짝 내려옴 · 윗등이 고개를 따라 조금 돎(날개뼈 · 등줄기) · 엉덩이는 돌아간 채. 돌아보는 컷의 backLock 을 「고개 · 목만」 에서 「가슴을 카메라로 다 비틀지는 않는다」 로(목만으론 못 돌아 억지 자세였다)
- data/casual-tree-v2.json — 사용자 「이렇게 뒤돌아보는 자세가 지금은 없나? 있어도 뭔가 자연스럽게 나오는것 같지가 않아」 · 「이런 자세도 없지? 자연스러운 뒷태구도나, 앞으로 살짝 숙인 상체」: 자세 lean_in(카메라 쪽으로 상체 숙이기 — 다리 편히 · 짝다리 · 한 발 앞, 손 무릎 · 허리 · 내림). 추천 일곱 — 서서 어깨 너머 돌아보기(전신 · 짝다리 · 소품) · 난간에 기대 돌아보기(허리 위) · 가까이서 돌아보기(허리 위 — 가슴 위 컷은 뒤쪽 몸을 막는다) · 숙여 다가오기(올려다봄 · 손 무릎) · 숙여 얼굴 가까이 · 작업대에 숙인 뒷모습(옆얼굴) · 높은 선반에 손 뻗는 뒷모습
- prompt.html — casual-tree-v2.js ?v=back2
- lib/casual-plan.js — action_level: lean_in 도 balanced(작업대 · 난간처럼 숙인 자세)

## 2026-11-25 · gpt · 코코파스 측량 컷 자세 수정
- data/casual-own.json — 주머니 없는 직업 의상의 pocket_look 대신 stand_inspect를 써서 계획기와 지시문 묶음의 왼손 검증을 일치시켰다.

## 2026-11-25 · claude · 일상컷 지시문 낱말 상한 670 → 700
- tests/prompt-engine.cjs — 사용자 「낱말상한 올려줘」: 일상컷 공용 줄이 늘어 꼬부기 일상컷이 689낱말 — 상한을 700 으로(검사가 그동안 이 줄에서 멈춰 아래 검사가 안 돌았다)

## 2026-11-25 · claude · 뒷모습 상체 비틀림 막기
- lib/casual-tree-v2.js — style-atelier shared 원본에서 sync: 뒷모습 비틀림 막기(backLock) — 「몸방향 뒤, 시선먼곳, 카메라 눈높이 일 때, 자세는 뒷모습을 보이며 걸어가는 자세인데, 상체는 카메라쪽으로 돌아있어서 기괴한 이미지들이 있네」. 몸이 뒤쪽이면 COMPOSITION 줄에 어깨 · 가슴 · 엉덩이가 한 줄로 돌아가고 허리 비틀림 없음, 노출은 뒤에서 보이는 곳만
- prompt.html — casual-tree-v2.js ?v=back1

## 2026-11-25 · claude · 일상컷 색인에 실루엣 갈래
- tools/casual-index.cjs · data/casual-index.json — 색인 줄에 cls · clsKo(수영복 · 란제리 · 역할극 … 계열의 재단 갈래 — 하드웨어 · 쿠튀르 장식 · 크롭 투피스 …). 공방 허브 「전체 그림 찾기」 의 「실루엣 갈래」 거르기가 읽는다(사용자 「실루엣 갈래도 색인에 넣어줘」)

## 2026-11-25 · claude · 생성기 옷 특징 낱말 — 운동복 · 수영복 · 열린 목선
- lib/words.js — 오늘 몸짓 · 운동 작업이 더한 옷 특징(sportswear · swimsuit · cleavage)의 화면 이름이 없어 생성기 콘솔에 빠진 낱말 경고(도시 screen 검사 실패). 세 낱말을 더하고 words ?v 올림

## 2026-11-25 · claude · 그림 등록기 — 깨진 data/img.json 이면 이력의 읽히는 판에서 다시 등록
- 원인 — data/img.json 이 JSON 으로 안 읽힌 커밋이 2026-11-14 ~ 11-25 사이 열 번(cc4df47 · 45f6bcf · 1d4cdec · f8a59ec · 36ef731 · 19f5009 · a60c4f8 · c62cfa7 · 6948b2b · 84f889b). 모두 등록기를 안 거치고 파일을 통째로 고쳐 올린 영어 「Register …」 커밋이다. 1 MB 넘는 파일을 도구 출력으로 읽으면 가운데가 「… 1043472 bytes omitted …」 로 잘리는데, 그 글을 그대로 다시 썼다. [skip actions] 라 검사가 안 돌았고, 바로 뒤 그림 저장소가 깨운 등록(1594번 실행)은 json.load 에서 죽어 고치지 못했다
- tools/register-images.py — read_img: img.json 이 안 읽히면 git 이력(워크플로는 fetch-depth 0)에서 마지막으로 읽히는 판을 찾아 경고를 남기고 그 위에서 등록한다. 등록부는 그림 저장소의 파일 이름에서 다시 만들어지므로 깨진 커밋이 더하려던 그림도 다시 들어간다. 읽히는 판이 없으면 멈춘다. 84f889b 위에서 돌려 보면 818efc6(= 84f889b~1) 판을 찾는다
- tests/register-images.py — 잘린 판 위 커밋에서 앞 판으로 돌아가 새 그림까지 등록 · 읽히는 판이 없으면 멈춤. 고치기 전 코드로는 같은 JSONDecodeError 로 실패하는 것을 먼저 봤다
- IMAGE_RULES.md — 5단계에 까닭 한 줄: img.json 을 파일 API · 편집기로 통째로 올리지 않는다(잘린 글이 들어간다), 늦으면 Run workflow

## 2026-11-25 · claude · data/img.json 되살림 — 깨진 등록 커밋 바로잡기
- data/img.json — 커밋 84f889b(Masquerain 등록)가 파일 가운데를 「… bytes omitted …」 글로 잘라 넣어 JSON 이 안 읽혔다(도감 · 계획기가 못 읽는다). 바로 앞 자동 등록 판(818efc6)으로 되돌리고, 그림 등록 워크플로를 다시 돌려 Masquerain 그림을 다시 싣는다

## 2026-11-25 · claude · 일상컷 몸짓 — 빵 물기 · 가슴 사이 물건 · 경례 · 가로 브이 · 갸루 피스 · 눈가리기 브이
- data/casual-tree-v2.json — 사용자 「일상컷에 입에 빵물고 있기, 가슴 사이에 물병이나 다른 물건 끼우거나 올리기, 경례하기, 가로브이, 갸루피스, 눈가리기 브이 장면도 넣어줘」 · 「아 게임기나 pc로 게임하는 장면도」 · 「스포츠경기 관람은 있는데 실제로 하는건 없네」 · 「수영, 테니스, 요가, 놀이터 …, 놀이기구, 워터파크, 자전거, 조깅, 모래성」 · 「수영쪽에서 공기매트 띄워서 누워있는 것」. 손 몸짓 넷(salute 경례 · v_side 가로 브이 · gyaru_peace 갸루 피스 · v_eye 눈가리기 브이)과 자세 추천 여덟(가슴 위 · 얼굴 클로즈업 · 허리 위, 서서 · 앉아 — preset_once 무리라 한 캐릭터 한 장까지, exprs 장난 · 당당 · 윙크). 빵 물기(소품 toast · toast_mouth — 입을 쓰는 동작, exprs 는 입을 벌리지 않는 표정). 가슴 사이 물건 끼우기 · 얹기(물병 · 휴대폰 · 부채 · 선글라스 *_tuck · *_chest — 옷 특징 cleavage 인 옷만, 놀이터 안 됨). 게임(휴대용 게임기 · 패드 · 게임용 컴퓨터 handheld · gamepad · pc_rig). 운동 경기 하기(농구 · 야구 · 축구 · 배구 · 배드민턴 · 탁구 · 테니스 포핸드 · 준비 자세 · 골프 어드레스 · 피니시 · 볼링 굴리기)와 장소 넷(야구장 · 축구장 · 비치발리볼 코트 · 실내 체육관). 수영(자유형 · 물에 누워 뜨기) · 워터 슬라이드 착수 · 공기매트(float_lounge · float_front, 받침 float_raft, 3:2) · 요가 셋 · 조깅(장소 특징 run_path) · 놀이터(그네 · 미끄럼틀 · 시소 · 정글짐, 장소 playground) · 모래성(sand_bucket). 하는 일 갈래 sport(운동 · 놀이). 새 추천 · 소품 · 장소는 start_median.
- data/casual-tree-v2.json — once_groups: 몸짓 · 가슴 사이 물건만 한 묶음 한 장까지. 운동 · 놀이 · 게임 · 빵 물기는 보통 빈도(사용자 「몇 개는 일상적으로 흔하게 하는 것들인데, 특히 운동은 … 이제는 신경안쓰려고」 — 활동 장면의 그림 오류를 받아들인다). 요가 · 조깅 자세는 운동복(sportswear), 헤엄 · 공기매트는 수영복(swimsuit) 옷 특징이 있어야(자세 outfit — 손 칸을 비워도 걸린다).
- data/casual-tree-v2.json · data/casual-tree.json — 놀이터(장소 특징 k_kids): 아이들이 배경에 작게만 나올 수 있어 평상복 · 운동복 · 레트로만(outfit_rules not_has k_kids), 상황 노출 없음(situ_not_has), 가슴 사이 물건 동작 없음(not_has). 조립기가 Place 뒤에 People(배경 아이들) · Coverage(덮인 옷) 두 줄을 싣고 노출 축은 적게(kids_place).
- lib/casual-tree-v2.js — style-atelier shared 원본에서 sync: 소품 동작 · 자세의 outfit(옷 특징) · 소품 동작 not_has · 표 situ_not_has, FEATURES 에 cleavage · sportswear · swimsuit · underlayer.
- tools/casual-tree-v2.py — 같은 규칙(옷 특징 셋 · 소품 동작 outfit · not_has · 자세 outfit). tests/casual-tree-v2.cjs — 견주기의 옷 계열이 소품 동작 · 자세의 옷 특징도 보게, 놀이터 규칙 검사(옷 계열 · 랜덤 · 상황 노출 · 가슴 사이 물건 · once_groups 열쇠).
- lib/casual-plan.js — 한 캐릭터 한 장까지(once_groups) · 고를 표정(exprs) · 놀이터 목선 옷 빼기, 운동 · 놀이 컷의 action_level 은 mostly active(전엔 선 자세면 mostly posed — 2026-10-27 가벼운 조깅을 자세에서 뺀 뒤로 움직이는 컷이 묶여 있었다). 구체 색: 같은 hue 가 이미 있으면 새 hue 가 남은 다른 묶음으로(색 고정 옷이 몸 쪽에서 비워져 같은 묶음이 두 번 남던 것).
- lib/prompt-anthro.js — 놀이터 줄 두 개 · 노출 적게. tests/prompt-casual-v2.cjs — 견주기 옷 계열 · 놀이터 검사. prompt.html — ?v= 올림. (data/img.json 은 원격 커밋 84f889b 에서 「… bytes omitted …」 로 깨져 있다 — 검사는 그 앞 판으로 돌리고 손대지 않았다)

## 2026-11-25 · claude · 크게 보기 일상컷 설명 — 장소 · 하는 일 · 구도 + 더 보기
- tools/casual-detail.cjs(새, 네 공방 같은 파일) — 사용자 「장소나 포즈, 표정, 구도 등 … 어디까지」 → 「응 그 범위로」: 색인 줄 끝 s 에 장면 풀이(둘째 줄 장소 · 하는 일 · 구도, 더 보기 표정 · 시선 · 몸 방향 · 카메라 · 렌즈 · 빛 · 시간대 · 날씨 · 순간 · 화면 구성 · 상황 노출 · 옷 꾸밈 · 시대 · 화면비). 손 · 받침 · 고개는 뺐다, 자유 설계 컷은 GPT 가 채운 줄만(영어), 옛 판(버전1) 컷은 있는 칸만
- tools/casual-index.cjs · tests/casual-index.cjs · data/casual-index.json — s 를 줄 끝에(허브 일상컷 목록이 읽는 칸 · 차례는 그대로), 다시 지음
- lib/casual-note.js · lib/words.js · dex.html — 상세 · 크게 보기 두 줄 + 「더 보기」(44px · aria-expanded · 이 탭 동안 기억). casual-note ?v=2 · words ?v=cnote1(도감)
- tests/dex-zoom-turn.cjs — 상세 · 크게 보기 설명(둘째 줄 · 더 보기 · 자유 설계 영어)

## 2026-11-25 · claude · 즐겨찾기 알림 말 — 공용 파일에서 빼서 낱말 표로
- lib/words.js · lib/favorites.js(공용 사본) · ?v — 공용 favorites.js 에 박혀 「화면 코드에 한글 금지」 검사(words)를 깨던 가득 · 저장 공간 알림 말을 빼고 낱말 표 dex.fav.full · dex.fav.quota 로

## 2026-11-25 · claude · 허브 즐겨찾기 — 크게 보기 꽉 채우기 · 가로 보기 · 한도
- lib/favorites.js — style-atelier shared 판(원본이 공방 모음에서 shared 로): 3000칸, 가득이면 오래된 것을 빼지 않고 거절 · error() · message() · room(), 저장 공간 모자람(QuotaExceededError)은 'quota'(담아 둔 칸 그대로)
- lib/fill-view.js · lib/fill-core.js(새) — shared 판: 셈 · 두 번 누르기를 몸통 fill-core.js 로 뗐다(동작 같음 — tests/fill-view.cjs 통과)
- dex.html — 상세 · 크게 보기 하트 알림이 가득 · 저장 공간이면 그 말(FAV.message()), fill-view ?v=2 · favorites ?v=2
- AGENTS.md — 공용 파일 목록에 fill-core.js · favorites.js

## 2026-11-25 · claude · 공용 파일 한 곳에서 — style-atelier shared · sync
- lib/casual-tree-v2.js — style-atelier shared 판으로(도시 · 삼국지 · 원소와 바이트까지 같다). pkm 사본에만 있던 why `raised`(가슴 위 · 얼굴 클로즈업에 두 손을 다 올리지 않기, 2026-11-09)는 코드에서 빼고 표로
- data/casual-tree-v2.json — `raise_one` { frames: chest_up · face_close, zones: face · chest · overhead } · `note_raise_one`. 동작 그대로 — 계획기 planV2 열두 명 · 랜덤 400 · 바꾸기 300 · 고르기 1600 지문이 옮기기 앞뒤 같다
- AGENTS.md — 공용 파일(트리 둘 · fill-view)은 style-atelier `shared/` 에서만 고치고 `node shared/sync.cjs` 로 옮긴다

## 2026-11-25 · claude · 계획기 — 막히는 씨앗 · 속도
- lib/casual-tree-v2.js — 속도만(결과는 같다): repair 가 지금 값이 맞으면 고를 거리를 다 거르지 않고, 골라도 되는 칸은 목록을 안 세고, 고르는 손이 없으면 첫 맞는 값만 찾는다. presetOk 는 몸 칸이 고쳐지는 순간 「안 된다」(손 둘은 끝까지), 손 소품은 맞는 동작 하나만 찾고(anyUse), 장소 · 어색한 조합 장소 펼치기 · 고를 거리 목록은 한 번만 센다. presetBreadth 는 의상 계열을 한 번만 고른다. 도시 · 삼국지 · 원소 공용 모듈과 같은 고침(이 사본의 가슴 위 두 손 규칙은 그대로). ?v 올림 — 계획기 planV2 여덟 명 103초 → 8초, 답 같음(sha 대조)
- tests/casual-plan-v2.cjs — 「잠금 turn」 실패: 2026-11-23 옷 꾸밈 때 lib/prompt-state.js plannedV2 가 turn · ostyle 을 일부러 넘기되 잠그지 않게 했는데(계획기가 얹는 값이라 잠금 단추가 없다) 이 검사만 「preset 말고 V2_FIELDS 다 잠금」 을 기대했다. 검사가 틀렸다 — 잠그지 않는 칸(preset · turn · ostyle)을 빼고, 넘기되 안 잠그는지 한 줄 더 본다
- prompt.html — casual-tree-v2 ?v=speed1

## 2026-11-25 · claude · 오래 깨진 검사 정리
- tests/prompt-casual-v2.cjs — 추천 × 장소 돌기를 everyday 하나로만 하던 것을, 옷에 기대는 손(collar · strap · pocket)이 있는 추천은 그 특징이 기본인 의상 계열에서 보게(collar_waist 는 깃 옷 추천이라 everyday 엔 자리가 없고 work 에서 430쌍). 자유 장면 · 게임 코스프레 컷의 한 명 줄은 11-23 부터 일상컷 figureCasual 이라 카드 그림의 figure 대신 그것을 본다(코드는 그대로).

## 2026-11-24 · claude · 일상컷 새 장소 묶음 몫 — 포켓몬만 더 자주
- lib/casual-plan.js — 둘째 자유 칸은 FRESH_RATE(0.9) 확률로 장소가 다 새것인 묶음(놀이공원 · 탈 것 · 보드 · 물 · 하늘 …)에서만 고른다(사용자 「포켓몬만 좀 더 자주 나오게 해줘」). 새 묶음이 가운데 쓰임에서 시작해 240컷에 0번 나왔다 → 시험 24묶음 240컷에 30번(묶음 열여덟 고루). 도시 · 삼국지 · 원소는 그대로

## 2026-11-24 · gpt · 스왈로 광택 메카·일상 12장 등록
- data/img.json — 사용자가 선택한 메카 1번과 일상 10장, 배달원 전용컷 casual90을 anime_25d_gloss로 등록한다. 기존 glossy_promo 이미지와 다른 작업의 변경을 보존했다.

## 2026-11-24 · claude · 일상컷 노출 문장 — 삼국지 수준으로
- lib/prompt-spec.js — ADV_VAL skin_exposure 과감 = 삼국지 글(가슴 · 골반은 가린다는 포켓몬 말은 그대로)(사용자 「삼국지랑 도시공방이랑 의상 수위가 다른거 같지?」 → 「공방들 다 삼국지 수준으로 맞춰줘」 — 옷 데이터는 같은데 「과감」 뒤에 붙는 노출 문장이 공방마다 달랐다)

## 2026-11-24 · claude · 일상컷 탈 것 · 보드 · 놀이기구 — 차 · 자전거 · 보드 · 물놀이 · 하늘 · 눈 · 놀이기구
- 사용자 「각 세계별로 자동차같은 탈 것에 밖에서 새차한다거나 기대있다거나 트렁크나 짐마차에 짐을 싣는다거나, 바이크나 자전거, 롤러, 웨이크보드, 서핑보드, 스케이트보드 등을 타는 씬은 없네」 → 「비행기, 비행선, 행글라이더, 열기구, 놀이동산에서 놀이기구, 파도풀에서 파도타기 등도 추가해줘. 또 있나?」. 버전2 표엔 탈 것 · 보드 소품이 없어 한 번도 짜이지 않았다(도시 기록 0). 네 공방 같이(도구 scratchpad ride/add_rides.py).
- data/casual-tree.json — 장소 206 → 255(지금 · 첫 등장 무렵 마흔여섯 + 포켓몬 세계 셋, 모두 start_median — 말 · 낙타 · 말 마차는 뺐다, 탈 포켓몬은 이번에 안 넣는다). 새 묶음 ride 탈것 · 길 · board 보드 · 물 위 탈것 · sky 하늘 탈것 · rides 놀이기구 타기. 차(길가에 세운 차 · 집 앞 세차 · 트렁크에 짐 · 열린 차 문 · 오픈카 조수석 · 캠핑카의 밤 · 푸드트럭 · 골프 카트) · 두 바퀴(카페 앞 스쿠터 · 해안 도로 바이크 · 꽃바구니 자전거 · 강변 자전거 · 전동 킥보드 · 롤러스케이트 산책로 · 스케이트 파크) · 물(서핑 해변 · 워터파크 서핑 풀 · 웨이크보드 · 수상스키 · 패들보드 · 카약 · 래프팅 · 제트스키 · 바나나보트 · 오리배 · 운하 곤돌라 · 요트 조타석) · 하늘(비행기 창가 · 트랩 · 조종석 · 비행선 갑판 · 곤돌라 라운지 · 행글라이더 이륙 · 패러글라이딩 · 짚라인 · 열기구) · 눈(스노보드) · 놀이기구(범퍼카 · 바이킹 · 자이로드롭 · 회전찻잔 · 코스터 맨 앞 칸 · 회전목마 타기) · 거리(트램 정류장 · 트램 안 · 세워 둔 인력거 — 끄는 사람 없이). 하는 일 마흔넷쯤(세차 · 헹구기 · 짐 싣기 · 트렁크에 걸터앉기 · 내리기 · 조수석 바람 · 바이크에 걸터앉기 · 헬멧 벗기 · 자전거 끌기 · 보드 들고 걷기 · 보드 타기 · 파도 기다리기 · 견인줄 · 노 젓기 · 키 잡기 · 이륙 전 점검 · 창밖 구름 · 트랩 오르기 · 이륙 달리기 · 하늘에서 내려다보기 · 열기구 일출 · 범퍼카 · 놀이기구 비명 · 찻잔 돌리기 · 회전목마 · 트램 …), 있는 하는 일(차에 기대기 · 자전거 점검 · 스케이트보드 · 서핑 준비 · 롤러 · 사진 · 창밖 · 산책 · 수영 …)에 새 장소. 옷 계열은 장소 종류(outfit_rules)대로 — 수영복은 물가 장소만(길 · 차 · 놀이기구 · 하늘엔 없다), 역할극은 트랩 · 조종석(승무원 · 레이서 옷) · 푸드트럭 · 회전목마.
- data/casual-tree.json — 포켓몬 세계 셋: 바닷가 사이클링 로드 · 스케이트 광장 · 열기구. 첫 등장 무렵 시대는 since 로 거른다(전동 킥보드 2018 · 패들보드 2008 · 서핑 풀 2016 · 제트스키 · 패러글라이딩 1990).
- data/casual-tree-v2.json — 받침(has) upright(서기 받침 — 삼국지 2026-11-04 꼴을 옮김) · saddle · handlebar · reins · board · tow_rope · ride_bar · pole · skates · boat · flight_harness, car · bike 글은 세계 중립(vehicle). 앉은 자리뿐인 탈것(택시 · 관람차 · 리프트 · 운전석 · 오픈카 · 인력거 · 비행기 좌석 · 조종석 · 놀이기구 · 배 · 웨이크 · 패들 · 하네스 · 말 · 낙타)엔 upright 가 없어 서기 · 걷기 · 기대 서기가 안 고른다. 자세 일곱(탈것에 기대 서기 · 바이크에 옆으로 걸터앉기 · 올라타 앉기 · 보드 위 균형 · 스케이트로 미끄러지기 · 작은 배에 낮게 앉기 · 하네스에 매달려 앉기 — 타는 자세는 받는 손을 정해 둔다: 핸들 · 고삐 · 기둥 · 안전바 · 줄을 놓지 않는다), 받침 「등을 탈것 옆면에」, 손 열(한 손 핸들 · 고삐 둘 · 기둥 · 안전바 · 두 팔 균형 · 견인줄 · 줄 둘 · 탈것 지붕에 팔), 다리 여섯, 자세 추천 서른(pkm 은 고삐 둘을 뺀 스물여덟)(하는 일 갈래 ride · rest · walk). 운전대(wheel_both)는 세워 둔 차 · 땅 위 조종석 · 범퍼카 · 찻잔 · 요트 키만. 화면비 첫 줄(3:2)에 보드 · 올라타기 · 하네스 · 스케이트 자세.
- data/casual-tree-v2.json — 소품 여덟(헬멧 · 여행 가방 · 물 호스 · 서프보드(pkm 스케이트보드는 있던 것에 동작 둘) · 롤러스케이트 · 스노보드 · 노 · 표)와 동작(들고 가기 · 쓰기 · 턱끈 · 싣기 · 뿌리기 · 왁스 · 머리에 이기 · 바퀴 돌리기 · 바인딩 · 노 젓기 …, and 없는 동작 하나), 썰매에 앉아 줄 잡기, 세차 스펀지 동작 글 「the car」 → 「the vehicle」, 있는 소품(카메라 · 휴대폰 · 컵 · 책 · 물병 · 수건 · 방수 파우치 · 아이스크림 · 솜사탕 · 풍선 …)에 새 자리, 어색한 조합 넷(보드 · 물살 · 하늘 · 말 · 자전거에 드레스 · 웨딩 · 무대 · 할로윈 / 서핑 해변 · 서핑 풀 · 수상스키 · 스케이트 파크 · 스노보드 · 제트스키 · 바나나보트에 휴양지 · 드레스 · 레트로 / 눈밭 · 하늘 · 말 · 오리배 · 골프 카트 · 자전거 길에 수영복 · 목욕 · 란제리 · 홈웨어 / 차에서 내리기 · 비행선 라운지 · 곤돌라 · 마차에 운동 · 작업 · 모험).
## 2026-11-24 · gpt · 테일로 광택 메카·일상 12장 등록
- data/img.json — 사용자가 선택한 메카 2번과 일상 10장, 새내기 배달원 casual90을 anime_25d_gloss로 등록한다. 기존 이미지와 다른 작업의 변경을 보존했다.

## 2026-11-24 · gpt · 잎새코 광택 메카·일상 12장 등록
- data/img.json — 사용자가 선택한 메카 4번과 일상 10장, 부채 장인 casual90을 anime_25d_gloss로 등록했다. 다른 화풍과 기존 등록을 보존했다.

## 2026-11-24 · gpt · 도토링 광택 12장 등록 · 잘린 도감 JSON 복구
- data/img.json — 직전 커밋에 끼어든 출력 생략 문구로 JSON이 깨져, 직전의 온전한 등록부에서 공식 등록기를 다시 실행했다. 기존 카드·화풍·좌표를 보존하고 로파파와 도토링의 신규 광택 이미지 각 12장을 함께 등록했다.

## 2026-11-24 · claude · 크게 보기 — 휴대폰 가로로 들면 그림만 가득 · 세로에선 꽉 채우기
- lib/fill-view.js — 새 공용 훅(삼국지 · 원소 · 도시 · 포켓몬 공방이 글자 하나 다르지 않게). 사용자 「1:1이 모바일에선 티가 잘 안나는것같네」 → 「2번만 할까」 → 「1번도 같이하자」. 그림의 가로세로 비가 맞춤 칸 비의 1.4배를 넘을 때만(폰 세로의 1:1 · 3:2) 「⤢ 꽉 채우기」 — 그림 높이를 칸 높이에 맞춰 펴고 옆으로 굴려 본다(가운데부터). 두 번 누르기(손가락 · 마우스)로도, 그림이 바뀌거나 화면 크기가 바뀌면 맞춤으로. 2:3 · PC · 펼친 폴드 · 가로 화면엔 안 뜬다
- dex.html — 크게 감상하기(Zoom)에 꽉 채우기: 위 막대에 단추, 켜면 밀어 넘기기 · 홀로는 쉬고(‹ › · ← → 는 그대로, 넘기면 맞춤 · 넘기기 전환 없이), 원본 크기와는 하나만
- lib/gallery.css — 꽉 채우기 칸 · 폰에서 「1 / 9」 가 세로로 꺾이지 않게. 휴대폰 가로(높이 500 이하)면 위 막대 · 일상컷 한 줄 · 아래 안내를 숨기고 그림만 화면 높이 가득, 닫기(와 꽉 채우기)만 오른쪽 위 반투명 · ‹ › 는 양옆
- lib/words.js — gallery.fill.on · gallery.fill.off
- tests/fill-view.cjs — 새 화면 검사(폰 세로 1:1 · 2:3, PC, 폰 가로 1:1 · 3:2)
- *.html — words.js ?v=fill1, dex.html gallery.css ?v=fill1

## 2026-11-23 · claude · 그림 등록 실패 고침 — 등록 검사가 PIL 없이 돈다
- tests/register-images.py — 크기 시험 그림을 PIL 대신 webp 머리말(VP8X)로 직접 쓴다. Actions 에 PIL 이 없어 화면비 작업(같은 날) 뒤 「그림 등록」 이 검사 단계에서 ModuleNotFoundError 로 모두 멈췄다

## 2026-11-23 · claude · 인상 열네 개 더함 — 섹시 · 도발 · 퇴폐 · 팜파탈 · 새침 · 도도 · 여우 · 몽환 · 신비 · 당당 · 냉미녀 · 수줍음 · 당찬 · 아련함
- lib/prompt-spec.js — 인상 분위기 표(IMPRESSION_VIBES)에 열둘(seductive 섹시 · provocative 도발 · decadent 퇴폐 · femme_fatale 팜파탈 · coquettish 새침 · 애교 · haughty 도도 · mischievous 여우 · dreamy 몽환 · confident 당당 · icy 냉미녀 · sassy 당찬 · wistful 아련함 — 수줍음 · 신비는 이미 있다). 눈빛 낱말은 표의 규칙대로 눈 뜨는 정도 말 없이, 낱말 수는 있던 것만큼(앵커 예산 680). core v7 블록도 다시 옮김. 사용자 2026-11-23 「인상중에 뭔가 섹시,도발, 퇴폐 느낌이 없네」 → 「다 넣어주고 공방 다 적용해줘. 설계 있는거에서도 옮겨주고」. prompt-spec ?v=imp1
- tools/face-design.py — 새 분위기 점수(타입 · 능력치 · 진화 단계 · 희귀 · 도감 글 낱말 — 독 · 어둠 → 팜파탈 · 퇴폐, 얼음 → 냉미녀, 꾀 · 훔치 → 여우, 꿈 → 몽환 …), 한 분위기 상한 12% → 4.5%(46종), 다시 돌릴 때 있던 분위기에 +0.8(IMP_KEEP — 새 분위기가 뚜렷할 때만 바뀐다), 처음 단계(진화 전)에는 팜파탈 · 섹시 · 퇴폐 · 도도 -0.7
- data/face-design.json — python3 tools/face-design.py impression: 545종 분위기가 바뀜(새 열둘 416종). 온화 · 쿨함 · 과묵 123→46, 장난기 118→46, 밝음 106→46, 위엄 83→46 …, 새 열둘 20~46(예: 블래키 · 팬텀 퇴폐, 라프라스 · 프리져 냉미녀, 피카츄 당찬, 앱솔 도발, 이브이 새침, 마기라스 도도, 이상해꽃 섹시). 나이감 · 눈 색은 그대로. 이미 등록된 경장 ①은 IMPRESSION 줄을 다시 싣지 않는다
- docs/CHARACTER_FACE_DESIGNS.md — render 로 다시 그림(분위기 스물여섯 · 4.5% 상한 글)

## 2026-11-23 · claude · core v7 나이 문장 — 20대 초 youthful · 중반 young-adult · 후반 clear adult
- lib/prompt-spec.js — 화풍공방 core v7 블록 다시 옮김(나이 문장: 20대 초 youthful · 중반 young-adult · 후반 clear adult). prompt-spec ?v= 올림

## 2026-11-23 · claude · 일상컷 크기 — 같은 비율로 더 크게 온 원본(1:1 1254×1254)은 맞는 그림, WebP 로 바꿀 때 표준 크기로 줄인다
- IMAGE_RULES.md — 크기 규칙에 같은 비율로 더 큰 원본은 맞고 표준 크기로 줄인다는 말
- tools/image-runner.py — record 는 같은 비율(1% 안)로 그 크기 이상이면 받는다, webp() 가 표준 크기로 줄인다(LANCZOS)
- tools/api-fill.cjs — webp 가 같은 비율로 더 큰 원본을 표준 크기로 줄인다

## 2026-11-23 · claude · 일상컷 화면비 — 구도 · 자세에 따라 2:3 / 1:1 / 3:2
- 사용자(도시 공방 파리 · 카이로 시험 뒤) 「배경이 보이니까 더 시원하네」 · 「다른 공방도 조금씩 해보자」 → 「응 그렇게 진행해줘」 — 눕는 자세 · 환경 컷 3:2, 허리 위 · 3/4 1:1, 선 전신 · 가슴 위 · 얼굴은 2:3. 이미 그린 그림은 2:3 그대로, 새 계획 · 지시문만
- data/casual-tree-v2.json — aspect_rules(차례 규칙 · 기본 2:3 · 크기 셋 · keep_fams game_cosplay). 표만 고치면 조정된다
- lib/casual-tree-v2.js — 공용 모듈 aspectFor(t, scene) · aspectSize(t, 화면비) — 도시 · 원소 · 삼국지 사본과 같은 덩어리
- lib/casual-plan.js — 버전2 계획이 자유 설계 칸까지 정한 뒤 cut.aspect = aspectFor(자유 설계 · 게임 코스프레 2:3, 남겨 둔 컷은 그대로), 캐릭터만의 컷 90 도. V2_FIELDS 에 aspect(생성기 주소 · 지시문 묶음 — turn 이 빠졌던 일을 되풀이하지 않게)
- lib/prompt-state.js PLAN_V2 · tools/casual-ledger.py V2_KEYS — aspect 를 같이 싣는다(장부 · 예약까지). 지시문은 그대로 ASPECT_FRAME(FRAME 줄)이 계획 aspect 를 받는다
- tools/prompt-pack.cjs — INDEX.md 에 「크기」 칸. tools/api-fill.cjs — 지시문 FRAME 줄대로 크기(size · generation.size), webp 는 셋 가운데 하나(--size 로 정확히), sheet 는 칸 안에 맞춘다
- tools/image-runner.py — intent 가 UI 의 화면비를 적고, record 는 일상컷이면 그 크기를 본다(폼 초상은 1024×1536)
- tools/roster.py · tools/register-images.py — 폼 초상은 1024×1536 하나, 일상컷은 셋 가운데 하나이고 기록(records/<폴더>/casualN-ui.json 의 scenes.casual.aspect)이 있으면 그 크기인지 본다. tools/make-thumbs.py — 주석만(긴 변 512)
- lib/gallery.css — 도감 목록의 일상컷 칸은 그대로, 그림만 object-fit: contain(1:1 · 3:2 를 자르지 않는다). 큰 그림 · 일상컷 줄 · 크게 보기는 이미 contain 이라 그대로. ?v= 올림
- IMAGE_RULES.md — 화면 비율 고정값 → 계획대로, FRAME 줄 셋, 다시 만드는 크기, webp 크기
- tests/casual-tree-v2.cjs · tests/register-images.py · tests/make-thumbs.py — 화면비 규칙 · 크기 검사 · 가로 · 정사각 썸네일

## 2026-11-23 · claude · 일상컷 장소 보충 — 놀이 · 겨울 · 물놀이 · 구경 · 관람 · 캠퍼스 장소, 필수 갈래 자리 넓히기 · 소품 · 상황 · 옷
- 사용자 「장소 보충이랑 필수갈래 장소 넓히기, 소품, 상황, 의상 늘리기 같이 진행해줘. 도시공방 만들면서, 설계에는 장소가 다양하다보니 그전에 있던 장소적인 선택지가 부족한게 눈에 보이네.」 장소 163 → 206, 장소 × 의상 계열 쌍(받침 규칙 통과) 546 → 780, 필수 갈래가 서는 곳 란제리풍 7 → 19 · 수영복 21 → 32 · 역할극 11 → 25 · 게임 코스프레 장소표(cosplay_required places + water_places) 11 → 26. 네 공방 같이(도구 scratchpad add_places.py).
- data/casual-tree.json — 새 묶음 다섯: play 실내 놀이 · winter 겨울 놀이 · shop 구경 · 꾸밈 · stadium 관람석 · 경기장 · campus 캠퍼스. 새 장소(지금 현실, 모두 start_median): 영화관 객석 · 로비, 볼링장, 보드게임 카페, 방탈출, 테마 카페, PC방 / 아이스링크, 스키 슬로프 · 리프트, 눈썰매장 / 파도풀, 슬라이드 착수장, 루프탑 풀 파티, 비치 클럽(물가), 온천 리조트 풀, 목욕탕 탈의실(스파) / 글램핑 텐트 · 호숫가 데크, 료칸 객실(여행), 호텔 스위트 발코니(저녁), 창가 자리(집) / 미술관 전시실, 서점 서가, 꽃집, 꽃 시장, 사진 스튜디오, 부두아르 세트, 미용실, 네일숍, 피팅룸 / 야구장 응원석, 축구장 관중석, e스포츠 경기장, 골프 연습장 · 그린, 펜싱장(스키 · 골프 · e스포츠 · 펜싱 옷이 설 자리) / 강의실, 캠퍼스 잔디밭, 대학 축제 부스. 포켓몬 세계 넷(눈 마을 언덕 · 꽃집 · 부티크 피팅룸 · 포켓몬 뮤지컬 극장). 보드게임 카페는 이미 있는 보드게임 라운지(버전2 extra)로 갈음. PC방 · e스포츠 · 방탈출 · 테마 카페 · 풀 파티 · 글램핑은 since(나온 해), 영화관 객석 · PC방 · e스포츠 경기장은 screens(화면은 추상 빛만).
- data/casual-tree.json — 필수 갈래 넓히기: 란제리풍은 사적인 방 · 촬영 세트(료칸 · 글램핑 텐트 · 스위트 발코니 · 창가 · 탈의실 · 피팅룸 · 부두아르 · 사진 스튜디오)와 스파 라운지 · 파우더룸 · 산장, 수영복은 물놀이 · 탈의실 · 피팅룸 · 촬영 세트 · 글램핑 호숫가, 역할극은 영화관 로비 · 볼링장 · 방탈출 · 테마 카페 · 꽃집 · 미용실 · 사진 스튜디오 · 응원석 · e스포츠 · 강의실 · 축제 부스 · 바 · 노래방, 게임 코스프레는 영화관 로비 · 방탈출 · 테마 카페 · PC방 · e스포츠 · 사진 스튜디오 · 축제 · 노래방 · 물놀이. 공중 · 거리(k_public · k_street) 자리엔 란제리풍 · 수영복을 안 둔다(outfit_rules 그대로).
- data/casual-tree.json — 하는 일 서른셋(영화 보기 · 공 굴리기 · 단서 찾기 · 자물쇠 · 서빙 · 게임 · 스케이트 · 리프트 · 썰매 · 파도 넘기 · 그림 감상 · 꽃 고르기 · 꽃다발 묶기 · 촬영 포즈 · 머리 손질 · 네일 · 옷 입어 보기 · 응원 · 골프 스윙 · 퍼팅 · 펜싱 인사 · 강의 필기 · 부스 호객 …), 있는 하는 일에 새 장소. 옷 열다섯(놀이공원 · 영화관 데이트룩, 응원 크롭 저지, 애프터 스키, 캠퍼스 바시티, 글램핑 니트, 래시가드 비키니(sporty), 골프 스코트, 피겨 연습복, 볼링 셔츠 원피스, 신부 준비 가운, 피겨 갈라 의상(costume mini_dress), 역할극 영화관 안내원(mini_dress) · 방탈출 진행자(tailored) · 헤어 스타일리스트(jumpsuit)) — 상표 · 실제 팀 · 학교 없이, 옷마다 start_median.
- data/casual-tree-v2.json — 새 장소 받침, 새 소품(없는 것만 — 3D 안경 · 볼링공 · 보드게임 카드 · 상자 · 열쇠 · 스케이트 · 방수 폰 파우치 · 스키 고글 · 핫초코 · 썰매 · 동물 귀 머리띠 · 응원 막대 · 응원 수건 · 깃발 · 꽃 양동이 · 반사판 · 축제 전단 · 골프채 …)과 동작(준비 · 하는 중 · 마무리, 두 손이면 grip), 있는 소품(카메라 · 꽃다발 · 책 · 컵 · 수건 · 튜브 · 드라이기 · 매니큐어 · 팝콘 · 솜사탕 …)에 새 자리, 어색한 조합 여섯(사람 많은 물가에 란제리풍 · 홈웨어 / 눈밭 · 골프장 · 캠퍼스에 수영복 · 란제리 · 목욕 · 홈웨어 / 눈밭 · 골프 · 펜싱 · 볼링에 드레스 · 휴양지 · 무대 차림 / 피팅룸 · 부두아르 · 발코니에 목욕 · 운동 · 작업 / 료칸 · 텐트 · 창가에 운동 · 작업 / 물 없는 방에 수영복).
- data/casual-tree.json cosplay_required — 게임 코스프레 장소에 놀이공원(회전목마 · 퍼레이드 · 롤러코스터 · 간식 거리) · 영화관 로비 · 방탈출 · 테마 카페 · PC방 · e스포츠 · 사진 스튜디오 · 대학 축제 · 노래방, 물가(water_places)에 파도풀 · 슬라이드 착수장 · 풀 파티.
- lib/prompt-spec.js SITUATIONS — 장소에서 생기는 상황 다섯(place_rx 로 그 장소에서만): 물보라(워터파크) · 눈발 속 반쯤 연 지퍼(스키 · 눈썰매) · 놀이기구 바람 · 응원석 물세례 · 드라이어 바람. 천은 비치지 않는다는 말 그대로. prompt.html ?v prompt-spec places1.
- data/casual-tree.json — 앞 단계 하는 일 글 고정물: 달콤한 간식(「stall」 → 종이 봉투) · 먹이 시간 구경(「rail」 → 우리 너머) — 놀이공원 · 세계의 동물 정원에 가판 · 난간이 없었다(tools/casual-tree.py audit).
- data/casual-tree.json situ_required.keys — 새 상황 다섯(장부가 목록 밖 상황을 「표에 없다」 로 본다).
- tests/prompt-casual.cjs · prompt-casual-v2.cjs — 앞 단계 일상컷 끝 줄을 따라: 보통 장소 figureCasual · 포켓몬이 사는 장소 figurePokemon · casualWorldPokemon, 카드 그림의 figure 는 일상컷에 안 씀.

## 2026-11-23 · claude · 일상컷 동물 — 배경 동물 장소 · 돌봄 장면 · 놀이공원
- 사용자 「배경 동물 장소는 포켓몬으로, 일상컷 배경 사람은 흐리게 허용」 + 「놀이공원 장소도 같이」. 돌봄은 이미 있는 파트너 돌봄이라 더하지 않았다. 동물 의상은 다음 단계.
- data/casual-tree.json — 새 묶음 amusement 「놀이공원」(지금 · 첫 등장 무렵 — 회전목마 · 대관람차 곤돌라 · 롤러코스터 앞 광장 · 퍼레이드 거리 · 간식 거리 · 밤의 놀이공원), 포켓몬 세계 묶음에 넷(pw_safari 사파리 공원 · pw_aquarium 수족관 · pw_cafe 포켓몬 카페 — 장소에 animals: 배경 포켓몬, pw_amusement 포켓몬 테마 놀이공원). 모두 start_median, 하는 일 여섯(포켓몬 구경 · 수조 유리 앞 · 놀이기구 기다리기 · 달콤한 간식 · 퍼레이드 구경 · 관람차 창밖) + 이미 있는 하는 일에 새 장소.
- data/casual-tree-v2.json — 새 장소의 받침, 소품 자리(카메라 · 솜사탕 · 팝콘 · 풍선 · 아이스크림 · 쌍안경 …).
- lib/casual-tree.js · lib/casual-tree-v2.js — animals(트리, 장소) · animalsAt(t, 장소)(장소나 그 묶음의 animals: true — 동물이 배경에 나오는 곳, 돌봄의 companion 과 따로)를 더해 내보냄. 공용 모듈이라 도시 · 삼국지 · 원소 · pkm 네 사본을 같이 고쳤다(game · book · myth 사본은 아직 옛것).
- lib/prompt-spec.js · lib/prompt-anthro.js — 일상컷 figureCasual(「ONE MAIN FIGURE … 작고 흐린 배경 인물만 … No Pokémon, animals or other creatures」 — 카드 그림의 figure 는 그대로 한 명만), 포켓몬이 사는 장소는 figurePokemon · casualWorldPokemon(배경에만), 파트너 돌봄은 figureCompanion 그대로.
- lib/casual-plan.js · tools/casual-ledger.py — 새 장소(start_median)의 장소 점수 · 장소가 다 새것인 묶음의 묶음 점수 · 덜 쓴 묶음 셈을 쓴 것의 가운데 값에서 시작(freshFill — 새 묶음만 연달아 뽑히지 않게, 장부 check 도 같은 셈). prompt.html ?v prompt-spec · casual-tree · casual-tree-v2 · prompt-anthro · casual-plan anim1.

## 2026-11-23 · claude · 역할극 · 무대·판타지 · 할로윈 — 역할(콘셉트) × 재단
- 사용자 「코스튬 의상들도 같이 이런식으로」 · 「남은 2단계 작업 먼저 하고」. 옷 하나에 역할과 재단이 묶여 있어 같은 역할은 늘 같은 실루엣이었다. 네 공방 같이.
- data/casual-tree.json — roleplay · costume · halloween 계열에 classes(재단 갈래 10: 미니 드레스 · 보디수트 · 크롭 투피스 · 코르셋 · 레오타드 — 게임 코스프레 재단 — + 슬릿 가운 · 테일러드 셋업 · 점프수트 · 케이프 겹침 · 조형 보디스), 지금 옷마다 cls(옷 글로 가름), 역할 · 콘셉트마다 아직 없는 재단 둘(그 계열에서 덜 쓴 재단부터 — 역할은 색 · 휘장 · 소품 글로, 실제 휘장 · 상표 없음). 역할극 36 → 108, 무대·판타지 19 → 57, 할로윈 16 → 48.
- 고르기는 1단계(수영복 · 란제리)와 같은 공용 모듈 classLean — 덜 쓴 재단의 옷 먼저, 새 재단은 쓴 재단들의 가운데 값에서 시작.
- 같이 고친 것: lib/casual-plan.js plan — 포켓몬 코스튬 칸이 설 장소 묶음(무대 · 오락실 · 집 · 화보)을 필수 · 게임 코스프레 칸이 다 가져가면 그 묶음의 다른 장소로(같은 장소는 안 됨). 옷이 늘어 난수 순서가 바뀌자 tests/casual-plan.cjs 의 GC1 · Z0 에서 「no path to the costume outfit family」 로 드러났다.

## 2026-11-23 · claude · 수영복 · 란제리 실루엣 갈래 — 갈래 열셋씩 · 화보 · 런웨이 옷 · 덜 쓴 갈래 먼저
- 사용자 「같은 필수갈래에서는 의상들 실루엣이 거의 다 비슷 … 수영복이나 란제리쪽이 부족」 → 「1,2번 같이 하는데 … 패션쇼나 패션잡지에 실릴만한 느낌」 → 「1단계부터 진행해주고 덜 쓴 것 먼저로 섞어줘. 화보쪽을 더 자주나오게 할 필요는 없어」. 네 공방 같이.
- data/casual-tree.json — swimwear · lingerie 계열에 classes(갈래 표)와 옷마다 cls. 수영복 갈래 13(비키니 · 원피스 · 컷아웃/모노키니 · 스포티 · 레트로 핀업 · 덮개 겹침 · 조형 · 드레이프 · 스트래피 케이지 · 하드웨어 · 다이브 하이넥 · 쿠튀르 장식 · 리조트 런웨이), 란제리 갈래 13(브라렛 세트 · 코르셋/뷔스티에 · 보디수트/테디 · 슬립/슈미즈/베이비돌 · 가터 · 로브 겹침 · 겉옷처럼 입는 란제리 · 하네스 구조 · 시스루 겹침 · 쿠튀르 코르셋 · 빈티지 부두아르 · 미니멀 모노크롬 · 주얼 부두아르). 새 옷 — 수영복 37 · 란제리 34(상의 · 하의 · 한 벌 · 디테일을 갈래마다 엇갈려 짬, 시스루는 불투명 안감). 수영복 23 → 60, 란제리 29 → 63.
- lib/casual-tree-v2.js — itemClass · classLean(후보 옷 가운데 덜 쓴 갈래의 옷만, 새 갈래는 쓴 갈래들의 가운데 값에서 시작 — 새 갈래만 연달아 나오지 않게).
- lib/casual-plan.js planV2 — 옷 점수에 최근 캐릭터들이 쓴 갈래 횟수(clsUse). 새 옷은 옷 종류 낱말(bikini · swimsuit · corset · bodysuit …)을 넣어 장부 옷 종류로도 셈. ?v casual-tree-v2 · casual-plan cls1.

## 2026-11-23 · claude · 일상컷 자세 — 기도꼴 · 쉿 줄이기, 가까운 컷에 허리 위, 가슴 위 · 허리 위 추천 열
- 사용자 「무릎꿇고 기도하는 장면이나, 손으로 쉿 하는 포즈가 자주 나오는 기분」 → 원인(조건 없는 추천이 거의 모든 칸 후보라 「덜 쓴 것 먼저」 로도 안 눌림 — 기록에서 평균의 1.4 ~ 2.1 배, 필수 컷은 후보가 좁아 몰림, 가까운 컷 규칙이 얼굴 클로즈업 여섯에 몰림) → 「1,2,3 은 해주고, 4번은 자세도 늘리고 클로즈업을 가슴 위 아니면 허리 위까지해서 같이 묶는」. 네 공방 같이.
- lib/casual-tree-v2.js — presetBreadth(시대 × 장소 가운데 그 추천이 되는 몫) · presetBias(log2(몫 / 가운데 값), -1 ~ 1.5) · presetOnce(표 preset_once).
- data/casual-tree-v2.json — preset_once [clasp_low · kneel_clasp · shush_close](한 캐릭터 한 장까지). 손 clasp_both 「가슴 앞에 두 손 모으기」 → 「허리 앞 깍지」(zone waist), kneel_clasp 손 → 한 손 무릎 위(lap · natural — 기도로 읽혔다, 한 손 동작은 양쪽에 같이 못 쓴다). 조건 없는 가슴 위 · 허리 위 추천 열(collarbone_chest · cheek_hip_waist · wave_waist · thumbs_chest · crossed_tilt_waist · behind_head_chest · hair_hip_waist · reach_chest · strap_chest(어깨끈 옷) · collar_waist(깃 옷)).
- lib/casual-plan.js — 후보 점수에 presetBias(어디서나 되는 추천은 뒤로), preset_once 는 그 캐릭터 앞 컷 · 이 묶음에 있으면 후보에서 뺌(이 공방 계획기엔 가까운 컷 규칙이 없다). ?v casual-tree-v2 · casual-plan pose1.
- 같이 고친 것: lib/casual-plan.js situText — 상황을 고를 때 지시문과 같은 옷 글(옷 글, 없으면 계열 글)을 본다. 옷 없이 계열만인 컷에서 계획기는 옷 종류 글로, 지시문은 계열 글로 맞는지 봐 상황 줄이 빠졌다(자세 무게가 바뀌어 tests/prompt-pack.cjs 에서 처음 드러남).

## 2026-11-23 · gpt · 지그제구리 애니 2.5D 광택
- data/img.json — 지그제구리 경장 3번과 일상컷 1~10번·90번을 도감에 등록.

## 2026-11-23 · claude · 일상컷 옷 꾸밈 — 같은 옷도 소재 · 입은 모양 · 핏 · 겹쳐 입기 · 장신구로
- 사용자 「같은 의상이라도 색상말고 다른 방법으로 다양화를 할 수는 없을까?」 → 「1,3,4,5,6번까지해서 공통으로 해줘」. 같은 옷 열쇠는 색 · 데니어 · 노출만 달라 같은 옷으로 보였다. 네 공방(도시 · 삼국지 · 원소 · 포켓몬) 같이.
- data/casual-tree-v2.json — 표 outfit_style: 축 다섯(소재 16 · 입은 모양 8 · 핏 · 길이 7 · 겹쳐 입기 10 · 장신구 15), 축마다 몫(rate)과 이미 정해진 옷이면 안 얹는 말(clash), 꾸밈마다 옷 계열 · 프레이밍 · 옷 글에 있어야 할 말(needs) · 부딪히는 말(clash) · 추운 철에만(warm). 노출을 늘리는 꾸밈(어깨 내리기 · 단추 풀기)은 노출 축과 겹쳐 넣지 않았다.
- lib/casual-tree-v2.js — styleOpts · styleText · spreadStyles(묶음 + 앞 기록에서 덜 쓴 것부터, 게임 코스프레 · 자유 설계 · 직접 쓴 옷 글은 안 꾸밈). scene.ostyle = { 축: 열쇠 }.
- lib/casual-plan.js — 고개 좌우 다음에 spreadStyles. lib/prompt-anthro.js — 일상컷 Outfit 줄(트리 옷 · 계열 글)에 「styled with …」, SCENE_V2 에 ostyle. 사본의 가슴 위 두 손 규칙은 그대로. ?v — casual-tree-v2 · prompt-anthro · casual-plan style1.
- 같이 고친 것: 계획 → 생성기 주소 · 지시문 묶음으로 넘기는 칸 목록(lib/casual-plan.js V2_FIELDS · lib/prompt-state.js PLAN_V2 · tools/casual-ledger.py V2_KEYS)에 turn · ostyle 을 더함 — 빠져 있어 2026-11-20 고개 좌우(turn)도 이 공방 묶음에선 사라지고 있었다. 장면 칸 이름은 화풍 열쇠 style 과 부딪혀 ostyle. ?v prompt-state style1.

## 2026-11-20 · claude · 일상컷 고개 · 몸 좌우 — 몸 · 고개 · 시선을 따로, 묶음 안에 좌우를 나눔
- 사용자 「도시공방 경복궁 사이버펑크야. 고치려면 공통으로 고쳐줘」. GPT 검토 — 일상컷 시선은 정해도 고개 좌우를 안 적어 모델이 참고 그림 각도를 그대로 따라 컷마다 같은 각도였다. 네 공방 같이 고침.
- lib/casual-tree-v2.js — turns · turnText · spreadTurns 추가(scene.turn = 코끝이 향하는 화면 쪽 front · left · right). 몸 · 고개를 따로 적고 「각도는 이 줄을 따르고 붙인 그림을 따르지 않는다」 한 줄. 옆모습에서 두 손 쓰임이 같으면 turn 쪽을 본다.
- 계획기 — 분위기 단계 끝에 spreadTurns 로 묶음 안 좌우를 고르게 나눔(자유 설계 칸 빼고). 조립부 COMPOSITION 줄이 turnText 를 씀, SCENE_V2 에 turn. ?v= 올림.
- lib/casual-plan.js — spreadTurns 호출. 사본에만 있던 가슴 위 두 손 규칙은 그대로.

## 2026-11-20 · claude · core v7 — 얼굴 낱말에서 크기 말을 빼고 모양 · 방향만
- 사용자 「이건 공통적으로 손볼 부분 같긴한데」 → 「이건 지금 고치자」 → 「옮겨주고」. style-atelier core/v7 — VOCAB_EN 얼굴 낱말(face_shape · eyes · brows · nose · lips 스물다섯)과 FACE_DESIGN.eye_size 에서 크기 말을 빼고, 이목구비 크기는 자연스러운 범위 · 차이는 눈꼬리 · 눈썹 곡선 · 입꼬리 · 턱선으로(예: square_soft · broad_soft · wide_smile · round_large). 도시 공방 해치 스팀펑크 시험에서 각진 얼굴 · 넓은 코 · 넓은 입 · 긴 아몬드 눈이 겹쳐 넓적하게 나왔다. 열쇠는 그대로 — 이 공방 lib/ 끝 core 블록을 node core/sync.cjs 로 v7 로 옮겼다(블록은 손으로 고치지 않는다). 이미 그린 그림은 그대로.

## 2026-11-20 · claude · 자세별 구도 제한 풀기 — 엎드리기 추천 · 카메라 높이 · 가슴 위 뒤 3/4
- 사용자 「엎드린 자세는 위에서 찍은거 밖에 안나오는거 같던데」 → 「구도제한 다 풀어주고, 다른 공방도 같이 적용해줘」. 엎드리기 추천이 「전신 · 정면」 하나라 세로 화면에서 늘 위에서 찍혔다.  
  data/casual-tree-v2.json — 엎드리기 추천 더함: lie_front_face(바닥 높이 · 가슴 위 · 얼굴 정면) · lie_front_side(바닥 높이 · 환경 컷 · 옆모습). 카메라 floor(바닥 높이)는 서기 · 걷기도 받고(서면 올려다본다) 누운 자세 말을 더했다, top(바로 위에서)은 앉기 · 무릎 꿇기도 받는다. 쪼그려 앉기는 가슴 위 컷도.  
  data/casual-tree.json — frame_rules.chest_up 의 no_orients 에서 뒤 3/4(rear_3q · three_quarter_back)을 뺐다(어깨 너머로 돌아보는 가슴 위 컷). 등 돌림 · 뒤 · 걸어가는 뒷모습은 그대로 막는다. tests/casual-tree.cjs 단언을 새 규칙으로.
- 같이 고친 것: tools/casual-ledger.py V2_KEYS 에 moment(순간) — 예약 파일이 이 칸을 버렸다(표본 계획에 순간이 안 나와 검사가 그냥 지나갔다). tests/casual-plan-v2.cjs — 만든 컷 위 계획 · 같은 씨앗 시험도 피할 값 계획처럼 씨앗을 돌린다(고정 씨앗 z2 · same 에서 몸 / 프레이밍 후보가 다 걸러졌다). tests/casual-plan.cjs — 게임 코스프레 구성의 상황 노출을 「없음」 이 아니라 「많아야 한 장」 으로(2026-11-16 「늘 1장은 나오게」 와 맞춤).

## 2026-11-19 · claude · ① GPT 임의 설계 — 얼굴 칸 일곱(우리와 다르게 · 두 장도 다르게)
- 사용자 「같아도 되고 달라도 된다고 했더니 거의 같게 그리는거 같아 … gpt 세계컷에 얼굴까지 우리거랑 다르게 … GPT A랑 B가 또 다르게」 → 「Face 쪽은 다 다르게로 하자」 → 「응 진행해줘」 — 삼국지 · 원소와 같은 꼴
- lib/prompt-anthro.js — 칸 채우기 틀의 Face 줄을 칸 일곱으로([FACE SHAPE] · [JAW] · [EYE SHAPE] · [EYE COLOUR] · [BROWS] · [NOSE] · [LIPS]), 칸마다 얼굴 설계표 선택지(PARAM_DEFS)에서 우리 것을 뺀 목록(freeFace — 우리 것은 Face · Impression 줄 글에서 찾는다). Impression 줄의 우리 눈색은 틀에서 뺀다
- freeFillErrors — 목록 밖 · 빈 칸 · 두 설계 칸마다 같음은 오류. 칸 찾기를 한 표(PF_SLOTS)로. 인상 · 피부 칸은 이 공방 Face 줄에 없어 Impression 줄(자유)에 남는다
- lib/prompt-spec.js FREE_DESIGN.fill.face · two · free · msg. 안내 IMAGE_RULES · 묶음 차례표 · world-fill-check 머리. 검사 prompt-pack. ?v= fill5

## 2026-11-19 · claude · 칸 채우기 검사 말을 낱말 표로 — tests/words.cjs 통과
- 같은 날 넣은 칸 채우기 검사(worldFillErrors · freeFillErrors)의 한글 오류 말이 조립부 코드에 박혀 tests/words.cjs 가 깨져 있었다(원소 근본 B 묶음 검사에서 드러남)
- 말은 lib/prompt-spec.js 의 GPT 설계 주문 표(msg)로 옮기고 조립부는 FM(열쇠)로 읽는다 — 글은 그대로라 검사 · 도구 출력은 같다. ?v= 올림

## 2026-11-18 · gpt · 스이쿤 수질 검사원 컷 자세 수정
- data/casual-own.json — 수질 검사원 의상에 맞는 자세로 바꾸고 시료병을 드는 손을 장면과 일치시켰다.

## 2026-11-18 · claude · ① GPT 임의 설계 — 체형 칸 · 피부색 허용
- 사용자 「피부랑 체형까지는 바꿈 허용해줘」 → 「응 A로 진행해줘」(우리 체형 목록 안에서만)
- light-free.txt 의 body type 줄을 [BODY TYPE: …] 칸으로 — 주문에 우리 체형 목록(CARD_FIGURE + VOCAB_EN.body)을 싣고 하나를 글 그대로, 우리 것 그대로도 된다
- Impression 줄의 피부색은 바꿔도 된다고 주문에 적었다. 검사 freeFillErrors · tools/world-fill-check.cjs — 목록 밖 · 고친 체형 글은 걸린다

## 2026-11-18 · claude · ① GPT 임의 설계 — 타입 효과도 우리 표 안에서
- 사용자 「타입효과는 바꾸라고 허용은 해줬는데, 우리거 안에서 고르는 느낌이 안들던데」 → 「응 이대로 진행해줘」
- light-free.txt 의 Type effects 줄을 [TYPE EFFECTS: …] 칸으로 — 우리 효과 표(data/concept-mecha.json fx × 그 종 타입)의 손 · 몸 · 주변 문장 목록을 주문에 싣고 하나씩 이 차례로 글 그대로(우리 것과 같아도 된다)
- 검사 freeFillErrors · tools/world-fill-check.cjs — 표 밖 문장 · 고친 글 · 개수나 차례가 틀리면 걸린다. 「바꿔도 되는 줄」 에서 Type effects 를 뺐다

## 2026-11-18 · claude · ① GPT 임의 설계 — 칸 채우기(세 칸 규칙)
- 사용자 「크게는 우리거를 따르는데, 헤어스타일, 의상은 무조건 다르게 … 의상만 우리 실루엣 안에서만」 → 「응 이대로 진행해줘」 — 삼국지 · 원소와 같은 꼴
- light-free.txt 는 주문 아래 우리 경장 지시문을 통째로 싣고 칸만 비운다: [HAIRSTYLE: …] · [ARMOR SILHOUETTE: …](그 타입 추천 목록에서 우리 것 빼고, 글 그대로) · Design idea · Setting detail
- Face · Impression · Type effects 줄은 고쳐도 되고 나머지 줄은 글자 그대로 — 같은 날 넣은 A안 · B안(목록 밖 외곽) 글은 이 꼴에서 안 쓴다(buildFreeOld 로 남김)
- 검사 tools/world-fill-check.cjs(lib/prompt-anthro.js freeFillErrors — 칸 밖 고침 · 우리와 같은 머리 · 목록 밖 실루엣 · 두 장이 같음 · SUMMARY 없음), IMAGE_RULES 145 · 묶음 차례표 안내 · tests/prompt-pack.cjs

## 2026-11-18 · gpt · 뽀뽀라 전용컷 자세 수정
- data/casual-own.json — 뷰티 카운터 견습의 소품 보기 자세를 주머니가 필요 없는 stand_inspect로 바꿔 일상 90번의 왼손 선택값 검사를 통과하게 했다.

## 2026-11-18 · claude · 세계컷 GPT 설계 3단계 — 설계 요약 기록 · 비슷한 등록작 피하기
- 사용자 2026-11-18 「응 허용하고 이순서대로 진행해줘」 — 세계컷 GPT 설계안 3단계: 설계 요약 기록 · 비슷한 등록작 피하기.
- 주문(WORLD_FREE / FREE_DESIGN .summary)에 「지시문 첫 줄 SUMMARY: 얼굴 윤곽 · 눈매와 눈썹 · 표정 · 머리 외곽 · 의상(장갑) 큰 형태」, 기록 generation.summary(묶음 안내).
- tools/design-near.cjs — 얼굴 설계표(얼굴형 · 턱 · 눈매 · 눈썹 · 헤어스타일)와 기록 light-ui.json 의 메카 실루엣으로 등록 ① 을 견주고(GPT 설계 ① 은 기록 요약 낱말 겹침), 점수 3 이상 셋을 light-free.txt 주문에(lib/prompt-anthro.js buildFree 넷째 인자). tests/design-near.cjs.

## 2026-11-18 · claude · 세계컷 GPT 설계 2단계 — B안(역할 · 기능 출발, 목록 밖 외곽 허용)
- 사용자 2026-11-18 「응 허용하고 이순서대로 진행해줘」 — 세계컷 GPT 설계안 2단계: 둘째 GPT 설계(-gpt2)는 B안 — 목록 밖 외곽 허용.
- lib/prompt-spec.js FREE_DESIGN.second → 「Silhouette — Design B」: 타입 · 특징에서 경장의 기능 하나를 골라, 고정 자세 · 구도 안에서 장갑판 · 기능 모듈 배치로 새 외곽(목록 밖도, 경장 폼 안에서), 관절 덮개 · 가벼운 타입 효과로 기능, 원작 특징은 읽히게. free 줄 — 실루엣은 A · B 안을 따른다.
- 묶음 안내 · IMAGE_RULES 3절 ① 을 A · B 안으로, 기록 generation.plan. B안의 목록 밖 외곽은 실루엣 셈에 세지 않는다.

## 2026-11-18 · claude · 세계컷 GPT 설계 1단계 — A안 문구 · 우리 설계와 얼굴 · 외곽 대조
- 사용자 2026-11-18 「응 허용하고 이순서대로 진행해줘」 — 세계컷 GPT 설계안(A: 지정 실루엣에서 소재 · 상징을 의상 구조로, B: 역할 · 기능에서 출발해 목록 밖 외곽도) 1단계.
- lib/prompt-spec.js FREE_DESIGN.silhouette — 「Design A, your first design」: 타입 추천 실루엣 하나 + 원작에서 가장 알아보기 쉬운 형태 특징 하나를 장갑의 단면 · 겹침 · 절개 한 곳에, 전신에서 먼저 읽히는 윤곽을 적는다.
- FREE_DESIGN.ours · check — 우리 지시문의 Face · Hair 줄(lib/prompt-anthro.js buildFree)과 다른 얼굴 인상 · 머리 외곽, 마지막에 대조. (tests/prompt-pack-screen.cjs 는 오늘 작업 전 커밋에서도 브라우저 대기 시간 초과 — 이 환경 문제)

## 2026-11-18 · claude · 단계 동작 문장 관사 겹침 고침
- 단계 동작 영어 문장의 관사 겹침 고침 — 「the open {prop}」 꼴이 소품 이름의 a · an 과 겹쳐 「rests the open a red oil-paper umbrella」 가 됐다(잔 · 우산 · 부채 · 매니큐어 · 기름종이 우산).

## 2026-11-18 · claude · 일상컷 새 소품(E) — 시대 · 장소 · 단계 동작
- 새 소품(E) — 비눗방울 막대 · 고무 오리 · 솜사탕 · 즉석 사진 · 아이스바 · 시트 마스크 · 매니큐어 · 드라이기 · 샤워볼 · 물총 · 팝콘 통 · 수박 한 조각 · 우쿨렐레 · 털실 뭉치 · 연(이미 있으면 그대로). 소품마다 시대(현대 물건은 지금 · 현재 쪽 시대만 — 세계 안 · 무대 · 환상에선 안 나온다)와 장소, 단계 동작 둘씩(예: 즉석 사진 — 빛에 비춰 보기 / 앨범에 끼우기).

## 2026-11-18 · claude · 일상컷 자세 쏠림 줄이기(C) · 순간(D)
- 추천 자세 열다섯 더(C) — 의자에 앉아 위에서 본 3/4 · 어깨 너머로 돌아보기(의자 · 옆으로 걸터앉기 · 한쪽 무릎) · 바닥 높이 카메라 · 엎드려 바로 위에서 · 기대 누워 발치에서 · 옆모습 쪼그려 앉기 · 난간에 기대 하늘 보기 · 옆모습 걷기 아래에서 · 탁자에 기대 위에서 · 옆으로 누워 눈높이 · 무릎 꿇고 옆모습 아래에서 등.
- 순간(D) — 표 moments 스물다섯(노출과 상관없는 작은 사건: 머리 위 거품 · 어깨에 붙은 거품 · 김 서린 거울 손자국 · 속눈썹 물방울 · 볼의 밀가루 · 코끝 생크림 · 눈송이 · 입김 · 꽃잎 · 낙엽 · 색종이 · 비눗방울 · 잠 머리 · 귀에 꽂은 연필 · 보안경 …). 장소 특징 · 목욕 장소 · 프레이밍(보여야 하는 부위) · 얼굴이 보이는 컷 · 날씨 · 시간대 조건, 손을 쓰는 순간은 없다. lib/casual-tree-v2.js moments · momentOk, extras().moment → 지시문 「Small moment: ….」. 계획기가 일반 컷 몇 장(자유 설계 · 상황 · 코스프레 빼고)에 덜 쓴 것 하나.
- lib/casual-plan.js — 자세 · 몸 방향 · 카메라 짝의 최근 횟수 감점 + 「서기 · 정면쪽 · 눈높이」 큰 감점(같은 묶음에 있으면 더) · 서기 · 눈높이 작은 감점, 직업 현장 역할 동작 가산(감점에 밀렸다). 4d 순간(한 묶음 셋까지). 모의 계획 6장 66컷: 서기 18 → 13, 시간대 빈 컷 30 → 0, 단계 동작 0 → 13. prompt-state PLAN_V2 · 조립부 칸에 moment.

## 2026-11-18 · claude · 일상컷 시간대 · 빛(A · B · G) — 늘 고르기 · 전체 기록 비율 · 빛 모습
- 시간대 다섯 더 — 새벽 · 오전 · 흐린 낮(하늘 · 창) · 낮 실내 · 형광등(창 없는 실내도 등불 말고 고를 것이 있다). 날씨와 짝(weather_times)도 더했다.
- lib/casual-tree-v2.js ambience — 시간대는 늘 고른다(전엔 0.7 · 창 없는 실내 0.3 이라 절반이 비었다). 덜 쓴 값은 같은 묶음 횟수 + 전체 기록 비율(opts.global, 0 ~ 1)로(묶음 안만 봐서 전체로는 등불 · 밤이 72% 였다).
- 빛 모습(G) — 표 ambience.looks(시간대 × 장소 특징 · 날씨, 첫 맞는 줄)를 extras().look 으로, 지시문의 「Time of day: …; <빛 모습>.」(예: 아침 창빛 · 비에 젖은 바닥 반사 · 물에서 튀는 빛 · 땅거미 첫 불빛).
- 자유 설계 칸에도 계획기가 고른 시간대 한 줄 「Time of day (fixed): … — set your scene at this time.」(사용자 2026-11-18 A · B · G).
- lib/casual-plan.js 4c — 다른 캐릭터 컷의 시간대 · 빛 · 날씨 비율을 global 로 넘긴다.

## 2026-11-18 · claude · 일상컷 행동 단계(F) — 소품 동작에 준비 · 하는 중 · 마무리
- data/casual-tree-v2.json prop_uses 에 단계 동작 66(stage · stage_ko — 잔 · 휴대폰 · 수건 · 카메라 · 책 · 우산 …, 소품마다 준비 · 하는 중 · 마무리, 단계마다 손 수 · 손 자리 · 받는 자세가 다르다). 동작이 하나뿐인 소품이 123 중 90 이었다. 사용자 2026-11-18 「F부터 진행해줘」.
- lib/casual-plan.js — 소품 동작 고르기에서 단계 동작은 먼저(-0.3), 단계 없는 hold 는 뒤로(+0.3). 모의 계획 6장 66컷: 소품 컷 25 중 단계 동작 0 → 8.
- tests/casual-plan-v2.cjs — 주인공 하나 게임(many: false)은 같은 주인공이 다른 재단으로 다시 나와도 된다(무작위 차례가 바뀌어 젤다가 두 번 뽑혔다).

## 2026-11-18 · claude · 빈 일상컷 20장 API 로 채워 올림
- 열세 카드의 막혀 비었던 열여섯 자리 + 꼬렛 8 · 9 · 10 · 왕눈해 10(열 장까지 늘림)을 tools/api-fill.cjs 로 그려 pkm-atelier-img-5 에 올렸다(사용자 2026-11-18 「응 왕눈해까지 다 올려줘」). 기록은 records/<종>-20261118-apifill/.
- 남은 지시문이 있던 열두 자리는 그 글 그대로, 강철톤 2 · 갸라도스 8 · 노고치 2 · 이브이 3 과 새 자리는 계획기 다시 채우기(세션 api-fill-1118 예약). 막힌 컷 없음. 왕눈해 8 은 하의가 안 보여 qa 에 stronger 로 적고 그대로 올렸다.

## 2026-11-18 · claude · 빈 일상컷 API 채우기 도구 · 계획기 --count
- tools/api-fill.cjs — 빈 일상컷을 그림 API(gpt-image-2.5-sunburst, images/edits)로 그린다. 지시문은 묶음의 <자리>-prompt.txt 그대로, 첨부는 ① 경장. 막히면 <이름>.blocked.json(request_id)을 남기고 3 으로 끝난다(다음 단계는 IMAGE_RULES 3절 7). webp(품질 85 · method 6) · sheet(붙여 보기).
- tools/casual-plan.cjs --count <카드>=<장 수> — 일곱 · 아홉 장 캐릭터를 다시 채울 때 열 장까지 늘린다(사용자 2026-11-18 「꼬렛이랑 왕눈해 빈 묶음 채워서 같이 만들어줘」). 다시 채우기는 옷 자유 · 갈래 자유 칸을 남은 자리만큼만 담는다(lib/casual-plan.js).

## 2026-11-18 · claude · 막힌 컷 빈칸 — 재생성 금지는 받은 그림에만 · skips 검사
- 「재생성 금지」 는 이미 돌아온 그림에만 걸린다고 IMAGE_RULES 3절 7 · 묶음 안내에 적었다 — 그림이 안 돌아온 막힌 컷은 같은 지시문 한 번 → 노출 low 까지 → 다른 장면 → 다른 장소 묶음을 끝까지 밟고, 다 막혔을 때만 비운다(사용자 2026-11-18).
- qa.json skipped 꼴을 tries(step · request_id · scene · group)로 정하고, tools/casual-ledger.py skips 가 단계가 모자라거나 「사용자 지시로 재시도 안 함」 을 사유로 멈춘 묶음을 덜 끝난 것으로 잡는다(1 로 끝남). 지금 기록에선 일곱 자리가 걸린다.
- 이미 빈 열세 카드 열여섯 자리는 예약하지 않고 그대로 둔다.

## 2026-11-18 · gpt · 코코리 애니 2.5D 광택 이미지 등록
- 그림 저장소 pkm-atelier-img-5 — 사용자 선택 메카 2번과 일상 1~10·굴착 견습 90번, 총 12장 및 지시문·설정·해시·육안 검수 기록을 추가했다. 메카는 환경 초기화로 원본이 사라져 저장 시트에서 704×1056으로 복구했고, 일상은 1024×1536이다. 노출검열 사유 재생성 없음.
- data/img.json — 썸네일 워크플로 뒤 anime_25d_gloss 자리를 자동 등록하며 기존 glossy_promo 그림은 보존한다.

## 2026-11-18 · gpt · 킹드라 애니 2.5D 광택 이미지 등록
- 그림 저장소 pkm-atelier-img-5 — 사용자 선택 메카 1번과 일상 1~10·전용 90번, 총 12장 및 프롬프트·해시·검수 기록을 추가했다. 노출검열 사유 재생성은 없었다.
- data/img.json — 썸네일 뒤 anime_25d_gloss 자리를 자동 등록하며, 기존 glossy_promo 그림은 보존한다.

## 2026-11-18 · gpt · 헬가 애니 2.5D 광택 이미지 등록
- 그림 저장소 pkm-atelier-img-5 — 사용자 선택 메카 3번과 일상 1~10·전용 90번, 총 12장을 추가했다. 원본 PNG는 올리지 않고 프롬프트·설정·해시·검수 기록을 남겼다.
- data/img.json — 썸네일 워크플로 뒤 자동 등록하는 anime_25d_gloss 자리이며, 기존 glossy_promo 그림은 보존한다.

## 2026-11-17 · gpt · 무장조 직업컷 자세 수정
- data/casual-own.json — 주머니 없는 펜싱 스커트에 주머니 손 자세가 배정되어 생성 검사가 막혔다. 검을 살피는 서기 자세로 바꿨다.

## 2026-11-17 · gpt · 만타인 애니 2.5D 광택
- data/img.json — 사용자 선택 메카 1번과 일상 1~10·직업 90번, 총 12장을 다섯째 그림 저장소로 등록. 기존 glossy_promo 보존. 일상 9번은 장면 중복을 해소하는 수정 1회만 진행했으며 노출검열 사유 재생성 없음.

## 2026-11-17 · gpt · 딜리버드 일상 6번 채우기
- data/img.json — 사용자 요청으로 미생성 6번을 박물관 반신컷으로 재설계해 추가. 메카 1장과 일상·직업컷 11장, 총 12장 등록. 기존 항목 보존.

## 2026-11-17 · gpt · 딜리버드 애니 2.5D 광택 등록
- data/img.json — 선택한 메카컷 3번과 일상·직업컷 10장 등록. 기존 glossy_promo 보존. 일상 6번은 생성 도구 차단으로 미등록.

## 2026-11-17 · gpt · 코산호 애니 2.5D 광택
- data/img.json — JSON 전송 완전성을 원본 Git blob 해시로 대조. 사용자 선택 메카 4번과 일상 1~10·90번 총 12장을 다섯째 그림 저장소로 등록. 기존 glossy_promo 그림과 다른 작업의 등록은 보존.

## 2026-11-17 · claude · 건장형 체형 줄임 — 큰 격투 · 땅 · 바위 · 강철 가족에만
- 사용자 「건장형이 너무 많은거 같아. 실제이미지로 만들면 너무 어깨 형님들같아서 잘 안어울리는 케릭들이 있네」 → 안 → 「응 그렇게 진행해줘」
- tools/face-design.py — strong_ok(대표 종 키 1.6m · 무게 100kg 이상 · 격투 · 땅 · 바위 · 강철 · 가족에 키 0.5m 이하 없음) · 건장형 상한 2%(STRONG_CAP) · 바위 · 강철 · 땅 · 격투 · 무게 · 능력치 단서를 서양배 · 풍만 · 모래시계 · 운동형 굴곡 쪽으로. spread 는 그림 없는 가족만 다시 쓰고, 나눈 뒤 그림이 올라온 가족의 체형 · 피부는 그대로 둔다
- data/face-design.json — 그림 없는 건장형 72종만 다시 고름(풍만 24 · 서양배 17 · 모래시계 10 · 굴곡 8 · 아담 굴곡 4 · 버들 3 · 가는 풍만 3 · 슬림 근육 2 · 운동형 1), 다른 종 · 피부는 그대로. 남은 건장형: 그린 단단지 · 깜지곰 · 링곰 · 다투곰 가족과 위대한엄니 · 무쇠손. docs/CHARACTER_FACE_DESIGNS.md 다시 그림 · IMAGE_RULES.md 「건장형 줄임」
- 검사: face-design --check · tests/face-design.cjs 통과

## 2026-11-17 · claude · 코스프레 캐릭터 다른 표기(aka)로 세고 한글 붙이기
- 사용자 「응 둘 다 고쳐줘」(코스프레 캐릭터 이름이 명단과 달라 한글이 안 붙던 넷 · 원소 PATCH 차례)
- 계획기(쓴 것 세기)와 tools/casual-index.cjs 가 characters[].aka 를 그 캐릭터로 본다 — 기록의 Saladin · Cherie 가 Salladin · Sherry 로 세어진다. 색인은 명단에서 뺀 캐릭터 한글(retired_ko)도 읽는다
- data/game-cosplay.json(원본 sync — aka · 라나 · retired_ko) · data/casual-index.json 다시 씀: 코스프레 캐릭터 한글 전부. 검사: casual-index 통과, 계획기 세기 확인

## 2026-11-17 · claude · 게임 코스프레 사본 — 어린 캐릭터 뺌
- 사용자 「그러면 어린케릭터는 빼자. 어차피 원신쪽은 잘 알지도 못하는 케릭터들인데」
- data/game-cosplay.json — 게임공방 원본 sync: 어린 캐릭터 열셋(유피 포함)과 young 칸들이 빠짐. 이미 그린 그림은 그대로

## 2026-11-17 · claude · 도감 상세 · 크게 보기 — 일상컷 한 줄(무엇으로 그렸나)
- 사용자 「전체 목록리스트에서 보는건 지저분하니까, 상세보기나 크게보기 일 때만 보이도록」 · 「우리쪽에서 고르는건 한글로 표시되게 해줘. gpt 쪽은 영어로 설계하니까 그건 어쩔 수 없이 놔두고」
- lib/casual-note.js — 새 모듈(삼국지 · 원소와 글자 하나 다르지 않게): data/casual-index.json 을 일상컷을 처음 크게 열 때 한 번만 받아 파일 이름(<카드>_<화풍>_f_casualN.webp)으로 줄을 찾고 「필수 · <갈래> — <옷> · <색>」 · 「필수 · 게임 코스프레 — <게임> · <캐릭터> · <재단>」(+GPT 고름) · 「<자유 설계 갈래> — <Outfit 영어, 길면 줄였다 누르면 펼침>」 · 「캐릭터만의 컷 — <직업>」 한 줄. 받기 실패 · 없는 줄이면 안 보인다
- dex.html — 상세(포커스)의 큰 그림 아래 · 크게 보기 그림 아래에 일상컷이면 한 줄. 목록 격자 · 상세의 일상컷 칸은 그대로. 꼴은 머리 style 안 .cnote · .dex-cnote · .zoom-cnote, words.js ?v=cnote1
- lib/words.js — dex.cnote.req · gpt · more · less
- tests/dex-zoom-turn.cjs — fixture 색인 묶음: 목록 · 상세 칸엔 없음(색인도 안 받음) · 상세 필수 · 코스프레(캐릭터 한글 · GPT) · 크게 보기 · 자유 설계 줄였다 펼침 · 없는 컷 · 색인 한 번
- 검사: tests/dex-zoom-turn.cjs 통과(30가지)

## 2026-11-17 · claude · 게임 코스프레 목록 사본 — 캐릭터 한글 이름 · 어린 캐릭터 young
- 사용자 2026-11-17 「응 캐릭터 한글 이름도 채워줘」 · 「코스튬의상이라 나이는 상관없는데」 → 「응 그렇게 해줘」
- data/game-cosplay.json — 원본(game-atelier tools/game-cosplay.cjs sync) 사본: 등장인물 많은 게임 열 곳의 characters 마다 ko, 어린 캐릭터 열둘 다시 넣음(테일즈위버 14 · 원신 124) · young: true(유피 포함 열셋) · young_cuts [knit, idol, mini_dress]. young 재단 고르기는 계획기 작업이 따로 한다
- data/casual-index.json — node tools/casual-index.cjs 로 다시 씀 — 바뀐 것은 cosplay.characterKo 뿐(+ built)

## 2026-11-17 · claude · 게임 코스프레 목록 — 다섯 게임 더해 스물넷
- 사용자 2026-11-17 「테일즈위버랑 DOA 는 KOF를 넣고 이건 코스튬 게임에도 넣어줘」 → 「DOA 는 5, KOF는 2002 로 나머지 두개도 추천대로 해줘」 — 게임공방에 다섯 편을 넣고 코스프레 목록에도
- data/game-cosplay.json — 원본(game-atelier tools/game-cosplay.cjs sync) 사본: 게임 열아홉 → 스물넷. 베요네타(주인공 하나), 테일즈위버 11 · 데드 오어 얼라이브 5 · 24 · 더 킹 오브 파이터즈 2002 · 40 · 원신 115(등장인물 많음 — 공식 플레이 캐릭터, 위키백과로 확인. 어린아이로 그려진 캐릭터는 뺐다)
- tests/prompt-casual-dom.cjs — 게임 고르개 수를 20 으로 박아 두어 게임이 늘면 깨진다 — 목록의 게임 수 + 1 로
- IMAGE_RULES.md · lib/prompt-ui.js(주석) — 게임 열아홉 → 스물넷(주인공 하나 열둘 · 등장인물 많음 열둘)
- 검사: tests/casual-plan-v2.cjs 통과

## 2026-11-17 · claude · 일상컷 색인 — 허브 「일상컷 목록」 자료
- 사용자 「필수컷 만들 때 뜬 갈래랑 의상이랑, 게임코스튬 때 쓴 게임, 케릭터, 의상갈래 정도만 알 수 있으면 좋겠는데」 → 「응 그렇게 진행해줘. 우리쪽에서 고르는건 한글로 표시되게 해줘. gpt 쪽은 영어로 설계하니까 그건 어쩔 수 없이 놔두고」
- tools/casual-index.cjs — 그림 저장소 다섯 records 의 일상 기록(casualN-refill → casualN, 곁가지 blocked · bold · attempts 는 한 컷으로)에서 한 컷 한 줄: 필수 표시(필수 갈래 · 포켓몬 코스튬 · 게임 코스프레 · 캐릭터만의 컷) · 의상 갈래 · 옷 · 옷 색(shade, 없으면 묶음) · 코스프레(게임 · 캐릭터 · 재단 · planner/gpt) · 자유 설계 Outfit 줄. 우리 값은 트리 · 목록 한글, GPT 가 지은 것은 영어. 등록부에 없는 컷은 뺀다
- data/casual-index.json — 처음 씀(4521줄 · 필수 2090 · 코스프레 38(planner 33 · gpt 5) · 자유 설계 495(Outfit 줄 462))
- .github/workflows/register-images.yml — 등록 뒤 색인을 다시 쓰고 같이 커밋(실패해도 등록은 커밋), 검사에 tests/casual-index.cjs
- tests/casual-index.cjs — 임시 저장소 · 등록부 · 목록으로 꼴 · 한글 · 곁가지 합치기 · 필수 표시 · 코스프레 by · Outfit 줄 · built 그대로. AGENTS.md 에 도구 · 검사 한 줄

## 2026-11-17 · claude · 게임 코스프레 사본 — 원본과 다르면 계획기 경고
- 사용자 「게임공방에 게임 자료를 늘리면 아까 추가한 게임코스튬 갈래도 더 추가되게 할 수있을까?」 · 「이제 게임공방에 데이터를 추가한다면」 → 「응 진행해줘」
- data/game-cosplay.json — 게임공방 원본 sync(뺀 게임 excluded 칸이 더해짐 — 계획기는 games 만 읽는다)
- tools/casual-plan.cjs — 옆에 game-atelier 가 있고 사본이 원본과 다르면 「사본이 옛것 — sync」 경고(명령줄로 돌릴 때만, 계획은 막지 않음). 검사: 일상컷 계획기 검사(원래 실패 자리 그대로)

## 2026-11-17 · claude · 헤라크로스 새 묶음 이름을 기본 화풍으로 바로잡음
- 사용자 「헤라크로스 메카 이미지 업로드만 되고, 썸네일은 안보이는데 … 파일 이름 잘못올린거 같거든?」 → 생성기 저장값 화풍이 glossy_promo 로 남은 채 그려져 새 메카 · 일상 열하나가 glossy_promo 이름으로 올라갔고, 메카 · 일상 1~3 은 닫힌 0번 저장소의 옛 그림을 덮어썼다(pkm-atelier-img deb911a) → 「1번으로 해줘」
- pkm-atelier-img-5: 일상 4~10 · 90 이름을 헤라크로스_anime_25d_gloss_f_casualN 으로, 메카 · 일상 1~3 의 새 그림은 새 이름으로 여기(열린 저장소)에 — 썸네일 포함, records/heracross-20261116/RENAMED.md
- pkm-atelier-img: 옛 glossy_promo 메카 · 일상 1~3 · 썸네일을 deb911a 앞 판으로 되돌림(같은 이름 교체)
- data/img.json — 헤라크로스 glossy_promo 는 옛 넷만, anime_25d_gloss 에 메카(light) · 일상 1~10 · 90(where 4), 옮긴 것의 added · added_at 은 그대로. 검사: 중복 열쇠 없음 · img-shards · forms 통과

## 2026-11-16 · gpt · 핫삼 일상 1·4번 재설계 완료
- data/img.json — 새 준비실 장면과 징크스 오락실 코스프레를 추가해 총 12장 완성. 기존 이미지와 타 작업 항목 보존.

## 2026-11-16 · claude · 잘린 그림 등록부 되살림
- 사용자 「자료를 못 읽었다 — Bad control character in string literal in JSON at position 465721」 → data/img.json 이 a60c4f8(자동 등록: 단단지 일상4 재설계 추가)에서 가운데 약 97만 바이트가 「… 972994 bytes omitted …」 글로 바뀐 채 올라갔다(같은 일이 9600a1b · c08d14d 에도 있었다)
- 바로 앞 e5475d0 판으로 되돌리고 그 커밋이 하려던 것만 다시 넣음 — 단단지 anime_25d_gloss 일상4(img 목록 · where 4(pkm-atelier-img-5, 파일 있음 확인) · added · added_at). 앞 판과 다른 줄은 그 넷뿐
- 검사: JSON 읽기(python · node) · tests/img-shards.cjs · face-design --check 통과

## 2026-11-16 · gpt · 핫삼 일상 2·3번 추가
- data/img.json — 사용자 재시도로 확보한 2·3번을 추가. 1·4번은 도구 차단으로 미생성, 기존 여덟 장과 다른 작업 항목 보존.

## 2026-11-16 · claude · 일상컷 옷 색 — 묶음 글 대신 구체 색(shade) 하나
- lib/prompt-spec.js — OUTFIT_COLORS 열두 묶음마다 구체 색 넷 ~ 다섯(shades: key · ko · en · hue, en 은 그 색 하나만) · 머리색 hue 정규식 HAIR_HUES · 카드 도감 색 → hue CARD_HUE. 묶음 글(「rose pink and blush」)을 주면 GPT 가 맨 앞 색으로 쏠렸다(사용자 「수영복 중에 … 분홍색」 → 「응 너무 많아」 → 「응 그렇게 진행해줘」)
- lib/casual-plan.js — chooseShades: 묶음 고르기는 그대로, 그 안에서 이 공방이 그리고 예약한 수가 적은 shade 먼저 · 머리 hue 피함 · 한 계획 안 겹침 없음(따로 씨앗이라 다른 칸은 그대로). 색 고정 옷 · 코스튬 · 코스프레 · 옷 자유 · 갈래 자유엔 없음. shadeUsed(그린 기록 + 계획 · 예약 · 장부 reserved — 게임 코스프레 세기와 같은 길) · 주소 · 칸 목록에 shade
- lib/game-cosplay.js — walkRepos · recordPlace 를 내보낸다(구체 색 세기가 같은 길로 읽는다)
- lib/prompt-anthro.js — Outfit colours 줄 = shade 의 en. shade 없는 옛 장면은 outfitShade 가 카드 | 세계 | 번호 | 묶음 해시로 결정적(머리 hue 피함), 색 고정 옷은 묶음 글 그대로
- lib/prompt-state.js — 계획 칸에 shade · 조립부 입력에 카드 색(cardColor)
- lib/prompt-ui.js · lib/words.js — 일상컷 「옷 색」 아래 「색」 고르개(자동 · shade 직접, 묶음을 바꾸면 자동으로)
- tools/casual-plan.cjs — 이 공방 그림 저장소에서 shade 쓴 수(shadeOf)를 계획기로, 화면에 옷 색 · 구체 색, --avoid 칸 shade
- tools/casual-ledger.py — 기록 · 예약 칸에 shade, check 가 한 계획 안 같은 shade 두 컷을 건다
- tools/prompt-pack.cjs — 안내 · 차례표에 구체 색(옛 계획은 「조립부가 정한다」)
- tests/casual-plan-v2.cjs · tests/prompt-casual-v2.cjs · tests/prompt-pack.cjs · tests/prompt-casual-dom.cjs — shade 단언(묶음 안 열쇠 · 겹침 없음 · 분홍 머리 · 1000번 분포 · 덜 쓴 것 먼저 · 기록 + 예약 세기 · 지시문 글 · 옛 장면 결정적 · 붙이지 않는 컷 · 고르개)
- IMAGE_RULES.md · AGENTS.md — 옷 색 절에 구체 색 규칙과 표 · 검사 설명
- *.html — 바뀐 스크립트의 ?v= 를 shade1 로

## 2026-11-16 · gpt · 핫삼 선택 1번의 생성 결과 등록
- data/img.json — 경장 1장과 일상 7장(90번 포함)을 추가. 일상 1~4번은 결과 미확보로 남김. 기존 화풍과 타 작업 항목 보존.

## 2026-11-16 · gpt · 블루 일상 4번 재설계 완료
- data/img.json — 새 물방울무늬 원피스·코스튬 행사장 장면의 4번을 추가해 선택 메카 1장과 일상 11장(90번 포함), 총 12장을 완료한다. 기존 등록은 모두 보존한다.

## 2026-11-16 · gpt · 그랑블루 미완성 일상컷 완료
- data/img.json — 사용자 요청으로 일상 5·6·7·8번을 생성해 추가한다. 기존 8장과 다른 캐릭터 등록을 보존하고, 메카 1장·일상 10장·전용 90번까지 총 12장을 완료한다.

## 2026-11-16 · gpt · 블루 선택 메카 및 일상컷 등록
- data/img.json — 선택 메카 2번과 일상 1·2·3·5·6·7·8·9·10·90번 총 11장을 anime_25d_gloss로 추가한다. 차단된 일상 4번은 재생성하지 않았다. 최신 원격의 정상 JSON을 기준으로 기존 화풍과 다른 캐릭터 등록을 보존한다.

## 2026-11-16 · gpt · 그림 등록 JSON 전송 오류 복구
- data/img.json — 전송 중 잘린 등록 파일을 직전 정상 커밋 7b7c85c에서 복구하고 글라이거 일상 2·9번을 등록 도구로 추가한다. 정상 커밋의 기존 키와 값은 모두 보존했음을 재귀 대조했다.

## 2026-11-16 · gpt · 글라이거 일상 9번 새 설계로 완료
- data/img.json — 온실의 브라이덜 드레스 새 설계로 만든 일상 9번을 추가해 메카 1장·일상 10장·직업 90번, 총 12장을 완료한다. 기존 이미지와 다른 캐릭터 등록을 보존한다.

## 2026-11-16 · gpt · 글라이거 차단 컷 구도 재설계
- data/img.json — 사용자 요청으로 행사장 전신 구도로 다시 만든 일상 2번을 추가한다. 9번은 재설계 후에도 도구가 차단해 비워 두고, 기존 10장과 다른 캐릭터 등록을 보존한다.

## 2026-11-16 · gpt · 안농 차단 컷 재설계 완료
- data/img.json — 사용자 요청으로 재설계한 1·5·6번을 추가해 메카 1장·일상 10장·서예가 90번, 총 12장을 완료한다. 기존 9장과 다른 캐릭터 등록은 보존한다.

## 2026-11-16 · gpt · 마자용 이미지 등록
- data/img.json — 선택한 anime_25d_gloss 메카컷과 일상 10장·전용 직업컷 90번, 총 12장을 등록했다.

## 2026-11-16 · gpt · 안농 애니 2.5D 광택 1번 확정과 일상 등록
- data/img.json — 선택한 메카 1번과 일상 7장·서예가 전용컷 90번을 추가한다. 일상 1·5·6번은 도구 차단으로 반환되지 않아 비워 두고, 기존 화풍과 타 작업 등록은 보존한다.

## 2026-11-16 · claude · spread — 앞서 정한 체형 · 피부 지키기
- 앞 고침 직후 무우마 ① 이 등록되어 spread 를 다시 돌리니 상한이 한 칸 줄어 다른 가족 아홉 종의 체형이 밀렸다 — 앞서 정한 가족은 그 값을 그대로 지키고 상한은 새 가족에만
- data/face-design.json — 무우마 · 무우마직(이제 그림 있는 가족)의 체형 · 피부만 빠짐, 문서 다시 그림

## 2026-11-16 · claude · 종별 체형 · 피부 · 얼굴형 · 눈매 · 앞머리 늘리고 나누기
- 사용자 「원소공방은 외형정보나 실루엣이 삼국지나 pkm에 비해 적은거 같은데」 → pkm 검토(체형 944종이 모래시계 하나 · 피부 설계 없음 · 계란형 40% · 앞머리) → 「1,2,3,4 로 해줘」
- lib/prompt-spec.js — 외형 선택지: 얼굴형 +2(v-line · inverted triangle) · 눈매 +4(phoenix · hooded · cat · peach-blossom) · 앞머리 +4(wispy see-through · short baby · face-framing side locks · swept-back fringe) · 피부 5 → 8(olive · golden beige · bronze), 풀이(PARAM_GUIDES) · EYE_CONTOURS. VOCAB_EN.body 굴곡 체형 열(삼국지 글), SKIN_WORDS, IMPRESSION 줄에 {skin}
- lib/prompt-anthro.js — IMPRESSION 줄에 종별 피부(피부를 고르면 빠짐), 일상컷 BODY TYPE 은 CARD_BODY → 설계표 body → CARD_FIGURE. tools/prompt-pack.cjs figureOf 같은 차례
- tools/face-design.py — 새 값 단서(CUES · TYPE · SHAPE · BASE) · compatible · FACE_CAP(그림 없는 종 얼굴형 20% · 턱 22% · 눈매 17%, 그림 있는 종 얼굴 고정) · spread(그림 없는 진화 가족 444개 791종의 체형 710종(CARD_BODY 가족 빼고, 한 체형 11%) · 피부 791종(20%) · 앞머리 108종 옮김) · check_look · 문서 「체형 · 피부」
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — build(새로 잠긴 머리 84종 — 그동안 올라온 기본 화풍 ① 기록값, 그 여파로 잠기지 않은 24종 머리가 바뀜) → spread → render. 그림 없는 종 계란형 21% · 둥근 턱 23% · 가는 눈 17%
- tests/face-design.cjs 체형 · 피부 단언. IMAGE_RULES.md 「종별 체형 · 피부 · 얼굴 늘림」. prompt.html ?v=look1
- 검사: face-design · face-design-hair-lock · prompt-appearance · prompt-appearance-dom · prompt-engine · prompt-casual · prompt-casual-v2 · prompt-pack · prompt-sections 통과

## 2026-11-16 · gpt · 블래키 애니 2.5D 광택 3번 확정과 일상 등록
- data/img.json — 사용자 선택 메카 3번과 일상 10장·캐릭터 전용 직업컷 1장을 추가한다. 기존 화풍과 다른 캐릭터의 등록을 보존한다.

## 2026-11-16 · gpt · 왕자리 애니 2.5D 광택 이미지 추가
- data/img.json — 선택한 메카 2번과 일상 9장·캐릭터 전용 직업컷 1장을 등록한다. 포켓몬 코스튬 8번은 생성 도구 차단으로 반환되지 않아 재생성하지 않았다.

## 2026-11-16 · claude · 상황 노출 — 일반 컷 하나에 늘 한 장
- 사용자 「게임 코스튬 하기 전 필수였던 상황 노출엔 어떤 장면들이 있었지?」 → 「지금 필수가 아닌 일상컷 장면 하나를 이걸로 써도 상관은 없겠네」 → 「응 늘 1장은 나오게 맞춰줘」
- 게임 코스프레 구성에서 상황 노출을 일반 컷(필수 · 코스튬 · 자유 설계 칸이 아닌 컷) 하나에 늘 얹는다. 삼국지 · 원소 — SITU_RATE 0.5 → 1, 맞는 옷의 일반 컷이 없어 못 얹은 묶음은 계획기가 다시 짠다(그 세계에 이미 상황 컷이 있으면 그대로). pkm — 게임 코스프레 구성에서도 chooseSitu(상황 컷을 먼저, 안 되면 자유 설계 칸을 먼저 정한 뒤), 상황 컷엔 얼굴 클로즈업을 안 주고 이 구성의 얼굴 클로즈업은 한 장까지(일반 컷이 적어 자리가 모자랐다), 안 되면 다른 씨앗으로(옛 v1 은 건너뜀)
- 검사 기대값(삼국지 표본 묶음 상황 n · 원소 문구 · pkm 새 구성 상황 한 장 · 옛 구성 판정 · 묶음 검사)과 문서 고침

## 2026-11-16 · gpt · 에이팜 애니 2.5D 광택 1번 확정과 일상 등록
- data/img.json — 선택한 메카 1장과 일상 10장·과수원 견습 1장을 기존 화풍과 별도로 등록한다.
- data/casual-own.json — 에이팜 직업 컷의 주머니 손 충돌을 없애고 복숭아를 살피는 자세로 맞춘다.

## 2026-11-16 · gpt · 솜솜코 애니 2.5D 광택
- data/img.json — 사용자 선택 메카 1번과 일상컷 10장·전용컷 90번을 등록했다. 기존 화풍 그림과 타 작업 등록은 유지한다.

## 2026-11-16 · gpt · 두코 애니 2.5D 광택 1번 확정과 일상 등록
- data/img.json — 선택한 메카 1번·일상 10장·풍선 아티스트 전용컷 1장을 다섯째 그림 저장소에 등록. 기존 두코 glossy_promo 및 다른 캐릭터 데이터를 보존. 반환된 이미지는 노출을 이유로 재생성하지 않았으며, 이미지가 반환되지 않은 게임 코스프레만 설정의 노출을 moderate로 내려 완료.


## 2026-11-16 · gpt · 통통코 애니 2.5D 광택 등록
- data/img.json — 선택한 메카 2번과 일상 10장·견습 풍선 판매원 컷(casual90), 총 12장을 다섯째 그림 저장소에서 추가 등록. 기존 화풍은 보존.

## 2026-11-16 · claude · 게임 코스프레 — 쓴 것은 이 공방 그림 저장소에서만
- 사용자 「각 공방마다 게임 코스튬을 서로 읽고 관리한다고 했잖아? 그게 안되면 어떻게 작동해?」(없는 저장소는 조용히 건너뛰어 다른 세션에선 못 막았다) → 「공방별로 따로 두는건?」 → 「응 그렇게 진행해줘」
- 계획기의 쓴 것 읽기(그린 기록 + 계획 예약)를 이 공방 그림 저장소만으로(삼국지 sam-atelier-img · -2, 원소 element-atelier-img, pkm pkm-atelier-img ~ -5). 다른 공방과는 같은 캐릭터가 나올 수 있다 · 공방마다 목록을 통째로 쓴다
- 이 공방 그림 저장소가 없으면 계획기가 멈춘다(삼국지 · 원소 cosplayReposOk — 하나라도 없으면, pkm — 하나도 없으면 멈추고 일부 없으면 알림). 일부러 비우려면 --cosplay-usage none(pkm --cosplay-repos). 계획 파일에 읽은 저장소(cosplayRead, 삼국지 · 원소). 문서 · 검사 같이

## 2026-11-16 · claude · 게임 코스프레 2차 — 등장인물 많은 게임도 계획기가 캐릭터를 정하고, 예약도 쓴 것으로 센다
- 사용자 「삼국지 공방에서만 벌써 오버워치 메르시가 4케릭터안에서 2번이나 나왔어」 → 「응 그래」 — 1회차를 GPT 가 고르고 미리 짠 계획끼리 서로 못 봐 「already used: none yet」 이 되던 것
- lib/game-cosplay.js — 등장인물 많은 게임 1회차는 목록 characters 가운데 안 쓰고 안 예약한 캐릭터를 여자 무게 2 · 남자 1 로 정한다(text.assigned), 목록을 다 쓰면 2회차. 쓴 것 = 그린 기록 + 아직 안 그린 계획의 예약(cosplayPlanned · cosplayUsed — 계획 파일 · replan · 세션 예약 · 장부 reserved 칸, 같은 컷은 한 번). 주인공 하나 게임은 기록의 표기가 달라도 그 주인공으로 센다
- lib/casual-plan.js · tools/casual-plan.cjs — 쓴 것을 cosplayUsed 로(이번 카드 예약은 빼고, 장부 view 예약과 같은 컷은 한 번). --recosplay(옛 계획의 아직 안 그린 pick 칸 cosplay 만 새 규칙으로 — 장소 그대로 · 되면 원래 재단, --reserve · --dir) · --recosplay-list(다시 짜기 대상 보기)
- tools/prompt-pack.cjs — 안내 kind assigned, 「1회차 채우기」 절은 「옛 계획에만」(먼저 --recosplay) · lib/prompt-ui.js · lib/words.js · prompt.html — 등장인물 많은 게임의 캐릭터 고르개(목록, 비우면 옛 pick 자리) · ?v=cos3
- IMAGE_RULES.md · AGENTS.md — 게임 코스프레 절(쓴 것 = 기록 + 예약 · 계획기가 캐릭터 · 옛 pick 칸 다시 짜기) · data/game-cosplay.json — game-atelier 사본 갱신(characters)
- tests/casual-plan-v2.cjs · prompt-casual-v2.cjs · prompt-pack.cjs · prompt-pack-screen.cjs · prompt-casual-dom.cjs — assigned(목록 안 · 쓴/예약 아님 · 오버워치 스무 번 안 겹침 · 여자 무게) · 예약 세기 · 2회차 · 다 차면 빠짐 · 옛 pick 칸 글 그대로 · --recosplay 가 안 그린 칸만

## 2026-11-16 · gpt · 꼬지모 anime_25d_gloss 등록
- data/img.json — 선택한 메카 4번과 일상 10장·분재 장인 전용컷을 다섯째 그림 저장소에 등록.

## 2026-11-16 · gpt · 마릴 애니 2.5D 광택 1번 확정과 일상 등록
- data/img.json — 선택 메카 1장·일상 10장·전용 직업컷 1장을 다섯째 그림 저장소로 등록. 기존 캐릭터와 다른 화풍 데이터를 보존. 생성되지 않은 일상 8번은 차단 후 계획기로 정면 앉은 구도로 변경했으며, 반환된 이미지는 노출을 이유로 재생성하지 않았다.

## 2026-11-16 · gpt · 마릴리 애니 2.5D 광택 2번 확정과 일상 등록
- data/img.json — 선택한 메카 1장과 일상 9장·직업컷 1장을 다섯째 그림 저장소로 등록. 기존 화풍·파일은 보존. 일상 10번은 출력 안전 검사 차단으로 비워 두고 재생성하지 않았다.

## 2026-11-16 · claude · 게임 코스프레 — 인원 많은 게임일수록 자주(남은 인원의 제곱근 무게)
- 사용자 「케릭터 수 많은 게임일수록 더 많이 선택되게 해줘」 → 표 셋(인원 그대로 · 제곱근 · 많음 3배) 중 「B로해줘」
- 게임 고르기를 「덜 쓴 게임 먼저」 에서 남은 인원의 제곱근 무게 무작위로 — 주인공 하나 게임 √(남은 재단/11), 등장인물 많은 게임 1회차 √(roster − 쓴 캐릭터), 2회차 √(남은 캐릭터 × 재단 / 11). 빈 기록에서 2만 번: LoL 약 19% · WoW 18% · 오버워치 10% · 창세기전 9% · 스타 8% · FF7 7% · 랑그릿사 7% · 스파2 6% · 주인공 하나 각 약 1.5%(세 공방 같다). 다 찬 게임은 그대로 빠진다
- 계획기 검사의 「덜 쓴 게임 먼저 · 고루」 단언을 무게 고르기 단언(빈 기록 4000번 — LoL 이 주인공 하나 게임의 다섯 배 넘게, 주인공 하나도 나온다)과 「다른 게임을 다 채워 남은 게임 하나」 꼴로 바꿨다. 문서 · 주석의 같은 말도

## 2026-11-15 · gpt · 네이티오 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 4번 경장과 일상 10장·선임 관측사 직업컷 90번, 총 12장을 다섯째 그림 저장소에 등록했다.
- 생성 기록 — records/xatu-20261115-2c3c/에 실제 제출 원문·선택값·원본 해시와 컷별 육안 검수를 남겼다. 노출을 이유로 재생성한 컷은 없다.

## 2026-11-15 · claude · 일상컷 필수 갈래 게임 코스프레 — 상황 노출 자리(코스튬 필수 컷 둘)
- data/casual-tree.json — 의상 계열 game_cosplay(costume · cosplay, 옷 = 재단 열하나 gc_<재단>) · 표 cosplay_required(장소 — 코스프레 행사 · 테마 행사장 · 오락실 · 거실 · 침실 · 화보 스튜디오 · 대회 무대, 비키니 · 원피스 수영복 재단이면 물가 넷, 얼굴 클로즈업 안 씀) · 시대 지금 · 환상과 그 장소들의 outfits 에. 사용자 「pkm,원소,삼국지 공방에 갈래 하나 추가해서 게임공방에 있는 게임 코스프레 의상은 어떨까?」 → 필수에서 상황 노출 대신 · 이름 넣기 · 세 공방 합쳐 세기
- data/game-cosplay.json(새로, game-atelier 사본 — 고치지 않는다) · lib/game-cosplay.js(새로) — cosplayUsage(세 공방 그림 저장소 기록의 generation.cosplay, 없으면 장면 cosplay 의 character 찬 것) · pickCosplay(덜 쓴 게임 → 주인공 하나는 안 입은 재단 fixed / 등장인물 많음 1회차 pick · 2회차 again, 다 찬 게임 빠짐) · cosplayAgain(1회차 칸의 2회차 몫) · cosplayText · cosplayClean — 원소(53b1956)와 같은 이름 · 칸(scene.cosplay = { game, character, cut, round, used?, again? } · generation.cosplay = { game, character, cut })
- lib/casual-plan.js — 열 장의 상황 노출 자리에 게임 코스프레 한 장(버전1 · 버전2 계획기, 포켓몬 코스튬 묶음을 남기고 장소, 옷은 재단, 얼굴 클로즈업 안 씀, 옷 색 · 상황 · 자유 칸 아님). 목록(o.cosplay) 없이 부르거나 게임 코스프레가 없는 캐릭터 다시 채우기는 예전 구성(상황 노출 한 장) 그대로. ownCutV2 가 버전2 모듈을 스스로 불러온다(--v1 묶음에서 원래 터지던 것)
- lib/prompt-anthro.js · lib/prompt-spec.js — 게임 코스프레 컷의 Outfit 줄은 목록 글(게임 · 캐릭터 이름 — 실제 작품 이름을 쓰는 유일한 갈래), OUTPUT · WARDROBE 는 casualOutputCosplay · casualWardrobeCosplay(그 캐릭터의 코스프레를 입은 그녀 — 얼굴 · 머리색 · 몸은 그대로), 옷 색 · 상황 · 원작 영향도 줄 없음. 체형 · 복근 · 인체 줄 그대로
- lib/prompt-state.js — 계획 · 주소의 cosplay 를 목록으로 바로잡아 잠근다(목록에 없으면 bad cosplay), 조립 입력 cosplayList · ST.prompt 끝 인자 cosplay
- lib/prompt-ui.js · lib/words.js · prompt.html — 의상 계열이 게임 코스프레일 때 「게임 코스프레 — 게임」 고르개(열아홉) · 등장인물 많은 게임의 캐릭터 칸(비우면 그리는 쪽이 고르는 자리) · Outfit 줄 미리보기, 재단은 옷 칸. data/game-cosplay.json 을 받는다. ?v=cos1(words.js 는 여덟 화면 다)
- tools/casual-plan.cjs — 쓴 기록(세 공방 그림 저장소 + 장부 예약 + 같은 배치)으로 고르고 말로 찍는다. --cosplay-full <게임>(그리는 쪽이 더 없다고 하면 2회차) · --cosplay-repos · --avoid cosplay=<게임>
- tools/casual-ledger.py — 컷 · 예약에 cosplay 칸. check: 게임 코스프레 컷 한 장까지 · 게임 · 재단 · 옷 = 재단 · 표의 장소 · 얼굴 클로즈업, 그 구성이면 상황 노출 없어도(한 장까지), 없으면 예전 구성(상황 노출 한 장) 그대로
- tools/prompt-pack.cjs — 안내(guide.cosplay) · 차례표 · INDEX 안내(1회차 「…」 채우기 · 더 없으면 <자리>-again-prompt.txt · 기록 generation.cosplay), 1회차 칸의 2회차 몫 지시문 <자리>-again-prompt.txt
- IMAGE_RULES.md 3절 · AGENTS.md — 열 장 구성(전: 필수 셋 + 포켓몬 코스튬 + 상황 노출 + 자유 다섯 → 후: 필수 셋 + 포켓몬 코스튬 + 게임 코스프레 + 자유 다섯), 「게임 코스프레 컷」 절, 이름 규칙 예외, 상황 노출은 필수에서만 빠짐
- tests — casual-plan-v2(게임 코스프레 34가지 — 고르기 · 세 공방 기록 · 계획 여덟 명 · 장부가 거는 것 · 주소 · 명령줄 · 예약), casual-plan(버전1 한 장 · 다시 정하기 씨앗 돌리기), prompt-casual-v2(글 · 줄), prompt-pack(1회차 칸 · 2회차 몫 파일), prompt-casual-dom(고르개 — 하네스에 game-cosplay.js), prompt-pack-screen(1회차 칸 = 생성기 화면)

## 2026-11-15 · gpt · 푸푸린 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 2번 경장과 일상 10장·라디오 진행자 인턴 직업컷 90번을 다섯째 그림 저장소에 등록했다. 기존 화풍·등록과 다른 캐릭터 변경을 보존했다.
- 생성 기록 — records/igglybuff-20261115/에 제출문·선택값·원본 해시·육안 검수를 남겼다. 노출을 이유로 다시 생성한 이미지는 없다.

## 2026-11-15 · gpt · 피츄 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 1번 경장과 일상 10장·범퍼카 운영 신입 직업컷 90번을 다섯째 그림 저장소에 등록했다. 기존 화풍과 다른 캐릭터 등록을 보존했다.
- 생성 기록 — records/pichu-20261115/에 제출문·선택값·원본 해시와 육안 검수를 기록했다. 생성 완료 이미지는 노출을 이유로 다시 만들지 않았다.

## 2026-11-15 · gpt · 페이검 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 2번 경장과 일상 10장·인형극 직업컷 90번을 다섯째 그림 저장소에 등록했다. 기존 화풍과 다른 캐릭터 등록을 보존했다.
- 생성 기록 — 다섯째 그림 저장소 records/spinarak-20261115/에 실제 제출문·설정·원본 해시·육안 검수와 차단된 두 칸의 의상 조정 이력을 기록했다.

## 2026-11-15 · gpt · 꼬리선 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 1번 경장과 일상 10장·야간 경비 견습 직업컷 90번을 추가했다. 기존 화풍과 다른 캐릭터 등록을 보존했다.
- data/casual-own.json — 주머니가 없는 의상과 충돌하던 꼬리선 직업컷 자세를 얼굴 옆 손전등 확인 자세로 바로잡았다.
- 생성 기록 — 다섯째 그림 저장소 records/sentret-20261115/에 원문·실제 제출문·설정·원본 해시·검수와 코스튬 슬롯의 결과 미반환 후 원문 재시도를 기록했다. 완성된 이미지의 노출 사유 재생성은 없었다.

## 2026-11-15 · gpt · 엘리게이 코스튬 일상컷 추가
- data/img.json — 사용자 승인으로 긴소매 튜닉·불투명 레깅스와 자연스럽게 선 전신 구도의 코스튬 일상 10번을 새로 생성해 추가했다. 이전 완성 이미지 11장과 다른 캐릭터 항목은 유지했다.
- 생성 기록 — 다섯째 그림 저장소 records/croconaw-safe-costume-20261115/에 새 지시문·승인·원본 해시·검수를 기록하고, 기존 차단 기록은 보존했다.

## 2026-11-15 · gpt · 엘리게이 애니 2.5D 광택 등록
- data/img.json — 선택한 메카 1번과 일상 1~9·낚시 가이드 전용컷 90을 anime_25d_gloss로 추가했다. 자동 등록의 동시 커밋 충돌을 최신 main 기준으로 복구했고 기존 화풍과 다른 캐릭터 데이터는 보존했다.
- 생성 기록 — 다섯째 그림 저장소 records/croconaw-20261115/에 제출 원문·선택값·해시·검수 결과를 남겼다. 코스튬 일상 10번은 도구 차단으로 결과가 없어 재시도 없이 제외했으며 생성된 이미지는 재생성하지 않았다.

## 2026-11-15 · gpt · 리아코 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 메카 1번과 일상 1~10·낚시터 견습생 전용컷 90을 anime_25d_gloss로 추가했다. 기존 화풍과 다른 캐릭터 데이터는 보존했다.
- 생성 기록 — 다섯째 그림 저장소 records/totodile-20261115/에 실제 제출 원문·선택값·해시·육안 검수를 남겼다. 일상 10번은 반환 전 출력 차단 두 차례 후 원피스 수영복 대안으로 생성했으며, 완료된 이미지는 재생성하지 않았다.

## 2026-11-14 · claude · 그림 저장소 다섯째(pkm-atelier-img-5)로 전환
- 사용자 「pkm 이미지 저장소 5번으로 바꿔줘」 — 새 그림 · 새 기록 · 새 도트는 이제 `pkm-atelier-img-5`(where 4)에 올린다. `pkm-atelier-img-4` 는 닫혀 교체만 받고, 지역 그림 `regions/` 은 그대로 넷째에 둔다.
- lib/img.js `BASES` · tools/register-images.py `SHARDS`·`EXTRA_DIRS` · 등록 워크플로(다섯째 체크아웃 · img-5 링크) · .gitignore 에 다섯째를 더했다. 모든 페이지의 `lib/img.js?v=` 를 `img5` 로.
- 그림 저장소 목록을 읽는 도구(image-runner · casual-plan · casual-ledger · prompt-pack · face-design)에 다섯째를 더했다 — 다섯 저장소를 `pkm-atelier` 옆에 받아 둔다.
- README · AGENTS · IMAGE_RULES(4절 표) · docs/IMAGE_AUTOMATION · rust/README 의 열린 저장소 표기를 고쳤다. 기존 이미지는 옮기지 않아 옛 주소가 그대로 산다.

## 2026-11-14 · gpt · 베이리프 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 메카 1번과 일상 1~10·허브티 블렌더 전용컷 90을 anime_25d_gloss로 추가했다. 기존 화풍과 다른 캐릭터의 이미지는 보존했다.
- 생성 기록 — 넷째 그림 저장소 records/bayleef-20261114/에 제출 원문·선택값·해시·육안 검수를 남겼다. 반환된 이미지는 노출을 이유로 재생성하지 않았다.

## 2026-11-14 · gpt · 치코리타 이미지 등록
- data/img.json — 선택한 메카 1번과 anime_25d_gloss 일상컷 1~10·전용 직업컷 90을 등록했다. 기존 이미지는 보존했다.

## 2026-11-14 · gpt · 뮤 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 메카 1번과 일상 10장·과학박물관 안내원 전용컷 90번을 anime_25d_gloss로 추가했다. 기존 화풍과 다른 캐릭터 등록을 보존했다.
- 생성 기록 — 넷째 그림 저장소 records/mew-20261114-955490/에 실제 제출 원문·선택값·해시·육안 검수를 남겼다. 노출을 이유로 재생성하지 않았다.

## 2026-11-14 · gpt · 뮤츠 애니 2.5D 광택 등록
- data/casual-own.json — 유전자 검사원 전용컷의 주머니 자세가 의상 검사와 맞지 않아 시험관을 살펴보는 자세로 바로잡았다. 직업·장소·도구·옷은 유지했다.
- data/img.json — 사용자 선택 메카 1번과 일상 10장·전용컷 90번을 추가한다. 기존 화풍과 다른 캐릭터 등록은 보존한다.

## 2026-11-14 · gpt · 프리져 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 메카 4번과 일상 10장·얼음 조각가 전용컷 90번을 anime_25d_gloss로 추가했다. 기존 화풍·다른 캐릭터의 등록은 보존했다.
- 생성 기록 — 넷째 그림 저장소 records/articuno-20261114/에 정본·제출 원문·선택값·해시·육안 검수를 남겼다. 노출을 이유로 재생성하지 않았으며, 배경 인물 오류가 있던 일상 5번만 단독 인물 조건으로 다시 만들었다.

## 2026-11-14 · gpt · 폴리곤 애니 2.5D 광택 이미지 등록
- data/img.json — 사용자 선택 메카 4번과 일상 10장·테스트 신입 직업컷 90번을 anime_25d_gloss로 추가. 기존 glossy_promo 이미지는 보존했다.
- 생성 기록 — 넷째 그림 저장소 records/porygon-20261114/에 제출 원문·생성기 선택값·자유 장면 설계·해시·육안 검수를 남겼다. 완성된 이미지는 노출을 이유로 재생성하지 않았다.

## 2026-11-14 · gpt · 이브이 애니 2.5D 광택 등록
- data/img.json — 사용자가 고른 메카 후보 1번과 일상 9장·바리스타 직업컷 1장을 anime_25d_gloss 화풍으로 추가. 일상 3번은 이미지 도구 출력 차단으로 비워 두고, 요청에 따라 노출 사유 재생성 없이 기록 보존.

## 2026-11-14 · gpt · 메타몽 이미지 등록

- data/img.json — 사용자가 선택한 메카 2번과 일상 10장·코스튬 대여점 직업컷을 anime_25d_gloss로 등록.

## 2026-11-14 · gpt · 라프라스 애니 2.5D 광택 이미지 등록
- data/img.json — 사용자가 선택한 메카 1번과 일상 10장, 유람선 선장 전용컷 90번을 추가했다. 기존 glossy_promo 이미지와 다른 캐릭터 변경은 보존했다.
- 생성 기록 — records/lapras-20261114-anime25d-gloss/에 제출 원문·선택값·원본 해시·검수 결과를 기록했다. 이미지가 반환되지 않았던 코스튬 1번만 규칙에 따라 moderate로 낮춰 첫 결과를 받았다.

## 2026-11-14 · gpt · 갸라도스 애니 2.5D 광택 이미지 등록
- data/img.json — 사용자가 선택한 메카 1번과 일상 10장(캐릭터만의 컷 90번 포함)을 추가. 기존 glossy_promo 이미지는 보존. 코스튬 8번은 생성 도구가 결과를 반환하지 않아 미등록.

## 2026-11-14 · gpt · 잉어킹 애니 2.5D 광택
- data/img.json — 사용자 선택 메카 1번을 정본으로 경장 1장과 일상컷 10장, 워터파크 안내 알바 전용컷 90번을 넷째 그림 저장소에 추가했다. 기존 glossy_promo 이미지와 다른 캐릭터의 변경을 보존했다.
- 생성 기록 — records/magikarp-20261114-2135/에 원문·선택값·원본 해시·검수 결과를 남겼다. 코스튬 7번은 이미지 반환 없이 두 차례 차단된 뒤 규칙대로 moderate에서 첫 결과를 받았고, 완성된 이미지는 노출검열을 이유로 재생성하지 않았다.


## 2026-11-14 · gpt · 켄타로스 애니 2.5D 광택 등록
- data/img.json — 사용자가 선택한 메카 1번과 일상 10장·목장 직업컷 1장을 추가했다. 기존 화풍 이미지는 보존했다.

## 2026-11-13 · gpt · 도감 101~110 캐릭터만의 일상컷
- data/img.json — 붐볼·아라리·나시·탕구리·텅구리·시라소몬·홍수몬·내루미·또가스·또도가스의 anime_25d_gloss 캐릭터만의 컷(casual90)을 각 1장 추가한다. 확정 경장을 참조하고 표의 직업·장면·의상을 그대로 썼으며 기존 이미지는 보존했다.
- 생성 기록 — 넷째 그림 저장소 records/<영문명>-own-20261113-e646/에 원문 프롬프트·제출 일치 해시·선택값·원본 해시·시각 검수 결과를 보존했다. mediapipe 부재로 자동 신체 검사는 unavailable로 기록했다. 10장 모두 첫 생성 결과이며 노출검열을 이유로 재생성하지 않았다.

## 2026-11-13 · gpt · 스라크 애니 2.5D 광택
- 선택한 메카 1번을 정본으로 일상컷 10장과 캐릭터만의 컷 90번(조경 수목 관리 견습)을 추가했다. 기존 화풍과 이미지는 보존했다.
- `data/img.json` — 새 WebP 12장을 넷째 그림 저장소로 등록했다. 원본 해시·제출 프롬프트·검수 기록을 함께 남겼다.

## 2026-11-13 · gpt · 마임맨 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 메카 1번을 기준으로 경장 1장, 일상 10장과 캐릭터 전용 거리 공연가 컷 1장을 등록했다. 기존 glossy_promo 이미지와 다른 캐릭터 등록을 보존했다.

## 2026-11-13 · gpt · 슬리프 캐릭터만의 컷 자세 검증 수정
- data/casual-own.json — 주머니 없는 침구점 의상에서 주머니 손 자세가 build 검증에 걸려, 베개를 살피는 stand_inspect 자세로 바꿨다. 직업·장소·도구·의상은 유지했다.

## 2026-11-13 · gpt · 고라파덕 캐릭터만의 컷 자세 검증 수정
- data/casual-own.json — 주머니가 없는 의상에서 주머니 손 자세가 build 검사에 걸려, 같은 약병을 살펴보는 stand_inspect 자세로 수정했다. 직업·장소·도구·의상은 그대로다.

## 2026-11-13 · claude · 캐릭터만의 컷 — 이미 그린 24종도 계열 안 다른 자세(다시 그릴 줄)
- data/casual-own.json — 사용자 「24장 이미지 gpt 세션에 맡기려고」: 1~40번 중 같은 계열과 구도가 겹치던 24종(이상해풀 · 이상해꽃 · 리자드 · 리자몽 · 어니부기 · 거북왕 · 단데기 · 버터플 · 딱충이 · 독침붕 · 피죤 · 피죤투 · 레트라 · 깨비드릴조 · 아보크 · 라이츄 · 고지 · 니드리나 · 니드퀸 · 니드리노 · 니드킹 · 픽시 · 나인테일 · 푸크린)에 다른 자세 · 받침 · 하는 일 · 도구를 넣었다(직업 · 장소 · 옷 그대로). 이제 같은 자세를 쓰는 계열이 없다. 그림은 GPT 세션이 다시 그려 교체한다

## 2026-11-13 · claude · 캐릭터만의 컷 — 진화 계열 안 단계마다 다른 자세, 같은 구도 막기
- data/casual-own.json — 사용자 「pkm 구도 펴줘」(「진화계열이 같은건 직업 레벨만 달라지고 구도는 똑같네」): 계열 안에서 자세 추천이 겹치던 460종에 다른 자세 · 받침 · 하는 일 문장(필요하면 도구)을 넣었다 — 정직원 쪽은 일하는 자세(작업대 · 손보기 · 두 손으로 쓰기 · 한쪽 무릎 · 쪼그려 앉기 · 탁자 · 옆으로 앉아 쓰기), 숙련 · 책임자 쪽은 여유 있는 자세(짝다리 · 다리 꼬고 앉기 · 앉기 · 돌아보기 · 카운터에 기대기 · 두 손 모으기). 직업 · 장소 · 옷 그대로, 90번이 이미 그려진 1~40번은 건드리지 않았다(그 안의 같은 구도 32쌍은 남음). 1,025 장면 모두 ownCutV2 통과, 옆모습 21% → 28%. 문장은 보조 에이전트 여섯
- tools/casual-plan.cjs — 90번을 짓기 전에 같은 진화 계열(표의 line)의 다른 카드와 자세 추천이 같으면 「90 ✗ 같은 계열 … 와 같은 구도」 를 찍고 건너뛴다(이미 그려진 카드는 그대로 건너뜀)

## 2026-11-13 · claude · 관리기 — 캐릭터만의 컷(casual90) 자리 · 일상 장수에서 빼기
- tools/image-runner.py — 사용자 「응, 고쳐줘」: 새로 잡는 캐릭터는 표(data/casual-own.json)에 내용이 있으면 열 장 뒤에 casual90 한 자리를 더 잡는다(slot_set light10own — 경장 + 일상 열 + 90번, `--slot casual90` 받음). 이미 잡힌 차례(light10 등)는 그대로. style_complete 는 90번을 일상 장수에 세지 않는다(일상 여섯 + 90번을 일곱 장으로 보던 것). 관리기는 새 캐릭터만 잡으므로, 이미 다 그린 카드의 90번은 계획기 `--own` 으로 따로 만든다
- tests/image-runner.py · tests/image-runner-external.py — 새 차례의 자리 열둘(등록 where 포함)에 맞추고, 차례마다 제 자리 묶음(slots_of)을 쓰게

## 2026-11-13 · claude · 캐릭터만의 컷 — 1,025종 내용 채움 · 새 캐릭터 설계 규칙
- data/casual-own.json — 사용자 「한번에 채워줘주고 묶음 도구 연결도 해줘」: 진화 계열 541개마다 직업 하나, 계열 안의 종은 경력 단계(견습 → 정직원 → 점장)로 1,025종 전부(mode same_job, worlds.all). 예시였던 잠만보 · 럭키도 계열 직업으로 바뀌었다(도시락 가게 · 간호). 글은 보조 에이전트 여덟이 썼고, 아이 · 손님이 나오는 문장 열한 줄은 고쳤다. 1,025 장면 모두 ownCutV2 통과
- docs/casual-own-list.md — 새 파일. 계열별 연상 · 종별 직업 훑어보기 목록(도감 차례)
- AGENTS.md — 사용자 「pkm은 2027년에 신작 나오면 그 때 추가할거라 미리 넣어놓는게 괜찮을거 같아」: 「지켜야 할 것」 6 을 더했다(새 종을 더하면 직업도 같이 — 계열마다 하나, 경력 단계)

## 2026-11-13 · claude · 캐릭터만의 컷(90번)을 계획기 · 장부 · 지시문 묶음 · 생성기에 이었다
- tools/casual-plan.cjs — 일상 묶음 뒤에 90번 한 장을 계획에 더한다(표에 내용이 있고 등록부 · 기록에 90번이 없을 때). 화면에 「90번 ◆ 캐릭터만의 컷 — 직업 · 노출 · 자세 추천」 과 생성기 주소, 없으면 「90 ◇ 아직 없음 · 건너뜀」. 새 인자 `--own`(이미 등록된 카드도 그 한 장만 · 예약 없음) · `--own-level moderate|low`(막혔을 때 단계 내려 다시 — 같은 세션이면 의상 줄만 바뀐다). 그 전엔 작업자가 평소 흐름을 따르면 90번이 계획에도 묶음에도 안 나왔다
- lib/casual-plan.js — ownCutV2 가 표의 도구(prop)를 「그 물건」 소품 자리(prop '0' + ownProp)로 들고 use(sig_hold · sig_raise · sig_both · sig_low)를 적용한다. 자세 추천 · 소품 동작 · 바탕 장소 · 그 단계의 의상 글이 안 맞으면 조용히 바꾸지 않고 오류. 표에서 글 칸을 읽는 ownFields(계획기 · 묶음 · 생성기가 같이 쓴다), 생성기 주소에 own 을 싣는다(글은 안 싣는다)
- data/casual-tree-v2.json — 소품 「그 직업의 도구」(signature)와 드는 동작 넷(sig_*) — 원소 공방 표에서. 캐릭터만의 컷(ownProp)에서만 걸린다(보통 컷의 계획은 그대로 — 같은 씨앗 열두 명 묶음이 앞뒤로 같다)
- lib/prompt-anthro.js — PROP 줄이 그 소품 자리에 표의 도구 글(ownProp)을 쓴다. 장면 칸에 prop · ownProp
- lib/prompt-state.js — 계획 컷이 캐릭터만의 컷이면(own) 장소 · 장면 · 의상 · 도구 글을 표(data/casual-own.json)에서 다시 읽어 채운다 — 주소로는 own 과 단계만 받는다(주소에 끼운 글은 버린다). 표에 없으면 안 맞는 칸 own
- lib/prompt-ui.js · prompt.html — 생성기가 data/casual-own.json 을 받아 위 길에 넘긴다(없어도 열린다)
- tools/casual-ledger.py — check · reserve 가 계획의 90번을 걸러 낸다(묶음 장수 · 묶음 규칙 · 겹침 비교 · 예약에 안 센다). 기록의 casual90-ui.json 은 원래 안 읽힌다(1..10 만 돈다)
- tools/prompt-pack.cjs — casual90 자리(채울 칸 없음 — 글은 표에서, 자세 · 구도는 계획에서). init 은 계획에 90번이 있을 때만 자리를 만들고, build 는 계획에 90번이 없으면 건너뛴다. casual90-ui.json 맨 위에 own { job_ko, level }. 계획 뒤에 표가 바뀌면 고칠 칸. `build --plan` 을 머리말에 적었다
- tests/casual-own.cjs — 새 검사: 임시 표로 계획(열 장 그대로 + 90번) → 장부 check · reserve → 묶음 지시문(Place · Scene note · Outfit · PROP) · 기록 → 생성기 주소, --own · --own-level
- IMAGE_RULES.md — 「캐릭터만의 컷」 을 실제 절차(명령 예 · 표의 prop · use · 아직 안 이은 관리기)로
- AGENTS.md — 검사 목록에 tests/casual-own.cjs

## 2026-11-13 · claude · 캐릭터만의 컷 — 세계마다 한 장 더(번호 90), 노출 단계별 의상 · 틀과 예시
- data/casual-own.json — 새 표(세계가 없어 all 하나). 예시 둘(잠만보 · 럭키 — example)
- lib/casual-plan.js — ownCutV2: 캐릭터만의 컷의 장면 칸을 짓는다(번호 90, 노출 단계). 묶음 도구 · 장부에는 아직 안 이었다. 새 상황 일곱(밑단 · 겉옷 · 땀 · 역광 · 트임 · 소매 · 넥타이)은 옷이 트리의 옷으로 정해진 컷에만 준다 — 작업자가 옷 글을 쓰는 컷은 글이 달라 Situation 줄이 빠질 수 있다
- lib/prompt-anthro.js — 그 컷의 장소 글(placeText)
- lib/casual-tree-v2.js — 캐릭터만의 컷의 직업 도구
- lib/prompt-spec.js · data/casual-tree.json — 상황 둘과 장부가 보는 상황 열쇠
- IMAGE_RULES.md — 장수 룰(일상 10 + 캐릭터만의 컷 1) · 번호 90 · 단계 내리기

## 2026-11-13 · claude · 일상컷 — 안 어울리는 의상 · 자세 막기, 하는 일 갈래(이동 · 야영 · 식사 · 훈련)의 세계별 판
- data/casual-tree-v2.json — 장소마다 종류 하나(사적 실내 · 공공 실내 · 작업 현장 · 물가 · 자연 · 거리 · 무대 · 탈것)와 누울 면(soft). 의상 조건 outfit_rules(수영복 · 란제리풍 · 목욕 차림 · 홈웨어 · 저녁 드레스 · 웨딩 …이 못 서는 종류), 눕기 · 엎드리기 · 바닥에 앉기는 누울 면이 있는 곳만. 사용자 「갱도에서 수영복을 입고 누워있는 다거나 그런거」. 새 장소 여섯(운전석 · 세차장 · 지하철 승강장 · 객차 · 포장마차 · 포켓몬 세계 사이클링 로드), 손 넷(운전대 · 손잡이 · 핸들 · 불 쬐기) · 자세 하나(안장에 앉기) · 소품 둘(밥그릇 · 세차 스펀지), 추천 넷(운전대 잡고 앉기 · 손잡이 잡고 서기 · 안장에 앉아 먼 곳 보기 · 불가에 앉아 손 쬐기), 모든 추천에 하는 일 갈래 act · 표 acts. 목록과 막은 규칙은 원소 저장소 docs/casual-review-2026-11-13.md 10절
- lib/casual-tree-v2.js — 의상 계열이 설 수 있는 장소 종류(why ofam) · 그 세계에만 있는 자리(worlds_only) · 그 땅의 현장(place_lands)
- lib/casual-plan.js — 장소를 고를 때 의상 조건을 본다(famsAt)
- tests/casual-tree-v2.cjs · tests/casual-plan-v2.cjs · tests/prompt-pack.cjs — 추천×장소는 그 장소에 설 수 있는 계열로 · 「피할 값」 은 프레이밍을 한 컷에서만(열 장에서 통째로 피하는 계획은 조건이 늘어 거의 못 맞춘다) · 상황 줄은 실내 글도
- prompt.html — casual-tree-v2.js · casual-plan.js ?v=amb3

## 2026-11-13 · claude · 일상컷 장소 · 의상 · 상황 노출 늘리기, 자유 설계 칸의 팔 · 굳은 장면 줄
- data/casual-tree-v2.json — 새 장소 열하나(지금 현실 여섯 · 포켓몬 세계 다섯). 새 소품이 나오는 곳에 더함. 어색한 조합 세 줄(휴양지 차림 · 새 작업 자리의 수영복 · 목욕 차림 · 란제리풍). 목록은 원소 저장소 docs/casual-review-2026-11-13.md 9절
- data/casual-tree.json — 의상 계열 하나(휴양지 차림 여덟 벌 — 작업복은 「일하는 차림」 이 있어 안 넣음). 사용자 「구도나 저런 날씨 지시말고, 장소나 의상 추가 등을 더 해 줄수는 없어?」. 장부 검사기가 보는 상황 열쇠(situ_required.keys)에 새 다섯
- lib/prompt-spec.js — 상황 노출 넷 → 아홉(밑단을 묶어 올림 · 겉옷을 허리에 묶음 · 더위에 밴 땀 · 역광에 비친 실루엣 · 움직임에 벌어진 트임 — 사용자 「그게 종류가 적은걸로 알아」), 바람은 실내가 아닌 곳만. 자유 설계 머리글에 팔 · 물속 발 줄과 「작업대 · 수리 · 장비실 말고」 줄(사용자 「응 5번도 해줘」)
- lib/casual-tree-v2.js — 상황의 조건(situOk: 장소 특징 · 묶음 · 자세 · 프레이밍)
- lib/casual-plan.js — planV2 의 상황은 표의 조건을 본다(situOk) · 역광 실루엣이면 빛을 역광으로
- tests/casual-plan-v2.cjs — 상황 「넷」 을 「넷 넘게」 로. 「피할 값」 시험은 씨앗을 바꿔 다시(전신 프레이밍을 통째로 피하면 고치기 전에도 60번 중 12번 「맞는 구도 없음」 — 도구는 원래 다시 정한다)
- IMAGE_RULES.md — qa.json 의 anatomy 에 한눈에 보는 칸 anatomy.issue(ok 또는 arm · hand · foot · leg). 이미 쓴 기록은 그대로
- prompt.html — casual-tree-v2.js · casual-plan.js · prompt-spec.js ?v=amb2

## 2026-11-13 · claude · 일상컷 검토 6절 1 ~ 17 — 실내 비 · 까닭 없는 까치발 · 팔이 헷갈리는 글 · 빛 · 「하는 일」 추천
- data/casual-tree-v2.json — 일상컷 검토(원소 저장소 docs/casual-review-2026-11-13.md) 6절 1 ~ 17. 장소 특징 여덟(실내 · 창 · 하늘 · 밤 고정 · 시간이 글에 정해진 곳 · 높은 선반 · 스툴 · 계단 · 문간)을 받침 낱말에 더해 장소마다 붙였다. 시선 「창밖」 은 창, 「위」 는 하늘이 있는 곳만. 까치발은 높은 선반이 있는 곳만(추천 「까치발로 손 흔들기」 는 까치발을 뗐다 — 열쇠 tiptoe_wave 그대로). 작업대 숙이기에 짝다리 · 까치발 · 벽에 한 발 뺌. 옆으로 눕기는 왼쪽으로 눕고 깔린 왼팔은 머리 받치기만(새 손 head_rest · floor_front, 추천 lie_side_full 손 바꿈). 난간 기대 서기 글에서 「leaning lightly on it」 뺌. 앉아 앞으로 기울이기 · 헤엄은 받는 손만. 엎드리기에서 팔을 드는 한 손 동작 뺌. 벽에 기대 서기에서 벽 짚기 뺌. 우산 펴 들기는 하늘이 보이는 곳만. 새 자세 넷(한쪽 무릎 꿇기 · 옆으로 걸터앉기 · 한 발 올려 서기 · 위로 손 뻗기), 새 손 넷, 새 소품 다섯(손 공구 · 닦는 천 · 손 빗자루 · 갓 빤 천 · 수납 상자)과 동작 열, 그 물건을 옆에 내려 드는 동작(sig_low), 새 장소 여섯(수리 가게 작업대 · 정비 창고 · 수영 클럽 장비실 · 옥상 빨래 건조대 · 개관 전 전시실 체험대 · 계단참), 새 추천 여덟(GPT 자유 설계에 되풀이된 「하는 일」 — 손보기 · 한쪽 무릎 꿇고 쓰기 · 선반에 손 뻗기 · 널기 · 신발끈 매기 · 한 발 올리고 먼 곳 · 빛에 대 보기 · 벽에 기대 앉아 쓰기). 카메라용 몸짓 추천 여덟에 pose 표시. 카메라 높이 둘(낮은 눈높이 · 바로 위), 새 표 light · spot · depth · view · ambience · times(시간대 일곱 — pkm 엔 시간대 표가 없었다). 국수 먹기는 탁자 위 그릇에서(그릇 든 손이 숨어 있었다)
- lib/casual-tree-v2.js — 시선이 장소 특징을 본다 · 뒤쪽 몸 방향의 소품은 옆에 내려 드는 동작만(등 뒤에서 안 보이는 「가슴 높이」 가 팔을 하나 더 불렀다) · 자세가 받는 손(posture.hands) · 한쪽만 되는 손(hand.sides) · 받침의 손별 목록(hands_left) · 카메라의 자세 계열 · 뒷모습의 「화면 쪽」 말은 등이 다 돌아선 몸에만 · 옆모습의 가까운 팔(sideLook) · 덧붙는 표(aux) · 조립기 글 묶음(extras) · 계획기의 빛 고르기(ambience). 가까운 컷에 두 손을 다 올리지 않는 규칙(raised)은 그대로
- tools/casual-tree-v2.py — 모듈과 같은 규칙(뒤쪽 몸의 소품 자리 · 시선의 장소 특징 · 자세가 받는 손 · 손 쪽 · 받침의 손별 목록 · 카메라 계열)과 새 표의 참조 검사
- lib/prompt-spec.js — 상황 「젖은 옷」 에 실내 글(enIn — 비 없이 물 튐). 젖은 옷 125장 중 44장이 실내(갱도 · 제어실 · 박물관 · 찜질방)에서 「갑작스러운 소나기」 였다
- lib/prompt-anthro.js — 장면 줄에 시간대(Time of day) · 빛의 방향(Light direction) · COMPOSITION 에 화면 안 자리 · 배경 깊이 · 전경 · 옆모습이면 몸이 보는 쪽과 손 줄의 가까운 팔 · 먼 팔. 상황 줄은 실내면 enIn. 장면 칸 목록에 time · light · spot · depth · view
- lib/casual-plan.js — planV2 4c: 컷마다 시간대 · 날씨 · 빛의 방향 · 화면 자리 · 깊이 · 전경 · 카메라 높이. 손 칸을 둘 다 비운 랜덤 후보는 「자연스럽게」 로(기록 1,891장 중 719장이 손 줄 없이 나갔다). 바람 상황은 실내가 아닌 곳만. 카메라용 몸짓 추천은 뒤로. V2_FIELDS 에 새 칸
- lib/prompt-state.js · tools/casual-ledger.py — 계획 주소 · 예약이 새 칸(time · light · spot · depth · view)을 같이 나른다
- prompt.html — casual-tree-v2.js · casual-plan.js · prompt-anthro.js · prompt-spec.js · prompt-state.js ?v=amb1
- IMAGE_RULES.md — 계획기가 빛 칸을 채우는 것 · 새 「하는 일」 추천을 적음

## 2026-11-13 · gpt · 시드라 애니 2.5D 광택 등록
- data/img.json — 사용자가 고른 메카 3번을 경장 정본으로, 일상컷 10장을 열린 그림 저장소에 추가 등록. 기존 glossy_promo와 다른 캐릭터 데이터는 보존.

## 2026-11-13 · gpt · 쏘드라 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 메카 1번과 일상컷 10장을 넷째 그림 저장소에 연결했다. 기존 glossy_promo 항목은 유지하고, 자동 등록의 장시간 checkout 정체로 같은 등록 도구를 직접 실행했다.

## 2026-11-13 · claude · 과장된 2D 머리 34가지 · 기본 화풍 기준 머리 재분배
- 사용자 「pkm쪽은 헤어스타일이 제한적인거 같아. 2d 케릭터라 더 다양하고 과장되게 써도 되는데」 · 「그림있는건 지금 기본화풍 기준으로 … 위에 표에 더 많이 추가해서 분배해줘」 → 「응 그렇게 진행해줘」
- lib/prompt-spec.js — HAIR_BOLD_ROWS 34가지(드릴 롤 · 옆머리만 드릴 · 뾰족 솟은 머리 · 거대/짝짝이/고리 트윈테일 · 세 갈래 · 뾰족 끝 포니테일 · 마디 묶음 꼬리 · 거대 땋기 · 바닥까지 긴 머리 · 동물귀 번 · 꼬리 달린 번 · 구름 머리 · 사자 갈기 · 사방 뻗친 머리 · 해파리컷 · 끝이 퍼진 보브 · 날개 옆머리 · 뿔 모양 머리 · 퐁파두르 · 파우호크, 타입 모양 열(불꽃 · 파도 · 잎 · 칼날 · 번개 · 떠 있는 · 바람 날개 · 바위 단층 · 물방울 끝 · 꽃잎 컬), 원소공방에서 인어 웨이브 · 어깨로 넘긴 땋은 머리)을 헤어스타일 목록 · 풀이 · 도형 · 고정 길이에 더함. HAIR_BOLD 내보냄
- lib/prompt-anthro.js hairItems — 설계표 HAIR 줄에 새 머리만 괄호로 영어 풀이(예: long spiky ponytail (a long high ponytail flaring into spiky points)). prompt.html prompt-spec · prompt-anthro ?v=hair1
- tools/face-design.py — 새 머리 길이 · 묶음 · 공들임 · 앞머리 표, 원작 단서 · 타입 · 몸 형태 점수, BOLD_BONUS 0.5(남은 종의 60.1% = 547종). 상한 8%·보브 4% → 4%·3%. 머리 잠금은 기본 화풍(anime_25d_gloss) 경장 ① 그림만(115종 — 기록 머리 29) · 다른 화풍 그림만 있는 종은 다시 고름. build --fresh-hair(이전 머리 가산점 빼기)로 910종 재분배(750종 바뀜). 받아 둔 저장소에 기록이 없으면 앞서 잠근 값을 지킨다
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md 다시 고름 · 그림(얼굴 · 인상은 그대로). AGENTS.md 머리 줄. 검사 tests/face-design.cjs · tests/face-design-hair-lock.py(기본 화풍 잠금) · prompt-engine · prompt-appearance · prompt-sections · prompt-pack · prompt-controls 통과

## 2026-11-13 · claude · 일상컷 BODY TYPE — 손으로 고른 체형도 글 전체
- 사용자 「응 고쳐줘」 — 생성기에서 body type 을 고르면 일상컷 BODY TYPE 줄에 값 이름(lean and toned · curvy 등)만 실리던 것을, 세계 그림(①) 외형 줄처럼 「값 — 풀이(PARAM_GUIDES)」 글 전체로. lib/prompt-anthro.js refBody, prompt.html ?v=body2.
- 확인: lean and toned → 「lean and toned — a slim, firm waist with softly defined vertical abs …」, curvy → 「curvy — flowing bust-to-waist …」. prompt-appearance · prompt-engine · prompt-pack · prompt-casual-v2 통과.

## 2026-11-13 · claude · core v6 · 체형 둘 — 선택지와 종별 분배(슬림 근육형 39 · 아담한 풍만형 42)
- lib/prompt-spec.js — 외형 칸 body type 에 「lean and toned」 · 「petite and short in stature yet voluptuous」(값 + PARAM_GUIDES 풀이 = core 글), 도식 BODY_FIG, 여성 값 표시. 사용자 「pkm,myth은 그림 없어도 추가해줘」
- lib/prompt-spec.js VOCAB_EN.body · CARD_BODY — 아직 그림 없는 진화 가족을 통째로: 슬림 근육형 24 가족 39마리(빠르기 높은 사냥꾼 · 검사 · 닌자 · 질주형, 격투 73마리 뺌) · 아담한 풍만형 27 가족 42마리(작은 페어리 · 노말 · 에스퍼, 진화 전 포함). 사용자 「포켓몬쪽은 분배까지도 해줘」 · 「아담풍만형은 진화전에 줘도 돼」 · 「숫자는 그정도면 돼」
- tools/prompt-pack.cjs figureOf · lib/prompt-anthro.js refBody — CARD_BODY 종은 CARD_FIGURE 대신 그 체형 글(① body type · 일상컷 BODY TYPE 줄). 슬림 근육형 종의 일상컷 복근 줄은 넣지 않는다(「일상컷에 추가하는건 아까한 격투 쪽만이야」)
- IMAGE_RULES.md — ① 의 체형 절에 종별 체형 둘 · tests/prompt-pack.cjs — 종별 체형 단언
- lib/prompt-spec.js — core:v6 블록 · prompt.html ?v=body1

## 2026-11-12 · claude · 알통몬 가족 복근 줄을 식스팩으로
- 사용자 「알통몬 쪽은 식스팩 라인으로 넣어줘. 이미 이미지 만들긴했는데 그래도 이름값 하게 해줘야지 않겠어?」 — 알통몬 · 근육몬 · 괴력몬 11자 → 식스팩(식스팩 40 · 11자 33). 이미 그린 그림은 그대로, 다음 일상컷부터. prompt.html ?v=abs3.

## 2026-11-12 · claude · 복근 줄 — 둘째 타입 격투 33마리 더 · 진화 가족마다 같은 모양
- 사용자 「응 넣어주는데 위에 주타입에 보니까 같은 진화 라인인데 나눠논게 보이더라구. 같은 진화면 복근 모양도 통일 시켜줘」 — 격투 73마리(주 40 + 둘째 33), card.json from · to 로 진화 가족 48을 묶어 가족마다 한 모양, 가족을 도감 번호 차례로 적은 쪽에 붙여 식스팩 37 · 11자 36.
- lib/prompt-spec.js PROMPT_LINES.abs.by 다시 씀, IMAGE_RULES 한 줄 고침, prompt.html ?v=abs2. 확인: prompt-casual-v2 통과, 루차불 · 내던숭이 열 칸.

## 2026-11-12 · claude · 격투 포켓몬 일상컷에 복근 줄 — 식스팩 · 11자 반반
- 사용자 「일상컷만 메인이 격투인 포켓몬에 11자 복근도 추가해서 반반씩 분배해줘」 — 주 타입(element) 격투 40마리, 도감 번호 차례로 번갈아 식스팩 20 · 11자 20(lib/prompt-spec.js PROMPT_LINES.abs).
- lib/prompt-anthro.js absLine — 일상컷 버전2 · 자유 장면의 ANATOMY 뒤 MIDRIFF:. 세계 그림엔 안 넣음. 확인: 루차불 열 칸 식스팩 · 내던숭이 열 칸 11자 · 루가루암(바위) 없음. 지시문 검사 prompt-* 여덟 통과. prompt.html ?v=abs1.

## 2026-11-12 · gpt · 붐볼 애니 2.5D 광택 11장 등록
- data/img.json — 사용자 선택 메카 3번과 일상컷 10장을 추가하고 기존 화풍과 다른 캐릭터 등록을 보존했다.

## 2026-11-12 · claude · 새 도트를 올릴 그림 저장소 — 열린 img-4 로 고침
- 사용자 2026-11-12 「응 둘 다 고쳐줘」 — 허브를 고치다 찾은 낡은 말. 열린 저장소는 lib/img.js 차례로 pkm-atelier-img-4(3 번)
- AGENTS.md 도트 재생기 절 · data/sprites.json 메모(_) — 새 도트는 「열린 pkm-atelier-img-3」 → 「열린 pkm-atelier-img-4」. 닫힌 img-3 에 이미 올린 리자몽 · 블래키는 그대로라고 덧붙임(그 인물 칸 base 는 안 바꿈)

## 2026-11-12 · claude · 도감 목록 어림 높이 1% 어긋남 — 표본 상자 테두리
- dex.html — measureCells 가 잰 칸 높이(테두리 상자)를 그대로 contain-intrinsic-size 에 주었다. 그 값은 내용 상자 높이라 테두리(그림 칸 1px · 빈 칸 1.5px)가 또 붙어 그리기 전 줄마다 2px 씩 컸다 — 굴림 높이 68133 / 실제 67480(1%). 테두리 · 안쪽 여백을 빼고 적는다 → 67459 / 67480. 세대 머리줄 · 덜 찬 마지막 줄은 탓이 아니었다(어림과 실제가 같은 줄 짜임)

## 2026-11-12 · claude · 검사 둘 고침 — 지역 머리 그림 경로 · 도감 넘기기 세대 머리줄
- tests/region-header.cjs — 한 기기의 절대 경로(관동 그림)가 박혀 다른 곳에서는 늘 실패하던 것을, 옆 그림 저장소 pkm-atelier-img-4 · REGION_ART 가 있으면 그 파일, 없으면 같은 크기 1536×1024 PNG 를 만들어 쓰게.
- tests/dex-nav.cjs — 세대 머리줄(지역 테마 합치기)이 .grid 의 자식이라 칸으로 세던 것을 .cell 만. 고친 뒤 드러난 것: 어림 높이가 실제와 1% 다르다(68133 / 67480 — 천 장 굴림이 조금 튄다) — 도감 코드 몫이라 남겨 둠.

## 2026-11-12 · claude · 문장 검사가 Windows 줄 끝에서 깨지던 것
- tests/workspace-theme.cjs — 지역 테마를 main 에 합친 뒤 이 체크아웃(CRLF)에서 「crest does not depend on the region」이 실패했다. 함수 끝을 줄바꿈 · } · 줄바꿈으로 찾는데 CRLF 라 못 찾고 파일 끝까지 읽었다. CSS · UI 를 LF 로 맞춰 읽는다(화면 코드는 그대로)

## 2026-11-12 · claude · 도감 상세 popstate — 카드 칸은 주소의 mech 로도 가린다
- dex.html — 바로 앞 칸의 「판 칸에서 카드 칸으로 돌아온 popstate 는 건너뛴다」가 기록 값 {dex:'card'} 만 봤다. ?mech= 로 새로고침하면 목록 칸도 그 값을 물려받아, 뒤로 가기가 목록으로 못 갔다. 주소에 mech 가 남았는지 같이 본다
- tests/region-map.cjs — 도감 상세 검사를 새로고침한 상세에서 시작한다(마지막 뒤로 한 번 → 목록)

## 2026-11-12 · claude · 화면 여덟의 처음 theme-color 를 관동 --deck 으로
- battle.html · dex.html · gwent.html · index.html · lane.html · prompt.html · run.html · survey.html — 자바스크립트가 돌기 전 meta theme-color 가 옛 daylight 값(#faf9f3)이었다. 기본 지역 관동의 --deck(#fbf4e6, lib/workspace.css)으로

## 2026-11-12 · claude · 도감 상세에서 머리 판(지도 · 풍경)을 열고 닫으면 상세가 닫히던 것
- dex.html — 상세의 popstate 가 머리 판(useBackDialog)이 쌓은 기록 칸까지 「상세 닫기」로 읽었다. 판 칸으로 들어가는 것과 판 칸에서 카드 칸으로 돌아오는 것은 건너뛴다(지도로 여행 · 풍경 Esc · 풍경 뒤로 뒤에도 상세 그대로, 뒤로 한 번이면 목록). 방향키도 풍경 · 지도가 열려 있으면 뒤 그림을 넘기지 않는다
- tests/region-map.cjs — 344×882 도감 상세에서 지도 여행 · 풍경 Esc · 풍경 뒤로 → 상세 그대로, 판 열림 + 방향키 → 그림 그대로, 뒤로 한 번 → 목록

## 2026-11-12 · claude · 구름 전환을 빠르게 두 번 — 건너뛴 전환의 거절을 받는다
- lib/workspace-theme.js — travel 이 전환의 ready 거절을 받는다. 첫 전환이 막 시작할 때 다음 지역을 누르면 skipTransition 이 ready 를 AbortError 로 거절해 "Uncaught (in promise)" 가 났다
- tests/region-map.cjs — 전환 감싸개가 ready 에 처리기를 달지 않는다(달면 거절을 삼켜 못 본다). 처리 안 된 거절을 모아 비었는지 보고, 첫 전환 시작 순간에 다음 travel 을 부르는 경우를 더했다
- 화면 여덟 — workspace-theme.js ?v= region10

## 2026-11-12 · claude · 도감 세대 머리줄에 지역 이름
- dex.html — 세대 머리줄이 「5세대 · 하나 지방」 꼴(세대 n → 지역 n번째)
- lib/words.js — dex.gen.region 낱말
- tests/dex-box.cjs — 머리줄 글 단언
- (화면 여덟) — words.js ?v=region9

## 2026-11-12 · claude · 지역 이동 구름 전환 — AtelierAppearance.travel
- lib/workspace-theme.js — travel(key): 같은 지역이면 그대로, 움직임 줄이기 · View Transitions 없음이면 바로 set. 새 머리 그림을 먼저 받아 두고(최대 0.4초) startViewTransition 안에서 바꾼다. 전환 중엔 html.travelling, 또 부르면 진행 중인 것을 skipTransition 하고 마지막 것만. storage 사건은 전환 없이 그대로
- lib/workspace.css — html.travelling 일 때만 구름 전환(공방 지도에서 들어오는 쪽 넘김 페이드는 그대로): 옛 화면이 하늘색 구름 바탕 속으로 흐려지고(0.3초) 새 화면이 구름 구멍 셋으로 걷힌다(0.3초 뒤 0.3초). 가면은 등록한 --cloud 하나
- tests/region-map.cjs — 전환 수 · 길이(0.4~0.8초) · 같은 지역 · 50ms 두 번 · 움직임 줄이기 · 전환 없는 브라우저 · 다른 탭 storage. 호연 엽서 뒤엔 바뀔 때까지 기다린다(travel 은 비동기)
- tests/theme-screen.cjs — ⚙ 로 고른 지역도 전환 안에서 바뀌니 바뀔 때까지 기다린다
- 화면 여덟 — workspace.css · workspace-theme.js ?v= region9

## 2026-11-12 · claude · 생성기 · 탐사 화면이 옛 workspace-ui 를 부르던 것
- prompt.html · survey.html — prompt-ui.js · survey-ui.js 를 ?v= region8 로. 두 파일은 workspace-ui.js?v=region8 을 부르게 바뀌었는데 화면이 region7 을 불러 캐시가 남은 브라우저는 옛 머리(표지판이 지도를 못 여는)를 계속 썼다
- tests/workspace-theme.cjs — workspace-ui.js 를 부르는 lib 파일마다, 그 파일을 부르는 모든 ?v= 꼬리표가 그 파일이 부르는 workspace-ui.js 꼬리표와 같은지 본다

## 2026-11-12 · claude · 여행 지도 — 표지판을 누르면 지역 아홉 그림엽서
- lib/workspace-ui.js — 여행 지도 판(RegionMap: 폰은 아래에서 올라옴 · 600px 이상 가운데, 지금 지역 엽서에 도장 「지금 여기」). 엽서 · ⚙ 고르개 · 집 화면 진열이 한 길 travelTo(travel 이 있으면 그것, 없으면 set). 뒤로 가기로 닫는 판은 풍경만 보기와 한 훅(useBackDialog)으로. 진열 카드는 문장 · 색점 대신 지역 작은 그림. 안 쓰던 onOpenMap 받이는 지움
- lib/workspace.css — 엽서 판 · 엽서(button. 으로 화면 단추 꼴을 이김), 진열은 3×3 · 600px 아래 두 칸에 팔데아가 한 줄(남는 칸 없이). 작은 그림을 못 받으면 그 지역 색 띠
- lib/words.js — region.map · region.map.close · region.map.gen · region.map.here, 진열 머리 「여행지」로
- tests/region-map.cjs — 새 검사: 세 크기, 엽서 아홉 차례 · 44px · 넘침, 호연 → 표지판 · 진열 현황, Esc · 바깥 · 뒤로 닫기와 초점, ⚙ · 진열도 같은 결과, travel 을 부르는지, 그림 없음
- 화면 여덟 · lib/prompt-ui.js · lib/survey-ui.js — workspace.css · workspace-ui.js · words.js ?v= region8

## 2026-11-12 · claude · 풍경 단추가 그림 실패를 늦게 알던 것
- lib/workspace-ui.js — 그림 실패를 주소별로 나누어 써서 ⚙ 판이 늦게 떠도 풍경 단추가 잠깐 보이지 않게
- 화면 여덟 · lib/prompt-ui.js · lib/survey-ui.js — ?v= region7

## 2026-11-12 · claude · 풍경만 보기 고침 — 초점 돌려주기 · 낡은 기록 · 두 번 닫기
- lib/workspace-ui.js — 닫으면 초점이 연 단추로(⚙ 안 단추면 ⚙), 새로고침 · 뒤로/앞으로로 남은 {scenery:1} 은 지우거나 다시 쌓지 않고 열기, back() 은 closing 표로 한 번만
- tests/region-header.cjs — 세 가지 검사 추가
- 화면 여덟 · lib/prompt-ui.js · lib/survey-ui.js — ?v= region6

## 2026-11-12 · claude · 풍경만 보기 — 머리 그림만 화면 가득
- lib/workspace-ui.js — 풍경 층(.scenery, 그림 높이 100%·가로 굴림, 처음엔 지역 pos 자리), 머리 단추 · 머리 빈 곳 · ⚙ 안 단추가 연다. pushState({scenery:1}) · 뒤로 가기가 닫음, Esc · 닫기는 history.back()
- lib/workspace.css — 층 · 닫기 단추 · 열리면 제목판 · 메뉴 · 내용 흐려짐(움직임 줄이기면 바로), 표지판 줄은 클릭 통과
- lib/words.js — region.scenery.close
- tests/region-header.cjs — 풍경 열기 · 가로 굴림 · 뒤로 · Esc · 닫기 · 접힘 · 줄임 · 그림 없음 검사
- 화면 여덟 · lib/prompt-ui.js · lib/survey-ui.js — ?v= region5

## 2026-11-12 · claude · 접힌 머리 · 낮은 화면에서 지역 그림이 조각나던 것
- lib/workspace.css — 폰의 그림 크기(층 높이의 125%)가 머리가 접히거나(folded · dex-scrolled) 낮은 화면(max-height:550)에서 층이 낮아지면 가운데 작은 조각(344 폭에 206px)이 됐다. 두 경우는 다시 cover(보이는 자리는 그대로)
- 화면 여덟 — workspace.css 를 ?v=region4b 로
- tests/region-header.cjs — 344 도감 접힘과 낮은 화면(560×400 · 844×390, 접힘 포함)에서 그림이 층을 다 덮는지

## 2026-11-12 · claude · 화면 머리 — 지역 그림 · 나무 표지판 · 반투명 제목판
- lib/workspace-ui.js — 머리(WorkspaceHeader) 안에 지역 그림 층 `.region-hero`(data-region, 그림은 new Image() 로 미리 받아 못 받으면 `.no-art`), 나무 표지판 `button.region-sign`(「관동 지방」, 누르면 onOpenMap — 여행 지도 자리), 풍경 단추 `button.scenery-toggle`(그림 없으면 숨김, 동작은 풍경만 보기 작업에서). 쓰지 않던 theme 를 뺐다
- lib/workspace.css — 그림 층은 화면 폭 · 머리 뒤(z-index:-1)에서 아래로 --bg 에 녹는다(폰 300px 남짓, 폰은 높이 125% 로 세로 자리도 고른다). 표지판은 지역과 무관한 갈색 판 · 둥근 오른끝 · 못 하나. 제목판(.workspace-heading)은 --card 92% 반투명 판 — 흰 그림이든 검은 그림이든 아홉 지역 모두 글자 대비 4.5 이상. 접히면(folded · dex-scrolled) 그림 층은 머리 높이 안으로, 표지판 줄은 숨는다. 표지판과 제목판 사이를 띄워 그림의 랜드마크가 보이는 창을 둔다
- lib/workspace-theme.js — 지역마다 보이는 자리(pos)를 344×882 머리 창에서 다시 골랐다(관동 여객선 · 등대, 성도 오층탑, 가라르 경기장 …). 600px 이상에서 다른 자리가 필요한 셋(관동 · 알로라 · 가라르)은 posWide
- lib/words.js — region.sign(「{name} 지방」) · region.scenery(풍경만 보기)
- 화면 여덟 · lib/prompt-ui.js · lib/survey-ui.js — workspace.css · workspace-ui.js · workspace-theme.js · words.js(· prompt-ui · survey-ui)를 ?v=region4 로
- tests/region-header.cjs — 새 검사: 여덟 화면 · 세 크기의 그림 층 · 표지판 44px · 덮개에서 메뉴 줄 ≤ 300px · 아홉 지역 제목판 대비 · 그림 못 받음 · 도감 접힘
- tests/header-layout.cjs — 그림 층 · 표지판 · 풍경 단추도 화면마다 같은 자리인지 본다
- AGENTS.md — 검사 목록에 region-header.cjs

## 2026-11-12 · claude · 지역 그림 올리기 · 검사 껍데기가 그림 주소를 받게
- tests/browser-harness.cjs — 그림 저장소 `regions/` 주소(`/pkm-atelier-img-4/regions/…`)를 코드 안 작은 PNG 로 채운다. `open()` 의 `regionArt: false` 면 404(그림 못 받음 검사용)
- tests/region-art-stub.cjs — 위 껍데기가 200(그림으로 풀림) · 404 로 답하는지 확인
- 그림 저장소 pkm-atelier-img-4 — `regions/<지역>.webp` 아홉 + `regions/thumb/` 아홉(폭 360 · q80)을 올렸다. `img/` 밖이라 썸네일 · 등록 워크플로가 읽지 않는다

## 2026-11-12 · claude · 진열장을 지역마다 따로 — 옛 테마 칸 옮기기
- lib/img.js — 진열(pkm_hall_v1)을 읽을 때 옛 테마 칸(daylight · midnight …)을 짝지은 지역 칸으로 옮겨 한 번 저장(이미 있는 지역 칸은 덮지 않는다). 아주 옛 배열 값은 관동 칸. 기본 지역 daylight → kanto
- 화면 여덟 · lib/*.js — img.js 를 ?v=region1 로
- tests/home-screen.cjs — 옛 칸 옮기기 · 새로고침 뒤에도 같음 검사

## 2026-11-12 · claude · 테마 여덟을 지역 아홉으로 — 표 · 색 · 낱말 · 옛 테마 옮기기
- lib/workspace-theme.js — 테마 = 관동 ~ 팔데아(세대 차례). AtelierAppearance.regions(세대 · 그림 · 작은 그림 · 보이는 자리) · legacy(옛 열쇠 → 지역). 옛 값(pkm_theme_v1 · 옛 공용 atelier_theme_v1)은 짝지은 지역으로 옮겨 다시 적고, 모르는 값은 관동
- lib/workspace.css — 지역 아홉 판: 색은 그 지역 그림에서(넓은 면 → 바탕 · 카드, 대표색 → 강조), 하나(밤)만 어두운 판. 기본은 관동. 테마마다의 바탕 무늬 줄은 지역 그림이 맡으므로 지웠고, 밝은 판 목록은 「하나 밖」으로
- lib/workspace-ui.js — 테마마다 다른 문장 여덟을 몬스터볼 하나로
- lib/words.js — theme.<지역> = 지역 이름, theme.note.<지역> = 그림 한 줄(랜드마크 · 시간). 옛 테마 낱말은 지웠다
- 화면 여덟 · lib/prompt-ui.js · lib/survey-ui.js — workspace.css · workspace-ui.js · workspace-theme.js 를 ?v=region1 로(prompt-ui · survey-ui 도 함께)
- tests/workspace-theme.cjs · tests/theme-screen.cjs — 지역 아홉 · 옛 값 옮기기 · 문장 하나 · 아홉 판의 AA 대비 · theme-color

## 2026-11-12 · claude · 외형 지시문 검사 상한 5200 → 6600
- 사용자 「1,2 고쳐줘」(검사 정리 중 찾은 실패) — tests/prompt-appearance.cjs 의 외형 서른 개 새 인물 지시문이 칸 꼴 · 공통 규칙 줄로 6128자가 되어 상한 5200 에 걸려 있었다. 사용자 2026-11-11 「텍스트 모자라면 상한을 올려줘」 대로 글은 그대로 두고 상한을 6600 으로.

## 2026-11-12 · claude · 검사 정리 — 겹치거나 늘 실패하던 검사 넷을 지우고 느린 검사 여덟의 되풀이를 줄였다
- tests/core-sync.cjs — 지움. 화풍공방 tests/core.cjs 가 같은 대조를 한다
- tests/dex-layout.cjs — 지움. dex-forms.cjs 가 두 줄 자리 · 그림 있는 폼 · 연출 · 기준 없는 옛 폭주를 이미 본다(docs/PORT_NOTES.md 문단 고침)
- tests/dex-filter-dom.cjs — 지움. 문서 검사 표에 없어 아무도 안 돌렸고 11-12 표본 상자 뒤로 고정 자료가 낡아 죽어 있었다. 논리는 dex-filter.cjs, 화면은 브라우저 도감 검사(docs/PORT_NOTES.md 고침, dex-filter-fixture.cjs 는 dex-filter.cjs 가 써서 남김)
- tests/appearance-extractor.py — 지움. 따로 까는 라이브러리 없이는 늘 실패했고 1025종 외형 자료는 다 모았다(AGENTS.md · docs/SOURCE_APPEARANCE.md 줄 뺌)
- tests/casual-tree-v2.cjs — 랜덤 3000 · 포켓몬 세계 3000 · 바꾸기 1500 → 300 · 300 · 200 (108초 → 17초)
- tests/prompt-casual-v2.cjs — 추천 × 장소를 다 돌지 않고 추천 · 장소마다 한 번은 + 열 쌍에 하나, 랜덤 1500 → 150 (64초 → 13초)
- tests/casual-plan.cjs — 차례로 정하는 사람 서른 → 열둘, 씨앗 되풀이(색 · 작은 묶음 · 겉옷 · 뒤 캐릭터 · 활동 맞춤) 4분의 1 (108초 → 63초, 부하 큰 때)
- tests/casual-plan-v2.cjs — 버전2 사람 서른 → 열여섯(역할 동작이 나오는 만큼) (58초 → 38초, 부하 큰 때). AGENTS.md 두 줄의 사람 수
- tests/header-layout.cjs — 크기 다섯 × 밀도 둘 → 덮개 · PC · 낮은 가로 셋, 밀도 둘은 덮개만 (37초 → 20초)
- tests/scene-motion.cjs · gallery-screen.cjs — 크기 다섯 · 넷 → 덮개 · PC 둘 (31 → 22초, 11 → 6초)
- tests/theme-screen.cjs — 화면 여덟마다 테마 여덟을 다 바꾸던 것을 생성기에서만, 크기 셋 → 둘 (7 → 6초)
- docs/superpowers/plans/2026-11-12-region-theme.md — 지운 dex-layout 이름 뺌


## 2026-11-12 · claude · 도감 크게 보기에 즐겨찾기 하트
- 사용자 「크게보기에도 즐겨찾기 추가 다 해야돼. 지금까지 그게 없었어」 — 삼국지 · 원소 크게 보기에는 하트가 있고 여기는 상세에만 있었다
- dex.html — Zoom 위 띠에 하트(#zoom-fav, 「♡ 즐겨찾기」): 지금 넘겨 보는 그림 한 장을 담고 뺀다, 넘기면 그 그림의 상태, 알림은 크게 보기 안에. 담는 칸 만들기를 favEntry() 하나로(상세 하트와 같이 쓴다). gallery.css?v=zfav1
- lib/gallery.css — 담기면 분홍, 폰에서는 원본 크기 · 홀로와 같은 둘째 줄, 알림은 아래 넘기기 단추와 안 겹치게 위 띠 밑
- tests/dex-favorites.cjs — 크게 보기 하트(담김 · 넘기면 그 그림 상태 · 닫으면 상세와 같음 · 44px). 그림이 체크아웃에 없으면 큰 그림이 안 떠 이 검사가 멈춘다 — img/ 에 그 카드 그림(아무 webp)을 같은 이름으로 두고 돌린다

## 2026-11-12 · claude · 도감 목록 표본 상자 · 세대 머리줄 · 목록으로
- 사용자 「포켓몬은 약간 밋밋해」 → 시안 셋(도감 단말 · 표본 상자 · 연구 카드) 중 「b기본에 a섞어줘」 — 다른 공방과 같던 두 장씩 큰 그림 목록을 공방다운 모양으로
- dex.html — 칸에 타입 색 띠(.stripe) · 번호 도장(.no) · 영문명(.en) · 타입 꼬리표(.types), 그림 없는 종은 번호와 「미발견」. 목록 위 진행 막대(.dex-meter — 그림 있는 종 / 전체), 세대가 바뀌는 자리에 세대 머리줄(.gen-head — 보이는 칸 안에서 그림 있는 종 / 종, 굴릴 때 위에 붙는다). 「작게 보기」 단추가 「목록으로 / 상자로」(저장 열쇠 pkm_dex_compact_v1 그대로). words.js?v=box1 · gallery.css?v=box1
- lib/gallery.css — 표본 상자(덮개 세 칸 · 펼침 네 칸 · PC 여섯 칸, 3:4 위쪽 맞춤, 점선 라벨), 그림 없는 칸은 점선 상자, 목록으로는 한 줄에 한 종(번호 · 52px 그림 · 이름과 영문명 · 타입). 굴려 접힌 머리도 시작선에(workspace.css 의 5px 8px 가 검색줄을 20px 로 밀었다), 손가락 화면에서 누른 칸이 떠 보이지 않게 hover 는 마우스에서만
- lib/words.js — dex.view.small/normal 「목록으로」 · 「상자로」, dex.box.no · dex.box.missing · dex.gen.count · dex.meter.label
- tests/dex-box.cjs(새로) · tests/dex-gutter.cjs(굴린 뒤 · 목록으로도) · AGENTS.md 검사 목록

## 2026-11-12 · claude · 공방 지도의 문에서 넘어올 때 페이드
- index.html · dex.html · prompt.html · battle.html · run.html · lane.html · gwent.html · survey.html — 머리(`<title>` 바로 아래)에 한 줄: `@view-transition { navigation: auto; }`(동작 줄이기면 꺼진다)와, 여기서 나갈 때는 전환을 그만두는 `pageswap` · 끊긴 전환의 콘솔 오류를 받아 두는 `pagereveal` 한 마디씩. 공방 지도(polos0117.github.io)의 대미궁에서 문을 누르면 이 페이지가 페이드로 들어온다 — 공방 안에서 쪽을 옮길 때는 전과 같다. 문서 간 전환을 모르는 브라우저도 전과 같다
- 사용자 2026-11-12 「각 공방 저장소에도 한 줄 넣고 VT_READY 에 더해줘」 — 약속은 공방 지도 README 「방에 들어가는 연출」


## 2026-11-12 · claude · 도감 목록 시작선 하나로
- 사용자 「배치도 그렇고 버튼 위치가 안 맞는다거나, 깔끔하지가 않다」 → 「포켓몬 도감부터」 — 폴드 덮개에서 왼쪽 시작선이 메뉴 12 · 검색줄 21 · 본문 16 · 세대 띠 · 거르기 18px 넷이었다
- lib/gallery.css — 검색줄 · 굴림 자리 · 최근 띠 · 세대 띠 · 거르기를 main 의 안쪽 여백(메뉴 줄 가장자리) 한 선에(구르는 띠는 초점 테두리가 안 잘리게 6px 내밀고 같은 만큼 안쪽 여백), 거르기 줄 글자와 +/− 가운데 맞춤, 세대 띠 오른쪽 끝을 흐려 옆으로 밀린다는 표시. dex.html gallery.css?v=gutter1
- tests/dex-gutter.cjs(새로) — 덮개 · 펼침 · PC 에서 목록 화면 칸들의 왼쪽 · 오른쪽 끝선이 하나인지 · AGENTS.md 검사 목록

## 2026-11-12 · claude · 홀로 효과 점검(허브 게임 스킬)
- 사용자 「응 스킬 읽고 만든 것들 점검해줘」 — 허브 .claude/skills 의 pixijs-rendering · shader-programming · game-feel 로 lib/holo.js 를 대조
- lib/holo.js — ① 거꾸로 준 smoothstep 가장자리(0.3 → 0.0 — GLSL 에서 정의되지 않아 GPU 마다 다르다)를 1 − smoothstep(0, 0.3) 로 ② 필터 셰이더 정밀도 mediump → highp(폰에서 촘촘한 줄무늬가 계단지고 반짝인다 — Pixi 8.19 GlProgram 기본값이 mediump) ③ 앱을 지울 때 releaseGlobalResources(크게 보기를 거듭 열고 닫을 때 깜빡임 · 깨진 텍스처 막기). element-atelier 와 같은 파일. holo.js?v=5

## 2026-11-12 · claude · 도감 크게 보기 넘기기 전환
- 사용자 「넘기기: 크게 보기에서 넘길 때 부드러운 전환 효과 pkm 쪽에 넣어줘」 — dex.html Zoom: 큰 그림 칸과 같은 lib/scene-motion.js turn(나가는 그림의 사본이 반대쪽으로 밀리며 흐려지고, 새 그림은 넘긴 쪽에서 들어온다 — 단추 · 방향키 · 밀기 모두 방향을 넘긴다). 움직임 끄기 · 줄이기면 바로 바뀐다, 원본 크기에선 안 한다, 켄 번스 · 입자는 여전히 없다
- lib/holo.js — 그림을 바꿀 때 홀로 빛도 0.45초에 걸쳐 다시 든다(움직임 줄이기면 바로). holo.js?v=4
- tests/dex-zoom-turn.cjs(새로) · AGENTS.md 검사 목록

## 2026-11-12 · claude · 홀로 효과 모듈 — 원소 도감과 같이 쓰게
- lib/holo.js — 캔버스 넣을 자리를 옵션(before)으로, 그림의 둥근 모서리를 따라간다. element-atelier 도감이 같은 파일을 쓴다(사용자 「원소 도감에도 홀로 효과 붙여줘」). dex.html 은 before 로 넘기기 단추 앞을 준다, holo.js?v=3

## 2026-11-12 · claude · 홀로 효과 — WebGL 로만(Context7 로 PixiJS 문법 대조)
- 사용자 「context7 커넥터 설치했는데 pixi관련 문법에 변화가 없는지 확인해줘」 — Context7 의 PixiJS 8.19.0 · 8.22.0 문서와 대조: Filter({ glProgram, resources }) · GlProgram.from · 타입 붙은 uniform · out vec4 finalColor · texture() · Application.init 옵션 · destroy(두 인자) 모두 그대로
- lib/holo.js — preference 'webgl'(글자) → ['webgl'](배열). 글자로 주면 WebGL 이 없을 때 WebGPU · Canvas 로 넘어가는데(8.19 autoDetectRenderer), 그 렌더러는 WebGL 셰이더뿐인 이 필터를 건너뛰어 그림이 한 겹 더 밝게 얹힌다. 이제 WebGL 이 없으면 아무것도 안 한다. dex.html holo.js?v=2
- tests/dex-holo.cjs — 끄기 · 원본 크기 뒤 캔버스 정리를 기다린다(정리는 화면을 그린 뒤)

## 2026-11-12 · claude · 도감 크게 보기 홀로 효과(PixiJS)
- 사용자 「pkm 도감에 PixiJS로 홀로 효과 붙여줄래?」 — lib/holo.js(새로): PixiJS 8.19.0(jsdelivr) WebGL 캔버스를 그림이 그려진 칸에 얹어 screen 으로 섞는다. 무지갯빛 반사 + 빛 번짐, 밝고 차가운 곳(장갑 · 금속 · 하늘)에 세게 · 살색 같은 따뜻한 색엔 약하게. 마우스 · 폰 기울기(iOS 는 처음 누를 때 허락)를 따라가고 가만두면 천천히 지나간다, 움직임 줄이기면 혼자 안 움직인다. WebGL · CDN 이 없으면 아무것도 안 한다
- dex.html 크게 보기 — 「홀로」 단추(켜고 끈 것 기억 atelier_holo_v1, 원본 크기에선 없음, 넘겨도 캔버스는 그대로 그림만 바꿈). lib/gallery.css · lib/words.js(gallery.holo) · ?v= words holo1 · gallery.css holo1
- tests/dex-holo.cjs(새로), tests/browser-harness.cjs — ESM_DIR 의 pixi 사본 · 돌린 그림에 Access-Control-Allow-Origin(github.io 와 같게), tests/scene-motion.cjs 「크게 보기 입자 없음」 은 홀로 캔버스를 뺀다. AGENTS.md 검사 목록
- 같은 날 고치기 전 코드에서도 scene-motion · dex-nav · dex-favorites 는 이 환경에서 같은 자리로 실패한다(이번 변경과 무관)

## 2026-11-12 · gpt · 셀러 애니 2.5D 광택 11장 등록
- data/img.json — 사용자 선택 메카 1번과 일상컷 10장을 anime_25d_gloss 화풍으로 추가하고 기존 화풍과 다른 캐릭터 등록을 보존했다.

## 2026-11-11 · claude · 일상컷 열 장 — 자유 장면 두 장(갈래 · 상황 자유 + 장면 자유)
- 사용자 「gpt 담당 자유컷 1장더 추가해서 필수갈래랑 상황노출을 묶어서 우리쪽에 없는 목록으로 그리라고 넣어줘. 그러면 이제 일상컷 10장씩」 → 「장소·활동·자세·구도·의상을 자유롭게 설계해줘 … 얼굴·화풍·인체 규칙은 유지해줘」 · 「필수갈래랑 상황노출 두개를 묶어서 이렇게 가자. 그리고 지금 맡겨놓은 일상컷 1장만 같이 이런식으로」 · 「상한을 늘려서 지시문을 정확하게 써줘」
- lib/casual-plan.js — CUTS 10(TEN_SINCE 앞 아홉 장 캐릭터 다시 채우기는 9), chooseXfree(갈래 · 상황 자유 한 장), chooseOfree 가 열 장이면 옷 자유 둘 중 한 장에 sfree(장면 자유). 칸 xfree · sfree
- lib/prompt-spec.js FREE_SCENE · FREE_AXES, lib/prompt-anthro.js buildFreeCasual — 두 컷은 SCENE 이 설계 주문(장소 · 활동 · 자세 · 구도 · 의상은 맡은 쪽, 최근 작업과 다른 장면), 우리 장면 줄 · 크롭 · 시대 줄 없음, 얼굴 · 화풍 · 인체 · 표정 · 노출 강도 · 원작 영향도는 그대로. lib/prompt-state.js PLAN_V2
- tools/prompt-pack.cjs — settings version 4 열한 자리(version 3 열 자리 그대로), outfit-catalog.md 끝에 우리 상황 목록, INDEX 안내. tools/casual-ledger.py — 열 장 · 갈래 · 상황 자유 한 장 · 장면 자유 한 장(옷 자유 가운데). tools/image-runner.py — 새 차례 light10
- 버전2 일상컷 낱말 상한 1200 → 1400(tests/prompt-casual-v2.cjs). IMAGE_RULES.md 3절 · AGENTS.md · docs/IMAGE_AUTOMATION.md · docs/CASUAL_TREE_V2.md, prompt.html ?v=xfree1, 시험 casual-plan · casual-plan-v2 · casual-ledger · prompt-pack · prompt-casual-v2 · image-runner

## 2026-11-11 · gpt · 야도란 애니 2.5D 광택 등록
- data/img.json — 사용자 선택 메카 4번과 일상컷 9장을 새 화풍으로 추가하고 기존 등록은 보존했다.

## 2026-11-11 · claude · core v5 블록
- core 블록 판만 v5(표식 red_lip 을 연하게) — 이 공방엔 표식 표가 없어 지시문 변화 없음

## 2026-11-11 · gpt · 야돈 애니 2.5D 광택 10장 등록
- data/img.json — 승인된 메카 1장과 일상컷 9장을 anime_25d_gloss 화풍으로 추가하고 기존 화풍을 보존했다.

## 2026-11-11 · claude · ① 임의 설계 — 자세는 우리 것, 눈색은 우리 것 · 맡은 쪽 것 둘 다
- 사용자 「자세는 고정, 눈색은 자유로 하자」 → 「대신 눈색은 우리거 써도 되고, gpt가 정해도 되는걸로」 — FREE_DESIGN.eyes 「Eye colour (your choice): ours is … — keep it or choose your own」(우리 눈색은 Impression 줄에서) — lib/prompt-spec.js FREE_DESIGN.pose · free · second, lib/prompt-anthro.js buildFree 가 우리 ① 의 자세 줄(「Default stance is a standing, card-ready pose …」)을 「Pose (fixed — ours)」 로 싣는다. 장면(배경)은 맡은 쪽. IMAGE_RULES 「① 경장」 · 묶음 INDEX 말 · tests/prompt-pack.cjs

## 2026-11-11 · claude · ① 네 장 — 우리 설계 둘 + GPT 임의 설계 둘, 고른 뒤 일상컷
- 사용자 「pkm쪽 생성룰에 삼국지나 원소공방처럼 메카컷 우리쪽설계2장, gpt설계 2장 생성해서 나한테 검토 후 진행하는 방향으로 바꿔줘」
- lib/prompt-spec.js FREE_DESIGN(삼국지 · 원소 WORLD_FREE 꼴), lib/prompt-anthro.js buildFree — 우리 ① 지시문(칸 꼴 · 줄 꼴)에서 화풍 · 색 · 머리색 · 체형 · 장갑 폼 · 원작 특징 · 노출 · 구도를 「fixed — ours」 로 뽑고, 큰 실루엣은 그 종 타입 추천 목록에서 하나 + 원작 아이디어 하나, 얼굴 · 눈색 · 헤어스타일 · 표정 · 자세 · 장면 · 타입 효과는 맡은 쪽
- tools/prompt-pack.cjs build — ① 자리에 light-free.txt, INDEX.md 에 「① → 멈춤 → 일상컷」(네 장 · 고른 장만 올림 · gpt_free 기록). IMAGE_RULES.md 「① 경장」 · docs/IMAGE_AUTOMATION.md. tests/prompt-pack.cjs

## 2026-11-11 · claude · 인상 눈빛 낱말에서 「눈을 얼마나 뜨나」 빼기(감사 P3)
- IMPRESSION_VIBES 다섯: fierce 「a sharp, narrow-eyed glare(눈을 가늘게 뜬 노려봄)」 → 「a sharp, challenging stare(날카롭게 도전하는 눈빛)」, sleepy 「heavy, sleepy half-lidded eyes(반쯤 감긴 졸린 눈)」 → 「a drowsy, unhurried gaze(졸린 듯 느긋한 눈빛)」, regal 「a proud gaze from slightly lowered lids(눈꺼풀을 내린 오만한 눈빛)」 → 「a proud, level gaze(오만하게 똑바로)」, elegant 「a poised gaze under lowered lashes(속눈썹을 내리깐)」 → 「a poised, quiet gaze(침착하고 조용한)」, cheerful 「a sunny, open look…(눈을 활짝 뜬)」 → 「a sunny look with laughter in her eyes(밝은 얼굴, 눈에 웃음)」
- 까닭: 눈 모양 · 크기는 Face 줄이 정하는데 인상 줄이 눈 뜬 정도까지 정해 부딪혔다(큰 눈 + 가늘게 뜬 노려봄 등). 처진 눈꼬리 + 날카로운 아이라인은 화장이라 그대로
- 지시문 299종의 Impression 줄 한 토막만 바뀜(다른 줄 0). prompt.html prompt-spec ?v=p3, 검사 — 처음부터 깨져 있던 14개 말고 통과
- 사용자 2026-11-11 「응 고쳐줘」

## 2026-11-11 · claude · 기본 화풍의 「파스텔」 → 「자기 색을 부드럽게」(감사 P1)
- anime_25d_gloss 세계 그림 글: 「Use luminous midtones, restrained highlights on clothing and armor, and a delicate pastel palette(빛나는 중간 톤, 옷 · 장갑엔 절제된 하이라이트, 섬세한 파스텔 색)」 → 「Use luminous midtones and restrained highlights on clothing and armor, keeping her own colours in soft, clean tints(… 색은 그 종의 자기 색 그대로 부드럽고 깨끗한 톤으로)」. 일상컷 글도 같이(장갑 말만 빠진 꼴)
- 까닭: 첫 색이 검정 · 짙은 색인 183종(검정이 들어간 종 330)에서 종의 색 줄(Colours)과 「파스텔」 이 서로 반대 말이었다(독침붕 · 피죤투 · 아보 …). 광택 전 판 anime_25d 는 기본 화풍이 아니라 그대로
- 지시문 1,025종 모두 1칸 한 문장만 바뀜. prompt.html prompt-spec ?v=p1, 검사 — 처음부터 깨져 있던 14개 말고 통과(dot-screen 은 한 번 깨졌다 다시 돌리니 통과 — 도트 배율 검사)
- 사용자 2026-11-11 「응 고쳐줘」

## 2026-11-11 · claude · 메카 지시문 칸 꼴
- lib/prompt-anthro.js · lib/prompt-spec.js — 새 인물 · 이어가기 · 개방 지시문을 core 칸 틀(CORE_FRAME)의 머리말 + 다섯 칸으로(toSections). 사용자 2026-11-11 「초안 없이 다 진행해줘」(3단계 — 칸 꼴 통일). 일상컷은 그대로
- 칸 대조 — 머리말 Input · Source · Subject · Output / 1 STYLE 화풍 문장 / 2 CHARACTER (첨부 그림의 그 사람) · Face — · Hair · Hair color · Impression · Identity · Proportions(옛 ANATOMY) · Body · Hands · 해부 줄 / 3 ARMOR — 폼 Costume(옛 FORM —) · Form note · Armor · Silhouette · Colours(옛 PALETTE) · Wear · Head · Motifs to keep · Exposure (개방은 Change only this) / 4 SCENE Composition · Pose · Type effects · 고른 장면 값 · Note / 5 CONSTRAINTS ONE FIGURE ONLY. · Avoid
- 바뀐 글 — 줄 머리(첫 글자만 대문자 · 삼국지 낱말), 「No …」 나열 문장 · 마디 8가지 → Avoid(No helmet; at most … · unless · No added VFX 는 제자리), 옛 줄 이름 가리키던 말 as FORM says → as the costume below says · her own FACE line below → her own Face line below(얼굴 줄 없으면 her own face), 해부 줄과 겹치는 BODY 마디 · natural human hands. 빼기. 전부 tests/prompt-sections.cjs CHANGED 표
- 스위치 lib/prompt-spec.js SECTIONS.on(false 면 줄 꼴) · buildPrompt(st,{sections:false}) 는 그 한 번만 줄 꼴 · prompt.html ?v=sections1
- tools/prompt-pack.cjs — submitted 의 화풍 줄을 칸 꼴에선 「1. STYLE」 바로 아래 줄로(옛 /^STYLE:/ 로는 늘 style_kept true 였다)
- tools/face-design.py — 그림 기록 지시문 읽기가 칸 꼴(Input · Source · 3. ARMOR — LIGHT · Hair:)도 읽는다(머리 잠금이 칸 꼴 ① 을 못 찾지 않게)
- tests/prompt-sections.cjs(새) — 전 카드 × 새 인물 · 이어가기 세 폼 · 개방 넷, 화풍 열여덟, 고르는 칸 전부 1만 2천 장을 줄 꼴과 마디마다 견준다(잃은 글 · 새로 쓴 글 0) · 낱말 범위는 종류마다(개방 245낱말이 옛 하한 250 에 걸렸다)
- tests — 줄 꼴 조건 검사는 스위치 끈 판으로 계속 보고(prompt-engine · face-design · concept-mecha · styles · prompt-appearance) 칸 꼴 검사를 더했다. 칸 꼴 기준으로 고쳐 쓴 것: source-appearance · prompt-pack · prompt-action(빈 글끼리 같던 장갑 문단) · prompt-screen · concept-mecha-screen · prompt-pack-screen · prompt-appearance-dom · source-appearance-dom · face-design-hair-lock.py
- IMAGE_RULES.md 3절 · AGENTS.md 검사 목록 — 칸 꼴 단락 · 새 검사 한 줄

## 2026-11-11 · claude · core v4 블록
- core 블록 판을 v4 로 — 칸 꼴 틀(CORE_FRAME)이 같이 오지만 이 공방 지시문은 아직 제 구조라 바뀐 것 없음. 칸 꼴로 옮길 땐 대조표 초안 먼저(사용자 2026-11-11 3단계)

## 2026-11-11 · claude · core v3 블록
- core 블록 판만 v3 로 — 포켓몬은 face_shape · lips 표가 없어 지시문 변화 없음
- prompt.html ?v=core3

## 2026-11-11 · claude · core v2 블록
- core 블록 판만 v2 로 — 포켓몬은 face_shape 표가 없어 지시문 변화 없음(긴 얼굴은 제 FACE_SOFT 로 이미 순화)
- prompt.html ?v=core2

## 2026-11-11 · claude · 표정 표를 공방 공통 글(core v1)로
- lib/prompt-spec.js 끝에 화풍공방 core/v1 블록 — 표정 표(EXPRESSION_DETAIL) 32개가 공통 글(삼국지 11-03 순화본)로 바뀐다. 공방에만 있는 열쇠는 그대로
- 사용자 2026-11-11 「프롬포트 생성 관련 테스트나 문구관리를 하나의 공방에서 관리는 못하나」 → 「응 1번부터 진행해줘」
- ① 지시문(1025종)은 표정을 안 실어서 바뀐 것 없음 — 생성기에서 표정을 고를 때만 새 글
- 검사 tests/core-sync.cjs(블록 = 원본), prompt.html ?v=core1

## 2026-11-11 · claude · 그림 없는 화풍 열하나 내림
- 사용자 「도감에 그림 등록이 없는 키들은 빼는게 좋을거 같아」 → 「1,2번 다 내려줘」 — data/img.json byStyle 에 한 장도 없던 game_keyart · glossy_kr_game · game_cgi · semi_real_paint · photoreal · anime_illust · cel_anime · painterly · retro_anime · ink_wash · bright_catalog(다시 세어 0 확인). 남는 화풍 일곱: glossy_promo · anime_25d_gloss · anime_gloss · anime_25d · mecha_cinematic_keyart · gloss_daylight · cinematic_semi_real
- lib/prompt-spec.js — RETIRED_STYLES(날짜 · 까닭)와 LIVE_STYLES(ART_STYLES 에서 내린 것만 뺀 차례) 추가. 정의 · 화풍 문장 · 견본은 기록으로 그대로 둔다
- tools/sync-styles.cjs · data/style.json — 내린 열하나에 retired 2026-11-11 · retired_why 를 붙여 생성(등록기가 옛 파일 이름을 읽도록 목록엔 남긴다). LIVE_STYLES 와 어긋나거나 기본 화풍이 내린 것이면 실패
- lib/prompt-ui.js — 생성기 화풍 고르개가 LIVE_STYLES 만(18 → 7). lib/prompt-state.js — 저장값 · 주소의 내린 화풍은 기본 화풍으로. prompt.html 판(retire1)
- tools/prompt-pack.cjs — init --style 내린 화풍이면 서고, build 는 settings 의 내린 화풍을 고칠 칸으로
- dex.html — 도감 화풍 거르기에서 retired 화풍을 뺀다(그림은 원래 없다 · 주소로 고른 값이면 그 칸만 남긴다)
- tests/styles.cjs · prompt-engine.cjs · prompt-screen.cjs · prompt-pack.cjs · dex-nav.cjs — 옛 18 개 고르개 대신 지금 일곱 · 내린 열하나(그림 없음 · 저장값은 기본으로 · 묶음이 막는다 · 도감 거르기에 없음). 옛 코드로 돌려 실패하는 것을 먼저 봤다. AGENTS.md · README.md · IMAGE_RULES.md 화풍 말 고침

## 2026-11-11 · gpt · 윤겔라·모다피 애니 2.5D 광택 열 장씩 등록
- data/img.json — 윤겔라·모다피 각각 경장 1장과 일상 9장을 anime_25d_gloss로 추가. 기존 화풍과 그림은 보존하고 새 그림은 4번 그림 저장소에 게시.

## 2026-11-10 · claude · 두 타입 머리색 — 바탕은 종의 메인색, 보조색만 타입색
- 사용자 「아니 내말은 메인컬러는 그 케릭터 메인색 쓰고 보조로 들어가는 색을 타입색 쓰자고」 — 바로 앞 칸은 바탕까지 첫 타입색이라 루카리오 머리가 진홍이 됐다
- lib/prompt-spec.js hairMix 「her main hair color is the creature's own main color; {둘째 타입색} for her {둘째 타입} type runs through it as the accent, in streaks and at the tips」. lib/prompt-anthro.js hairMixLine 은 둘째 타입색만. 첫 타입은 대개 몸 색과 같아 둘째를 쓴다. tests/prompt-engine.cjs 이상해씨 바탕 메인색 · 보조 violet

## 2026-11-10 · claude · 두 타입 머리색을 타입색으로 — 비행은 흰색
- 사용자 「그러면 몸의 색 말고, 타입색으로 넣어보자. 비행이면 흰색 같이」 — 몸 팔레트에서 고르게 했더니 리자몽은 주황에 청록이 조금만 섞였다
- lib/prompt-spec.js TYPE_HAIR(타입 열여덟 → 머리색, 비행 white · 강철 silver · 악 black …), hairMix 「{첫 타입색} hair for her {타입}, with {둘째 타입색} … in streaks and at the tips — these type colors, not her body's palette」. lib/prompt-anthro.js hairMixLine 이 표를 읽는다
- tests/prompt-engine.cjs 이상해씨 leaf green + violet · 갸라도스 비행 white · 타입 열여덟 모두 색. 이상해씨 · 리자몽 · 갸라도스 · 루카리오로 시험 그림(올리지 않음)

## 2026-11-10 · claude · 두 타입 종 머리색 — 타입마다 한 색씩 섞기
- 사용자 「포켓몬 쪽에 타입 여러개인 친구들은 발챙이처럼 헤어색 섞는것도 좋겠다」 — 발챙이 ①(anime_25d_gloss)은 파란 머리에 분홍이 끝 · 가닥으로 섞였다
- lib/prompt-spec.js PROMPT_LINES.hairMix, lib/prompt-anthro.js hairMixLine — 새 인물 만들기에서 타입이 둘이면 HAIR 줄 다음에 「HAIR COLOR: 타입 하나에 한 색씩, 그 종의 팔레트에서 — 바탕색에 둘째 색이 가닥 · 끝으로」. 색 이름은 적지 않는다(모델이 팔레트에서). 머리색을 직접 고르면 안 싣는다. 이어가기 · 일상컷은 첨부 그림의 머리색 그대로
- tests/prompt-engine.cjs 두 타입 · 한 타입 · 머리색 고름, 1025종 낱말 상한 605 → 640. prompt.html 스크립트 판(hairmix1)

## 2026-11-09 · claude · 일상컷 가까운 컷 — 팔 없는 몸통 · 떠다니는 손 막기
- 사용자 「일상컷 구도에서 팔이 잘리거나 추가팔이 생성되는게 많아졌는데」 — 최근 일상컷 120장 중 가슴 위 · 클로즈업 컷의 약 30% 가 팔 없이 몸통만 남았고 3~4장은 팔에 안 이어진 손이 떠 있었다(페르시온 일상 2 손 흔들기 + 쇄골). HANDS 줄이 「손은 화면 밖에 둬도 된다」 고만 해서 팔째 빠졌고, 두 손을 다 올린 가까운 컷에서 한 팔이 몸에서 떨어졌다
- lib/prompt-spec.js — CROP(버전1 · 2) 끝에 「두 어깨와 위팔은 보이고 가장자리 너머로 이어진다 — 팔 없는 몸통 금지」, HANDS(버전2) 「손은 팔뚝 너머로 화면을 벗어나도 되지만 팔 없이 떠 있지 않는다」, HAND TASK 「손은 팔 · 어깨에 이어진다」. tests/prompt-engine.cjs 일상 낱말 상한 660 → 670
- data/casual-tree-v2.json — 「화면 밖」 손 문장을 「프레이밍 아래로 낮게 — 그 팔이 어깨에서 화면 밖으로 내려간다」 로. 추천 wave_chest 왼손 가슴 → 화면 밖, recline_head 가슴 위 → 허리 위
- lib/casual-tree-v2.js(공용) · tools/casual-tree-v2.py — 가슴 위 · 얼굴 클로즈업에서 두 손을 다 올리면(얼굴 · 가슴 · 머리 위, 또는 소품) 왼손을 못 고른다(why raised — 화면 · 랜덤 · 계획기가 같이 막는다). lib/words.js 낱말 raised. 화면들 캐시 번호 arms1
- IMAGE_RULES.md 팔·다리·손 점검의 「세기」 — 가까운 컷은 두 어깨에서 위팔이 이어져 나가나 본다. 팔 없는 몸통 · 떠 있는 손은 틀린 것

## 2026-11-09 · claude · 얼굴 설계표 — 긴 얼굴 특징은 둘까지(159종 다시 고름)
- 사용자 「설계표도 다시 짜줘」 — tools/face-design.py compatible: 길쭉한 얼굴형 · 긴 길이 · 긴 턱끝 · 좁은 폭 가운데 둘까지(LONG_MAX). relong 명령 — 셋 이상 겹친 종만 build 와 같은 점수(원작 단서 + 지금 값 가산점) · 같은 겹침 규칙(같은 계열 셋 이상 · 전체 둘 이상 다름)으로 가장 덜 옮기는 얼굴로. 머리 · 인상 · 다른 종은 그대로(그림 저장소 2 의 작업 트리에 기록이 없어 build 대신)
- data/face-design.json — 159종 다시 고름(adjusted 에 무엇을 옮겼는지). 길쭉한 얼굴형 138 → 71 · 긴 턱끝 142 → 52 · 긴 길이 210 → 198. docs/CHARACTER_FACE_DESIGNS.md 다시 그림(원칙 한 줄). tests/face-design.cjs 긴 얼굴 특징 둘까지

## 2026-11-09 · claude · 긴 얼굴 누그러뜨리기 — FACE 줄 「살짝 긴」 · 「늘어나지 않게」
- 사용자 「너무 긴 얼굴은 길이를 좀 줄이자. 약간 기괴해지네」 — 1,025종 중 159종이 긴 길이 · 길쭉한 얼굴형 · 긴 턱끝(· 좁은 폭)을 셋 이상 겹쳐 받았다
- lib/prompt-spec.js FACE_SOFT · FACE_LONG_NOTE, lib/prompt-anthro.js faceItems — 자료 값은 그대로 두고 FACE 줄 낱말만 elongated → softly elongated · long → slightly long · long chin with defined jaw → defined jaw with a slightly longer chin, 하나라도 있으면 첫 묶음 뒤 「only gently longer than average, never stretched or gaunt」. tools/face-design.py face_line 같은 줄 · 원칙 한 줄 · docs/CHARACTER_FACE_DESIGNS.md 다시 그림. prompt.html 스크립트 판(face2)
- 깨비드릴조 · 나인테일로 확인 — 등록 ① 보다 턱끝 · 아래 얼굴이 짧아졌다

## 2026-11-09 · claude · 인상 — 우수 낱말에서 「울음」 빼기 · 고스트 · 얼음 · 악 타입 쪽으로
- tools/face-design.py — 사용자 「우수는 누구야?」 → 「응 고쳐줘」: 도감 글 낱말 「울음」이 울음소리(삐삐 · 왕구리 · 델빌 · 헬가 · 동챙이)를 슬픔으로 잡았다. 슬픔 낱말은 슬프 · 슬픔 · 외로 · 고독 · 눈물만. 우수 타입 점수 고스트 1.2 → 1.5 · 얼음 .8 → 1.2 · 악 .5 → 1
- 우수 7종 → 24종(대부분 고스트, 약어리 · 조로아크는 도감 글). data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md 다시 고름 · 그림

## 2026-11-09 · claude · 인상 — 사나움 줄이기(4% 상한) · 점수 차 큰 종부터
- tools/face-design.py — 사용자 「사나움을 많이 줄여줘」: 분위기 사나움 상한 12% → 4%(IMP_CAP_VIBE, 123종 → 41종). 상한이 있는 분위기는 도감 번호 차례가 아니라 그 분위기가 가장 뚜렷한 종(첫째 · 둘째 점수 차)부터 자리를 준다 — 번호 차례면 사나움 41자리가 1~4세대에 몰렸다(지금 1~9세대에 퍼짐). 다른 종 분위기도 일부 바뀌었다(거북왕 우아함 · 꼬부기 · 깨비참 밝음)
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md 다시 고름 · 그림. tests/face-design.cjs 사나움 4% 상한

## 2026-11-09 · claude · 얼굴 다양화 — 화풍 문장의 얼굴 묘사 빼기 · 인상(나이감 · 분위기 · 눈 색) 자동
- 사용자 「pkm쪽 얼굴 느낌을 지금보다 다양화 할 수 없을까?」 → 「문장은 지금 화풍키에 넣어줘. 인상은 자동으로 해줘」 — 등록 ① 열두 명이 머리색 말고는 같은 얼굴이었다
- lib/prompt-spec.js — anime_25d_gloss 화풍 문장(메카 · 일상)의 「large expressive eyes … small simplified nose and mouth … compact tapered jaw」 를 「her own FACE line — not one shared default face」 로(그 말이 모든 종의 FACE 줄을 이겼다). IMPRESSION_AGES · IMPRESSION_VIBES(분위기 열넷 — 눈빛 · 아이라인), PROMPT_LINES.impression
- lib/prompt-anthro.js — impressionLine: 새 인물(경장 ①)에만 FACE · HAIR 뒤 IMPRESSION 줄, 얼굴 설계를 끄면 빠지고 눈 색을 직접 고르면 눈 색만 빠진다
- tools/face-design.py — impression(종의 타입 · 가장 높은 능력치 · 진화 단계 · 희귀 · 도감 글 낱말 → 분위기, 한 분위기 12% 상한 · 진화 단계 → 나이감 · 도감 색 → 눈 색), build 도 같이, check · 문서에 인상 칸. data/face-design.json faces[].impression · docs/CHARACTER_FACE_DESIGNS.md 다시 그림
- IMAGE_RULES.md — 얼굴 설계 절에 인상 줄. prompt.html — 스크립트 판(face1). tests/face-design.cjs(인상 자료 · 줄 자리 · 끄기 · 눈 색) · prompt-engine.cjs(화풍 문장에 얼굴 묘사 없음)
- 거북왕(온화 · 20대 후반) · 깨비참(사나움 · 초반) · 꼬부기(쿨함 · 초반)로 확인 — 등록 ① 과 견줘 얼굴 인상이 갈렸다. 이미 등록된 그림은 그대로

## 2026-11-09 · claude · 일상컷 옷 자유 컷 — 우리 옷 목록(outfit-catalog.md) 밖으로
- 사용자 「일상컷도 우리쪽 의상자료를 참고하라고해서 여기 없는걸 선택하라고 하자」 — lib/prompt-spec.js OUTFIT_FREE(삼국지와 같은 글 — 묶음의 outfit-catalog.md 를 읽고 거기 없는 옷을 Outfit 줄에 써 넣는다), tools/prompt-pack.cjs 가 outfit-catalog.md(옷 계열 · 옷 전부)를 쓰고 INDEX 안내. IMAGE_RULES. prompt.html 판 ofree2

## 2026-11-09 · claude · 일상컷 옷 자유 컷 두 장 — 우리 옷 계열에 없는 것 위주로
- 사용자 「element, pkm 쪽도 넣어주고. 포켓몬은 지금 일상9장이니까 2장정도 분배해줘도 되겠다」 · 「포켓몬쪽은 일상컷만」 · 「gpt나 너한테 맡긴다면 지금 우리쪽 갈래나 의상 등 없는거 위주로 … 최대한 없는걸로」 — ① 은 그대로(우리 설계 한 장)
- lib/prompt-spec.js OUTFIT_FREE(삼국지와 같은 글 — 노출 의상 주문 · 우리 계열 목록에 없는 꼴 먼저). lib/prompt-anthro.js 장면 칸 ofree 면 Outfit 줄이 그 주문, Outfit colours · Cut 줄 없음. lib/prompt-state.js PLAN_V2 ofree
- lib/casual-plan.js chooseOfree — 아홉 장이면 두 장(필수 셋 · 코스튬 · 상황 · 얼굴 클로즈업이 아닌 컷, 이미 만든 컷의 옷 자유는 센다), 옷 색 비움. tools/casual-ledger.py 옷 자유 두 장 검사 · 예약 칸 ofree. tools/prompt-pack.cjs INDEX 안내
- 검사 casual-plan · casual-plan-v2 · casual-ledger · prompt-pack. 문서 IMAGE_RULES. prompt.html 스크립트 판 ofree1

## 2026-11-09 · claude · 일상컷 아홉 장 · 상황 노출 필수 · 삼국지 쪽 계열 · 옷 · 장소 옮기기
- 사용자 「포켓몬쪽에도 삼국지쪽이랑 비교해서 없는 갈래들이랑 의상들 있으면 추가해줘. 일상컷 룰에 '상황으로 만들기'를 필수로 넣어주고, 거기는 일상컷 생성 수를 9장으로 맞춰줘」
- data/casual-tree.json · casual-tree-v2.json — 삼국지 공방에서 계열 셋(동탄룩 · 모험가 · 신화 드레이프 — 지금 · 그 해 · 포켓몬 세계 · 무대·환상 시대에 맞게), 같은 계열의 없던 옷 46벌(평상복 · 란제리풍 네글리제 · 실크 파자마 · 운동복 · 전통 · 역할극 바텐더 · 오피스룩 · 레이싱 모델 …), 장소 열여덟(사무실 · 다이너 · 공항 · 녹음실 · 목장 · 해적선 · 정글 유적 · 오아시스 · 대리석 신전 · 목욕궁 · 하늘 정원 · 물속 궁 · 얼음 궁 …, 역사의 자리 · 세계 안은 삼국지 몫이라 뺐다). 옷 계열 17 → 20, 옷 → 351, 장소 135 → 153. situ_required 표
- lib/prompt-spec.js SITUATIONS(젖은 옷 · 바람에 날림 · 반쯤 푼 차림 · 흘러내린 어깨끈, 삼국지와 같은 글) · SITU_NOT_FRAMES, lib/prompt-anthro.js 일상컷 Cut 줄 다음 「Situation: right now — …」(맞는 옷에만 · 코스튬 컷 빼고), lib/prompt-state.js · lib/prompt-ui.js · lib/words.js 생성기 「상황」 칸(계획 값이면 잠김)
- lib/casual-plan.js — CUTS 9(MID_CUTS 7 · LEGACY_CUTS 3), chooseSitu: 필수 셋 · 코스튬 · 얼굴 클로즈업이 아닌 컷 가운데 그 옷에 맞는 상황 하나(최근에 덜 쓴 상황부터, 버전1 · 2 모두). 다시 채우기 장수는 refillCount(등록 시각이 NINE_SINCE 앞이고 7번까지면 일곱 장). tools/casual-plan.cjs --avoid situ
- tools/casual-ledger.py — 아홉 장 · 상황 노출 한 장(필수 · 코스튬 · 얼굴 클로즈업 컷이 아닌) 검사, 예약 칸 situ. tools/prompt-pack.cjs settings version 3 = 열 자리(②~⑩), version 2 여덟 자리 그대로, 일상 칸 situ none(막혔을 때만, exposure_why). tools/image-runner.py 새 차례 slot_set light9(일곱 장 차례 light7 그대로)
- 문서 IMAGE_RULES(3절 표 · 아홉 장 · 상황 노출 · 필터 순서에 상황 빼기) · AGENTS · docs/IMAGE_AUTOMATION. 검사 casual-plan · casual-plan-v2(상황 넷 · 새 계열) · casual-ledger · prompt-pack · image-runner

## 2026-11-08 · claude · 메카 컨셉 명령줄 도구를 지웠다
- tools/concept-mecha.cjs — 지웠다(사용자 「도구 안쓰면 지워줘」 — 생성기 · 지시문 묶음으로만 만든다)
- lib/concept-mecha.js — 도구만 쓰던 지시문 조립(build · faceText · fxText · generatorFigure · extraLines)을 뺐다. 생성기 옵션 줄(lines) · 지시문 묶음 자동 고르기(make · choose)는 그대로
- data/concept-mecha.json — 도구 몫(template · styles · style_default · card_figure · hands_rest)을 뺐다. 실루엣 · 부품 · 타입 표현 · 타입 추천 · 종 · 자동 초안은 그대로
- docs/CONCEPT_MECHA.md · AGENTS.md · lib/prompt-spec.js(주석) — 메카 옵션 표 설명으로
- tests/concept-mecha.cjs — 도구 대신 조립부를 직접 본다(표 · 자동 · 직접 고르기 · 타입 표현 · 배치 · 자동 초안 · 옵션 줄 자리 · 도구 없음)

## 2026-11-08 · claude · 새 화풍 키 애니 2.5D 광택(anime_25d_gloss) — 기본 화풍
- lib/prompt-spec.js · data/style.json — 피부 광택 문장을 새 키 anime_25d_gloss(애니 2.5D 광택)로 옮기고 anime_25d 는 광택 전 문장으로 되돌렸다(사용자 「새 화풍키로 등록해줘. 그래야 도감에서 안겹치겠다」 — 광택 전에 등록한 anime_25d 그림 22명 174장과 도감에서 갈린다). 기본 화풍 = anime_25d_gloss. 두 문장은 앞 커밋의 것과 글자까지 같다
- tools/image-runner.py · tools/prompt-pack.cjs · IMAGE_RULES.md — 새 차례 · 여덟 자리 기본 화풍, 기준 화풍 문장. prompt.html — 스크립트 판(gloss25dkey1)
- tests/prompt-engine.cjs · prompt-pack.cjs · prompt-screen.cjs · image-runner.py · styles.cjs — 화풍 18가지 · 기본 화풍 · 광택은 새 키에만 · 장갑 말 없는 화풍은 두 문장이 같다

## 2026-11-08 · claude · 일상컷 — 화풍 문장 · 설계표 체형(첨부 ① 은 얼굴 · 머리만)
- lib/prompt-anthro.js — 일상컷 STYLE 줄을 「첨부 그림 렌더링 그대로」 대신 그 화풍 문장(CASUAL_STYLE_CORES — 메카컷 문장에서 장갑 말만 뺀 것)으로(사용자 「메카컷에 쓰인 화풍 문구를 붙여서」). BODY LINE 대신 BODY TYPE — 설계표 체형 문구(카드의 body type, 없으면 CARD_FIGURE), 첨부 ① 은 갑옷이 몸을 가리니 몸은 이 줄에서(사용자 「첨부는 하고, 몸매만 따로 적자」). FACE 줄 · 첨부는 그대로. 꼬부기 애니 2.5D 일상 4 · 6 으로 확인(5 링 비키니는 안전 필터에 막혔다)
- lib/prompt-spec.js — CHARACTER 줄 「몸 비율」 대신 「몸매는 BODY TYPE」, WARDROBE 세 줄 「첨부에서 얼굴 · 머리만」. prompt.html — 스크립트 판(casualbody1)
- IMAGE_RULES.md — 일상컷 몸 · 화풍 문장
- tests/prompt-engine.cjs · styles.cjs · prompt-pack.cjs · prompt-screen.cjs — 일상컷 STYLE = 그 화풍 문장, BODY TYPE · 카드 체형 · 얼굴 · 머리만

## 2026-11-08 · claude · 애니 2.5D 디테일 — 피부 광택
- lib/prompt-spec.js — anime_25d 화풍 문장(메카컷 · 일상컷): 하이라이트 절제는 옷(메카컷은 옷과 장갑)에만, 피부엔 어깨 · 쇄골 · 가슴 · 팔 · 허벅지의 매끈하고 밝은 광택(젖거나 기름지지 않게)(사용자 「2.5d에 피부광택만 좀 추가해볼래?」 · 「일상컷에도 넣고」). 일상컷은 첨부 ① 의 렌더링을 따르므로 ① 의 광택을 이어받는다. 꼬부기 ① · 일상 3장으로 확인
- prompt.html — 스크립트 판(gloss25d1)

## 2026-11-08 · claude · 메카컷 — 바디슈트처럼 보이던 장갑을 단단한 판으로
- lib/prompt-spec.js — 경장 FORM 줄: 가슴판 · 배 마디 판 · 어깨 · 팔 · 골반 · 허벅지 · 무릎 · 정강이 · 부츠까지 얇은 판이 몸 대부분을 덮고 슈트는 관절 틈에만(얇고 몸에 붙는 것 · 체형은 그대로, 노출은 EXPOSURE 줄이 연다). 새 ARMOR 줄 — 두께 · 모서리 · 패널 선 · 통풍구 · 센서 빛이 있는 단단한 기계 판, 천에 그린 무늬 · 무늬 바디슈트 아님(사용자 「메카 이미지가 조촐 — 바디슈트만 입은 느낌」). 새 화풍(애니 광택 · 애니 2.5D)의 STYLE 엔 기계 말이 없어 장갑이 천처럼 그려졌다. 꼬부기 · 피카츄 애니 2.5D 로 전후 확인
- lib/prompt-anthro.js — ARMOR 줄을 FORM 줄 바로 뒤에(경장 · 중장 · 고기동, 새 인물 · 이어가기). 일상컷 · 개방은 그대로
- data/concept-mecha.json — 실루엣 slim_suit 를 「슬림 밀착 장갑형」, 문장의 bodysuit 를 plate armor 로(몸통 판까지)
- docs/PROMPT_REWRITE.md — 경장 낱말 · prompt.html — 스크립트 판(armor1)
- tests/prompt-engine.cjs · face-design.cjs · concept-mecha.cjs · concept-mecha-screen.cjs — ARMOR 줄 자리 · 경장 판 · 낱말 상한(앵커 +105, 이어가기 +56)

## 2026-11-08 · claude · 메카 폼 노출 두 곳 · 막히면 노출 한 단계씩 낮춰 재시도
- 사용자 「pkm쪽도 삼국지처럼 장갑 일부 여는 식으로 바꿔줘」 — lib/prompt-spec.js MECHA_OPENINGS · MECHA_EXPOSE, lib/prompt-anthro.js mechaOpenings · mechaExposure: 네 곳(어깨 · 위팔 / 가슴 창 / 허리 / 허벅지) 가운데 종 이름 해시로 두 곳, ① · ② · ③ 같은 곳, 끝은 「intimate areas covered」. 낱말 예산 검사(prompt-engine · face-design)를 그만큼(+30~35) 올렸다.
- 사용자 「pkm쪽도 막히면 낮춰서 재시도로 룰 바꿔줘. 삼국지쪽에 맞게」 — tools/prompt-pack.cjs 에 자리별 exposure(moderate · low) · exposure_why(막힌 사유 없으면 build 멈춤): 일상은 skin_exposure, 메카 폼은 열린 곳 두 곳 → 한 곳 → 없음. IMAGE_RULES 3절 7 순서(같은 지시문 한 번 → 노출 한 단계씩 → 계획기로 장면 다시), 1절 · 6 검수 · IMAGE_AUTOMATION · INDEX.md 첫머리 맞춤. tests/prompt-pack.cjs 가 사유 · 단계를 막는다.

## 2026-11-08 · claude · 프롬프트 임의 수정 금지 — 이미지 모델에도 · 노출은 세션이 줄이지 않는다
- 사용자 「pkm쪽에도 프롬포트 임의 수정 금지 조항이랑 위에처럼 지시문 등도 pkm쪽에 맞춰서 추가해줘」 — 삼국지 공방과 같은 날 같은 규칙을 pkm 꼴로.
- IMAGE_RULES.md 1절 — 고쳐도 되는 사유(settings 고친 뒤 build · 3절 7 계획기 다시 계획 · 3절 6 같은 지시문 재생성 · 사용자가 시킨 부분 고치기)만, image_gen 에도 글 그대로(submitted 0 일 때만), 고정값 · 노출 줄을 세션이 누그러뜨리지 않는다. 3절 6 노출 항목에 qa.json exposure(match · weaker · stronger + 근거).
- docs/IMAGE_AUTOMATION.md 「생성과 검수」 · tools/prompt-pack.cjs INDEX.md 첫머리에 같은 두 줄 — tests/prompt-pack.cjs 가 막는다.

## 2026-11-08 · claude · 기준 화풍 애니 2.5D 디테일(anime_25d)
- lib/prompt-spec.js — DEFAULT_STYLE 을 anime_25d 로(사용자 「기본 화풍 바꿔줘」). 생성기 화면 처음 값 · 지시문 묶음 init 이 따라간다. 이미 저장된 카드 · 시작한 캐릭터의 화풍은 그대로
- tools/image-runner.py · tools/prompt-pack.cjs — 새 차례 · 여덟 자리 기본 화풍 anime_25d
- IMAGE_RULES.md — 기준 화풍 문장
- tests/prompt-engine.cjs · prompt-pack.cjs · image-runner.py — 기본 화풍 기대값

## 2026-11-08 · claude · 새 화풍 애니 2.5D 디테일(anime_25d)
- lib/prompt-spec.js · data/style.json · prompt.html — 사용자가 붙여 준 「CHARACTER RENDERING STYLE ONLY」 문장을 그대로 화풍 anime_25d(애니 2.5D 디테일)로 더했다(갑주 · 일상 같은 문장). 꼬부기 메카컷 · 일상 2장으로 확인. 기본 화풍은 그대로 anime_gloss
- tests/prompt-engine.cjs · prompt-screen.cjs — 화풍 17가지

## 2026-11-08 · claude · 기준 화풍 다시 애니 광택(anime_gloss)
- lib/prompt-spec.js — DEFAULT_STYLE 을 anime_gloss 로(사용자 「화풍 기준키 다시 이걸로 바꾸자」 — 애니 광택 꼬부기 ① + 일상 7장을 보고). 생성기 화면 처음 값 · 지시문 묶음 init 이 따라간다. 체형 · 7.5등신 · BODY LINE 은 그대로
- tools/image-runner.py — 새 차례의 화풍 anime_gloss
- data/concept-mecha.json · tools/concept-mecha.cjs · docs/CONCEPT_MECHA.md — 메카 컨셉 도구 기본 화풍도 anime_gloss
- IMAGE_RULES.md · tools/prompt-pack.cjs — 기준 화풍 문장. 광택 자연광으로 시작한 캐릭터(이상해씨)는 그 화풍으로 이어 간다
- tests/prompt-engine.cjs · prompt-pack.cjs · concept-mecha.cjs · image-runner.py — 기본 화풍 기대값

## 2026-11-08 · gpt · 이상해씨 일상 6번 최종 승인본 반영
- data/img.json — 정본 얼굴을 다시 적용한 앉은 구도·은은한 미소의 최종 승인본으로 일상 6번만 교체하고 반영 시각을 갱신했다.

## 2026-11-08 · gpt · 이상해씨 일상 2번 팔 연결 수정
- data/img.json — 사용자 검토를 통과한 낚싯대 팔 수정본으로 일상 2번만 교체하고 반영 시각을 갱신했다. 일상 6번은 검토 중으로 게시하지 않았다.

## 2026-11-08 · gpt · 이상해씨 최신 생성기로 8장 재생성
- data/img.json — 수정된 slim 허리·완만한 골반선·7.5등신 생성기로 메카 1장과 일상컷 7장을 교체하고 반영 시각을 갱신했다. 기존 파일명·화풍별 목록은 보존했다.

## 2026-11-07 · gpt · 이상해씨 광택 자연광 8장 등록
- data/img.json — gloss_daylight 메카 1장과 일상컷 7장을 새 화풍으로 추가. 기존 그림을 보존하고 원격 파일 목록으로 대조했다.

## 2026-11-07 · claude · 메카 컨셉 도구 — 애니 광택 · 광택 자연광도 생성기와 같은 체형 · 7.5등신
- data/concept-mecha.json(card_figure · styles.*.figure) · lib/concept-mecha.js(build) — 애니 광택 · 광택 자연광 화풍이면 종별 FIGURE 대신 생성기 ① 체형(CARD_FIGURE 와 같은 글)과 「about 7.5 heads tall with her head in proportion to her body」. mmorpg2d · jp25d 는 종별 체형 그대로. 생성기 · 지시문 묶음(① 체형 · ANATOMY · 일상 BODY LINE)은 화풍과 상관없이 이미 같은 문장이다. 사용자 「애니광택에도 메카컷이랑, 일상컷 몸매관련된 것만 수정해줘」
- tests/concept-mecha.cjs — 두 화풍의 체형 · 같은 글 대조

## 2026-11-07 · claude · 체형 문장 고침 — 허리 slim · 골반에서 허벅지로 매끄럽게 · 7.5등신
- lib/prompt-spec.js(CARD_FIGURE · ANATOMY) · lib/prompt-anthro.js(일상 BODY LINE) · prompt.html — 허리 「very slim, tightly cinched」 → 「slim」, 「허벅지 위쪽만」 대신 골반에서 허벅지로 매끄럽게 이어져 무릎 쪽으로 서서히 좁아지게(골반 아래에서 갑자기 좁아지지 않게), 「long slender lower legs」 의 long 을 뺐다. ANATOMY 에 「about 7.5 heads tall, her head in proportion to her shoulders and body」. 사용자 「머리는 크고 몸이 너무 작게 나왔어」 · 「허벅지 위라고만 했더니 몸 라인이 골반 상단부에서 급격히 줄어들어서」 · 「긴몸통과 다리 문구는 자칫 위험할거 같아」 · 「허리는 slim으로」
- IMAGE_RULES.md 3절 · tests/prompt-engine.cjs(앵커 425 → 440 · 1025종 445 → 460) · tests/face-design.cjs(490 → 505)

## 2026-11-07 · claude · 메카 컨셉 도구 기본 화풍도 광택 자연광
- data/concept-mecha.json · tools/concept-mecha.cjs — 화풍 gloss_daylight(광택 자연광 — 생성기와 같은 STYLE 문장, 첫 줄 · 끝맺음)을 더하고 기본(style_default)으로. 애니 광택 · mmorpg2d · jp25d 는 --style 로 남는다. 사용자 「기본 화풍도 바꿔줘. 지금 만든걸로」 — 생성기 · 지시문 묶음 · 관리기는 바로 앞 칸에서 이미 바뀌었다
- tests/concept-mecha.cjs · tools/prompt-pack.cjs(설명 글)

## 2026-11-07 · claude · 기준 화풍 광택 자연광(gloss_daylight) · ① 체형 · 일상컷 몸 라인 — 꼬부기 초안 4 그대로
- lib/prompt-spec.js · data/style.json · prompt.html — 새 화풍 gloss_daylight(광택 자연광 — 자연광 · 피부의 강한 광택 하이라이트 · 진한 색과 금 테두리 · 색이 들어간 부드러운 선 · 낮 빛망울 배경)을 기본(DEFAULT_STYLE)으로. 애니 광택은 그대로 남는다(이미 그 화풍인 캐릭터). ANATOMY 줄의 「No body-part enlargement」 를 뺐다. CARD_FIGURE — ① 체형 문장(흉부 은은하게 · 허리 아주 가늘게 · 골반 넓게 · 허벅지 위쪽만 약간). 사용자(첨부 그림 화풍 → 꼬부기 초안 1~4) 「이대로 고정해줘」
- tools/prompt-pack.cjs — 여덟 자리 기본 화풍 = gloss_daylight, ① body type 은 모든 종 CARD_FIGURE(종별 체형 문장 대신)
- lib/prompt-anthro.js — 일상컷(버전1 · 2) FACE 줄 다음에 「BODY LINE: keep her figure from the attached image and show its line slightly emphasized — …」
- tools/image-runner.py — 새 차례의 화풍 gloss_daylight
- IMAGE_RULES.md 1 · 3절 · tests/prompt-engine.cjs(화풍 16 · 기본 · ANATOMY · 일상 예산 580 → 640) · prompt-screen.cjs · prompt-pack.cjs · image-runner.py

## 2026-11-07 · claude · 피부 노출 「많이」 문장은 예전 그대로
- lib/prompt-spec.js · IMAGE_RULES.md — 바로 앞 칸에서 바꾼 bold 문장(전체 · 가까운 컷)을 되돌렸다. 깊은 목선 드러내기와 「Cut」 줄은 그대로. 사용자 「노출 많이도 우선은 놔둬줘」

## 2026-11-07 · claude · 일상컷 의상 — 몸매가 드러나는 깊게 파인 옷
- lib/casual-plan.js — 드러내는 방식에 깊은 V넥 · 스위트하트 넥 · 등 전체가 트인 · 허리 컷아웃을 더하고, 컷마다 첫째는 깊게 파인 목선(플런징 · 깊은 V · 스위트하트), 둘째는 목선이 아닌 것. 사용자 「일상컷 의상들을 더 몸매가 드러나는 파인 의상들로 설정 변경해줘」
- lib/prompt-anthro.js · lib/prompt-state.js · lib/prompt-ui.js · lib/words.js · prompt.html — 그 두 방식을 지시문 「Cut: … — a figure-hugging fit that follows her curves; chest and pelvis stay securely covered.」 줄로(버전1 · 2, 옷 직접 쓰기 글이 없어도), 생성기 주소 · 계획 칸에 expose(잠금), 일상컷 화면에 「드러내는 곳」 안내
- lib/prompt-spec.js — 피부 노출 bold 문장(전체 · 가까운 컷)을 「low-cut, figure-hugging … a deep neckline …; chest and pelvis stay securely covered」로
- tools/casual-ledger.py — 기록에서 expose 를 읽는다
- IMAGE_RULES.md 3절 · tests/casual-plan.cjs(컷마다 목선) · casual-plan-v2.cjs(목록 칸 비교)

## 2026-11-07 · claude · 도감 — 화풍을 고르면 그 화풍에 그림이 없는 카드는 「이 화풍 그림 없음」 칸으로
- lib/dex-filter.js · dex.html · lib/words.js — 화풍을 고르면 모든 카드가 나오고, 그 화풍(과 고른 폼 · 컷)에 그림이 없는 카드는 점선 빈 칸 「이 화풍 그림 없음」(밑에 화풍 이름 · 「비어 있음」). 다른 화풍 그림으로 채우지 않는다. 빈 칸을 열면 자세히 보기에 「〈화풍〉 그림은 아직 비어 있어요 — 다른 화풍을 보여 줍니다」. 폼만 고른 거르기는 그대로. 사용자 「도감에서 화풍 별로 셀렉트할때, 그 화풍에 빈 그림은 비어있다고 표시해줘」
- tests/dex-filter.cjs — 빈 화풍은 모든 카드가 빈 칸(그 화풍 열쇠), 채운 칸 + 빈 칸 = 목록

## 2026-11-07 · claude · ① 체형 — 메카 컨셉의 종별 체형 문장 · 경장 폼 줄은 장갑만 가늘게
- tools/prompt-pack.cjs · lib/concept-mecha.js(generatorFigure) · data/concept-mecha.json(auto.figure.full) — 여덟 자리 ① 의 외형 칸 body type 에 메카 컨셉의 종별 체형 문장. 통통한 체형(auto.figure.soft · 손글의 plump)은 한 단계 아래 full(「a full-figured, softly curvaceous figure …」). 메카 컨셉 도구의 체형은 그대로. 사용자 「이전이랑 비교해서 몸매 볼륨이 좀 줄었네」 → 「통통체형은 빼고 한단계 아래로 설정해서 둘 다 해줘」 — 어제 꼬부기 · 파이리 · 이상해씨(메카 컨셉 도구)엔 체형 줄이 있었고 생성기 ① 엔 없었다
- lib/prompt-spec.js · prompt.html — 경장 폼 줄 「a slim readable outline」 → 「the armor's outline stays slim and readable without slimming her figure」(생성기로 만드는 모든 경장 ①)
- IMAGE_RULES.md 3절 · tests/prompt-pack.cjs · tests/face-design.cjs(앵커 예산 480 → 490)

## 2026-11-07 · claude · 일곱 장 자유 컷 — 의상 계열이 서로 다르게 · 새 값은 바로 앞 캐릭터와
- lib/casual-plan.js — 일곱 장이면 이 캐릭터가 이미 쓴 의상 계열(일상복 포함)에 큰 감점, 자유 컷은 아직 안 쓴 계열이 있는 길 · 장소에서 고른다(뮤츠 시험 자유 셋이 다 일상복 — 사용자 「응」). 새 값(방향 · 프레이밍 · 옷 종류) 비교는 바로 앞 캐릭터 하나 — 배치 안이면 배치에서 바로 앞(세 명 배치에서 스물한 컷이 값을 다 써 계획이 안 나왔다). 세 장 규칙은 그대로
- tools/casual-ledger.py — 일곱 장 자유 컷의 의상 계열이 겹치면 건다, 새 값 비교는 차례대로 바로 앞 캐릭터
- IMAGE_RULES.md 3절 · tests/casual-plan.cjs · casual-plan-v2.cjs · casual-ledger.py — 자유 컷 계열 겹침 없음(시험 판의 자유 컷 하나를 직장 계열로)

## 2026-11-07 · claude · 일상컷 옷 색 — 계획기가 컷마다 정한다
- lib/prompt-spec.js — 옷 색 열둘(OUTFIT_COLORS — 한글 이름 · 지시문 영어 · 알아보는 낱말 · card.json color 짝). 사용자 「의상색도 정해줘」
- lib/casual-plan.js · tools/casual-plan.cjs — 3b 단계 옷 색(ocolor): 옷 문장이 색을 정하면 그 색, 아니면 이 캐릭터에 아직 안 쓴 색 가운데 최근 열 명에서 덜 쓴 것, 그 종의 대표 색은 피한다. 코스튬 컷은 없음. 생성기 주소 · 버전2 칸 · --avoid 칸에 ocolor
- lib/prompt-anthro.js · lib/prompt-state.js · lib/prompt-ui.js · lib/words.js · prompt.html — 지시문 Outfit 줄 다음 「Outfit colours: …」(버전1 · 2, 코스튬 컷 빼고), 계획 값은 잠근다, 일상컷 「옷 색」 칸
- tools/casual-ledger.py — 기록 · 예약에 ocolor, 같은 색 세 컷 이상이면 건다
- tools/prompt-pack.cjs — 일상 안내 · 차례표에 옷 색, 옷 직접 쓰기 글에 계획 색 낱말이 없으면 고칠 칸
- IMAGE_RULES.md 3절 · tests/casual-plan.cjs · casual-ledger.py · prompt-pack.cjs — 옷 색 규칙 · 검사

## 2026-11-07 · claude · 일곱 장 일상컷 — 드러내는 방식 · 옷 종류가 한 캐릭터 안에서 되풀이되지 않게
- lib/casual-plan.js — 드러내는 방식: 후보가 다 돌면 처음으로 돌아가던 것을, 이 캐릭터에 덜 쓴 방식부터 · 같은 짝은 한 번만(가디 일곱 장 중 넷이 「트인 등 + 원숄더」 — 사용자 「응 고쳐줘」). 옷 종류: 이 캐릭터가 이미 입힌 종류에 점수를 더 줘 같은 옷(뮤츠 시험 셔츠 + 반바지 셋)이 되풀이되지 않게. 버전1 · 버전2 모두
- tools/casual-ledger.py — 일곱 장 계획에 같은 드러내는 방식 짝이 두 컷이면 건다
- tests/casual-plan.cjs · casual-plan-v2.cjs · casual-ledger.py — 드러내기 짝 겹침 없음 · 한 방식 세 장까지 · 같은 짝은 걸린다

## 2026-11-07 · claude · 시험 셋을 지금 지시문에 맞춤 — 액션 카드 줄 · 앵커 예산 · 일상컷 화풍 줄
- tests/prompt-action.cjs · tests/face-design.cjs — 2026-11-06 ① · 이어가기 카메라 수평 3/4(f46e651)가 바꾼 card 줄(「face toward the camera」 → 「face turned gently three-quarters toward the camera」, 「Camera level with her face」)을 보고, 앵커 예산 460 → 480(그 줄이 약 20낱말 늘었다 — 가장 긴 Walking Wake 477). 그 커밋에서 같이 고쳤어야 했다
- tests/styles.cjs — 일상컷은 2026-11-03 부터 화풍을 첨부 그림에 맡긴다(REF_STYLE) — 공방 화풍 문장 대신 그 줄을 본다

## 2026-11-07 · claude · 생성기 화면 기본 화풍 — 애니 광택(anime_gloss)
- lib/prompt-spec.js · prompt.html — DEFAULT_STYLE glossy_promo → anime_gloss. 새로 여는 카드 · 화풍을 안 고른 지시문이 애니 광택. 이미 저장된 카드의 화풍은 그대로. 사용자(화면 기본값도 바꿀까?) 「응 바꿔줘」
- tools/prompt-pack.cjs — 여덟 자리 기본 = 화면 기본, 아홉 자리(--legacy)는 그때 기본 glossy_promo 그대로
- IMAGE_RULES.md 1절 · tests/prompt-engine.cjs — 기본 화풍 문장 · 검사

## 2026-11-07 · claude · 이미지 생성 규칙 — 경장 ① 한 장(애니 광택 · 메카 실루엣 자동) + 일상컷 일곱 장(필수 셋 · 코스튬 · 자유 셋)
- IMAGE_RULES.md · docs/IMAGE_AUTOMATION.md · docs/CONCEPT_MECHA.md · AGENTS.md — 한 캐릭터 = 경장 ① + 일상 일곱(중장 · 고기동 · 개방은 이제 안 만든다), 기준 화풍 anime_gloss, 일상 필수 갈래는 역할극 · 수영복 · 란제리풍이 한 장씩(레트로는 자유로), 필수 자리 돌리기 · 다섯 명에 두 장은 세 장 시절 규칙으로. 이미 아홉 장으로 시작한 캐릭터는 아홉 장 그대로. 사용자 「gpt 생성룰을 이제 지금 화풍(애니광택)으로 해서 경장1장만 만들자」 · 「일상컷 규칙은 기존에 필수갈래 택1에서 전체포함으로 7장으로 하자」 · 「레트로는 필수에서 빼고, 필수3 코스튬1 자유3 으로」 · 실루엣 · 효과는 「계획기 자동 — 실루엣만 + 효과 자동」
- data/casual-tree.json — 필수 갈래 roleplay · swimwear · lingerie, `legacy_outfits` retro(세 장 기록을 읽을 때만)
- lib/casual-plan.js · tools/casual-plan.cjs — 새 캐릭터 일곱 장(세 장 캐릭터 다시 채우기는 세 장 그대로): 필수 셋 한 장씩(덜 간 번호로) + 코스튬 + 자유 셋, 일곱 묶음, 방향 · 프레이밍 같은 값 두 장까지 · 같은 짝 한 장, 새 값(방향 · 프레이밍 · 옷 종류)은 바로 앞 캐릭터와, 세 축 겹침은 다섯 장 이상, 드러내기 · 첫머리는 다 돌면 다시. 버전1 · 버전2 모두. 실제 장부(세 장 캐릭터 위)에서도 check 통과
- tools/casual-ledger.py — 같은 조건으로 검사(일곱 장 · 필수 셋 한 장씩 · 같은 값 두 장 · 같은 짝), 기록 읽기 casual1~7, 세 장 다시 채우기는 옛 규칙
- tools/prompt-pack.cjs — 여덟 자리(settings version 2): 경장 ① + casual1~7, 기본 화풍 anime_gloss, ① 의 `mecha` 를 init 이 정한다(타입 추천 안에서 최근 열 명의 ① 이 안 쓴 큰 실루엣 + 타입 표현 자동, `mecha_auto` · `mecha_recent`), 바꾸면 `mecha_why`, 표에 없는 값 · 다른 타입 · 두 번은 걸린다. 아홉 자리는 `--legacy`(version 1 settings 는 그대로 아홉 자리로 build)
- tools/image-runner.py — 새 차례는 `slot_set: light7`(경장 + casual1~7, 화풍 anime_gloss), 그 전 차례는 아홉 자리 그대로. 다 찬 캐릭터 판정은 아홉 자리 또는 경장 + 일상 일곱
- tests/casual-plan.cjs · casual-plan-v2.cjs · casual-ledger.py · casual-tree.py · prompt-pack.cjs · prompt-pack-screen.cjs · image-runner*.py — 일곱 장 · 여덟 자리(화면 대조 여덟 + 아홉) · 예전 아홉 자리 차례

## 2026-11-06 · claude · 메카 실루엣 · 타입 표현을 「새 인물 만들기」 옵션으로 — 따로 있던 탭은 뺐다
- lib/prompt-ui.js · lib/words.js · prompt.html — 액션 · 새 인물 만들기에 「메카 실루엣 · 타입 표현 (선택)」 칸: 큰 실루엣 · 무게 · 부위 부품 칸마다 없음(기본) / 직접, 큰 실루엣이 정하는 칸은 막힘, 타입 표현 일곱 가지 체크(두 타입 종은 표현마다 타입), 모두 없음으로. 이어가기 · 일상컷 · 폭주에는 없다. 「메카 컨셉」 탭은 뺐다(명령줄 도구는 그대로). 사용자 「아 잘못 이해했네. 그 신규 생성에 붙여줘. 옵션값으로」
- lib/concept-mecha.js — `lines(C, types, sel)`: 고른 칸만 `MECHA SILHOUETTE:` · `TYPE EFFECTS:` 줄로(표현은 표 순서, 빈 타입은 첫 타입)
- lib/prompt-anthro.js — 새 인물 만들기 지시문의 FORM 줄 바로 뒤에 그 줄을 싣는다. 안 고르면 지금 지시문 그대로
- lib/prompt-state.js · tools/prompt-pack.cjs — 저장값 `mecha`(set · fx), 잠깐 있던 갈래 `concept` 는 액션으로. 조립부 입력에 메카 표(data/concept-mecha.json) — 지시문 묶음도 화면과 같은 글
- tests/concept-mecha-screen.cjs — 새 자리 26가지(데스크톱 · 폰) · tests/concept-mecha.cjs — FORM 줄 뒤 두 줄 말고는 그대로 · 표 없음 · 안 고름 · 이어가기
- docs/CONCEPT_MECHA.md · AGENTS.md — 자리 · 시험

## 2026-11-06 · claude · 생성기에 「메카 컨셉」 갈래 — 실루엣 · 부품 · 타입 표현 고르기
- lib/concept-mecha.js — 메카 컨셉 조립부를 도구에서 떼어 냈다(브라우저 · node 둘 다, 오류는 열쇠로). 같은 선택이면 화면과 도구가 글자 하나 다르지 않다
- lib/prompt-ui.js · prompt.html · lib/words.js — 생성기 탭 「메카 컨셉」: 컨셉 화풍, 자동 조합 씨앗 · 다른 조합, 큰 실루엣 · 부위 부품 칸마다 자동(지금 고른 값 표시) / 직접, 실루엣 · 원작 특징이 정하는 칸은 막힘, 타입 표현 자동(두 타입 섞기) / 직접(일곱 가지 체크, 두 타입 종은 표현마다 타입), 자동 초안 안내, 그 화풍 경장 그림 보기. 사용자 「생성기에 메카 실루엣 설정이랑 속성 효과 선택하는건 안넣었어?」 → 「응」
- lib/prompt-state.js — 저장값에 갈래 `concept` 와 선택값(`concept` — set · fx · mix · seed · style)
- tools/concept-mecha.cjs — 조립부를 부르는 얇은 명령줄(옵션 · 한글 오류 그대로, 지시문 바뀌지 않음)
- tests/concept-mecha-screen.cjs — 화면 = 도구 18가지(데스크톱 · 폰) · tests/prompt-screen.cjs — 화풍 수 15(앞 커밋에서 못 고친 것)
- docs/CONCEPT_MECHA.md · AGENTS.md — 자리 · 시험

## 2026-11-06 · claude · 화풍 anime_gloss(애니 광택) — 도감에서 고르는 새 화풍
- lib/prompt-spec.js · data/style.json — 화풍 열쇠 `anime_gloss`(애니 광택 — 2D MMORPG 메카 컨셉의 기본 화풍: 채도 낮은 흰색 · 은색 파스텔, 하이키 · 블룸 · 반짝이, 가는 머리 가닥, 자연광 윤기)를 ART_STYLES 끝에 더하고 세계 · 일상 화풍 줄(일상은 장갑 말 없이)을 넣었다. 기존 그림 · 기본 화풍(glossy_promo)은 그대로 — 도감 화풍 고르개에 따로 뜬다. 사용자 「이상해씨, 파이리,꼬부기 올려줘」 · 「신규 화풍으로 기존거는 두고, 도감에서 선택할 수 있게」
- tests/prompt-engine.cjs — 화풍 수 15

## 2026-11-06 · claude · 메카 컨셉 기본 화풍 — 애니 광택(자연광 윤기)
- data/concept-mecha.json — 기본 화풍 mmorpg2d → anime_gloss. anime_gloss 의 광택 문장을 젖은 스펙큘러 광택에서 야외 햇빛의 부드럽고 넓은 윤기(젖거나 기름지거나 플라스틱 같지 않게)로. 꼬부기 메카 · 일상컷 세 장을 보고 사용자 「응 이걸로 기본화풍 바꿔줘」. mmorpg2d · jp25d 는 --style 로 남는다
- tools/concept-mecha.cjs · tests/concept-mecha.cjs · docs/CONCEPT_MECHA.md — 기본 화풍 · 자연광 문장 검사

## 2026-11-06 · claude · 메카 컨셉 화풍 anime_gloss(애니 광택)
- data/concept-mecha.json · tools/concept-mecha.cjs — 화풍 `anime_gloss`: 채도 낮은 흰색 · 은색 파스텔에 진한 강조색 하나, 하얗게 빛나는 하이키 조명 · 블룸 · 반짝이, 피부 · 장갑 · 스타킹 광택, 결마다 빛이 맺힌 가는 머리 가닥, 끝맺음에서 「rich … colours」 를 뺐다. 사용자가 붙여 준 은발 세일러 그림과 수치로 견주어(채도 0.16 · 대비 0.24 — 꼬부기 메카 0.38 · 0.17) 사용자 「같은 2d 인데 이런느낌이 안나네」 → 「응 해줘」
- tests/concept-mecha.cjs · docs/CONCEPT_MECHA.md — 화풍 셋 · 칸 검사

## 2026-11-06 · claude · 메카 컨셉 자동 초안 — 주색은 대표 색
- tools/concept-mecha.cjs · data/concept-mecha.json — 머리색 · 장갑 주색 · 키 색을 그 종의 대표 색(source-appearance color → `auto.color_words`)으로, 팔레트는 보조색 · 장식색으로만. 꼬부기 시험 그림이 팔레트 첫 색(등딱지 갈색)으로 갈색 머리 · 갈색 장갑이 됐다. 대체 머리 문장(「… hair in shoulder-length layered hair」)도 고쳤다
- tests/concept-mecha.cjs — 꼬부기 주색 하늘색 · 머리 문장

## 2026-11-06 · claude · 메카 컨셉 자동 초안 — 1025종
- tools/concept-mecha.cjs · data/concept-mecha.json — 손글 표에 없는 종은 공방 자료로 캐릭터 칸 초안을 짓는다: 타입 · 키 · 몸무게(card.json), 얼굴 · 머리(face-design), 색 · 원작 특징(source-appearance — 생성기의 palette · wearClauses · hairItems 를 그대로 부르고 천은 판으로), 타입 표(성격 · 눈 · 배경 · 판 무늬 · 발광 색, `auto`). 원작 특징이 머리 · 등을 쥐면 그 칸은 비운다. 사용자 「다른케릭터는 설계 안되어있지?」 → 「그래」
- tests/concept-mecha.cjs · docs/CONCEPT_MECHA.md — 1025종 다 지어진다 · 빈 칸 없음 · 바뀐 입는 법에 천 없음 · 손글이 이긴다

## 2026-11-06 · claude · 메카 컨셉 화풍 칸 — 2D MMORPG · 일본 2.5D
- data/concept-mecha.json · tools/concept-mecha.cjs — 화풍 칸(`styles` · `--style`): `mmorpg2d`(2D 한국 MMORPG, 기본 — 지금 글 그대로) · `jp25d`(일본 2.5D 모바일 — 사용자가 붙여 준 지시문의 화풍 문구를 첫 줄 · STYLE · 끝맺음에, 피카츄 전용 얼굴 말은 일반 말로). 피카츄로 그려 보고 사용자 「응 넣어줘」
- tests/concept-mecha.cjs · docs/CONCEPT_MECHA.md — 기본은 글자 그대로 · 2.5D 는 화풍 세 자리만 다르다 · 없는 화풍 막기

## 2026-11-06 · claude · 메카 컨셉 머리끝 입자는 고를 때만
- data/concept-mecha.json · tools/concept-mecha.cjs — 타입 표현 머리끝 입자(hair)에 `manual` — 자동 후보에서 빼고 `--fx hair` 로 직접 고를 때만. 문장을 세게 해도 잠만보 시험 그림에서 거의 안 보였다. 사용자 「응 고를때만」
- tests/concept-mecha.cjs · docs/CONCEPT_MECHA.md — 자동엔 머리끝이 없다 · 고르면 실린다

## 2026-11-06 · claude · 메카 컨셉 타입 표현 — 더 또렷하게 · 모양으로 가르기
- data/concept-mecha.json — 오라 · 머리끝 입자 문장을 세게(「clearly visible … bright rim」 · 「glow brightly and visibly」 — 시험 그림에서 옅었다). 타입 낱말을 색보다 모양으로 — 독 거품 · 방울(초록 기), 고스트 불꽃, 비행 바람 줄기 · 흰 깃털, 물 거품, 에스퍼 기하 문양, 페어리 별 모양, 드래곤 비늘 모양, 악 날 선 조각(고스트/독 · 물/비행을 섞어도 차이가 안 보였다). 사용자 「응 그래」
- tests/concept-mecha.cjs — 낱말 따라 고침

## 2026-11-06 · claude · 메카 컨셉 타입 표현 — 골라 싣기 · 두 타입
- data/concept-mecha.json · tools/concept-mecha.cjs — 타입 표현을 칸 둘(몸 · 주변)에서 일곱 가지 목록(`fx` — 손 · 이음새 빛 · 오라 · 머리끝 입자 · 도는 입자 · 바닥 · 자취)으로: `--fx` 로 하나만 · 여럿 · `all`, 안 주면 자동(손 + 몸 + 주변), 손을 안 고르면 두 손을 편히. 두 타입 종은 표현마다 타입(`--fx hand:flying,aura:water`) · 한 타입으로(`--fx-type`) · 섞기(`--mix`), 기본은 첫 타입. 사용자 「표현을 다 넣어도 되고, 하나만 선택해도 되는걸로. 타입이 두가지인건 선택적으로, 같은 타입 스타일로 골라도 되고, 각각 다른 스타일을 고를수도 있게」
- tests/concept-mecha.cjs · docs/CONCEPT_MECHA.md — 하나만 · 다 · 손 없이 · 표현마다 타입 · 한 타입 · 섞기 · 카드=표현 · 틀린 타입 · 없는 표현 · 두 번

## 2026-11-06 · claude · 메카 컨셉 타입 표현 문장 다듬기
- data/concept-mecha.json — 발밑 바닥 효과 18 타입을 동사가 있는 온전한 문장으로, 오라는 「실루엣이 그 빛으로 둘러진다」 꼴로(관사 겹침). tests/concept-mecha.cjs — 낱말 따라 고침

## 2026-11-06 · claude · 메카 컨셉 타입 표현 — 몸 · 주변 칸
- data/concept-mecha.json — 손 효과 말고 타입 표현 칸 둘: 몸(장갑 이음새 · 관절로 흐르는 빛 · 실루엣을 두르는 오라 · 머리끝이 입자로 흩어짐) · 주변(몸 둘레를 도는 입자 · 발밑 바닥 효과 · 등 · 발꿈치 자취), 18 타입마다 빛 · 입자 · 바닥 낱말(`type_fx`). 사용자 「타입 표현을 손에 드는거 외에도 몇가지 더 추가하자」
- tools/concept-mecha.cjs — POSE AND SCENE 에 타입 표현 두 문장(첫 타입 낱말), 자동은 늘 싣고 머리끝 입자와 주변 입자 · 자취는 같이 안 고른다
- tests/concept-mecha.cjs · docs/CONCEPT_MECHA.md — 칸 11 · 타입 낱말 18 · 뺄 수 있음 · 같은 낱말 두 번 막기

## 2026-11-06 · claude · 메카 컨셉 날개 바인더 — 겹친 장갑 패널
- data/concept-mecha.json — 날개 바인더형을 깃 모양 판에서 넓고 평평한 장갑 패널 여러 장을 관절 틀 위에 엇갈려 겹쳐 펼친 날개로(깃털 아님). 사용자 「난 판넬식으로 여러장 겹쳐서 만든다는줄」

## 2026-11-06 · claude · 메카 컨셉 날개 바인더 — 깃 모양 판
- data/concept-mecha.json — 큰 실루엣 날개 바인더형 문장: 「날개 모양 바인더 판」 → 가는 관절 틀 위에 얇게 겹친 깃 모양 판이 부채처럼 펼쳐져 끝이 가볍게 갈라지는 날개 한 쌍. 피카츄 시험에서 각진 판 두 장처럼 딱딱했다. 사용자 「아쉬운점 수정해줘」

## 2026-11-06 · claude · 2D MMORPG 메카 컨셉 — 부품 갈아 끼우기(시범)
- data/concept-mecha.json — 새 컨셉 ① 틀과 부품 칸: 큰 실루엣 18(삼국지 공방 메카 실루엣에서 — 무기 · 노출 문장만 포켓몬 규칙으로) + 무게 · 어깨 · 흉부 · 팔 · 허리·골반 · 다리·부츠 · 등 · 머리, 타입 18 추천, 피카츄 · 갸라도스 · 팬텀 · 잠만보 캐릭터 값. 사용자 「포켓몬 메카 실루엣을 생성단계에서 다양하게 부품교체하듯 갈아끼울 수 있음 좋겠는데」 · 「실루엣을 삼국지 공방 실루엣 자료에서 더 가져올 수 있으면 가져오자」
- tools/concept-mecha.cjs — 부품을 골라(자동은 타입 추천 · 씨앗, `--random` · `--set`) 전체 지시문을 짓는다. 실루엣 · 원작 특징이 정하는 칸은 부품을 빼고, 배치 안 큰 실루엣은 안 겹친다. 얼굴은 face-design 에서
- tests/concept-mecha.cjs · docs/CONCEPT_MECHA.md · AGENTS.md — 시험과 안내

## 2026-11-06 · claude · ① · 이어가기 카메라 — 수평 3/4
- lib/prompt-spec.js — `card` 줄: 「얼굴은 카메라 쪽(정면 또는 3/4)」 → 카메라는 얼굴 높이 수평, 몸과 얼굴은 완만한 3/4(등은 아님), 턱은 들지도 당기지도 않고 얼굴에 올려다보는 원근 없음. 올려다본 ①을 붙인 일상컷이 하관이 길고 턱이 무겁게 따라갔고, 정면 ①은 일상컷 고개 각도를 굳혔다(갸라도스 — 옛 · 수평 정면 · 수평 3/4 ① 비교). 사용자 「수평 정면 3/4 구도를 기본으로 하자」
- tests/prompt-engine.cjs — 카메라 줄 검사, 앵커 · 이어가기 · 1025종 낱말 상한 +25
- IMAGE_RULES.md — ① 결과 조건에 카메라

## 2026-11-06 · claude · 일상컷 FACE 줄 — 카메라 · 자세가 얼굴을 길게 · 턱을 무겁게 만들지 않는다
- lib/prompt-anthro.js — 일상컷 FACE 줄에 사용자 문장 그대로(낮은 · 높은 카메라 · 턱 괴기 · 옆모습 · 돌아보기에서도 첨부 그림의 얼굴형 · 턱 길이 · 얼굴 길이 대 폭 비율 유지), 금지 목록(Do not add …)에 「a face lengthened by the camera angle, a heavy jaw」. 원소공방 일상컷과 같은 문장. 사용자 「위 문장을 일상컷 생성기에 넣어줄래?」 · 「포켓몬에도」
- tests/prompt-engine.cjs — 일상 낱말 상한 520 → 580, 얼굴 고정 문장이 실린다

## 2026-11-03 · claude · 일상컷 얼굴 · 화풍은 첨부 그림에 맡긴다
- lib/prompt-anthro.js — 일상컷 지시문 끝에서 refLock: 화풍 문장 → 「STYLE: keep the attached image's rendering exactly …」, 나이 줄 → 「FACE: exactly the face of the attached image …」(없으면 CHARACTER 밑에), 표정 줄 끝에 「눈썹 · 눈꺼풀 · 입꼬리로만」, FINAL CHECK 줄 뺌. 사용자 「일상컷 저거 너무 이상해」 → 「이제 좀 낫네」 → 「응 다 적용해줘」 — 화풍 · 얼굴 문장을 새로 주면 GPT 세션이 첨부 그림의 얼굴을 다시 그렸다(헬륨 메카 일상)
- tests — 일상컷 화풍 · 얼굴 · 표정 줄 검사로 바꾸고 일상컷 낱말 상한을 올렸다
- IMAGE_RULES.md — 일상컷 규칙 한 줄
## 2026-11-03 · gpt · 비리디온 경장 기준 후속 이미지 화풍 교체
- docs/image-batches/virizion-restyle-20261103.md — 현재 경장 기준 중장·고기동·폼별 개방·일상 8장 교체 커밋과 실제 제출문·참조·QA를 기록했다. 기존 도감 슬롯과 주소를 유지한다.

## 2026-11-03 · gpt · 테라키온 경장 기준 후속 이미지 화풍 교체
- docs/image-batches/terrakion-restyle-20261103.md — 현재 경장 기준 중장·고기동·폼별 개방·일상 8장 교체 커밋과 실제 제출문·참조·QA를 기록했다. 기존 도감 슬롯과 주소를 유지한다.

## 2026-11-03 · gpt · 제크로무 경장 기준 후속 8장 등록
- docs/image-batches/zekrom-restyle-20261103.md — 등록된 경장의 얼굴·머리·체형을 참조한 중장·고기동·폼별 개방·일상 8장의 이미지 커밋과 제출문·검수 기록을 남겼다.

## 2026-11-03 · gpt · 레시라무 경장 기준 후속 이미지 화풍 교체
- docs/image-batches/reshiram-restyle-20261103.md — 등록된 경장을 유지하고 중장·고기동·폼별 개방·일상 8장을 교체한 이미지 커밋과 검수 기록을 남겼다. 도감 파일명과 슬롯은 유지한다.

## 2026-11-03 · claude · 경장 검수에 「화풍이 2.5D 인가」
- IMAGE_RULES.md 3절 ① — 아홉 장 모두 qa.json 에 style_25d {판정, 근거}(얼굴의 칠한 입체 음영 · 진한 검은 선 · 평평한 피부). ①이 2D 면 같은 지시문으로 한 번 더, 또 2D 면 확정 말고 사용자에게. 사용자 「포켓몬쪽 며칠전부터 화풍이 2d 애니쪽으로 치우치는것 같아」 — 제크로무 경장을 GPT 세션은 글자 그대로 넘겼는데(submitted same) 평평한 셀 얼굴, 같은 글을 API 로 넣으면 기존 화풍이었다. 세션 도구 쪽 변화로 보고 화풍 줄은 그대로 둔다(보강 줄은 API 에서 기존보다 반실사로 나와 사용자 「화풍 줄만 되돌려줘」)

## 2026-11-03 · claude · 지시문 묶음의 화풍 참조 칸(styleReference) 지움
- tools/prompt-pack.cjs — light.styleReference 칸과 INPUT 줄 바꾸기를 뺐다(51990c5 에서 넣은 것). 사용자 「기존에 2D쏠림 이미지를 참고하면 결국 2d가 되잖아」 · 「해당 규칙은 지워줘」 — 참고한 테라키온 경장이 이미 2D 쪽이었고, INPUT 이 "drawn anime facial rendering, linework" 를 따르라 해 쏠림을 굳혔으며 자세 · 망토 · 배경까지 따라왔다. 그 칸이 든 settings 는 이제 틀린 칸(1)
- tests/prompt-pack.cjs — 화풍 참조 칸 시험을 「받지 않는다」 로

## 2026-11-03 · claude · image_gen 에 실제로 넘긴 글을 그대로 남기고 묶음 지시문과 견주기
- tools/prompt-pack.cjs — submitted 명령: 넘긴 글을 <자리>-submitted.txt 로 남기고 <자리>-prompt.txt 와 견준다(끝 공백만 무시). submitted.json 에 sha256 · 같은지 · 빠진 줄 · 더해진 줄 · 화풍 줄이 남았는지. 다르면 1. 사용자 「며칠전부터 화풍이 2d 애니쪽으로 치우치는것 같아 … 문구를 받아들이는 모델 성능이 바뀐게 아닌가」 — 기록엔 prompt.txt 의 sha 만 있어 세션이 글을 고쳐 넘겼는지 알 길이 없었다
- IMAGE_RULES.md 3절 「지시문 묶음」 · 8절 체크포인트 — 부르기 직전 대조, 0 일 때만 부른다, 다른 글로 그린 그림은 올리지 않고 알린다, submitted_sha256 · submitted_same
- docs/IMAGE_AUTOMATION.md — 생성과 검수 명령 줄
- tests/prompt-pack.cjs — 같은 글 0 · 화풍 줄 뺀 글 1 · 기록 쌓임 · --file 없으면 멈춤

## 2026-11-03 · gpt · 비리디온·토네로스 경장 미형 재설계
- data/face-design.json — 두 종의 과도한 얼굴 길이·턱·눈 간격을 균형 있는 성인 얼굴로 조정.
- docs/CHARACTER_FACE_DESIGNS.md — 수정한 두 종의 얼굴 설계표를 다시 생성.
- tools/prompt-pack.cjs — 신규 경장에 기존 컬렉션을 화풍·비율 참조로 첨부할 때 정체성 참조와 구분하고 실제 INPUT·UI 기록에 반영.
- tests/prompt-pack.cjs — 기본 출력 유지 및 명시적 화풍 참조의 안내·원문 보존 확인.

## 2026-11-02 · claude · 포켓몬 코스튬 컷엔 얼굴 클로즈업 안 씀
- data/casual-tree.json — costume_required.not_frames [face_close]. 사용자 「포켓몬의 필수코스튬 컷은 얼굴 클로즈업 장면은 빼도록 수정해줘」 — 얼굴만 남으면 코스튬이 안 보인다
- lib/casual-tree.js · lib/casual-tree-v2.js · tools/casual-tree.py — 공용 모듈(game 원본) 복사: costumeNo — frameOk · why(code costume). 계획기 버전1 · 2 는 frameOk · why 로 고르니 그대로 걸러진다
- tools/casual-ledger.py — check 가 「코스튬 컷의 프레이밍 face_close」 를 건다
- lib/words.js — prompt.v2.why.costume
- tests/casual-plan.cjs · tests/casual-plan-v2.cjs · tests/casual-ledger.py — 서른 명마다 코스튬 컷 프레이밍 · 두 모듈의 이유 · 장부 검사
- IMAGE_RULES.md 3절 코스튬 줄 · AGENTS.md 트리 표 칸 — 규칙

## 2026-11-01 · claude · 「난간에서 돌아보기」 빼기 — 뒷모습으로 돌아보며 얼굴 · 머리에 손 안 대기
- data/casual-tree-v2.json — 자세 추천 rail_lookback(뒤 3/4 · 어깨 너머 · 오른손 난간 · 왼손 머리 넘기기)을 뺐다. 좌우 · 팔 줄을 적은 시험 세 장도 사용자가 「아니 지금도 이상해. 그냥 지금 구도는 갈래에서 없애줘」
- lib/casual-tree-v2.js(공용) — 몸이 뒤쪽(far)이고 머리가 어깨 너머(look_back)면 얼굴 · 머리에 대는 손(zone face)을 못 고른다(why lookback — 화면 · 랜덤 · 계획기가 같이 막는다). backLook 은 팔 줄 없이 왼쪽 어깨 · 손의 화면 쪽만. 예전 기록의 그 손은 다시 검사(repair)가 비운다
- tools/casual-tree-v2.py — 추천이 그 조합이면 건다
- lib/words.js — 못 고르는 까닭 낱말 lookback. 생성기 캐시 번호 올림

## 2026-11-01 · claude · 뒷모습 돌아보기 — 돌아보는 어깨 · 손의 화면 쪽 · 얼굴 손의 팔
- lib/casual-tree-v2.js(공용, game 원본 · book · element · pkm 같은 파일) — backLook: 몸이 뒤쪽(far)이고 머리가 어깨 너머(look_back)면 돌아보는 어깨를 얼굴에 닿는 손(zone face)의 쪽으로(없으면 왼쪽) 정하고, 손 줄에 붙일 화면 쪽 말과 얼굴 손의 팔 줄을 준다. 「어깨 너머」 만 적으니 모델이 아무 쪽으로 돌렸고 뒷모습에서 「her own right hand」 를 자주 뒤집어, 얼굴 쪽과 반대 팔이 귀를 만지려 머리 뒤를 가로질렀다(element 「난간에서 돌아보기」 — 사용자 「지속적으로 뒷태에서 머리 만지는 컷이 팔 구조 해석이 잘못됐는지」). 시험 세 장(o-blood 메카 일상1 두 번 · c 판타지 일상1)에서 팔이 같은 쪽 어깨에서 올라갔다
- lib/prompt-anthro.js — COMPOSITION 의 머리 말을 「her own left shoulder — the shoulder on the image's left side」 로, 손 줄 끝에 「on the image's … side, since her back is to the camera」, 얼굴 손이면 ARM 줄(같은 쪽 어깨에서 · 팔꿈치는 옆으로 · 머리 · 목 뒤를 가로지르지 않는다). 앞모습은 그대로. 생성기 캐시 번호 올림

## 2026-11-01 · claude · 할로윈 코스튬 의상 · 포켓몬 성인 코스튬 필수 컷
- data/casual-tree.json · data/casual-tree-v2.json — 의상 계열 둘: 할로윈 코스튬(halloween, 열여섯 벌 — 수위 있게) · 포켓몬 코스튬(pokemon_costume, costume: true — 다섯 가지 재단, 옷 문장의 {costume} 을 종마다 채움). 시대는 지금 · 무대·환상, 무대 의상 받는 곳 + 거실 · 바 · 옥상 파티 · 축제 거리(코스튬은 코스프레 행사 · 테마 행사장 · 오락실 · 거실 · 침실 · 클럽 · 화보 스튜디오 · 별빛 무대). costume_required 칸. 버전2 어색한 조합에 목욕 · 운동 · 물가. 사용자 「각 공방에 일상컷 의상중에 할로윈 코스튬 의상 등 좀 더 추가해줘. 수위가 좀 있는걸로」 「포켓몬 공방에는 해당 케릭터의 성인 버전 코스튬 의상을 추가해서 필수컷에 넣어주고」 「위와 관련되서 걸리는 검사지 있으면 완화해줘」
- lib/prompt-anthro.js · lib/prompt-spec.js — 코스튬 컷은 옷 문장 {costume} = 영어 이름 · 색(셋까지) · 특징(넷까지) → 코스튬 조각(피부엔 안 그림), casualOutputCostume · casualWardrobeCostume 로 바꾸고 source_influence 축 줄을 싣지 않는다(「원작은 장신구로만 · 생물 코스튬 아님」 과 부딪혔다). prompt.html 캐시 이름 costume
- lib/casual-plan.js — 버전1 · 버전2 계획 모두 코스튬 칸 하나(필수 갈래 자리가 아닌 칸에서, 새 캐릭터만). 자유 칸은 코스튬 계열을 안 고른다. 옷 종류에 bodysuit(bodysuit · leotard · catsuit) — 코스튬 · 할로윈 옷이 옷 종류 없이 빠지지 않게
- tools/casual-ledger.py — 트리 칸 계획에 코스튬 컷이 없으면 건다(옛 칸만 · 다시 채우기는 안 봄). 완화: 「필수 갈래가 아닌 컷 가운데 덜 쓴 장소 묶음」 은 자유 컷(필수 갈래 · 코스튬이 아닌 컷)에서만 — 필수 두 장 + 코스튬이면 보지 않는다. 옷 종류 bodysuit
- IMAGE_RULES.md 3절 — 「원작 색·무늬를 옷에 옮기지 않는다」 의 예외(코스튬 컷) · 코스튬 한 장 꼭 · 할로윈 계열
- tests/casual-ledger.py · tests/casual-plan.cjs · tests/casual-plan-v2.cjs · tests/prompt-casual-v2.cjs — 코스튬 있는 계획 통과 · 없으면 걸림 · 섞인 계획은 코스튬만 빼고 · 서른 명마다 코스튬 한 장(버전1 · 버전2) · 작은 묶음 시험은 코스튬 없는 표로(자유 칸 수를 보는 시험이 아니다) · 피카츄 코스튬 지시문 · 할로윈은 보통 옷 줄

## 2026-10-31 · claude · 그림 저장소4(pkm-atelier-img-4) 열기 · img-3 닫기
- tools/register-images.py · lib/img.js · .github/workflows/register-images.yml · .gitignore — 넷째 그림 저장소 pkm-atelier-img-4(where 3)를 열린 저장소로. img-3 은 사이트 약 938MB(썸네일 워크플로의 900MB 경고)라 닫는다(교체만)
- tools/image-runner.py — 저장소 목록(IMAGE_REPOS)에 img-4, 저장소 묶음을 목록 차례대로 만든다(shard_stores) — 올릴 곳(upload_base)은 목록 끝
- tools/casual-ledger.py · tools/casual-plan.cjs · tools/face-design.py — 그림 저장소 넷을 읽는다(장부·예약·러너 상태는 img-2 에 그대로)
- IMAGE_RULES.md · AGENTS.md · docs/IMAGE_AUTOMATION.md · README.md · rust/README.md — 저장소 표·올리는 곳·잇는 링크(img-4). 다음 저장소를 붙일 때 고칠 목록을 4절에 다 적었다
- tests/image-runner-external.py — 넷째 저장소 자리
- pkm-atelier-img-4 — 뼈대(README · .nojekyll · 썸네일 워크플로 · img/ · records/). 공방 모음 도트 공방도 pkm 그림 주소 차례 끝에 img-4, 새 도트는 img-4 sprites/ 로

## 2026-10-30 · claude · 일상컷 소품 고르게 — game 의 새 소품 · 마실 것 한 장
- data/casual-tree-v2.json — game 버전2 표를 다시 받아(소품 104 → 115 · 동작 138 → 153): 농구공 · 비치볼 · 토트백 · 선글라스 · 종이 지도 · 스케이트보드 · 불꽃 막대 · 풍선 · 레코드판 · 편지 · 챙 넓은 모자, 헤드폰은 직업 현장 소품과 합쳐 장소를 넓혔다, 몇 곳에만 되던 소품의 장소도 넓혔다
- lib/casual-plan.js — 버전2 계획기가 소품 단위로도 센다(동작만 세면 잔 동작 넷이 돌아가며 나왔다), 마실 것(잔 · 칵테일 잔 · 물병 · 찻주전자)은 한 무리로 세고 한 캐릭터 세 장에 한 장까지
- tests/casual-plan-v2.cjs — 마실 것 한 장 · 서른 명에 소품 열 가지 넘게, 한 소품이 넷 또는 4분의 1을 넘지 않게
- 사용자 「기본 소품이 컵 밖에 없다」 — game 계획기 1,050컷에서 소품 든 컷의 15% 가 잔이었다(game PATCH 같은 날)

## 2026-10-30 · claude · 늘 빨갛던 시험 여섯을 고침(전체 72 통과)
- tests/lane-sim.cjs · tests/gwent-sim.cjs — 「진짜 풀엔 아직 잠긴 세대 · 챔피언이 있다」 는 그림이 다 올라와 거짓이 됐다 → 한 세대 그림을 뺀 풀로 잠김 · n장 더를 본다(real 의 셈 자리 __pool 은 안 옮긴다 — 옮기면 뺀 것이 안 먹는다)
- tests/dex-layout.cjs — 옛 개방 그림 칸을 img.json 맨 앞 카드로 박았다 → 옛 그림(폼 없는 overdrive)이 있는 카드를 찾아 쓴다
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — build 뒤 등록된 72종 registered · 머리 잠금 다시(tools/face-design.py build · render). 미등록 셋(맘복치 · 약어리 · 돌핀맨)은 잠금이 늘어 머리 몫을 다시 나눠 머리가 바뀌었다
- tools/face-design.py · tests/face-design.cjs — registered 는 한쪽만 본다(그림은 날마다 올라와 build 전까지 늦을 수 있다 — 등록 안 된 종이 registered 면 틀림) · 일상 FACE/HAIR 없음 검사를 트리 길 · 버전2 장면으로(옛 갈래 cat 은 없어졌다)
- tests/browser-harness.cjs — 체형 · 머리 미리보기를 img/figure-previews 에 안 옮겼으면 옆 atelier 체크아웃의 assets/figures 에서 읽는다(prompt-controls 가 30초 기다리다 죽었다) · AGENTS.md — 준비물 줄
- appearance-extractor 는 코드가 아니라 준비물 — tools/appearance-requirements.txt 를 깔면 통과(AGENTS 에 이미 적혀 있다)

## 2026-10-30 · claude · 일상컷 표정 「윙크」
- lib/prompt-spec.js — 표정 선택지와 문장에 윙크(game 에서 — 버전2 표엔 문장만 와 있고 선택지가 없어 생성기 · 랜덤 · 계획기가 못 골랐다) · prompt.html — prompt-spec v=wink
- lib/casual-plan.js — 계획기 표정 묶음(평상 · 매력)에 윙크

## 2026-10-30 · claude · 일상컷 트리 버전2 옮기기 6단계 — 계획기 기본을 버전2 로
- tools/casual-plan.cjs — 기본이 버전2(예전 길은 --v1), 그 버전에 없는 --avoid 칸이면 멈춘다
- data/casual-tree.json — game 의 의상 여덟 벌(터틀넥+퀼팅 조끼 · 플리스+조거 · 스키 · 턱시도+캐미솔 · 제빵사 · 플로리스트 · 정비 점프수트 · 90년대 윈드브레이커) · data/casual-tree-v2.json — 그 옷 칸(의상 특징 · 날씨) 되살림
- lib/casual-plan.js — 버전1 계획기가 한 컷의 프레이밍을 앞 두 컷이 다 가져가면 멈추던 것 → 마지막 단계에서 자기 컷 값도 풀고 장부 check 에 맡긴다
- IMAGE_RULES.md 3절 · docs/IMAGE_AUTOMATION.md · AGENTS.md — 버전2 칸 읽는 법 · 설정 키 · 기록 칸 · --avoid 칸 · docs/CASUAL_TREE_V2.md — 7-5 둘째 시범(파이리) · 7-6 결과
- tests/casual-plan.cjs — 버전1 은 --v1, 실제 장부에서 기본(버전2) · --v1 둘 다, 버전2 에 없는 --avoid 칸
- 허브(polos0117.github.io) — 버전2 계획 주소는 pkm 생성기로 넘긴다(4f9ee54)

## 2026-10-30 · claude · 일상컷 트리 버전2 옮기기 5단계 — 이상해씨 시범
- docs/CASUAL_TREE_V2.md — 7-5 결과: 옛 시트 이상해씨의 빈 자리 casual2·3 을 계획기 --v2 로(세 장 그려 둘을 골랐다, 한 장은 안전 필터에 막혀 다시 정함), 시범이 찾은 계획기 문제 셋과 남은 것
- 그림 · 기록은 pkm-atelier-img-3(`records/bulbasaur-20261030/`)

## 2026-10-30 · claude · 일상컷 계획기 버전2 — 예약 칸 · 새 장소 묶음 고침(이상해씨 시범에서)
- tools/casual-ledger.py — reserve 가 버전2 컷의 칸(treeV · 몸 자세 · 몸 · 머리 · 손 · 동작 …)을 버리고 버전1 칸만 적었다 → 버전2 컷은 버전2 칸 전부를 적는다. 그 예약에서 --keep 이 몸+머리를 못 읽어 「orient 가 달라야」 로 걸렸다
- lib/casual-plan.js — 장소 묶음 셈(groupOf)이 버전2 표의 새 장소 여덟을 몰라 장부 check 와 덜 쓴 묶음을 다르게 셌다(버전2 예약이 쌓이면 버전1 계획기가 계획을 못 냈다) → 두 계획기 모두 tree2 의 extra_places 를 같은 묶음으로 센다
- tools/casual-plan.cjs — 한 씨앗에서 계획기가 짝을 못 찾아 멈추면 다음 씨앗으로(장부 check 에 걸린 것과 같게 — 전엔 계획기 전체가 끝났다)
- tests/casual-plan-v2.cjs — 예약 칸 왕복 · 두 컷을 두고 다시 정하기 · 버전2 컷이 쌓인 장부 위 버전1 계획기 · tests/casual-plan.cjs — 실제 장부의 버전2 컷은 act 대신 짓

## 2026-10-30 · claude · 일상컷 트리 버전2 옮기기 4단계 — 계획기 --v2 · 장부
- lib/casual-plan.js — planV2(몸 쪽을 버전2 모듈로 — 자세 추천 + 뽑은 장면, 소품 동작, 프레이밍 · 몸+머리 · 추천 서로 다르게), 버전2 컷의 비교 열쇠(짓 · 몸+머리 · 추천), 생성기 주소 버전2, 생김새 색인 길 몰림
- tools/casual-plan.cjs — --v2, 버전2 컷 보이기, 색인 묶음에 버전2 새 장소 · tools/casual-ledger.py — 버전2 컷 읽기 · 같은 비교 열쇠 · 버전2 칸 검사, 버전2 새 장소
- lib/prompt-state.js — 버전2 계획기 주소(treeV 2)는 버전2 장면으로 잠근다, 버전1 주소는 그대로
- tests/casual-plan-v2.cjs — 새 시험 · AGENTS.md — 검사 목록 · docs/CASUAL_TREE_V2.md — 7-4 결과
- 계획기 기본 · gpt 자동화는 아직 버전1(--v2 를 줄 때만 버전2)

## 2026-10-30 · claude · 일상컷 트리 버전2 옮기기 3단계 — 생성기 화면 · 지시문 묶음
- lib/prompt-ui.js — 일상 갈래 버전2 칸(game 생성기에서, 역할 · 동료 · 안 쓰는 값은 pkm 몫), 맞지 않는 칸이면 복사 막기 · 손 말 경고, 버전1 기록 표 · 버전2로 다시 고르기. 새 장면은 버전2, 계획기 주소는 버전1 그대로
- lib/prompt-state.js — v2(C2 · tree2)를 주면 새 장면 · 버전2 기록은 버전2, plannedV2(버전2 계획 컷 잠그기), 계획기 값(버전1)은 버전1 빈 장면 위에 · lib/prompt-random.js — 버전2 장면 랜덤
- lib/prompt-spec.js — CASUAL_HAND_WORDS · lib/words.js — 버전2 말(game 에서) + 까닭 required · companion, 역할 · prompt.html — casual-tree-v2.js 를 읽는다, v=v2a
- tools/prompt-pack.cjs — 버전2 계획 컷(treeV 2)은 버전2 로 잠그고 짓는다, 그 컷엔 camera 글 없음, 안내 · 차례표 버전2. 버전1 컷은 그대로
- tests/prompt-screen.cjs · tests/prompt-pack.cjs — 버전2 몫 · docs/CASUAL_TREE_V2.md — 7-3 결과

## 2026-10-30 · claude · 일상컷 트리 버전2 옮기기 2단계 — 지시문
- lib/prompt-anthro.js — treeV 2 장면 + 버전2 표면 버전2 줄(POSTURE · SUPPORT · COMPOSITION · 렌즈 자동 · 손 둘 · PROP · LEGS · GAZE · 시선 말을 뗀 표정), pkm 몫 Role(직업 역할 동작) · Companion(동료 묶음) 줄, 첫 등장의 해 · 포켓몬 세계 · 동료 한 마리 줄은 그대로. 버전1 기록은 버전1 지시문
- lib/prompt-spec.js — 버전2 줄 열하나 · prompt.html — prompt-spec · prompt-anthro v=tree2a
- tests/prompt-casual-v2.cjs — 새 시험(가장 긴 것 805 낱말, 상한 1200) · AGENTS.md — 검사 목록 · docs/CASUAL_TREE_V2.md — 7-2 결과
- 화면 · 지시문 묶음 · 자동화는 아직 버전1(3단계부터)

## 2026-10-30 · claude · 일상컷 트리 버전2 옮기기 1단계 — 공용 모듈 · pkm 표 · 검사
- lib/casual-tree-v2.js · tools/casual-tree-v2.py — game-atelier 원본을 그대로 복사(같은 파일). pkm 칸(banned · not_required · companion · 동작 places · role)을 읽는 규칙을 game 에서 더했다
- data/casual-tree-v2.json — 새 표: pkm 51곳 받침, 직업 현장 역할 동작 63, 동료 쓰다듬기 · 동료 동작 다섯, 나무열매 · 요리 · 몬스터볼 동작, 몸 뒤 안 씀, 동료 묶음 가슴 위 · 클로즈업 안 씀, 추천 53
- tests/casual-tree-v2.cjs · tests/casual-tree-v2.py — 새 시험 · AGENTS.md — 검사 목록 · 공용 모듈 줄 · docs/CASUAL_TREE_V2.md — 7-1 결과
- 생성기 · 계획기 · 장부 · 자동화는 아직 버전1 그대로(2단계부터). game 의 새 의상 여덟 벌은 버전1 표에 넣으면 버전1 계획기 시험이 길을 못 찾아 4단계로 미뤘다

## 2026-10-30 · claude · 일상컷 트리 버전2 옮기기 계획
- docs/CASUAL_TREE_V2.md — game-atelier 의 버전2 를 pkm 으로 옮기는 계획(사용자). 공용 모듈 · pkm 표 · 지시문 · 화면 · 계획기 · 장부 · 시범 여섯 단계. 시범이 끝날 때까지 계획기 기본과 gpt 자동화는 버전1 그대로




## 2026-10-29 · claude · 헤엄치기 문장·컷
- data/casual-tree.json — 하는 일 swim 의 en 「swimming through the water mid-stroke」 → 「swimming breaststroke, her head and shoulders above the water」, not_frames 에 three_quarter 를 더했다. game 리니지 일상4 가 두 번 다 물속에 앉아 기댔다 — 무릎까지 담는 3/4 컷이 수평으로 누운 헤엄과 부딪혀 몸을 세웠다

## 2026-10-29 · claude · 하는 일 「화장대 앞 치장」 문장을 동작 하나로
- data/casual-tree.json — makeup 의 en 「putting on earrings and makeup」 → 「fastening one earring」(game 워크래프트 III 일상4 에서 팔이 가슴 사이로 튀어나왔다 — 두 동작이라 두 손이 다 얼굴로)

## 2026-10-29 · claude · 지시문 묶음 — 일상 안내에 고른 길의 트리 문장
- tools/prompt-pack.cjs — settings.json 일상 컷의 `guide.tree` 에 고른 길의 트리 문장(시대·장소·하는 일·의상 계열·옷의 한글 이름·영어 문장, 장소 묶음·자세 계열·의상 안내)을, INDEX.md 에 컷마다 「고른 길」 표를 더했다(사용자 「일상컷 트리표도 같이 제공하는거야?」 — 장면·옷 칸을 길 문장과 나란히 읽어 써야 하는데 열쇠만 보였다).
- tests/prompt-pack.cjs — 안내의 트리 문장 = 트리 표 = 지시문의 Place·Activity 줄. IMAGE_RULES.md — 3절 「지시문 묶음」 의 guide 설명.

## 2026-10-29 · claude · 지시문 묶음 — 브라우저 대신 파일로 생성기 지시문·저장값
- tools/prompt-pack.cjs — 새 도구(사용자 「브라우저에서 하라고 시켰는데 파일로 정리해서 읽게 하는게 더 좋을거 같아」). `init <카드> --dir --plan` 이 고칠 칸만 있는 settings.json 을, `build --dir` 가 아홉 자리(IMAGE_RULES 3절 표 — 출력·인물 기준·장갑 폼·폭주 기준·첨부는 도구가 정한다)의 `<자리>-prompt.txt` · `<자리>-ui.json`(생성기 저장값 꼴) · INDEX.md(차례·첨부·올릴 파일·sha256)를 쓴다. 일상 선택값은 계획 파일에서만(계획기 주소와 같은 길), 직접 입력엔 사유가 있어야, 틀린 칸이 있으면 아무것도 안 쓰고 1.
- lib/prompt-state.js — 새 공용 모듈. 생성기 화면의 저장값 꼴·바로잡기(normalize)·계획기 값 받기(planned)·조립부 입력을 lib/prompt-ui.js 에서 떼어 냈다 — 화면과 도구가 같은 코드라 같은 글이 나온다. prompt.html prompt-state v=1 · prompt-ui v=state1. tests/prompt-dom-harness.cjs 도 싣는다.
- lib/prompt-ui.js — 위 모듈을 쓴다(동작은 그대로 — prompt·casual 검사 그대로 통과).
- tests/prompt-pack.cjs · tests/prompt-pack-screen.cjs — 도구(node)와, 묶음 저장값을 실제 생성기 화면에 넣으면 아홉 자리 지시문이 글자 하나 다르지 않은지(브라우저).
- IMAGE_RULES.md — 3절 「지시문 묶음」 을 새로 두고, 2절 파일 표·「그 밖의 원칙」(실제 UI → 묶음 칸, 묶음 지시문을 손으로 고쳐 내지 않는다)·일상컷 차례 3·기록 4를 묶음으로. docs/IMAGE_AUTOMATION.md — 생성 절차와 intent 예를 묶음 파일로, 브라우저는 검사에만. tools/casual-plan.cjs — 끝에 묶음 안내 한 줄. tools/image-runner.py — UI 출처 주석. AGENTS.md — 검사 둘.

## 2026-10-29 · claude · 일상컷 계획기 — 허브 통합 생성기 주소도 찍는다
- tools/casual-plan.cjs — 컷마다 생성기 주소 밑에 `허브 https://polos0117.github.io/prompt.html?a=pkm&mech=…&casual=…` 한 줄(사용자 「일상컷 계획 불러오기도 허브에 넣어줘」). 허브가 같은 꼴을 받아 값을 채우고 계획 칸은 랜덤이 안 바꾼다 — 지시문은 옛 생성기와 같다(허브 tests/prompt-screen.cjs).
- IMAGE_RULES.md — 3절 계획기 차례 3에 허브 주소로 열어도 된다는 한 줄.

## 2026-10-29 · claude · 일상컷 트리 모듈 — 해방 까닭(why·unlocked)
- lib/casual-tree.js — game 원본 다시 복사: 허브 통합 생성기(polos0117.github.io/prompt.html)의 「해방」 몫 `why`(트리 밖 값의 까닭 code, 안이면 null — 안 쓰는 값은 `banned` 가 먼저)와 `unlocked`(장면의 `unlocked` 칸은 repair 가 고치지 않는다). prompt.html casual-tree v=tree2.
- tests/casual-tree.cjs — 트리 안 값은 까닭이 없고, 다른 시대 장소·없는 값·계열 밖 자세엔 까닭이 붙고, 해방한 자세는 고치기에도 남는지 · 등 돌림은 「안 쓴다」(banned).

## 2026-10-29 · claude · 일상컷 트리(B안) — 갈래·예시 대신 시대 → 장소 → 하는 일 → 의상 → 구도, 장부는 두 열쇠
- data/casual-tree.json — 새 트리 표(game-atelier 트리를 바탕으로, 빌드는 세션 스크립트). 시대 넷: 지금 · 첫 등장 무렵(세대의 해 gen_years — 1세대 1996 … 9세대 2022, 사용자 「과거는 그렇게」) · 포켓몬 세계 안 · 무대·환상. pkm 몫 장소 묶음: 포켓몬 세계(포켓몬센터·콘테스트장·스타디움 …) · 포켓몬 직업 현장(예전 직업컷 61개가 하는 일 하나씩, 직업복 계열 — 기존 트레이너·관장·포켓몬센터 옷을 베끼지 않게) · 동료 포켓몬과 함께(companion — 예전 파트너 돌봄, 가슴 위·클로즈업 없음) · 나무열매·요리. 게임 몫(개발실·방송·PC방 …)은 뺐다. 필수 갈래는 pkm 규칙 그대로 의상 계열 역할극·수영복·란제리풍·레트로(세계 안 규칙 없음, 사용자 「필수 갈래는 pkm 규칙 유지」). 안 쓰는 값(banned: back·back_to_camera·walking_away·detail)과 얼굴 클로즈업 조건(frame_rules.face_close — 필수 갈래 컷엔 안 쓰고 얼굴이 카메라 쪽인 방향만)을 표에 적었다. 예전 갈래·예시 531개는 추천 조합 340·예전 기록 변환표 500으로(빠진 것 0). 활동 자세(박수·쌍안경·따르기 …)·눕기 자세·동료 자세(쓰다듬기·간식 내밀기 — companion)를 자세 계열에 넣었다.
- lib/casual-tree.js · tools/casual-tree.py — game 원본 복사(규칙 칸 넷을 더했다: banned · not_required · companion 자세 · gen_years). tests/casual-tree.cjs · casual-tree.py 새로(pkm 몫까지).
- lib/prompt-spec.js · prompt-anthro.js · prompt-lifestyle.js — 예전 표(CATS·EXAMPLE_MAP·EXAMPLE_DETAIL·EX_NOTE·CAT_KO·RANDOM_POOL·TRAD_EX)를 지우고 일상컷을 트리 길로 짓는다(casualDetails). game 차례 — FRAME 밑에 CROP(가까운 컷)·시대 줄(ERA 「그 포켓몬이 처음 나온 해」 · WORLD 포켓몬 세계 · SETTING)·SCENE, 그 뒤에 옷·각도 줄. 가까운 컷 옷 줄·노출 풀이, 직업복·전통 의상 Outfit note, 동료 묶음이면 동료 줄. ANGLE·손·고정값은 그대로. 쉿·엄지 척 자세. 예전 저장값의 갈래·예시는 변환표로 옮긴다.
- lib/prompt-ui.js · prompt-random.js · prompt.html · lib/words.js — 갈래·예시 메뉴 대신 트리 단계(추천 조합 → 시대 → 장소 → 하는 일 → 의상 계열 → 옷), 자세·방향은 하는 일 안에서, 안 쓰는 값은 메뉴에 없고, 표정은 맨 끝. 고정값(strong·bold·2:3)은 처음부터 잠근다(game 과 같게). 랜덤은 트리 차례 — 잠근 칸이 살아남는 값만 뽑는다(시대를 뽑았는데 잠근 장소가 그 시대에 없으면 다른 시대). 버전 꼬리표 tree1.
- lib/casual-plan.js · tools/casual-plan.cjs — 계획기가 트리 길을 고른다. 장부 규칙은 그대로 옮겼다: 같은 예시 → 같은 장소·하는 일(10명), 안 쓴 예시가 남은 갈래 → 안 쓴 길이 남은 장소 묶음, 덜 쓴 갈래 → 덜 쓴 장소 묶음, 작은 갈래 한 바퀴 → 작은 묶음 한 바퀴, 세 장은 서로 다른 묶음. 옷 종류(garments)는 고른 옷 문장에서, 드러내는 방식·장면 칸 첫머리는 그대로. 자세는 트리 규칙 위에 하는 일 문장 규칙(예전 예시 문장 규칙). 시대는 덜 쓴 것을 무게(지금 5 · 포켓몬 세계 3 · 첫 등장 2 · 환상 1)로, 옛 칸은 시대 셈에서 뺀다. 종목 전용 옷은 그 하는 일에서만. 생김새 몰림은 path:<장소>/<하는 일>·group:<묶음> 으로(Rust 색인은 그대로). 생성기 주소는 트리 칸(예전 주소의 갈래·예시도 받는다).
- tools/casual-ledger.py — 두 열쇠: 옛 칸(갈래/예시)은 읽을 때 트리 변환표로 길을 붙인다(장부 파일은 그대로). check 는 같은 장소·하는 일·작은 묶음 한 바퀴·덜 쓴 묶음·세 장 다른 묶음·트리 위의 길(시대·장소·하는 일·옷)·안 쓰는 값·얼굴 클로즈업 조건을 본다. 기록·예약은 길 칸(era·place·act·ofam·item)을 적고 도장에 들어간다. 필수 갈래는 의상 계열(옛 칸은 갈래 이름으로도).
- tests — prompt-casual · prompt-casual-dom · prompt-random · prompt-random-dom · casual-plan · casual-plan-screen · casual-ledger 를 트리 기준으로 다시 썼고, prompt-engine · prompt-action · prompt-appearance · source-appearance · styles · prompt-screen 은 트리 표를 넘기게. 모의 검사: 옛 장부 158명을 차례로 새 계획기로 다시 짜면 막힘 0 · 다시 정한 횟수 0 · 474컷에 길 405가지(같은 길 많아야 3번) · 묶음 16개 12~41컷.
- IMAGE_RULES.md 3절 · AGENTS.md — 일상컷을 트리 기준으로(필수 갈래 표에 의상 계열 키, 장면 설정 순서 2를 시대 → 장소 → 하는 일 → 의상 → 옷으로, --avoid 칸 act·place·item·group·ofam, 기록 칸). image-runner 는 예시 열쇠를 안 써서 그대로.

## 2026-10-29 · claude · 일상컷 옷 — 첨부 그림의 색·무늬를 따라가지 않게, 포켓몬은 장신구·주변 사물로
- lib/prompt-spec.js · prompt.html — game 일상컷 옷이 첨부 그림을 따라 비슷비슷하던 것과 같은 문구가 여기도 있었다(사용자 「book 이랑 pkm 도 같이」). OUTPUT 은 포켓몬을 장신구·주변 사물로만(옷의 색·무늬·재단엔 넣지 않는다, 장갑·종족 옷은 여전히 안 된다), WARDROBE 는 첨부 그림의 색·무늬·장식을 옷에 옮기지 말라, 원본 반영 축(source_influence)은 subtle 장신구 하나 / balanced 장신구 하나와 주변 사물 하나 / strong 장신구·소품 몇 가지(옷은 늘 그 장면의 옷). prompt-spec v=outfit1.
- tests/prompt-casual.cjs — 옷에 포켓몬 색·무늬를 넣으라는 말이 없고, 원본 반영 세 값이 장신구·사물을 말한다.
- tests/prompt-engine.cjs — 일상컷 길이 한도 420 → 470. 2026-10-28 FRAME 줄 커밋(1f70429)이 439낱말로 넘겨 이 검사를 깨뜨린 채 올라갔다(그때 놓쳤다). 이번 옷 문구로 455.
- IMAGE_RULES.md 일상컷 — 「원본 색·작은 장신구」·「장신구·무늬·색으로」·「다른 컷은 색·무늬로」를 장신구·주변 사물로.

## 2026-10-29 · gpt · 라우드본 생성 외형 자료 보완
- data/source-appearance.json — 라우드본의 붉은 비늘·흰 기하 무늬·불꽃 화관을 확인해 신규 경장 의상 모티프로 반영.

## 2026-10-29 · gpt · 악뜨거 생성 외형 자료 보완
- data/source-appearance.json — 악뜨거의 누락된 붉은 몸색·노란 비늘·불꽃 둥지와 알 모티프를 원작 설명으로 확인해 신규 경장 프롬프트에 반영.

## 2026-10-28 · claude · 도트 재생기 복사 — 머리말(여섯 공방)
- lib/sprite-actor.js — 공방 모음 원본 복사. 머리말만 바뀜(게임 공방이 여섯째로 붙어 「여섯 공방 저장소」) — 동작 그대로라 캐시 꼬리표는 안 올림

## 2026-10-28 · claude · 도트 둘 더 — 리자몽·블래키 4K
- data/sprites.json — charizard(리자몽)·umbreon(블래키) 인물 칸(base 는 열린 pkm-atelier-img-3). 사용자 「삼국지는 빼고 공방별로 둘씩 더」 — 포켓몬 그림 중 내가 고른 둘(light 폼 그림이 정본). book 공방의 4K 길(2160×3840 원본 격자 그대로 · 칸 192×256 · dot 0.5)로 뽑아 pkm-atelier-img-3 의 sprites/<id>/ 에 올렸다(원본 gen1, 기록 records/sprites/<id>/*_4k.json). 연구소 바닥·캡슐·도감 상세에 저절로 선다

## 2026-10-28 · claude · 일상컷 화면비 — FRAME 줄을 늘 싣기
- lib/prompt-spec.js · lib/prompt-anthro.js — 일상컷 지시문에 화면비가 빠졌다. 2:3 이 아닐 때만 "Aspect ratio" 를 실어 기본 2:3 에서는 비율 말이 하나도 없었다(사용자, game 에서 먼저 찾음). 일상컷은 이제 OUTPUT 바로 뒤에 FRAME 줄(2:3 이면 "a vertical 2:3 (1024×1536)")을 늘 싣고, SCENE 에는 겹쳐 싣지 않는다. 액션은 그대로(card 줄이 2:3 을 말한다).
- IMAGE_RULES.md 일상컷 1절 — 비율 줄이 이제 프롬프트에 들어간다. camera 칸에 비율 문장을 손으로 넣던 방법은 뺐다.
- prompt.html — prompt-spec·prompt-anthro v=frame1.
- tests/prompt-casual.cjs — 기본 2:3 과 다른 비율 넷의 FRAME 줄, SCENE 에 겹치지 않음, 액션은 예전 규칙.

## 2026-10-28 · claude · 도트 재생기 복사 — floor 가 카드마다 한 명
- lib/sprite-actor.js — 공방 모음 원본 복사(같은 카드의 다른 도트가 있어도 바닥엔 하나만 — 여기 자료엔 아직 그런 쌍이 없다). index·dex.html 의 ?v=4

## 2026-10-28 · claude · 도트 재생기 v3 복사
- lib/sprite-actor.js — 공방 모음 원본 v3 그대로(인물 칸의 dot — 4K 인물을 같은 화면 크기로). index·dex.html 의 ?v=3

## 2026-10-27 · claude · 종별 머리 설계 — 여성 머리 여섯 더하기, 섀기를 여성 머리로, 남성 머리 배정은 되돌림
- lib/prompt-spec.js — 생성기 헤어스타일에 여성 머리 여섯을 더했다: 아프로 · 아프로 퍼프 · 박스 브레이드 · 콘로 · 피시테일 땋기 · 비치 웨이브(라벨·설명·견본 그림 수치). 아프로·브레이드 계열이 표에 없었다(사용자). 섀기는 남성 표시에서 빼 여성 머리로도 쓴다. 다른 남성 표시 머리(버즈컷·크루컷·페이드·옆가르마·넘긴 머리·멀릿·맨번)는 그대로 여성 인물에 배정하지 않는다 — 바로 앞 커밋(304d79a)의 드문 몫 배정은 사용자가 원한 것이 아니어서 되돌렸다. prompt.html 판 `hair2`.
- tools/face-design.py — 새 머리의 묶음·길이·앞머리·공들임 값과 원작 단서(둥글고 폭신한 몸·구름 → 아프로·퍼프, 촉수·덩굴 → 박스 브레이드, 줄무늬·마디·격투 → 콘로, 물고기·지느러미 → 피시테일, 물결·물 타입 → 비치 웨이브, 헝클어진 털·갈기 → 섀기). 적게 쓰인 헤어스타일 채우기 — 8종에 못 미치는 머리는 원작 단서가 맞는 종을 미리 골라 앞서 정한 머리보다 세게 당긴다(계열 잇기에 맞는 종만, 한 종에 하나, 다른 세션이 지금 만드는 종은 빼고). 이게 없으면 앞서 정한 머리를 지키는 가산점 때문에 새 머리가 한 번도 안 나왔다.
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 다시 build·render. ①이 아직 없는 52종의 머리가 바뀌었다(아프로·퍼프·박스 브레이드·콘로·비치 웨이브·섀기 각 8, 피시테일 6, 젖은 듯 넘긴 머리·뒤로 붙인 머리 채움). 확정 그림 580종은 그대로. 여성 헤어스타일 전부가 배정된다.
- tests/face-design.cjs — 여성 헤어스타일은 모두 한 번 이상 배정, 새 머리 여섯·섀기는 여성 머리. 앵커 예산 440 → 460(BODY 줄).

## 2026-10-27 · claude · 종별 머리 설계 — 드문 헤어스타일도 배정
- tools/face-design.py — 생성기가 남성 쪽으로 표시한 헤어스타일 여덟(버즈컷·크루컷·페이드·옆가르마·넘긴 머리·섀기·멀릿·맨번)을 여성 인물 머리 고르기에서 아예 빼 두어, 다섯은 한 번도 배정되지 않았다(사용자). 드문 몫(0.6% = 6종)까지 배정한다. 묶음(짧은 컷·곧은 결·층 낸 컷·올림머리)·길이·앞머리·공들임 값을 정하고, 원작 단서(강철·바위 판 → 버즈·크루컷, 격투 → 크루컷·맨번·페이드, 볏·날개 → 넘긴 머리, 갈기·헝클어진 털 → 멀릿·섀기, 노말·에스퍼 → 옆가르마)를 더했다. 헤어스타일마다 단서 점수가 가장 높은 종을 몫만큼 미리 고르되 계열 잇기에 맞는 종만, 한 종에 하나만, 다른 세션이 지금 만드는(살아 있는 일상컷 예약) 종은 빼고, 그 자리만 앞서 정한 머리보다 세게 당긴다. 확정한 그림(잠금 580)은 그대로.
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 다시 build·render. 바뀐 것은 아직 ①이 없는 32종의 머리뿐(버즈컷 6 · 크루컷 6 · 넘긴 머리 6 · 섀기 6 · 멀릿 6 · 옆가르마 5 · 맨번 3 · 페이드 1 — 확정 그림 몫 포함). 생성기의 헤어스타일 41가지가 모두 배정된다. 등록 표시(registered)도 img.json 에 맞춰졌다.
- tests/face-design.cjs — 남성 표시 머리는 드문 몫으로만, 헤어스타일마다 한 번 이상 배정, 드문 머리 상한. 앵커 예산 440 → 460(BODY 줄).

## 2026-10-27 · claude · 가벼운 조깅 — 자세에서 빼고 액티브 갈래 예시로
- lib/prompt-spec.js — 자세 「가벼운 조깅」(small_jog)을 뺐다. 자세로 고르면 어느 갈래에서든 옷까지 조깅복으로 바뀌었다(사용자). 대신 일상 갈래 「액티브 / 무브먼트 패션」에 예시 「가벼운 아침 조깅」(light_jog — 공원 길을 러닝웨어 차림으로 가볍게 뛴다)을 더했다. 조깅복은 그 갈래에서만 나온다. 옛 기록의 small_jog 값은 그대로 둔다(읽기만 한다). prompt.html 판 올림.
- lib/casual-plan.js · tests/casual-plan.cjs — 자세 묶음(움직임·선 자세·달리기·예시 동작)에서 조깅을 뺐다. 조깅 예시에는 움직이는 자세(mid_stride·mid_action·turning_back)만 붙는다 — 안 막으면 팔짱 끼기가 붙었다. prompt.html 판 plan `plan8`.

## 2026-10-27 · claude · 가벼운 조깅 자세 — 옷차림은 그대로
- lib/prompt-spec.js — 자세 「가벼운 조깅」 영어 문장 "Jog lightly with compact arm movement and a believable running step." 이 의상까지 조깅복으로 바꿨다(사용자). "Move at a light, quick jog … ; her outfit stays exactly as described." 로 — 금지어 대신 옷은 고른 그대로라고 적는다. 한국어 설명도 맞췄다. 걷기·스트레칭·댄스 스텝 문장에는 운동복을 부르는 말이 없어 그대로. prompt.html 판 올림.

## 2026-10-27 · claude · 생성 프롬프트 — 몸 개수 줄, 손 줄은 짧은 긍정형, 일상컷 손 규칙
- lib/prompt-spec.js · lib/prompt-anthro.js — 폼·이어가기·개방·일상컷 모두에 BODY 줄(머리 하나·팔 둘·다리 둘, 제 관절에 붙고 사람처럼 굽음, 손·발은 자세·쥔 것·화면에 가려져도 된다)을 더했다. 그림 저장소의 팔·다리·손 고침 커밋이 10-21 부터 늘었고(최근 일주일 31개 중 30개가 일상컷 — 팔 셋·다리 하나 더·등 뒤로 뻗은 팔·쥔 손) 건담 생성기의 "two arms, two legs" 개수 줄은 10-02 간결화 때 빠졌다. 손가락 개수는 적지 않는다 — 쥐거나 가려져야 할 구도에서도 다섯을 다 보이려 한다.
- 같은 곳 — HANDS 줄을 "natural human hands." 로 줄였다. 10-06·10-18 의 "엄지 하나와 손가락 넷, 엄지는 안쪽, 합쳐지거나 겹치거나 뒤집히거나 더 생기지 않게" 는 금지를 늘어놓아 손에 주의를 끌었다(10-02 간결화 때 금지를 쌓을수록 그것을 보여 주려 했던 것과 같은 일). 손 기본 자세·장갑·개방의 손 줄에서도 금지어를 뺐다.
- 같은 곳 — 일상컷에 HAND TASK 줄(자세·장면대로 움직이고 쉬는 손은 편하게, 가려져도 되며 모든 손·손가락을 억지로 보이지 않는다 — 사용자 문장).
- tests/prompt-engine.cjs — 새 줄이 들어가는지, 손 줄에 손가락 개수·금지어가 없는지, HAND TASK 가 고른 자세를 덮지 않는지. 낱말 예산 앵커 400 · 이어가기 330 · 개방 260 · 일상 420 · 1025종 420. prompt.html 판 `body1`.

## 2026-10-27 · claude · 썸네일 — 깨진 그림 하나에 전체가 멈추지 않게
- tools/make-thumbs.py — 열리지 않는 원본은 건너뛰고 나머지 썸네일을 다 만든 뒤 2 로 끝난다. Actions 에는 그 파일을 `::error::` 로 적는다. 빼미스로우 중장 개방(`빼미스로우_heavy_overdrive_glossy_promo_f.webp`)이 0바이트로 올라간 뒤(pkm-atelier-img-3 4ea2eba) 도구가 그 파일에서 멈춰, 셋째 그림 저장소의 썸네일 실행 12번(모크나이퍼~누리레느)이 다 실패했다. 다른 캐릭터는 세션마다 손으로 썸네일을 올렸고 빼미스로우 아홉 장만 비어 있었다.
- tests/make-thumbs.py — 멀쩡한 것 둘과 0바이트 하나 — 둘은 만들고 2 로 끝나며 `::error::` 를 적는다. 고치기 전 도구는 그 자리에서 죽었다.
- IMAGE_RULES.md · AGENTS.md — 등록 순서 6 에 `열리지 않는 그림` 단계가 빨갈 때 할 일, 검사 목록에 새 시험.
- 그림 저장소 셋의 .github/workflows/thumbs.yml — 썸네일 단계를 `continue-on-error` 로 두어 되커밋까지 가고, 맨 끝 `열리지 않는 그림` 단계가 실행을 빨갛게 남긴다.
- pkm-atelier-img-3 — 빼미스로우 썸네일 여덟 장을 표준 도구로 만들어 올렸다. 중장 개방은 원본이 없어(만든 세션 임시 폴더에만 있었다) 다시 만들어야 한다 — 바꾸는 것은 사용자가 정한다.

## 2026-10-27 · gpt · 다크라이 일상 3 목 회전 보정
- 그림 저장소 `다크라이_glossy_promo_f_casual3.webp` — 몸통에 비해 과하게 뒤돌아보던 얼굴을 화면 오른쪽 발코니 방향으로 돌려 목·어깨 연결을 자연스럽게 고쳤다. 같은 장면·의상·앉은 자세와 파일명을 유지하고, 기준 경장과 기존 컷을 참조해 부분 수정했다. 원본 해시·제출 프롬프트·육안 검수는 `pkm-atelier-img-3/records/darkrai-20261027-casual3-neckfix/`에 남겼다.

## 2026-10-27 · claude · 일상컷 비교 대상 — 예약은 가장 최근 셋까지
- lib/casual-plan.js · tools/casual-ledger.py — 구도·옷 종류·세 축 비교에 다른 세션 예약을 전부 넣던 것을 가장 최근 셋까지로 줄였다(CMP_RESERVED 3). 생성 전 예약이 일고여덟만 쌓여도 SOURCE 영향도 구성(세 장이 다 같지 않은 것 일곱 가지)과 옷 종류 스물넷이 다 막혀 씨앗을 40번 바꿔도 계획이 안 나왔다(2026-10-27 옛 그림 저장소로 크레세리아를 정할 때 예약 26명이 그랬다). 장면 예시 비교는 예시가 470여 개라 막히지 않아 예약 전부를 그대로 본다. 계획기와 check 가 같은 창을 본다. prompt.html 판 plan `plan7`.
- tests/casual-ledger.py — 예약 다섯 가운데 가장 오래된 것과 SOURCE 구성이 같으면 통과, 가장 최근 것과 같으면 걸린다. 가장 오래된 예약의 장면 예시는 그대로 걸린다.
- tests/casual-plan.cjs — 예약 열 명이 SOURCE 구성 일곱 가지·옷 종류를 다 써도 계획이 check 를 통과한다(고치기 전에는 40번 다 걸렸다).
- IMAGE_RULES.md — 비교 대상 정의를 고쳤다.

## 2026-10-27 · claude · 일상컷 계획기 — 안 쓴 예시가 남은 갈래에 가산점
- lib/casual-plan.js — 필수 갈래가 아닌 자리의 갈래 고르기에, 장부 전체에서 한 번도 안 쓴 예시가 남은 갈래 가산점(FRESH_BONUS 1)을 더했다. 갈래를 최근 10명 기준으로 돌려쓰기만 하니 예시 37개 갈래와 7개 갈래가 같은 횟수씩 차례를 받아, 새로 넣은 갈래·큰 갈래의 예시가 오래 남았다(안 쓴 예시 82개, 69개가 새 갈래 여덟). 지금 장부에서 120명 모의 — 지금 방식은 80명에 11개·120명에 4개 남고, 예시 단위로 쪼개 고르면 80명에 0개지만 파트너 돌봄 0장·일상 기본 3장으로 굶었다. 가산점은 80명에 1개, 옛 갈래도 7~10장. 안 쓴 예시를 다 쓰면 원래 돌려쓰기로 돌아온다. 장부 check 조건은 그대로다. prompt.html 판 plan `plan6`.
- tests/casual-plan.cjs — 필수 아닌 갈래가 모두 덜 쓴 갈래이고 취미 갈래에만 안 쓴 예시가 남으면 그 예시를 고른다(가산점을 0 으로 두면 걸린다).
- IMAGE_RULES.md — 계획기의 갈래 고르기에 가산점을 적었다.

## 2026-10-27 · claude · 일상컷 얼굴 클로즈업 열기
- lib/casual-plan.js · tools/casual-ledger.py — 일상컷에 쓰지 않던 프레이밍에서 얼굴 클로즈업(`face_close`)을 뺐다. 2026-10-13 에 "얼굴이 안 보이는 프레이밍" 으로 손·소품 디테일과 같이 막았는데, 얼굴 클로즈업은 얼굴이 오히려 가장 잘 보인다. 옷·장면이 거의 안 남으니 필수 갈래 컷에는 쓰지 않고, 얼굴이 카메라 쪽인 방향(정면·앞 3/4·측면·어깨 너머·아래·위·앞으로 기울임·시선 아래·시선 돌림·옆얼굴 클로즈업)하고만 짝짓는다 — 계획기와 check 가 같은 조건을 본다. 세 장 프레이밍이 서로 달라 한 캐릭터에 한 장까지. 손·소품 디테일과 등진 방향 셋은 그대로 막는다. prompt.html 판 plan `plan5`.
- IMAGE_RULES.md — 쓰지 않는 값에서 얼굴 클로즈업을 빼고 조건을 적었다.
- tests/casual-ledger.py · tests/casual-plan.cjs — 필수 갈래 컷·몸 방향과 짝지은 얼굴 클로즈업은 걸리고, 지키면 통과한다. 붐비는 장부 시험의 프레이밍 목록에 얼굴 클로즈업을 넣었다.

## 2026-10-26 · claude · 일상컷 갈래 여덟 — 레트로 글래머·서브컬처 패션과 세부 갈래 여섯
- lib/prompt-spec.js — 일상컷 갈래 여덟을 더했다. 큰 갈래 둘은 레트로 글래머(18 — 20년대 플래퍼부터 50년대 핀업·70년대 디스코·80년대 에어로빅·Y2K까지)·서브컬처 패션(17 — 고스·펑크·록·갸루·데코라·사이버고스·그런지·스팀펑크·고딕 로리타·비주얼계 …)이다. 세부 갈래 여섯은 나이트라이프(10)·댄스 무대(12)·스파·온천·사우나(9)·판타지 코스튬(10)·웨딩·브라이덜(10)·레드카펫·갈라(9)다. 갈래마다 영어 지시·한국어 설명, 예시마다 한국어 설명을 달았고 생성기의 선(불투명·가슴과 골반 가림·한 명)은 그대로다. 오늘 넣은 예시 가운데 아직 안 쓴 열 개(50년대 비키니·핀업 란제리·옥상 파티·재즈 바·인어 쇼·발레·카바레 쇼걸·사우나 라운지·뱀파이어·브라이덜 레이스)를 새 갈래로 옮겼다 — 핼러윈 마녀는 pkm 엘레이드 일상2가 이미 써서 역할극에 둔다. 그 전부터 있던 예시는 기록·장부가 「갈래/예시」 짝으로 쥐고 있어 옮기지 않는다. 무작위 갈래 목록(RANDOM_POOL)에도 더했다. prompt.html 판 spec `cats26`·plan `plan4`.
- lib/casual-plan.js · tools/casual-ledger.py — 레트로 글래머를 필수 갈래 후보에 넣었다(역할극·수영복·란제리·레트로 글래머 중 한 장). 새 갈래의 옷 종류(PALETTE)·표정(EXPR_FOR)을 정하고, 스파·웨딩·갈라는 달리기 자세를 안 쓰며, 스파는 눕기 자세를 쓸 수 있다. 장면 예시를 선택지가 적은 컷부터 고른다 — 역할극 컷이 해적 선장(코트)을 먼저 잡자 뒤 와일드카드 컷에 코트 예시만 남아 덮는 겉옷이 두 장이 됐다. 해적 선장 문구의 'corset' 을 'cinched waist' 로 — 옷 종류 셈이 란제리로 읽었다.
- IMAGE_RULES.md — 필수 갈래 표에 레트로 글래머를 더하고 새 갈래·옮긴 예시를 적었다.

## 2026-10-26 · claude · 수영복·역할극·란제리·홈웨어·이브닝 예시 더하기
- lib/prompt-spec.js — 수위 높은 갈래에 예시 33개를 더했다(한국어 설명 포함). 수영복 10(컷아웃·딥 플런지·50년대 하이웨이스트·링 장식·크로셰·요트 갑판·폭포 웅덩이·비치발리볼·패들보드·튜브), 역할극 10(카바레 쇼걸·핼러윈 마녀·뱀파이어 백작 부인·마조렛·세일러 무대·라이프가드·고양이 카페·크리스마스 파티·인어 쇼·발레 무대), 란제리 8(브라이덜 레이스·새틴 테디·레트로 핀업·벨벳·스트랩 등판·스포티 코튼·실크 슈미즈·앞 끈 코르셋), 홈웨어 3(사우나 라운지·발코니 해먹·침대 위 아침), 프라이빗 이브닝 2(옥상 파티·재즈 바 피아노)다. 생성기의 기존 선(안감 댄 불투명 소재, 가슴·골반 가림)은 그대로다. 역할극 문구에서 'corset' 은 빼고 'bodice'·'cinched waist' 로 썼다 — pkm 계획기의 옷 종류 셈이 란제리로 읽는다. prompt.html 판 spec `hiex1`·plan `plan3`.
- lib/casual-plan.js — 「한 장은 새 옷 종류」를 마지막 컷에서만 챙겼는데, 그 컷 예시가 옷을 정해 두면 챙길 곳이 없었다(새 예시 다수가 옷을 정한다). 예시가 옷을 정한 컷을 먼저 세고, 옷을 정하지 않은 컷 가운데 마지막에서 챙긴다.
- tests/casual-plan.cjs — 피할 값 시험을 명령줄과 같은 길(씨앗 바꿔 다시 정하기)로 돌린다. 세 컷 예시가 모두 옷을 정하면 한 번에는 새 옷 종류를 못 챙길 수 있다.

## 2026-10-26 · claude · 일상컷 장면 예시·자세 더하기
- lib/prompt-spec.js — 장면 예시 27개를 더했다. 여행 5(페리 갑판·산장 체크인·케이블카·온천 족욕·사막 유적)·음식 5(캠프 카레·타르트·도시락·주스 노점·포장마차 국수)·축제 5(꽃차 퍼레이드·고리 던지기·겨울 조명·꽃관·춤판)·취미 6(보드게임·낚시·탐조·종이접기·뜨개질·별 보기)·역할극 6(마술사 조수·해적 선장·누아르 탐정·아이돌 무대·레트로 우주비행사·로데오 카우걸). 장부를 세니 예시 여섯 개짜리 네 갈래를 3~8바퀴 돌았고 역할극은 19개 중 18개를 썼다. 자세 11개를 더했다 — 활동 자세 9(박수·쌍안경/망원경·음료 따르기·스케치·천 개기·악기 연주·먹기·우산 들기·장신구 매만지기)와 눕기 2(엎드리기·옆으로 눕기). 예시마다 한국어 설명(EX_NOTE)도 달았다.
- lib/casual-plan.js — 새 활동 자세는 예시 문구에 그 동작이 있을 때만(있으면 먼저) 고른다. 눕기는 누울 자리가 있는 쉬는 장면에만, 기대 눕기(reclining) 방향과 짝짓는다. 악기는 북 무대처럼 악기가 배경인 예시에, 장신구는 의상 커프스에 붙지 않게 했다.
- IMAGE_RULES.md — 「예시 8개 이하 갈래」는 이제 파트너 돌봄뿐이다. 활동 자세·눕기 조건을 적었다.
- tests/casual-ledger.py — 「한 바퀴」 검사를 파트너 돌봄으로 옮겼다(취미가 열두 개가 됐다). prompt.html 판 `posefit2`·`plan2`.

## 2026-10-26 · claude · 일상컷 자세·방향이 장면 예시의 주 활동과 부딪히던 것
- lib/casual-plan.js — 자세·방향을 예시 문구와 맞춰 본다(`poseFits`·`orientFits`). 자기 동작이 있는 자세(발끝 들고 손 뻗기·머리 정리·손 흔들기·걷기 …)는 예시에 그 동작이 있을 때만, 서기·걷기는 앉은 예시에 안 쓰고, 바닥 자세는 의자·벤치·카운터가 있는 예시에 안 쓴다. 건네기·쓰다듬기는 파트너 돌봄에서만, 젓기·들기는 따르기 예시에 안 쓴다. 시선 아래는 보기·관람 예시에, 위로 손 뻗기는 뻗을 것이 없는 예시에 안 쓰고, 그 방향에 맞는 자세가 없으면 그 방향을 건너뛴다. 재생성 기록의 「설정과 안 맞음」이 대부분 이 짝이었다(토게키스·개굴반장·개굴닌자·스완나·메탕·미라몽·야나키·동미러).
- lib/prompt-spec.js · lib/prompt-anthro.js — 일상컷의 돌기 방향(turning_midmotion) 문장에서 갑옷용 "장비가 부착 부위를 따른다" 를 빼고 옷·머리카락이 따라 돈다고 쓴다(`CASUAL_ORIENT_GUIDES`). prompt.html 판 `posefit1`.
- IMAGE_RULES.md — 3절에 자세·방향 맞춤 조건을 적었다.
- tests/casual-plan.cjs · tests/prompt-engine.cjs — 걸렸던 짝이 안 나오는지, 계획기가 낸 컷이 늘 맞는 짝인지, 일상컷 돌기 문장을 본다.

## 2026-10-26 · claude · 재생성 기준 완화 — 가짜 글자·잘림·비침·남은 장식
- IMAGE_RULES.md — 6의 「다시 만드는 것」에서 글자를 실제 상표·로고로 좁혔다. 「적기만 하는 것」에 가짜 글자·테두리에 조금 걸린 잘림·조금 비치는 천·일상컷에 남은 원작 장식을 더했다. 그림 저장소 기록을 훑으니 재생성 251건 가운데 이 넷이 절반 가까이였다. ②③(과 ①)의 잘림도 얼굴·팔다리가 크게 잘린 것만 다시 만든다.
- docs/PROMPT_REWRITE.md — 같은 기준 요약을 맞췄다.

## 2026-10-25 · claude · 뒤돌아보기 — 뒷태(back) 각도도
- lib/prompt-spec.js — `LOOK_BACK` 에 뒷태(back)를 더하고 그 문장에도 "얼굴이 보이면 어깨 너머로 4분의 1까지, 옆얼굴" 을 적었다(책·신화·건담 공방과 같은 표). tests/prompt-engine.cjs 도 뒷태를 본다

## 2026-10-25 · claude · 뒤돌아보는 일상컷 — 등 위에 정면 얼굴이 붙던 것
- lib/prompt-spec.js — 등이 카메라를 보는 각도 셋(rear_3q·three_quarter_back·over_shoulder)과 돌아보는 자세(turning_back)의 문장에 한계를 적었다 — 고개는 어깨 너머로 4분의 1까지, 얼굴은 옆얼굴이나 3/4. 새 줄 `casualLookBack`(LOOK-BACK:) — 턱은 가까운 어깨 위, 먼 쪽 눈·볼은 조금 가려져도 되고, 목 옆선이 돌아간 것을 보이고, 어깨선은 머리 뒤로 이어지며, 카메라 쪽으로 오는 것은 얼굴 전체가 아니라 눈. `LOOK_BACK` 표가 그 각도·자세를 정한다
- lib/prompt-anthro.js — 일상컷에서 그 각도나 자세를 골랐을 때만 ANGLE 줄 다음에 LOOK-BACK 줄을 싣는다. 각도 문장이 "몸은 뒤로, 고개만 돌린다" 뿐이라 첨부 그림의 정면 얼굴과 카메라를 보는 표정이 이겨, 등과 날개뼈가 보이는데 얼굴은 정면인 그림이 되풀이됐다(도치보구 3·푸호꼬 1·3). 생성기 prompt.html 의 두 파일 ?v=lookback1
- tests/prompt-engine.cjs — 네 각도·자세에는 LOOK-BACK 줄이 있고, 다른 각도·자세·폼 컷에는 없다

## 2026-10-25 · claude · 바닥에 앉는 자세 — 다리·발이 뭉개지던 것
- lib/prompt-spec.js — 바닥에 앉는 자세 다섯(바닥에 앉기·무릎 대기·한쪽 무릎 세우기·옆으로 앉기·책상다리)의 문장에 다리 배치를 적었다 — 무릎이 향하는 쪽, 정강이가 놓이는 곳, 두 발의 자리와 두 발이 다 보이게. "다리를 한쪽으로 접어 앉는다" 처럼 접는다는 말만 있으면 뒤에서 본 각도에서 다리가 몸에 가려 모델이 짐작해 그렸고, 다리가 방석에 섞이거나 발이 무릎 옆에 튀어나왔다. 생성기 prompt.html 의 prompt-spec.js ?v=legs1

## 2026-10-25 · claude · 일상컷 계획기가 레쿠쟈를 40번 다 못 정하던 것 — 예시가 정한 겉옷
- lib/casual-plan.js — 예시 문구가 옷을 정하는 예시(관측소의 코트·출근 열차의 재킷 …)는 4의 옷 고르기를 안 거쳐 "덮는 겉옷은 세 장 중 한 장까지" 를 피해 갔다. 예시 고르기는 씨앗보다 쓴 횟수가 먼저라, 갈래가 같게 잡히면 같은 두 예시가 뽑혀 40번 모두 check 에 걸렸다(wildcard/observatory_night + everyday_basic/commute_train). 이제 겉옷을 정하는 예시는 한 장까지만 고르고(남은 예시가 그것뿐이면 그대로 둔다), 4의 갈래 옷 고르기도 예시가 정한 겉옷을 차례와 상관없이 먼저 센다
- tests/casual-plan.cjs — 겉옷을 정하는 예시만 남은 장부에서 60번 정해도 덮는 겉옷은 한 장까지(고치기 전 코드는 이 검사에서 걸린다)

## 2026-10-25 · claude · 일상컷 예약에 도장 — 손으로 고친 예약이 남과 같은 장면을 받던 것
- tools/casual-ledger.py — `reserve` 가 캐릭터마다 도장(`stamp`: 세션·캐릭터·시각·컷·다시 채우기의 sha256)을 적는다. 새 명령 `verify [--session S] [--card C]` — 도장이 없거나 안 맞는 예약 칸을 찾아 1 로 끝난다. 도입 전(`STAMP_SINCE`) 예약은 따지지 않는다. 히포포타스(25일 05:04·05:06 KST, 계획기를 거치지 않고 적고 손으로 고친 예약)가 바로 앞 레지스틸과 같은 장면 예시 둘(late_snack·rooftop_infinity_pool)·같은 (방향, 프레이밍) 짝 셋을 받았다 — 그때 장부로 되살려 check 하면 8건, 아무것도 막지 않았다
- tools/image-runner.py — `intent` 앞 `guard_external` 이 자기 일상 예약의 도장도 본다(`casual-ledger.py` 의 셈을 그대로 불러 쓴다)
- IMAGE_RULES.md 3절 0 · docs/IMAGE_AUTOMATION.md · AGENTS.md — 생성 직전 `verify`, 예약 파일은 손으로 쓰거나 고치지 않는다
- tests/casual-ledger.py · tests/image-runner-external.py — 도장 찍기·맞음·고친 칸·도장 없음·도입 전 예약, 관리기가 고친 예약에서 멈춘다

## 2026-10-25 · gpt · 켄호로우 인물 기준 확정
- data/face-design.json — 켄호로우의 원작 근거와 확정 경장 기록을 고정하고 현재 도감 등록 표시를 맞췄다. 다른 종의 얼굴·머리 설계는 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 자료에서 다시 그린 설계표.

## 2026-10-25 · gpt · 유토브 인물 기준 확정
- data/face-design.json — 유토브의 원작 근거와 경장 기록을 고정하고 현재 도감의 등록 표시를 맞췄다. 다른 종의 얼굴·머리 설계는 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 자료에서 다시 그린 설계표.

## 2026-10-24 · claude · 일상컷 예약 push 상시 승인
- AGENTS.md — 계획기 `--reserve --push` 가 예약 파일(`pkm-atelier-img-2/records/casual-reservations/<세션>.json`)을 올리는 것은 저장소 주인이 미리 승인한 표준 절차라고 적었다. gpt 쪽 자동 승인 검토가 이 push 를 "기존 승인보다 넓은 콘텐츠 공개"로 보고 막아 일상컷 생성이 멈췄다. 범위는 예약 파일 하나 — 그림·다른 경로·강제 push·삭제는 들지 않는다

## 2026-10-24 · claude · 보류한 실행을 다시 열어 막힌 슬롯을 재계획
- tools/image-runner.py — `reopen-deferred --card N --reason --approval`: 보류(deferred)한 실행을 카드 승인으로 다시 연다(다른 실행이 돌면 거부, 주인·claim 대조, 결과 파일 없는 rejected 슬롯이 있어야). `replan-rejected` 는 보류가 남긴 `rejected` 슬롯도 받는다. `blocked_dependency` 슬롯(고기동 개방)은 참조가 accepted 되면 다음 차례로 열리고 기다린 기록은 block_history 에. 진주몽·헌테일·분홍장이 세 실행이 deferred 라 재계획 명령이 받을 활성 실행이 없어 작업 세션이 생성 전에 멈췄다
- docs/IMAGE_AUTOMATION.md — 「보류한 실행을 다시 열어 재계획」
- tests/image-runner-reopen.py — 다른 실행 중 거부·까닭·카드 승인·주인·한 번만 재계획·기다리던 개방 슬롯

## 2026-10-24 · gpt · 사랑동이·아공이 기준 이미지 확정
- data/face-design.json — 사랑동이·아공이의 경장 등록 상태와 머리 기록을 잠가 이후 이미지가 ①을 기준으로 이어지게 함.
- docs/CHARACTER_FACE_DESIGNS.md — 같은 두 캐릭터의 정본·기록 경로와 집계를 생성기로 갱신.

## 2026-10-24 · claude · 다시 채우기 둘을 한 배치로 정하면 못 맞추던 것
- lib/casual-plan.js · tools/casual-plan.cjs — 같은 배치에서 뒤에 정할 다시 채우기 캐릭터의 등록된 컷(fixed)을 앞 캐릭터 계획의 비교 대상에 넣는다. 장부 check 는 배치 안을 서로 견주는데 계획기는 앞 캐릭터만 봐서, 헌테일 1번이 분홍장이의 등록된 1번 짝(leaning_back, chest_up)을 골라 40번 다 걸렸다. 다시 채우기는 "새 방향·프레이밍" 조건도 안 본다(check 와 같게)
- tests/casual-plan.cjs — 뒤 캐릭터의 등록된 컷과 짝이 겹치지 않는다

## 2026-10-24 · claude · 일상컷 얼굴이 ①의 각도를 따라 하던 것
- lib/prompt-spec.js · lib/prompt-anthro.js — 일상컷 프롬프트에 ANGLE 줄(book-atelier 와 같은 말): 첨부한 ①은 누구인지만 정하고, 고개 각도·기울기·시선·화면 속 얼굴 크기·카메라 높이·자르기는 따르지 않는다 — 장면 설정대로 돌리고 그 각도에서 자연스럽게, 생김새는 그대로. 폼·개방에는 없다. prompt.html 의 두 스크립트 ?v=angle1
- IMAGE_RULES.md — 3절 ⑦⑧⑨ 일상컷
- tests/prompt-action.cjs — 일상컷에만 ANGLE 줄

## 2026-10-24 · gpt · 몽얌나·콩둘기 아홉 장씩 등록과 정본 고정
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 몽얌나·콩둘기의 경장 머리와 실제 제출 원문 기록을 잠금. 콩둘기의 원작 단서 해석을 보완하고 도감과 어긋난 분홍장이 등록 표시를 현재 상태에 맞춤.
- docs/image-batches/musharna-20261024.md · docs/image-batches/pidove-20261024.md — 이미지 커밋·QA와 썸네일·도감 등록 결과 기록.

## 2026-10-24 · gpt · 꼬지지 아홉 장 등록과 정본 고정
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 꼬지지의 등록 표시와 실제 경장 머리를 고정해 후속 인물 기준을 보존.
- docs/image-batches/bonsly-20261024.md — 이미지 커밋·차단 뒤 다른 장면 재계획·검수 기록.

## 2026-10-24 · gpt · 동탁군 아홉 장 등록과 정본 고정
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 동탁군 원작 단서의 얼굴 해석을 보완하고 실제 경장 머리를 잠금. 이미 등록된 진주몽·헌테일의 등록·머리 잠금 표시도 현재 도감과 맞춤.
- docs/image-batches/bronzong-20261024.md — 이미지 커밋·부분 수정·검수와 도감 등록 결과 기록.

## 2026-10-24 · gpt · 씨카이저 9장 등록
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 씨카이저 정본의 긴 곱슬·커튼뱅 기록을 잠근다.
- docs/image-batches/walrein-20261024.md — 씨카이저 9장과 정본·확대 검수·일상 비교·반영 커밋을 기록한다.

## 2026-10-24 · gpt · 씨레오 9장 등록과 얼굴 설계 근거
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 등록된 경장의 머리 기록을 잠그고 씨카이저의 원작 특징을 사람 얼굴로 옮긴 근거를 확정한다.
- docs/image-batches/sealeo-20261024.md — 씨레오 정본·9장·생성 기록·확대 검수·이미지 및 도감 반영을 기록한다.

## 2026-10-24 · claude · 일상컷 계획기가 짝을 못 찾고 멈추던 것
- tools/casual-ledger.py — 다시 채운 컷은 막힌 앞 시도의 casualN-ui.json 대신 casualN-refill-ui.json 을 읽는다(브라우저 localStorage 를 통째로 적은 꼴도 푼다). 생성기 상태 없이 사용자가 준 그림만 올린 컷(casualN-import.json 에 plan_match)은 그 폴더 계획(plan-v2.json·plan.json)의 그 컷 값으로 센다. 미라몽·치렁·마자의 막힌 장면이 등록분으로 읽혀 다시 채우기 예약 셋이 안 풀렸고(비교 대상 +9컷), 해골몽 2번은 아예 안 셌다
- lib/casual-plan.js — 비교 대상이 허용된 방향·프레이밍을 다 써 "새 값" 짝이 없으면 TypeError 로 죽던 것: 새 값 → 배치가 잡은 값 → 겹치는 짝 차례로 풀어 계획을 낸다(why.relaxed, 장부 check 가 어긋난 것을 말하고 씨앗을 바꿔 다시 정한다). 세 축이 겹칠 때 자기 자신을 끝없이 다시 부르던 것은 스무 번에서 멈춘다. 실제 장부로 3명 배치 400번 — 고치기 전 절반 실패, 고친 뒤 0
- tests/casual-ledger.py · tests/casual-plan.cjs — 다시 채운 기록·사용자 그림 기록 읽기, 붐비는 장부의 3명 배치(고치기 전 코드는 이 검사에서 죽는다)

## 2026-10-24 · claude · 팔·다리·손 검사기 — 그래픽 라이브러리 없는 환경에서도
- tools/anatomy-check.py — libGLESv2·libEGL·libGL 이 없어 mediapipe 를 못 읽으면 끝 코드 3 과 함께 GL 없이 도는 설치 줄(NO_GL: mediapipe 0.10.14 + headless OpenCV)을 알려 준다. 0.10.14 는 GL 라이브러리를 휠 안에 갖고 있다 — 시스템 GL 라이브러리를 다 치운 자리에서 등록된 그림 61장이 최신 판과 같은 등급, 늘어난 팔(야나프 일상 2 교체 전)도 같게 걸린다
- IMAGE_RULES.md — 3절 끝 「팔·다리·손 점검」에 GL 없는 환경(GPT 쪽)의 설치 줄
- tests/anatomy-check.py — GL 라이브러리가 없을 때 끝 코드 3·안내 줄

## 2026-10-24 · claude · 팔·다리·손 검사기 모델의 GitHub 사본
- anatomy-models 브랜치(고아, Pages 밖) — MediaPipe 자세·손 모델 float16/1 을 바꾸지 않고 옮겼다(sha256 같음, Apache 2.0). storage.googleapis.com 이 막힌 GPT 쪽 작업 환경용. 릴리스 첨부는 이 세션에 권한이 없어 브랜치로 했다
- tools/anatomy-check.py — 모델을 PKM_ANATOMY_MODEL_URL → 공식 자리 → raw.githubusercontent.com → github.com/…/raw/ 차례로 받고, sha256 이 다른 파일은 버리고 다음 자리로
- IMAGE_RULES.md — 3절 끝 「팔·다리·손 점검」에 사본 자리와 PyPI
- tests/anatomy-check.py — 공식이 403 이면 사본 차례·바뀐 파일 버리기

## 2026-10-24 · claude · 팔·다리·손 검사기를 못 돌려도 멈추지 않게
- tools/anatomy-check.py — 모델을 못 받거나(작업 환경이 storage.googleapis.com 을 막아 403) mediapipe·libEGL 이 없으면 끝 코드 3 과 "눈으로 세기로 잇는다" 안내, --json 에 unavailable. 받다 만 파일은 지운다. PKM_ANATOMY_MODEL_URL 로 모델 사본 자리를 바꿀 수 있다(sha256 은 그대로)
- IMAGE_RULES.md — 3절 끝 「팔·다리·손 점검」·9절: 검사기를 못 돌리면 멈추지 않고 눈으로 세기 + anatomy.tool 에 unavailable. 예약 작업 하나가 403 에서 생성 전에 멈춘 것(생성·업로드 0건)
- tests/anatomy-check.py — 받기가 403 이면 끝 코드 3·안내·unavailable·.part 없음

## 2026-10-24 · claude · 팔·다리·손 검사기 — 올리기 전에 세션 안에서
- tools/anatomy-check.py — 새 도구: 자세 추정(MediaPipe 자세 33점·손 21점)으로 그림마다 팔에 안 붙은 손·서로 떨어진 손 셋 이상·한 팔 끝에 손 둘·뒤집힌 손(손의 왼·오른이 붙은 팔과 반대)·아래팔/위팔·정강이/허벅지 길이 비·왼오른 길이 차·접힐 수 없는 팔꿈치·무릎을 본다. --overlay 로 뼈대 그림, --json 으로 기록. 2:3 그림에서 몸을 못 찾으면 정사각으로 덧대 한 번 더(못 찾음 35% → 4%). 맨발·같은 손 두 번은 세지 않는다. 모델은 세션 임시 자리에, sha256 고정
- 문턱 — 등록된 그림 365장으로 맞췄다: suspect 0 · check 11%. 야나프 일상 2 교체 전 그림(늘어난 팔)은 걸리고 교체본은 통과. 폭타 일상 1 의 목덜미 셋째 손은 손 모델이 못 잡는다 — 그래서 눈으로 세기를 같이 한다
- IMAGE_RULES.md — 3절 끝 「팔·다리·손 점검 — 아홉 장 모두」: 검사기 + 눈으로 세기(팔 둘·다리 둘·손가락 다섯·엄지 쪽·꺾이는 쪽), qa.json 의 anatomy 칸. 6절 등록 순서 2에 확인
- tests/anatomy-check.py · AGENTS.md — 모델 없이 점 목록으로 판단 14가지

## 2026-10-24 · gpt · 스컹뿡 이미지 9장과 두 정본의 머리 고정
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 랑딸랑·스컹뿡의 확정 경장 HAIR 값을 잠그고 원작 기반 얼굴 선택 이유와 기존 등록 상태를 동기화했다.
- docs/image-batches/stunky-20261024.md — 9장·썸네일·도감 등록과 마지막 컷의 공개 행사 장면 재계획을 기록했다.

## 2026-10-24 · gpt · 랑딸랑 이미지 9장 등록
- docs/image-batches/chingling-20261024.md — 이미지·썸네일·도감 등록과 검수 근거를 기록했다.

## 2026-10-23 · gpt · 치렁 8장 부분 등록과 정본 잠금
- data/face-design.json — 치렁 경장 기록의 머리를 정본으로 잠그고 등록 상태 반영.
- docs/CHARACTER_FACE_DESIGNS.md — 치렁의 정본·등록 정보를 자료에서 다시 그림.
- docs/image-batches/chimecho-20261023.md — 8장 반영 결과와 일상1 도구 거절·미생성 상태를 기록.

## 2026-10-23 · gpt · 트로피우스 9장 등록과 정본 잠금
- data/face-design.json — 트로피우스 경장 기록의 머리를 정본으로 잠그고, 이미 등록된 해골몽·미라몽의 등록 표시만 현재 도감에 맞춤.
- docs/CHARACTER_FACE_DESIGNS.md — 얼굴 설계 자료의 정본·등록 상태를 다시 그림.
- docs/image-batches/tropius-20261023.md — 이미지 9장·정본 해시·비교 관찰·썸네일과 도감 등록 결과를 기록.

## 2026-10-23 · gpt · 완료된 일상 다시 채우기 예약 중복 제외
- tools/casual-ledger.py — 게시된 번호·갈래·예시가 모두 일치하는 refill 예약을 비교에서 제외해 완료 컷이 구도 후보를 중복 점유하지 않게 했다. 예약 파일은 보존한다.
- tests/casual-ledger.py — 완료 예약 제외와 미게시 예시 예약 보존을 확인한다.

## 2026-10-23 · gpt · 미완료 자동화 실행 보류
- tools/image-runner.py · tests/image-runner-defer.py — 확정 안전 거절 실행만 claim·슬롯·한도를 보존해 보류하고 다음 예약 후보를 허용한다. 불확실한 호출과 다른 소유자는 거부한다.
- docs/IMAGE_AUTOMATION.md — 보류 명령과 독립 슬롯 진행 범위를 기록했다.

## 2026-10-23 · gpt · 앗차키·몽나 정본 확정
- data/face-design.json — 각 9장 생성·검수 후 경장 ①을 정본으로 표시하고, 실제 그림과 생성기 HAIR 줄에 맞춘 머리 기록을 잠갔다.
- docs/CHARACTER_FACE_DESIGNS.md — 두 종의 정본 표시와 머리 잠금·근거 기록을 반영했다.

## 2026-10-23 · gpt · 앗차프 일상 2 오른팔 연결 수정
- 그림 저장소 img-3의 앗차프_glossy_promo_f_casual2.webp — 옷 중간에서 나오던 오른손을 어깨·팔꿈치·손목에서 이어지는 팔로 수정했다(08b695c). 바구니를 든 반대 손과 기존 도감 슬롯은 유지한다.
- 생성 기록 — 이전 UI·프롬프트·검수·해시를 보존하고 replacements/casual2-right-arm-20261023에 수정 입력과 검수 근거를 남겼다.

## 2026-10-23 · gpt · 자동화 시각 QA 사후 검토 승인 기록
- docs/IMAGE_AUTOMATION.md — 사용자 승인에 따라 시각적 실패는 원래 QA와 해시를 보존하고 예외 채택한다. 안전·기술 차단과 상한은 그대로 유지한다.

## 2026-10-23 · gpt · 바오키·앗차프 18장 정본 등록
- data/face-design.json — 바오키의 얼굴 해석 근거를 보완하고 두 캐릭터의 경장 ①을 정본으로 표시하며 생성 기록의 머리 값을 잠갔다.
- docs/CHARACTER_FACE_DESIGNS.md — 두 캐릭터의 정본·머리 잠금 표시와 바오키 설계 근거를 다시 그렸다.
- data/img.json — 셋째 그림 저장소의 두 캐릭터 각 9장과 썸네일 자동 등록을 확인했다(7bb93b1). 이미지 커밋은 바오키 06367ac, 앗차프 00219e1이며, 앗차프 중장 개방의 빈 WebP 변환본은 정상 원본에서 다시 변환해 1a27d6d로 복구했다.

## 2026-10-23 · gpt · 이미지 자동화 실행별 한도와 두 날짜 상한
- tools/image-runner.py — 실행 ID별 1종과 한국·UTC 날짜별 12종을 분리하고 기존 claim·기록을 유지한다. 새 원본은 세션 안에 두며 img-3 업로드 기준 커밋을 반환한다.
- tests/image-runner.py · tests/image-runner-external.py · tests/image-runner-limits.py — 반복 실행·외부 건너뛰기·두 자정·일일 상한·기록 이관을 검사한다.
- docs/IMAGE_AUTOMATION.md — 2시간 실행의 동일 ID 재개 명령과 원본 유실 중단, 별도 사용자 검토 없는 AI QA 절차를 적었다.

## 2026-10-23 · gpt · 야나키·바오프 이미지 등록과 얼굴 설계 근거
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 야나키의 수풀 볏·어깨 털·눈썹을 해석한 얼굴 설계 근거를 확정했다. 후속 폼은 실제 경장 이미지를 기준으로 만든다.
- tools/face-design.py — 셋째 그림 저장소의 실제 생성 기록도 읽어 등록한 캐릭터의 머리를 잠그도록 했다.
- data/img.json — 야나키·바오프 각 9장을 셋째 그림 저장소에서 자동 등록했다. 생성 프롬프트·선택값·검수 기록은 해당 그림 저장소에 보존했다.

## 2026-10-23 · claude · 그림 저장소3(pkm-atelier-img-3) 열기 · 원본 PNG 는 세션 안에만
- tools/register-images.py · lib/img.js · .github/workflows/register-images.yml · .gitignore — 셋째 그림 저장소 pkm-atelier-img-3(where 2)를 열린 저장소로. img-2 는 사이트 약 960MB(1GB 한도)라 닫는다
- tools/image-runner.py — 생성 원본 PNG 를 그림 저장소 records/ 에 올리지 않고 세션 임시 자리(PKM_IMAGE_CACHE)에만, 기록에는 sha256(+webp_sha256, session_only)만. 공개 그림 대조는 WebP 해시로, 새 그림은 img-3 에. 이미 올라간 원본(img-2 records/)은 그대로 읽는다
- tools/casual-ledger.py · tools/casual-plan.cjs — 그림 저장소 셋을 읽는다(장부·예약·러너 상태는 img-2 에 그대로)
- data/sprites.json — 새 도트 인물은 img-3 sprites/ 에, 인물 칸에 제 base
- IMAGE_RULES.md · docs/IMAGE_AUTOMATION.md · AGENTS.md · README.md · rust/README.md — 저장소 표·올리는 곳·「원본 PNG 는 세션 안에만」 절
- tests/image-runner*.py — 세션 원본·img-3 대조

## 2026-10-23 · gpt · 나옹마·몬냥이 이미지 정본과 일상컷 교체
- data/face-design.json — 두 종의 경장 정본 표시와 생성 기록의 머리 값을 잠그고 얼굴 해석 근거를 남겼다.
- docs/CHARACTER_FACE_DESIGNS.md — 두 종의 정본·머리 잠금과 해석 근거를 자료에서 다시 그렸다.
- lib/casual-plan.js — 예시 상세 문구(EXAMPLE_DETAIL)의 옷 종류도 읽어 실제 제출 장면과 계획 의상이 어긋나지 않게 했다.
- tests/casual-plan.cjs — 예시가 요구하는 옷 종류가 계획에 포함되는지 서른 명의 계획으로 확인한다.
- 그림 기록 — 나옹마·몬냥이 각 9장을 등록했다(7e93d0f·2a2dd44). 사용자 지적에 따라 몬냥이 일상 1·3번의 손과 팔 오류는 새 사물 배치와 팔 동작으로 재생성해 같은 번호에 교체하며, 이전 원본과 생성 기록은 보존한다.

## 2026-10-23 · gpt · 어둠대신·다크펫 이미지 정본 등록
- data/face-design.json — 두 종의 경장 정본 표시와 실제 생성 기록의 머리 값을 고정했다.
- docs/CHARACTER_FACE_DESIGNS.md — 정본·머리 잠금 표시를 자료에서 다시 그렸다.

## 2026-10-23 · gpt · 켈리몬 이미지 정본 등록
- data/face-design.json — 경장 정본이 등록된 켈리몬의 얼굴 표시와 긴 포니테일을 생성 기록으로 고정했다.
- docs/CHARACTER_FACE_DESIGNS.md — 켈리몬의 정본·머리 잠금 표시를 자료에서 다시 그렸다.

## 2026-10-23 · gpt · 캐스퐁 이미지 정본 등록
- data/face-design.json — 경장 정본이 등록된 캐스퐁의 얼굴 표시와 짧은 곱슬머리를 생성 기록으로 고정했다.
- docs/CHARACTER_FACE_DESIGNS.md — 캐스퐁의 정본·머리 잠금 표시를 자료에서 다시 그렸다.

## 2026-10-23 · gpt · 무우마직·돈크로우 이미지 정본 등록
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 두 캐릭터 경장을 정본으로 표시하고 실제 생성 기록의 머리를 잠갔다. 원작 얼굴 해석의 근거를 보완했다.
- 이미지 각 9장과 원본·실제 UI·프롬프트·검수 기록은 그림 저장소 main의 무우마직 9f8e020, 돈크로우 df0b7af에 보존했다. 무우마직 일상 2는 도구 거절 뒤 오피스 테마 파티로 재계획했고, 두 캐릭터 일상 3의 가짜 글자만 지웠다.

## 2026-10-23 · gpt · 레파르다스·야나프 이미지 18장과 정본 확정
- data/img.json — 레파르다스·야나프 각 9장의 자동 등록을 확인한다(9d0c517). 이미지·원본·기록 커밋은 그림 저장소의 8eae473·484cd5c다.
- data/face-design.json — 두 캐릭터의 경장 ①을 정본으로 표시하고 실제 생성 기록으로 머리를 잠근다. 원작 특징을 성인 얼굴로 해석한 이유를 기록한다.
- docs/CHARACTER_FACE_DESIGNS.md — 도감 등록 후 확정된 두 캐릭터의 정본 상태를 자료에서 다시 그린다.

## 2026-10-23 · claude · 일상컷 장면 예시 — 쓴 횟수가 적은 것 먼저
- lib/casual-plan.js — 큰 갈래(예시 9개 넘게)의 예시도 장부 전체에서 쓴 횟수가 가장 적은 것 가운데서 고른다(그 안에서 예전처럼 오래전에 쓴·생김새가 덜 몰린 것). 최근 값만 보던 때는 오래전에 열 번 넘게 쓴 예시가 새 예시와 같은 값이 되어 몇 개에 몰렸다(성인 역할극 retro_racer 12번·란제리 slip_lingerie 10번, 같은 갈래 다른 예시는 1~4번)
- IMAGE_RULES.md — 3절 계획기 설명에 같은 말
- tests/casual-plan.cjs — 오래전에 열두 번 쓴 예시·두 번씩 쓴 예시·한 번 쓴 예시가 있으면 한 번 쓴 것을 고르는지(씨앗 넷)

## 2026-10-23 · gpt · 요테리·하데리어 이미지 18장 등록과 정본 잠금
- data/img.json — 요테리의 전투·개방·일상 9장을 그림 저장소 main의 실제 파일에서 등록한다. 하데리어 9장의 기존 등록을 유지한다.
- data/face-design.json — 요테리·하데리어 경장 ①의 실제 생성 기록으로 등록 상태와 머리를 잠그고 원작 특징의 얼굴 해석 근거를 적는다.
- docs/CHARACTER_FACE_DESIGNS.md — 두 종의 정본·등록·머리 잠금 상태를 자료에서 다시 렌더한다.

## 2026-10-23 · gpt · 밀로틱 9장 등록과 정본 잠금
- data/face-design.json — 밀로틱 경장 ①의 얼굴·매우 긴 웨이브·커튼뱅을 생성 기록으로 잠그고 정본 표시를 동기화했다.
- docs/CHARACTER_FACE_DESIGNS.md — 밀로틱의 그림 있음 표시, 머리 잠금 출처와 등록 통계를 다시 렌더링했다.
- 그림 저장소 records/milotic-20261023 — 경장·중장·고기동·폼별 개방 3장·일상 3장의 원본, 프롬프트, 생성기 선택값과 검수 기록을 보존했다. 이미지 9a8a005, 도감 등록 799b3f6.

## 2026-10-23 · gpt · 바랜드·쌔비냥 이미지 정본 등록
- data/face-design.json — 바랜드·쌔비냥 18장과 경장 정본의 얼굴·머리 잠금을 기록하고, 함께 등록된 빈티나의 기존 정본 표시도 동기화했다.
- docs/CHARACTER_FACE_DESIGNS.md — 확정된 경장 ①이 설계표보다 우선하도록 등록 표시와 머리 기록 출처를 도구로 다시 렌더링했다.

## 2026-10-22 · gpt · 아말도 이미지 9장 등록과 정본 잠금
- data/face-design.json — 등록된 아말도 경장 ①의 기록으로 긴 페더컷·일자 앞머리를 잠근다. 동시 등록된 하데리어도 실제 경장 기록과 대조해 등록·잠금 표지만 동기화한다.
- docs/CHARACTER_FACE_DESIGNS.md — 새 정본의 등록·머리 잠금 상태와 전체 통계를 다시 렌더한다.

## 2026-10-22 · gpt · 아노딥스 이미지 9장 등록과 정본 잠금
- data/face-design.json — 등록된 아노딥스 경장 ①의 생성기 기록을 정본으로 표시하고 중간 길이 블런트컷·일자 앞머리를 잠근다.
- docs/CHARACTER_FACE_DESIGNS.md — 아노딥스의 등록·머리 잠금 상태를 자료에서 다시 렌더한다.

## 2026-10-22 · gpt · 보르그 이미지 9장 등록과 정본 잠금
- data/face-design.json — 등록된 보르그 경장 ①의 실제 생성기 기록을 정본으로 표시하고 긴 포니테일·커튼뱅을 잠근다.
- docs/CHARACTER_FACE_DESIGNS.md — 보르그의 등록·잠금 상태를 자료에서 다시 렌더한다.

## 2026-10-22 · gpt · 전송 중 잘린 정본 데이터와 설계표 복구
- data/face-design.json — 큰 파일 전송에서 잘린 내용을 온전한 원본으로 복구하고 Git blob 해시를 대조한다.
- docs/CHARACTER_FACE_DESIGNS.md — 설계표 전체를 복구하고 원격 바이트가 렌더 원본과 일치하는지 검증한다.

## 2026-10-22 · gpt · 보르쥐 이미지 9장 등록과 정본 잠금
- data/face-design.json — 등록된 보르쥐 경장 ①의 실제 생성기 기록을 정본으로 표시하고 긴 포니테일·불규칙 앞머리 설계를 잠근다.
- docs/CHARACTER_FACE_DESIGNS.md — 보르쥐의 등록·잠금 상태를 자료에서 다시 렌더한다.

## 2026-10-22 · gpt · 같은 슬롯 이미지 교체의 생김새 색인 갱신
- .github/workflows/register-images.yml — 이미지 저장소의 images-updated 알림은 파일명 목록이 같아도 그림이 교체됐을 수 있으므로 생김새 색인을 다시 만든다. 시간표의 무변경 건너뛰기는 유지한다.

## 2026-10-22 · gpt · 승인된 완료 슬롯 교체를 이력으로 보존
- tools/image-runner.py — 이전 공개 해시와 승인을 대조해 완료 기록 뒤에 교체를 추가하고 현재 이미지 복구·읽기 전용 완료 검증에 반영한다.
- tools/casual-ledger.py — 과거 UI는 유지하고 승인된 교체의 실제 UI를 현재 장부에 읽는다.
- tests/image-runner-replacement.py — 이전 완료 불변·승인/공개 해시 경합·중복 거부·현재 이미지 검증을 확인한다.
- tests/casual-ledger-replacement.py — 원래 기록을 고치지 않고 새 UI를 읽는 것을 확인한다.
- docs/IMAGE_AUTOMATION.md — 완료 후 명시적 슬롯 교체와 verify-completed 사용 범위를 적는다.

## 2026-10-22 · claude · 도트 띠 높이는 공용 재생기가 맞춘다
- lib/sprite-actor.js — 공방 모음 원본 그대로(grow). index.html · dex.html 의 ?v=2
- index.html · dex.html — 앞서 화면마다 넣은 높이 셈을 지우고 재생기의 grow 로(연구소 바닥은 grow:true, 도감 무대는 mount 기본). 폴드·150% 검사는 그대로 통과

## 2026-10-22 · gpt · 릴리요 등록 정본의 머리 기록 잠금
- data/face-design.json — 등록된 릴리요 경장 원본과 실제 제출 HAIR 기록으로 긴 양갈래 땋은 머리·커튼뱅을 잠근다.
- docs/CHARACTER_FACE_DESIGNS.md — 릴리요 등록·잠금 상태를 자료에서 다시 렌더한다.

## 2026-10-22 · gpt · 파일 없는 확정 거절의 한 번 재계획 기록
- tools/image-runner.py — 명시적 비성적 재계획 승인을 기존 intent 해시에 묶고 거절·원문을 불변 이력으로 보존한다. 불확실한 호출과 반복 재시도는 거부한다.
- tests/image-runner-replan.py — 진행 중/불확실 결과·다른 카드 승인·외부 경합·중복 재시도 거부와 거절 기록 복구를 확인한다.
- docs/IMAGE_AUTOMATION.md — 파일 없는 거절과 사용자 승인 재계획의 조건 및 중단 기준을 적는다.

## 2026-10-22 · gpt · 이어롤 기본 9장 등록·정본 고정
- data/face-design.json — 이어롤 경장 ① 얼굴과 짧은 레이어드 머리를 정본으로 표시하고 잠갔다.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시와 통계를 자료에서 다시 그렸다.
- 그림·도감 — pkm-atelier-img-2의 5438ecb에 경장·중장·고기동, 각 개방과 일상 3장을 반영했다. 일상 3은 카메라의 작은 가짜 라벨만 부분 수정했다. 썸네일·그림 등록 성공, 기존 작업은 보존했다.

## 2026-10-22 · gpt · 이어롭 기본 9장 등록·정본 고정
- data/face-design.json — 이어롭의 경장 ① 얼굴과 긴 레이어드 머리를 정본으로 표시하고 잠갔다.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시와 통계를 자료에서 다시 그렸다.
- 그림·도감 — pkm-atelier-img-2의 106485b에 경장·중장·고기동, 각 개방과 일상 3장을 반영했다. 예약 6c0ff50, 썸네일·그림 등록 성공, 기존 작업은 보존했다.

## 2026-10-22 · claude · 폴드에서 도트 머리가 잘리던 것
- index.html — 연구소 바닥 높이를 실제 도트 크기로 늘린다. 도트 한 칸은 실제 화소의 정수배라 화소 배율 2.625(폴드)면 1.14배, 1.5(노트북 150%)면 1.33배로 커져 156 띠를 넘었다. 창 크기·배율이 바뀌면 다시 잰다
- dex.html — 도감 상세의 도트 무대도 같은 셈으로 늘린다
- tests/dot-screen.cjs · tests/browser-harness.cjs — 화소 배율(dpr)을 줄 수 있게 하고, 폴드 겉·속 화면(2.625)과 150% 노트북(1.5)에서 바닥·무대 모두 머리가 안 잘리는지 본다

## 2026-10-22 · claude · 연구소 도트 바닥에서 머리가 잘리던 것
- lib/capsule.css — 연구소 바닥 높이 150(휴대폰 132) → 156 하나로. 칸(96×128)을 다 쓰는 루기아가 휴대폰에서 머리 14px 가 잘렸다. index.html 의 capsule.css ?v=dot2
- tests/dot-screen.cjs — 좁은 화면·넓은 화면 모두 인물 칸 위(걷기 오르내림 2칸 더)가 바닥 띠 안에 드는지 본다

## 2026-10-22 · gpt · 릴링 9장 등록과 경장 정본 고정
- data/face-design.json · 릴링의 등록 상태와 실제 경장 원문의 머리 기록을 고정.
- docs/CHARACTER_FACE_DESIGNS.md · 등록된 경장 정본과 머리 잠금을 반영.
- 그림·기록 · img-2 b2ea850에 릴링 9장 게시, 자동 등록 627a791 확인. 경장 개방은 QA 통과가 아닌 사용자 예외 승인으로 채택하고 실패 관찰·승인 메시지·원본 이력을 보존. 릴리요 중장은 머리 장식 상단 잘림으로 별도 보류.

## 2026-10-22 · claude · 첫 도트 인물 — 루기아
- data/sprites.json — 루기아(lugia) 인물 칸: 정지·대기 4칸·걷기 6칸(빠르기 88, 칸마다 dy)·반응 4칸, 96×128 칸·발 기준선 126. 도트 공방(dot.html)에서 만든 인물 칸 그대로. 그림은 pkm-atelier-img-2 sprites/lugia/. 연구소 바닥을 거닐고, 캡슐을 열면 뛰쳐나오고, 도감 상세에 도트 줄이 뜬다

## 2026-10-22 · gpt · 쌍검자비·대검귀 경장 정본과 아홉 장 등록
- data/face-design.json — 두 종의 등록 상태와 경장 ①의 머리 기록을 확정해 후속 작업의 인물 기준을 고정.
- docs/CHARACTER_FACE_DESIGNS.md — 쌍검자비·대검귀를 그림 있음·경장 정본으로 표시하고 잠근 머리의 근거를 반영.
- 그림·기록 — 쌍검자비 84c6398, 대검귀 c26dd4d에 각 9장과 실제 생성기 입력·분류·검수 기록을 반영. 대검귀 경장 개방의 빈 업로드는 보존 원본과 같은 바이트로 d341201에서 복구했으며 재생성하지 않음.

## 2026-10-22 · gpt · 특정 불합격 결과의 사용자 예외 채택
- tools/image-runner.py · 해시·승인 메시지로 묶은 예외 채택을 일반 QA와 분리하고 실패 관찰을 보존.
- tests/image-runner-exception.py · 잘못된 해시와 중복 채택 거부, 예외 감사 기록 확인.
- docs/IMAGE_AUTOMATION.md · 사용자 예외 승인 명령과 적용 범위 기록.

## 2026-10-22 · gpt · 승인된 이미지 수정 한 번의 이력 보존
- tools/image-runner.py · 해시로 묶인 수정 승인과 불합격 시도를 보존하고 별도 경로로 한 번만 생성하도록 추가.
- tests/image-runner-retry.py · 중복 호출·추가 재시도 거부와 기존 원본 및 승인 복구를 검사.
- docs/IMAGE_AUTOMATION.md · 명시적 수정 승인과 재개 명령 기록.


## 2026-10-22 · gpt · 예약 뒤 외부 게시를 보존하고 자동 건너뛰기
- tools/image-runner.py — 두 이미지 저장소·도감을 대조해 외부 완성/부분 게시를 구분하고 자기 claim만 종료한다. 미착수 한도 반환·유한 큐 보충·in_flight 결과 보존·자기 게시 판별·업로드 전 snapshot 확인을 추가했다.
- tests/image-runner-external.py — 외부 완성/부분 게시, 옛 저장소, 자기 결과, 생성 중 경합, 하루 상한, 실제 Git에서 오래된 intent와 업로드 기준 commit을 검사한다.
- docs/IMAGE_AUTOMATION.md — 건너뛰기 상태와 --card·intent_recorded·prepublish/upload_base·등록 대기 절차를 설명한다.
- AGENTS.md — 외부 게시 후 관리기를 통해 건너뛰고 진행 중 결과는 보존하도록 안내한다.

## 2026-10-22 · gpt · 이미지 작업 잠금·하루 상한·복구와 장부 입력 통일
- AGENTS.md — 다른 세션도 전체 캐릭터 claim을 확인하고 interrupted 작업을 임의 인수하지 않도록 진입 지침을 연결했다.
- tools/image-runner.py — 원격 상태 하나로 최대 2종 순차 큐·전체 캐릭터 claim·호출 전후 기록·QA 게이트·해시 복구·등록 완료를 관리한다. 일반 push 충돌은 중단한다.
- tests/image-runner.py — 동시 Git 쓰기 거부·일일 상한·재개·원본 보존·QA·등록 검증을 시험한다.
- tools/casual-ledger.py — 최신 기록과 예약을 합치는 snapshot을 view/check/reserve가 공유한다.
- tools/casual-plan.cjs — check/reserve에도 fresh를 넘겨 계획 단계와 같은 자료를 검사한다.
- tests/casual-ledger.py — 오래된 장부 대신 최신 등록 기록을 검사하고 기존 예약은 유지하는 회귀 검사를 추가했다.
- tests/casual-plan.cjs — 신규 종 통합 시험에서 UI 장부 없는 기존 등록종도 제외한다.
- docs/IMAGE_AUTOMATION.md — 다음 실행 명령·중단 조건·복구·도구 가용성의 검증 한계를 적었다.

## 2026-10-22 · gpt · 수댕이 이미지 정본 등록
- data/face-design.json — 수댕이 경장 ①을 정본으로 표시하고 짧은 곱슬 머리·커튼뱅의 생성 기록을 잠갔다. 실제 그림이 후속 생성의 기준이다.
- docs/CHARACTER_FACE_DESIGNS.md — 현재 정본 등록 상태로 다시 렌더링했다.
- docs/image-batches/oshawott-20261022.md — 폼·개방·일상 9장, 일상 2번 손 수정 및 생김새 검사 기록을 연결했다.


## 2026-10-22 · gpt · 염무왕 이미지 정본 등록
- data/face-design.json — 염무왕 경장 ①을 정본으로 표시하고 관찰된 긴 바람결 머리·옆 앞머리를 잠갔다.
- docs/CHARACTER_FACE_DESIGNS.md — 현재 정본 등록 상태로 다시 렌더링했다.
- docs/image-batches/emboar-20261022.md — 폼·개방·일상 9장과 생성 기록 및 검수 결과를 연결했다.

## 2026-10-22 · gpt · 잘린 얼굴 설계 자료 복구
- data/face-design.json — 생략 문자열로 손상된 382–673 구간을 정상 체크아웃에서 복구하고 최신 나머지 구간 및 뚜꾸리·차오꿀의 정본 등록 표시를 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 복구된 1,025종 자료에서 다시 렌더링했다.

## 2026-10-22 · gpt · 뚜꾸리·차오꿀 이미지 정본 등록
- data/face-design.json — 뚜꾸리의 짧은 머리와 차오꿀의 긴 웨이브 머리를 경장 ① 관찰값으로 잠그고 등록 표시를 맞췄다. 아직 미등록인 염무왕의 머리 길이는 한 단계 늘려 계열 잇기와 종별 구분을 유지한다.
- docs/CHARACTER_FACE_DESIGNS.md — 두 캐릭터의 정본 표시와 머리 관찰 근거를 자료에서 다시 그렸다.

## 2026-10-22 · gpt · 점토도리 일상컷 2 다리와 가구 겹침 수정
- 그림 저장소 img/점토도리_glossy_promo_f_casual2.webp — 가구에 끊겨 보이던 왼쪽 다리를 고쳐 양쪽 다리가 자연스럽게 이어지도록 같은 파일을 교체했다. 얼굴·의상·장면은 유지했다.
- 그림 저장소 records/claydol-20261022 — 수정 프롬프트·전후 해시·검수 결과를 추가하고 분류표와 체크포인트를 갱신했다(fadd87479852aba5beca305aef970ff3fb31dda5).

## 2026-10-22 · claude · 일상컷 생김새 문턱을 cargo 없이도
- rust/casual-look/src/lib.rs — 셈(생김새·거리·색인 읽기·check 글)을 라이브러리로 뺐다. 명령줄 main.rs 는 파일·스레드·찍기만 — 색인이 전과 한 글자도 같다.
- rust/casual-wasm/ — 같은 셈의 wasm(extern "C", 소스 셈을 안에 넣는다). tools/casual-look.wasm 으로 올렸다.
- tools/casual-look.cjs — node 로 check. cargo 없는 생성 세션이 문턱을 건너뛰던 것을 막는다. 글·끝 번호가 명령줄과 같다(실제 일상컷 120장 대조).
- IMAGE_RULES.md — 3절 6번: 문턱은 node tools/casual-look.cjs 로, "cargo 가 없으면 건너뛴다" 를 지웠다.
- tests/casual-look-wasm.cjs · AGENTS.md · rust/README.md — wasm 이 소스보다 묵었나 · 세 장 겹침 · 못 읽는 그림 · 명령줄 대조. 다시 짓는 법.

## 2026-10-22 · gpt · 완료된 일상컷 예약 인식 복구
- tools/casual-ledger.py — 카드별 storage와 최상위 card를 가진 기록도 읽어 완료된 예약이 비교 후보를 계속 차지하지 않게 했다.
- tests/casual-ledger.py — 카드별 기록의 done 전환과 예약 제외를 재현 검사한다.
- tools/casual-plan.cjs — 배치 자신의 이전 예약은 비교에서 빼 검사기와 동일한 대상으로 다시 계획한다.
- tests/casual-plan.cjs — 실제 장부 검사 대상은 아직 등록되지 않은 종에서 골라 누적 등록에 따라 검사가 깨지지 않게 했다.

## 2026-10-22 · gpt · 둥실라이드 이미지 9장 등록과 정본 고정
- data/face-design.json — 경장 ① 기록의 긴 곱슬·사이드뱅을 정본으로 잠갔다. 흔들풍손과 다른 얼굴·머리 설계 및 기존 1,025종 자료는 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 둥실라이드의 경장 정본 표시를 생성 자료에서 다시 그렸다.

## 2026-10-22 · gpt · 흔들풍손 이미지 9장 등록과 정본 고정
- data/face-design.json — 경장 ① 기록으로 짧은 잔곱슬·사이드뱅을 잠그고, 앞선 main 변경에서 생략 문구로 잘린 구간을 직전 정상본에서 복구했다. 점토도리·오뚝군의 최신 정본 변경은 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 복구한 1,025종 자료에서 전체 문서를 다시 그려 흔들풍손 정본 표시와 문서 중간 누락을 바로잡았다.

## 2026-10-22 · gpt · 점토도리 이미지 9장 등록과 경장 정본 고정
- data/face-design.json — 점토도리 경장 등록 상태와 긴 히메컷·일자 앞머리를 실제 제출 기록으로 잠갔다.
- docs/CHARACTER_FACE_DESIGNS.md — 점토도리 ①이 정본임을 생성 자료에서 다시 그렸다.

## 2026-10-22 · gpt · 오뚝군 이미지 9장 등록과 경장 정본 고정
- data/face-design.json — 오뚝군 경장 등록 상태와 짧은 레트로 웨이브·옆 앞머리를 실제 제출 기록으로 잠갔다.
- docs/CHARACTER_FACE_DESIGNS.md — 오뚝군 ①이 정본임을 생성 자료에서 다시 그렸다.

## 2026-10-22 · gpt · 가재장군 이미지 9장 등록과 경장 정본 고정
- data/face-design.json — 가재장군 경장 등록 상태와 긴 울프컷·불규칙 앞머리를 실제 제출 기록으로 잠갔다.
- docs/CHARACTER_FACE_DESIGNS.md — 가재장군 ①이 정본임을 생성 자료에서 다시 그렸다.

## 2026-10-22 · claude · 도트 포켓몬 — 연구소 바닥·캡슐을 열면 뛰쳐나오기·도감 상세
- index.html — 연구소 바닥(캡슐 벽 밑 .lab-floor): 도트가 있는 포켓몬이 거닌다(좁으면 둘·넓으면 셋, 날마다 차례가 돈다), 누르면 진열된 포켓몬은 그 캡슐이 열리고 없으면 도감으로. 캡슐을 열면 그 포켓몬의 도트가 유리가 걷히는 사이 캡슐에서 튀어나와 화면 바닥을 거닌다(눌러도 캡슐은 그대로, 닫으면 캡슐로 뛰어 들어간다). 도트가 없으면 아무것도 없다 — 연구소는 그대로
- dex.html — 상세의 도트 줄(작은 무대, 누르면 반응)·목록 칸의 「도트」 표(오른쪽 위)
- data/sprites.json — 새 자료(인물은 아직 없다 — 도트 공방의 「인물 칸 복사」를 actors 에 넣는다, 그림은 pkm-atelier-img-2/sprites/)
- lib/words.js — home.dot.* · dex.dot.*, lib/capsule.css — .lab-floor, lib/sprite-actor.js — 공방 모음 원본(mount 더함)
- tests/dot-screen.cjs — 새 검사(시험 자료 셋, tests/fixtures/make-sprites.py 가 그린다) · tests/browser-harness.cjs — files·imgRoot(sprites/)·reducedMotion · AGENTS.md

## 2026-10-22 · claude · 도트 재생기 v2 를 받아 둔다
- lib/sprite-actor.js · lib/sprite-actor.css — 공방 모음 원본 v2(floor·popOut·actorFor/forCard 더함) 그대로 복사. 아직 부르는 화면은 없다
- tests/sprite-actor-copy.cjs — v2 의 내보내기 일곱

## 2026-10-22 · claude · 도트 재생기 공용 모듈을 받아 둔다
- lib/sprite-actor.js · lib/sprite-actor.css — 다섯 공방이 같이 쓰는 도트 인물 재생기(판 v1). 원본은 공방 모음(polos0117.github.io)의 sprite-actor.js·.css, 글자 하나 다르지 않게 복사했다. 아직 부르는 화면은 없다 — 도트 인물은 공방 모음의 도트 공방(dot.html)에서 만들고 data/sprites.json 을 두면 세운다
- tests/sprite-actor-copy.cjs — 새 검사: 복사본이 원본과 같다 · AGENTS.md — 공용 모듈 한 줄과 검사 목록

## 2026-10-22 · gpt · 가재군 경장 정본 확정
- data/face-design.json — 가재군의 경장 ①을 정본으로 표시하고 실제 제출 프롬프트의 머리 기록을 잠금.
- docs/CHARACTER_FACE_DESIGNS.md — 가재군의 정본 표시를 자료에서 다시 렌더링.

## 2026-10-22 · gpt · 메깅 경장 정본 확정
- data/face-design.json — 메깅의 등록 표시와 경장 ① 머리 기록 잠금을 반영. 후속 여덟 장은 정본 및 각 닫힌 폼에서 이어 생성.
- docs/CHARACTER_FACE_DESIGNS.md — 메깅의 정본 표시를 자료에서 다시 렌더링.

## 2026-10-22 · gpt · 트리토돈·겟핸보숭 18장 등록과 경장 정본 고정
- data/face-design.json — 두 종의 경장 ①을 정본으로 표시하고 생성 기록의 머리 설계를 잠금. 동시 등록된 메깅은 등록 여부만 도감과 동기화하며 얼굴·머리는 그대로 보존.
- docs/CHARACTER_FACE_DESIGNS.md — 두 종의 정본 표시와 잠금 기록 경로를 도구로 다시 출력.
- 그림·생성 기록은 pkm-atelier-img-2의 c9142a1(트리토돈 9장)·57d7717(겟핸보숭 9장)에 반영. 폼 3·개방 3·일상 3이며, 트리토돈 일상 1은 막힌 란제리 대신 계획기로 예약한 오피스 테마 행사 장면.

## 2026-10-22 · claude · 일상컷 계획기 — 고르기는 도구가, 생김새는 Rust 가 잰다
- lib/casual-plan.js — 새 계획기. 장부(최근 예시·갈래 사용·필수 갈래 자리·비교 대상의 짝과 옷)를 읽어 세 컷의 갈래·예시·표정·포즈·방향·프레이밍·렌즈·세 축·옷 종류·드러내는 방식·장면 첫머리를 정한다. 같은 씨앗이면 같은 답, 배치 안에서는 앞사람의 새 값을 뺏지 않고, 피크닉에 도발 표정·한복에 달리기 같은 어긋난 짝은 표로 막는다. 세션이 손으로 고르던 것이 계속 같은 장면으로 몰렸다
- tools/casual-plan.cjs — 명령줄. 그림 저장소를 당겨 장부를 새로 읽고, `casual-ledger.py check` 를 통과할 때까지 다시 고르고, `--reserve --push` 로 세션 예약까지 올린다. `--refill`·`--avoid`·`--keep` 으로 빈 컷·막힌 컷만 다시 정하고, 컷마다 생성기 주소를 낸다
- tools/casual-ledger.py — 예약을 세션마다 따로 파일(records/casual-reservations/<세션>.json)에 둔다(한 장부에 같이 쓰다 push 가 엇갈려 남의 예약을 지웠다). 등록 차례를 img.json added_at → added → 폴더 날짜 → 온전한 git 이력으로 세고(얕은 clone 커밋 시각으로 차례가 뒤섞였다), `view` 명령을 더했다
- rust/ — casual-look: 일상컷을 윤곽(HOG)·밝기 배치·색으로 재어 `index`(data/casual-look.json, 몰림)·`check`(올리기 전 문턱, 다른 캐릭터와 점수 215 미만이면 막음)·`pairs`. 문턱은 실제 1123컷을 눈으로 맞췄다. art-core 는 book-atelier 에서 옮겨 왔다. rust/README.md
- data/casual-look.json — 첫 색인 1123컷. 가장 몰린 예시는 swimwear/shoreline_walk
- lib/prompt-ui.js · prompt.html · lib/words.js — 생성기가 `?mech=<카드>&casual=<값>` 을 받아 일상컷으로 열고 값을 채워 모두 잠그며, 장면·의상 칸은 비우고 주소에서 지운다(새로고침이 손본 값을 덮지 않게). 모르는 값은 비우고 알린다. ?v=plan1
- .github/workflows/register-images.yml — img.json 이 바뀌면 생김새 색인을 다시 짓는다(실패해도 등록은 막지 않는다)
- IMAGE_RULES.md — 일상컷 순서: 계획기로 정하고 생성기 주소로 열기, 올리기 전 casual-look check, 막히면 --avoid·--keep
- tests/casual-plan.cjs · tests/casual-plan-screen.cjs · tests/casual-ledger.py · AGENTS.md — 서른 명 차례로 check 통과, 배치·다시 채우기·피할 값·만든 컷 두기, 생성기 주소 왕복과 화면, 세션별 예약

## 2026-10-22 · claude · 도감 최근 추가 — 같은 날 안에서는 늦게 들어온 그림부터
- dex.html — "최근 추가" 띠가 같은 날 그림을 도감 번호 차례로 세워, 10-21(UTC) 하루에 44종 396장이 들어오자 24칸이 번호 낮은 고래왕 쪽으로만 차고 방금 올린 샤로다·미꾸리·깝질무는 밀려 안 보였다. 같은 날 안은 들어온 시각(added_at)이 늦은 것부터, 시각이 같거나 없으면 도감 번호 차례. img.js ?v=recent2
- lib/img.js — `added_at` 을 읽는 `addedAtOf`(날짜가 있는 파일만)
- tools/register-images.py — `added_at`({파일: "YYYY-MM-DDTHH:MM:SSZ"}, 최근 30일만): 새로 등록한 파일은 지금 시각, 시각이 없는 최근 파일은 온전한 이력에서 적힌 날짜와 하루 안의 커밋 시각(UTC)으로 메운다(워크플로가 자정 넘어 등록하면 하루 어긋난다). 30일이 지나면 걷는다
- data/img.json — 손으로 한 번 돌려 최근 그림 1296장(10-13~10-21, 모두 2번 저장소)의 시각을 이력에서 메웠다
- tests/register-images.py · tests/dex-recent.cjs — 시각: 새 파일·30일·하루 안 이력, 띠: 같은 날은 늦은 시각부터(번호로는 24칸 밖인 둘이 그날 맨 앞)

## 2026-10-22 · gpt · 샤로다 9장 정본 확정
- data/face-design.json — 최신 1025종 얼굴 설계를 보존하고 샤로다 경장 ①의 정본·머리 잠금만 반영했다.
- docs/CHARACTER_FACE_DESIGNS.md — 전체 설계와 샤로다의 정본 표시를 도구로 렌더했다.
- docs/image-batches/serperior-20261022.md — 9장 파일·참조·해시·제출 프롬프트·검수와 차단 후 재계획 기록을 남겼다.

## 2026-10-22 · gpt · 샤비 9장 생성 기록
- docs/image-batches/servine-20261022.md — 경장 정본·9장 이미지 커밋·참조와 검수 기록 위치를 남겼다. 동시 작업의 최신 얼굴 자료에서 샤비 정본·머리 잠금이 이미 반영된 것을 확인했다.

## 2026-10-22 · gpt · 체리꼬·깝질무 18장 정본 확정
- data/face-design.json — 체리꼬·깝질무의 경장 정본과 머리를 잠그고 자동 등록된 샤비의 등록 표시를 최신 자료와 맞췄다. 다른 세션의 전체 자료 복구와 솔록·미꾸리 정본 변경을 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 복구된 전체 1025종 자료에서 정본 표시와 머리 잠금을 렌더했다.
- docs/image-batches/cherrim-20261022.md · docs/image-batches/shellos-20261022.md — 캐릭터별 9장과 예약·그림 커밋·정본 해시·실제 검수·자동 등록 근거를 기록했다.


## 2026-10-22 · gpt · 미꾸리 9장 정본 확정
- data/face-design.json — 미꾸리 경장 ①을 정본으로 표시하고 머리 기록을 잠갔다. 솔록 반영 때 발생한 1 MiB 전송 생략은 전체 1025종을 복구하여 정확한 Git blob 해시 대조(2148ed4)로 해결했다.
- docs/CHARACTER_FACE_DESIGNS.md — 최신 다른 종의 설계를 보존하면서 정본 집계를 렌더했다. 전송 크기 제한으로 생략된 전체 문서를 복구하고 Git blob 해시로 일치를 확인했다.
- docs/IMAGE_BATCH_BARBOACH_20261022.md — 9장 생성·검수·이미지 커밋과 경장 해시를 기록했다.

## 2026-10-22 · gpt · 솔록 9장 정본 확정
- data/face-design.json — 솔록 경장 ①을 정본으로 표시하고 머리 기록을 잠갔다.
- docs/CHARACTER_FACE_DESIGNS.md — 최신 다른 종의 설계를 보존하면서 정본 집계를 렌더했다.
- docs/IMAGE_BATCH_SOLROCK_20261022.md — 9장 생성·검수·이미지 커밋과 경장 해시를 기록했다.

## 2026-10-22 · gpt · 파비코리·쟝고 18장 정본 확정
- data/face-design.json — 두 경장 ①을 정본으로 표시하고 머리 기록을 잠갔다. 검사 중 발견한 전송 생략 손상은 동시 작업의 최신 복구본에서 해결됐음을 확인했으며 루나톤·세비퍼를 포함한 다른 종의 최신 설계를 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 전체 1025종 자료와 두 경장의 정본 집계를 그대로 렌더했다.
- docs/image-batches/altaria-20261022.md · docs/image-batches/zangoose-20261022.md — 각각 9장, 예약·그림 커밋·정본 해시·실제 검수 기록을 남겼다.


## 2026-10-22 · gpt · 루나톤 이미지 9장 정본 확정
- data/face-design.json — 루나톤 경장 ①의 등록 표시와 머리 정본 잠금을 반영했다. 큰 파일 전송 뒤 원본·원격 blob 해시를 대조해 전체 내용을 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 루나톤 정본 표시와 집계를 렌더하고 전송 중 잘린 문서를 정상 원본으로 복구했다.
- docs/image-batches/lunatone-20261022.md — 이미지·예약·정본 해시·실제 검수·자동 등록을 기록했다.

## 2026-10-22 · gpt · 세비퍼 이미지 9장 정본 확정
- data/face-design.json — 세비퍼 경장 ①을 정본으로 표시하고 종별 머리를 잠갔다. 동시 등록된 파비코리는 등록 표시만 동기화하고 다른 종의 설계는 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시와 집계를 같은 자료에서 렌더했다.
- docs/image-batches/seviper-20261022.md — 그림 커밋·예약·정본 해시·실제 검수와 자동 등록을 기록했다.

## 2026-10-22 · gpt · 주리비얀 경장 개방 보충으로 9장 완성
- docs/image-batches/snivy-20261022.md — 사용자가 제공·확정한 경장 개방의 원본·변환본·해시·커밋과 자동 등록을 기록하고 이전 보류 상태를 해소했다.

## 2026-10-22 · gpt · 체리버 이미지 9장 정본 확정
- data/face-design.json — 체리버 경장 ① 기록값으로 머리를 잠가 정본을 보존하고 동시 자동 등록된 주리비얀의 등록 여부 표시만 도감과 일치.
- docs/CHARACTER_FACE_DESIGNS.md — 체리버의 등록·머리 정본 표시를 렌더.
- docs/image-batches/cherubi-20261022.md — 이미지 커밋·생성·파일 복구·관찰 검수 기록.

## 2026-10-22 · gpt · 주리비얀 이미지 8장 등록·정본 기록
- data/face-design.json — 주리비얀 경장 ①을 정본으로 표시하고 생성기의 페더컷 설계를 잠갔다. 동시 자동 등록된 체리버는 등록 표시만 동기화하고 다른 종의 설계는 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시와 집계를 도구로 갱신했다.
- docs/image-batches/snivy-20261022.md — 이미지·자동 등록·검수·정본 해시와 경장 개방 1장 필터 차단을 기록했다.

## 2026-10-22 · gpt · 플로젤 이미지 9장 정본 확정
- data/face-design.json — 플로젤 경장 ①의 기록값으로 머리를 잠가 후속 생성의 정본을 보존.
- docs/CHARACTER_FACE_DESIGNS.md — 같은 자료의 정본·머리 잠금 표시를 렌더.
- docs/image-batches/floatzel-20261022.md — 이미지 커밋·참조·검수·차단 후 대체 장면 기록.

## 2026-10-22 · gpt · 비크티니 이미지 9장 등록·정본 기록
- data/face-design.json — 비크티니 경장 ①을 정본으로 표시하고 실제 생성기 머리 설계를 잠갔다. 다른 종의 설계는 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시와 집계를 도구로 갱신했다.
- docs/image-batches/victini-20261022.md — 이미지·예약·자동 등록 커밋, 정본 해시와 검수 기록을 연결한다.

## 2026-10-22 · gpt · 파비코 이미지 9장 등록·정본 기록
- data/face-design.json — 파비코 경장 ①의 얼굴·짧은 페더컷을 잠갔다. 동시에 반영된 브이젤 작업의 정본 표시와 기존 설계는 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시와 집계를 도구로 갱신했다.
- docs/image-batches/swablu-20261022.md — 이미지·장부·등록 커밋과 정본 해시·검수·커피 동작 보완을 기록했다.

## 2026-10-22 · gpt · 얼굴 설계 자료 전송 손상 복구 기록
- data/face-design.json — 이전 업로드 과정의 출력 길이 제한으로 손상된 파일을 정상본으로 복구했다. 분할 바이너리 전송 후 Git blob 해시 일치를 확인했다(a879034).
- docs/CHARACTER_FACE_DESIGNS.md — 같은 전송 제한에 잘린 문서를 정상본으로 복구하고 자료와의 일치 검사를 다시 통과시켰다.

## 2026-10-22 · gpt · 브이젤 이미지 등록과 인물 정본
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 브이젤 경장 ①의 얼굴·머리를 정본으로 표시한다.
- docs/image-batches/buizel-20261022.md — 9장과 예약·실제 제출·색상표 라벨 부분 수정·검수·등록 커밋을 연결한다.

## 2026-10-22 · gpt · 파치리스 이미지 9장 검수 기록
- docs/image-batches/pachirisu-20261022.md — 경장 정본·실제 제출·해시·예약·검수·도감 등록 커밋을 연결한다.

## 2026-10-22 · gpt · 밤선인 이미지 9장 등록·정본 기록
- data/face-design.json — 밤선인 경장 ①의 얼굴·머리를 정본으로 잠그고, 함께 자동 등록된 파치리스의 기존 경장 기록 상태도 동기화했다. 기존 얼굴 설계는 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시와 실제 기록값을 도구로 다시 그렸다.
- docs/image-batches/cacturne-20261022.md — 이미지·장부·등록 커밋과 정본 해시·검수 근거를 남겼다.

## 2026-10-21 · gpt · 선인왕 이미지 등록과 인물 정본
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 등록된 선인왕 경장을 얼굴·머리 정본으로 표시하며 다른 종의 설계는 보존한다.
- docs/image-batches/cacnea-20261021.md — 이미지 9장·예약·실제 제출·부분 수정·검수 기록을 연결한다.

## 2026-10-21 · gpt · 플라이곤 이미지 등록과 인물 정본
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 등록된 플라이곤 경장을 얼굴·머리 정본으로 표시하며 다른 종의 설계는 보존한다.
- docs/image-batches/flygon-20261021.md — 이미지 9장과 복구·예약·실제 제출·검수 기록을 연결한다.

## 2026-10-21 · gpt · 비퀸 이미지 등록과 인물 정본
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 등록된 비퀸 경장을 얼굴·머리 정본으로 표시한다.
- docs/image-batches/vespiquen-20261021.md — 이미지 9장, 장부 예약과 제출·검수 기록을 연결한다.

## 2026-10-21 · gpt · 세꿀버리 이미지 등록과 인물 정본
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 등록된 세꿀버리 경장을 얼굴·머리 정본으로 표시한다.
- docs/image-batches/combee-20261021.md — 이미지 9장, 장부 예약과 제출·검수 기록을 연결한다.

## 2026-10-21 · gpt · 나메일 이미지 등록과 인물 정본
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 등록된 나메일 경장을 얼굴·머리 정본으로 표시한다.
- docs/image-batches/mothim-20261021.md — 이미지 9장, 장부 예약과 제출·검수 기록을 연결한다.

## 2026-10-21 · gpt · 도롱마담 이미지 등록과 인물 정본
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 등록된 도롱마담 경장을 얼굴·머리 정본으로 표시한다.
- docs/image-batches/wormadam-20261021.md — 이미지 9장, 장부 예약과 제출·검수 기록을 연결한다.
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 이미 등록된 비브라바의 누락된 정본 표시도 실제 생성 기록으로 맞춘다.

## 2026-10-21 · claude · 도감 즐겨찾기 — 지금 보이는 그림을 하트로 담고, 공방 모음에서 모아 본다
- lib/favorites.js — 공방 넷과 공방 모음(polos0117.github.io)이 같이 쓰는 즐겨찾기 모듈(판 v1). 원본은 공방 모음의 favorites.js, 글자 하나 다르지 않게 복사했다. 열쇠 atelier_favorites_v1(한 출처라 공방끼리 같은 목록), 약속은 그쪽 README 「즐겨찾기」절
- dex.html — 상세의 진열 줄 앞에 하트 「즐겨찾기」(aria-pressed) — 카드가 아니라 큰 그림에 떠 있는 그 그림(폼·연출·일상)을 담는다. 담은 수 「즐겨찾기 n」 은 /favorites.html 로, 담았다·뺐다·저장이 막혔다는 알림(aria-live). ?mech=&pic= 로 오면 그 그림의 화풍·폼·컷으로 열고, 목록 주소에서는 pic 을 지운다
- lib/words.js — dex.fav.* 낱말 여섯
- tests/dex-favorites.cjs — 새 검사: 하트·저장된 칸의 모양·그림마다 따로·새로고침·link 로 열기·저장 막힘·다섯 크기 44px·넘침·초점, 공방 모음 원본과 같은 파일인가 · AGENTS.md — 공용 모듈 한 줄과 검사 목록

## 2026-10-21 · claude · 도감 상세에 움직임 — 켄 번스·오버드라이브 열리기·타입 입자

- lib/scene-motion.js · lib/scene-motion.css — 공방 넷이 같이 쓰는 움직임 모듈(판 1)을 book-atelier 에서 글자 하나 바꾸지 않고 가져왔다. 고칠 때는 원본(book)에서 판을 올리고 다시 복사한다. 설명은 book-atelier docs/SCENE_MOTION.md
- dex.html — 큰 그림에 켄 번스. 같은 장갑의 폼 ↔ 그 오버드라이브는 열리기(오버드라이브로 갈 때만 그 종의 타입 입자가 터진다), 다른 폼·연출컷·일상컷으로 바꾸면 넘기기. 오버드라이브 그림에만 타입 입자가 옅게 떠돈다. 크게 보기는 켄 번스·입자 없음. 상세에 "움직임 켜기·끄기"(열쇠 atelier_motion_v1, 다른 공방과 같이), 동작 줄이기면 잠긴다
- lib/dex-filter.js — 타입 → 입자 표(`PARTICLES`·`particlesOf`). 첫 타입, 노말이 앞이고 둘째 타입이 있으면 둘째(노말·비행 → 안개)
- lib/words.js — `motion.*` 낱말 넷
- tests/scene-motion.cjs — 새 검사: 같은 파일·타입 표, 입자·켄 번스·열리기·넘기기·스위치 저장·동작 줄이기, 도감 상세, 다섯 크기 넘침·오류 없음 · AGENTS.md — 검사 목록에 한 줄
- 집 화면 캡슐의 "오버드라이브 보기" 는 그대로 — 캡슐마다 두 겹을 CSS 로 바꾸는 자리라 열리기를 얹으면 작은 손질이 아니다

## 2026-10-21 · gpt · 톱치 이미지 등록과 인물 정본
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 등록된 톱치 경장을 얼굴·머리 정본으로 표시한다.
- docs/image-batches/trapinch-20261021.md — 이미지 9장, 장부 예약과 제출·검수 기록을 연결한다.

## 2026-10-21 · claude · 테마를 공방마다 따로

- lib/workspace-theme.js — 다섯 공방이 한 주소(polos0117.github.io) 아래라 localStorage 를 같이 쓰는데, 건담·pkm·신화가 테마를 같은 열쇠 `atelier_theme_v1` 에 적어 한 공방에서 고르면 다른 공방 테마가 바뀌었다(건담은 이름이 달라 기본으로 되돌아갔다). 이 공방 열쇠 `pkm_theme_v1` 로. 처음 한 번만 옛 열쇠의 값이 이 공방 테마이면 옮겨 오고, 옛 열쇠는 지우지 않는다. 화면 밀도는 그대로 함께 쓴다
- tests/workspace-theme.cjs — 새 열쇠, 옛 값 한 번 옮기기, 다른 공방 이름은 안 옮김, 여기서 바꿔도 옛 열쇠는 그대로 · tests/home-screen.cjs — 심는 열쇠

## 2026-10-21 · gpt · 도롱충이 그림 정본 등록
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 도롱충이 9장 등록에 맞춰 경장 ①을 정본으로 표시하고 실제 생성기 기록의 짧은 양갈래·가른 앞머리를 잠갔다.
- docs/image-batches/burmy-20261021.md — 그림 커밋·썸네일·도감 등록과 일상 2번 글자 부분 수정 및 원본 보관 위치를 기록했다.

## 2026-10-21 · gpt · 바리톱스 이미지와 얼굴 설계
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 바리톱스·도롱충이 얼굴 설계의 원작 해석 근거를 보완하고, 바리톱스 9장의 경장 인물 기준과 제출 기록을 연결한다.
- docs/image-batches/bastiodon-20261021.md — 이미지 9장과 썸네일·도감 등록 성공 및 생성 기록 위치를 남긴다.

## 2026-10-21 · claude · 말풍선 — 줄에 놓인 카드가 도감 글을 한마디
- lib/speech.js — 새 파일(원본은 지도 저장소 speech.js, 다섯 저장소에 같은 파일). 요소 위에 꼬리 달린 풍선 — 둘까지, 글 길이만큼, 움직임 줄이기면 애니메이션 없이. 화면 말 없음
- lane.html — 놓거나 진화한 카드(내 것도 상대 것도)가 card.json 의 도감 글(text)을 스택 위 풍선으로
- gwent.html — 놓인 카드가 도감 글을 그 자리 위 풍선으로
- tests/lane-screen.cjs · tests/gwent-screen.cjs — 놓은 뒤 풍선(앞 수의 풍선이 남아 있을 수 있어 글로 찾는다)

## 2026-10-21 · claude · 도감 최근 추가 띠·새 그림 표시 — img.json 에 들어온 날(added)
- tools/register-images.py — data/img.json 에 `added`({파일: "YYYY-MM-DD"})를 적는다. 이번 실행에 새로 등록한 파일은 오늘(UTC) 날짜, 적힌 날짜는 그대로, 날짜 없는 등록 파일은 그 그림 저장소의 git 이력에서 처음 더한 커밋 날짜(%cs, 이름 바꾸기도 더하기로)로 메운다. 얕은 받기(shallow)는 첫 커밋이 모든 파일을 "더한" 것으로 보여 날짜를 지어내므로 메우지 않는다 — 워크플로는 그림 저장소를 얕게 받으므로 CI 에서는 새 파일에 오늘 날짜만 붙는다(워크플로는 안 고쳤다). 날짜를 모르면 비운다. `--history <저장소>=<clone>` 으로 다른 자리의 온전한 clone 이력을 쓸 수 있다
- data/img.json — 한 번 메웠다: 등록 파일 3143장 모두 그림 저장소 두 곳의 전체 이력(blobless clone)에서 날짜를 얻었다(2026-09-17 ~ 10-21). note 에 added 모양을 적었다
- dex.html — 목록 맨 위 "최근 추가" 띠(UTC 최근 7일, 새것부터 24장, 같은 날은 도감 번호 차례, 누르면 그 카드를 그 그림으로 연다, 없으면 숨김). "새" 표시는 이 브라우저의 지난 방문 뒤 들어온 그림 — 대표 이미지 칸은 카드에 새 그림이 있으면, 컷을 고른 칸·상세의 폼/연출/일상 칸은 그 그림이면. 방문 기록(pkm_dex_seen_v1)은 시계가 아니라 자료로 적는다: 떠날 때(pagehide·화면 숨김) 가장 늦은 날과 그날 그림을 적고, 기준은 탭을 처음 연 때 sessionStorage 에 잡아 보는 동안 표시가 안 사라진다. 첫 방문은 표시 없음. "새 그림만" 은 필터 상자(5칸 고르개 격자)에 끼우면 줄이 하나 남아 목록 줄의 "작게 보기" 옆 눌림 단추로 두었다 — 새 그림이 있을 때만 보이고, 주소·저장에 안 남기며 초기화가 푼다
- lib/img.js — img.json 을 읽을 때 added 도 받아 둔다(setAdded · addedOf · addedAll)
- lib/gallery.css — 띠(제 안에서만 옆으로 구름, 초점 테두리가 안 잘리게 안쪽 여백)와 "새" 표시(테마마다 읽히게 글자색·바탕색을 뒤집음)
- lib/words.js — 최근 추가·새 표시·새 그림만 낱말
- tests/register-images.py — added: 새 파일은 오늘 · 적힌 날짜 유지 · 이력이 없으면 비움 · git 이력으로 메움(교체는 더하기가 아님) · --history · 얕은 받기는 안 믿음
- tests/dex-recent.cjs — 새 브라우저 검사: 날짜를 심은 img.json 과 지난 방문 기록으로 띠·새 표시·새 그림만·떠날 때 기록·첫 방문·빈 창 숨김·다섯 크기(옆 넘침·44px·초점)
- tests/dex-nav.cjs — 3번(큰 그림 넘기기)이 맨 위로 굴린 뒤 보이는 칸을 찾았는데, 띠가 휴대폰에서 첫 줄을 화면 밖으로 민다. 목록 첫 줄로 굴려서 찾는다(띠가 없는 주에도 같다)
- AGENTS.md — 검사 목록에 dex-recent 한 줄

## 2026-10-21 · claude · 오늘 기록 — 네 놀이가 끝나면 공방 지도가 읽는 칸에 적는다
- lib/today.js — 새 파일. 다섯 공방이 한 출처(polos0117.github.io)라 localStorage 를 같이 쓴다: 판이 끝나면 atelier_today_v1:pokemon 에 {d, n, w, daily, at, seen} 한 칸(bump), 다녀가면 seen(visit), 날짜 씨앗(seed), ?daily(isDaily). 모양의 약속은 지도 저장소 README 「오늘 기록」절, 다섯 저장소에 같은 파일
- lib/survey-ui.js · survey.html — 작전 시작은 이미 오늘 날짜가 씨앗이라 그대로 오늘의 판: 끝나는 수에서 한 칸(목표 30을 넘기면 승, 오늘 날짜 씨앗이면 daily), 지도에서 ?daily 로 왔고 진행 중인 작전이 없으면 바로 시작, 열면 다녀간 자국
- lane.html · gwent.html — 정산할 때 한 칸(이기면 승), 열면 다녀간 자국
- run.html — 런이 won/lost 로 넘어가는 수에서 한 칸(전환일 때만 — 새로고침으로 두 번 안 적힌다), 열면 다녀간 자국
- tests/survey-screen.cjs · run-screen.cjs · lane-screen.cjs · gwent-screen.cjs — 끝난 뒤 오늘 기록 칸(판 수·승·daily·다녀간 자국)

## 2026-10-21 · gpt · 방패톱스 그림 정본 등록
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 방패톱스 9장 등록에 맞춰 경장 ①을 얼굴·머리 정본으로 표시하고 실제 제출한 짧은 일자 컷·일자 앞머리를 잠갔다.

## 2026-10-21 · gpt · 램펄드 그림 정본 등록
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 램펄드 9장 등록에 맞춰 경장 ①을 얼굴·머리 정본으로 표시하고 실제 제출한 긴 울프컷·불규칙 앞머리를 잠갔다.

## 2026-10-21 · gpt · 얼루기 이미지 9장 정본 등록
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 얼루기 경장 ①을 정본으로 표시하고 긴 땋은 머리 기록값을 잠갔다. 앞선 전송에서 잘린 큰 설계 파일 2개는 정상 원본으로 복구했으며 이후 업로드는 바이트 해시를 대조한다.
- docs/image-batches/spinda-20261021.md — 캐릭터별 이미지 커밋과 생성·검수 기록 및 장부 완료 반영을 남겼다.

## 2026-10-21 · gpt · 피그킹 이미지 9장 정본 등록
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 등록된 경장 ①을 얼굴·머리 정본으로 표시하고 기록값으로 머리를 잠갔다.
- docs/image-batches/grumpig-20261021.md — 이미지 커밋과 실제 생성·검수 기록 위치를 남겼다.

## 2026-10-21 · gpt · 폭타 일상 1번 손 중복 수정
- pkm-atelier-img-2/img/폭타_glossy_promo_f_casual1.webp — 거울 앞에서 머리를 만지는 컷의 목덜미 옆에 추가된 손을 부분 수정하고, 같은 파일명으로 교체했다. 원래 장면·인물·의상은 유지했다.
- pkm-atelier-img-2/records/camerupt-20261021 — 수정 전후 해시·부분 수정 프롬프트·첨부 기준과 손 검수 결과를 기록했다.

## 2026-10-21 · gpt · 두개도스 경장 정본 등록
- data/face-design.json — 두개도스 경장 ①을 정본으로 표시하고 실제 제출한 울프컷 설계를 잠갔다. 돔·가시·부리를 사람 얼굴로 해석한 이유를 보충했다.
- docs/CHARACTER_FACE_DESIGNS.md — 얼굴·머리 정본 표시와 설계 이유를 자료에서 다시 렌더했다.
- docs/image-batches/cranidos-20261021.md — 9장 생성·검수·그림 커밋과 등록 기록을 남겼다.

## 2026-10-21 · gpt · 피그점프 9장 등록과 경장 정본 표시
- data/face-design.json — 피그점프 경장 ①을 정본으로 표시하고 실제 제출한 HAIR 설계를 잠갔다. 현재 도감과 등록 표시를 동기화했다: 피그점프.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시와 머리 기록을 자료에서 다시 그렸다.
- docs/image-batches/spoink-20261021.md — 9장 생성·검수와 이미지 저장소 커밋을 기록했다.

## 2026-10-21 · gpt · 로즈레이드 경장 정본 등록
- data/face-design.json — 로즈레이드 경장 ①을 정본으로 표시하고 실제 제출한 머리 설계를 잠갔다. 원작 곡선·가면·꽃잎을 사람 얼굴로 해석한 이유를 보충했다.
- docs/CHARACTER_FACE_DESIGNS.md — 얼굴·머리 정본 표시와 설계 이유를 자료에서 다시 렌더했다.
- docs/image-batches/roserade-20261021.md — 9장 생성·검수·그림 커밋과 자동 썸네일·도감 등록 성공을 기록했다.

## 2026-10-21 · gpt · 코터스 9장 등록과 경장 정본 표시
- data/face-design.json — 코터스 경장 ①을 정본으로 표시하고 실제 제출한 HAIR 설계를 잠갔다. 현재 도감과 등록 표시를 동기화했다: 코터스, 로즈레이드.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시와 머리 기록을 자료에서 다시 그렸다.
- docs/image-batches/torkoal-20261021.md — 9장 생성·검수와 이미지 저장소 커밋을 기록했다.

## 2026-10-21 · gpt · 폭타 9장 등록과 정본 표시
- data/face-design.json — 폭타 경장 ①을 정본으로 표시하고 실제 생성기의 머리 설계 기록으로 잠갔다.
- docs/CHARACTER_FACE_DESIGNS.md — 폭타의 정본 표시와 머리 기록을 자료에서 다시 그렸다.

## 2026-10-21 · gpt · 럭시오 경장 정본 등록
- data/face-design.json — 럭시오의 경장 ①을 정본으로 표시하고 실제 생성기 HAIR 설계에 따른 머리를 잠갔다. 기존 인물의 얼굴 설계는 유지했다.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시를 자료와 같은 표로 다시 렌더했다.

## 2026-10-21 · gpt · 꼬링크 경장 정본 등록
- data/face-design.json — 꼬링크의 경장 ①을 정본으로 표시하고 실제 생성기 HAIR 설계에 따른 머리를 잠갔다. 기존 인물의 얼굴 설계는 유지했다.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시를 자료와 같은 표로 다시 렌더했다. 기존 등록·기록 불일치만 동기화: 폭타, 럭시오.

## 2026-10-21 · gpt · 렌트라·꼬몽울 9컷 등록과 정본 머리 보존
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 렌트라·꼬몽울의 경장 ①을 정본으로 표시하고 제출한 HAIR 설정을 잠갔다. 같은 시점에 자동 등록된 둔타·꼬링크와 고래왕의 기록도 현재 등록부·경장 기록에 맞춰 반영했다.
- tools/face-design.py — HAIR 줄로 확정한 머리가 이미 잠긴 상태에서도 다시 build 할 때 유지되게 했다. 직접 고른 UI 값이 있으면 그 값이 우선하며, HAIR가 없는 옛 그림에는 설계를 새로 부여하지 않는다.
- tests/face-design-hair-lock.py — 최초 잠금·두 번째 build의 머리 보존·HAIR가 없는 옛 기록의 미지정 상태를 검사한다. 수정 전 조건에서 두 번째 build 검사가 실패함을 확인했다.


## 2026-10-21 · gpt · 둔타 9장 등록과 정본 표시
- data/face-design.json — 둔타 경장 ①을 정본으로 표시하고 실제 생성기의 머리 설계 기록으로 잠갔다.
- docs/CHARACTER_FACE_DESIGNS.md — 둔타의 정본 표시와 머리 기록을 자료에서 다시 그렸다.

## 2026-10-21 · claude · 종별 머리 설계 — 헤어스타일이 몇 가지로 몰리지 않게
- tools/face-design.py — 얼굴 설계에 머리(헤어스타일·길이·앞머리)를 더했다. 원작 단서 표(HAIR_CUES: 긴 귀·꼬리→트윈테일·땋은 머리, 볏·갈기→울프컷·하이 포니테일, 불꽃→윈드스웹트, 물·지느러미→웨이브, 잎·꽃→반묶음·크라운 브레이드, 둥근 몸→곱슬·스페이스 번, 에스퍼·페어리→히메컷·시뇽·드릴 컬, 돌·강철→블런트·비대칭·언더컷, 고스트·악→한쪽 눈을 덮는 앞머리)로 고르고 분포(한 가지 8%·보브 4%)·진화 계열 잇기·옆 번호 다름을 build 와 --check 가 지킨다. 남성 전용 값은 쓰지 않는다. 경장 ①이 등록된 종은 그림 저장소 기록(*-ui.json·제출 프롬프트, 읽기만)의 값으로 잠근다(hair_locked) — 기록에 머리가 없으면 표가 정하지 않는다.
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 1025종 머리 값·이유·단서·조정과 HAIR 줄, 머리 규칙과 분포 절.
- lib/prompt-spec.js · lib/prompt-anthro.js — HAIR_KEYS 와 `HAIR:` 줄. 새 인물(경장 ①)에만 FACE 바로 뒤에 싣고, 헤어스타일을 직접 고르면 줄 전체, 길이만 고르면 컷과 길이, 앞머리만 고르면 앞머리가 빠진다. 이어가기·개방·일상에는 없다.
- lib/prompt-ui.js · lib/words.js — 설계 칸에 머리 세 항목과 이유를 보이고, 무작위 변경이 설계된 머리를 건드리지 않게.
- tests/face-design.cjs · tests/prompt-engine.cjs · tests/prompt-screen.cjs — 머리 값·여성 값·길이 맞음·상한·계열 잇기·옆 번호·잠금=기록, HAIR 줄 유무(직접 고름·이어가기·일상), 문서=엔진, 예산 440.
- AGENTS.md · IMAGE_RULES.md · docs/PROMPT_REWRITE.md — 설계가 머리도 싣는다는 한 줄씩.

## 2026-10-21 · gpt · 고래왕 이미지 9장 등록
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 긴 고래 체적·작은 눈을 해석한 얼굴과 경장 정본 표시를 기록.
- docs/image-batches/wailord-20261021.md — 9장 생성·검수, 카드 글자 부분 수정과 동일 설정 수영컷 재시도를 기록.

## 2026-10-21 · gpt · 고래왕자 이미지 9장 등록
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 둥근 고래 체적·수염판 입을 해석한 얼굴과 경장 정본 표시를 기록.
- docs/image-batches/wailmer-20261021.md — 9장 생성·검수 기록과 이미지 저장소 커밋을 연결.

## 2026-10-20 · claude · 크게 보기 「원본 열기」를 「원본 크기」로

- dex.html — 크게 보기의 「원본 열기」는 그림 파일을 새 창으로 열었는데, 홈 화면 앱(허브 범위 `/`)에서는 같은 앱 창에 그림만 떠서 돌아올 길이 없었다. 새 창 대신 크게 보기 안에서 제 픽셀 크기로 펼쳐 손가락·휠로 미는 「원본 크기」 단추로(다시 누르면 「화면에 맞추기」, 넘기면 다시 맞춘다). 원본 크기에서는 넘기기 손짓을 끈다
- lib/words.js · lib/gallery.css — 단추 말, 원본 크기 칸(가로·세로로 굴림)
- tests/gallery-screen.cjs — 새 창이 안 열리고, 제 픽셀 크기로 펼치고, 다시 누르면 맞추는지

## 2026-10-20 · claude · 캡슐 둘레를 비웠다 — 머리말 상태줄, 층 안내, 늘 어두운 캡슐 벽

- lib/workspace-ui.js · lib/workspace.css — 머리말이 장식 넷을 겹쳐 입었다(「POKÉMON × MECHA / PKM / 001」 눈썹, 오른쪽 테마 이름·삼색 막대·8px 「CREATURE DESIGN LAB」, 제목 밑 삼색 막대). 문양 + 제목 + 부제만 남기고, 오른쪽에 실제 수치 한 줄 — 등록 종 수·그림 수(data/img.json)·이 테마 진열 n / 12·마지막 패치 날짜(docs/PATCH.md 앞 4KB) — 을 둔다. 못 읽은 값은 칸째 뺀다. 덮개(599px 이하)에서는 숨긴다. 눈썹이 빠진 만큼 넓은 화면 머리말 높이 136→112px
- lib/img.js — load() 가 한 화면 안에서 같은 주소를 한 번만 받는다(화면 몸통과 상태줄이 같이 부른다). 실패는 기억하지 않는다
- index.html · lib/workspace.css · lib/capsule.css — 캡슐 아래 링크 일곱이 같은 둥근 카드에 「A-01 / ARCHIVE」 같은 가짜 번호(차례가 아니다)와 분홍 원 ↗ 를 달고 있었다(HOME_CAPSULE_PLAN 5절에서 온 것). 만드는 곳(도감·프롬프트) 두 칸과 「시험장」 다섯 줄로 나눠 무게를 달리하고, 번호·화살표·그림자를 뺐다. 「발견하고 · 만들고 · 기록하기」 꼬리표도 지웠다
- lib/capsule.css — 캡슐 벽이 --bg 88% 섞임이라 밝은 테마에서 회색 안개처럼 보였다. 테마와 상관없이 흑연색(#16212a→#22323b)으로 고정하고 벽 위 글자·굴림막대도 벽에 맞췄다
- lib/words.js — lab.status.* · home.links · home.arena 를 더하고, 링크 제목의 「기록실 · 」 같은 앞머리를 뗐다. 안 쓰는 app.code · app.brand · workspace.signature · home.*.code · home.tag 를 지웠다
- *.html · lib/prompt-ui.js · lib/survey-ui.js — 꼬리표 ?v=status1
- tests/theme-screen.cjs — 테마 여덟에서 캡슐 벽이 어둡다, 상태줄 값이 자료와 같다, 장식 층이 없다. tests/home-screen.cjs — 칸 둘·줄 다섯, 가짜 번호·화살표 없음. tests/workspace-theme.cjs — 상태줄이 있고 장식 낱말이 없다

## 2026-10-20 · claude · 글꼴 — 한글 고딕 하나를 실제로 불러오고, 명조·자간 준 고정폭 한글을 걷었다

- *.html — 'Pretendard' 를 첫 글꼴로 적었지만 어디서도 불러오지 않아 OS 글꼴로 보였다. 화면 여덟 머리에서 Noto Sans KR(400–800, display=swap)을 Google Fonts 로 불러온다. preconnect 두 줄, 글꼴 css 는 media="print"→onload 로 첫 화면을 막지 않는다. 못 받으면(오프라인·검사) OS 고딕으로 그대로 선다
- lib/workspace.css — 글꼴 토막 --sans(Noto Sans KR 먼저)·--num(고정폭, 숫자에만). body 와 단추·입력칸이 --sans 를 쓴다. 불러오지 않는 Pretendard 는 뺐다. 장면 머리글 한글 자간도 뺐다
- lib/gallery.css · dex.html · lib/words.js — 책 저장소에서 가져온 명조(--gallery-serif, Noto Serif KR — 이것도 불러온 적 없음)를 걷고 목록 머리·카드 이름·상세 제목·확대 보기 제목을 고딕 굵기로. 목록 위 「ATELIER / ILLUSTRATED ARCHIVE」 눈썹과 gallery.kicker 낱말을 지웠다
- dex.html · lane.html · gwent.html · run.html · battle.html · lib/survey.css · lib/capsule.css · lib/workspace.css — 고정폭 글꼴에 자간을 준 한글 꼬리표(「주 세대를 고른다」·도감 칸 아랫줄·판 표시 등 90곳)를 고딕 + tabular-nums 로. 고정폭은 숫자만 남은 30곳(No.0004·종족값·힘·금·확대 쪽수·날짜)에만 --num 으로
- tests/workspace-theme.cjs — 화면마다 글꼴 링크(display=swap·preconnect·첫 화면 안 막음), --sans 가 Noto Sans KR 먼저, 명조 없음, --sans 칸에 자간 없음, 고정폭은 --num 으로만
- tests/dex-nav.cjs — 그리기 전 높이 어림의 허용을 0.1% 로. 글꼴이 바뀌어 이름이 두 줄로 접히는 칸 하나만큼(23px) 어긋났다

## 2026-10-20 · claude · 휴대폰 손맛 — 당겨서 새로고침, 도감 머리말 접기, 44px 단추, 본문 건너뛰기

- lib/workspace.css — 집·도감·스튜디오가 html 에 overflow:hidden·overscroll-behavior:none 을 모든 포인터에 걸어 휴대폰에서 당겨서 새로고침이 죽었다. 문서 잠금은 @media (pointer:fine) 안으로 옮기고, 휴대폰에서는 굴림 자리(.wrap·.collection-scroll)가 맨 위에서 더 당긴 몫을 문서로 넘긴다(overscroll-behavior-y:auto). 문서는 화면 높이 그대로라 구를 것이 없어 "굴러가는 자리는 하나" 는 그대로다
- lib/workspace.css · dex.html — 도감에서 굴리면 탭·도구만 숨고 머리말이 남아 390 화면 위쪽 244px 를 먹었다. 굴리면(.dex-fold.dex-scrolled) 머리말을 접기 단추와 같은 모양으로 줄인다 — 넓은 화면은 숨기고, 덮개는 문양 + 제목 한 줄(연구소 링크). 맨 위 근처로 오면 펼친다(24px/4px 사이를 두어 경계에서 깜빡이지 않게)
- lib/workspace.css — 덮개 항해 탭 폭을 글자만큼 먼저 주고 남는 것을 나눈다(flex-basis:auto). 똑같이 나누면 「폼결투」가 잘렸다. .figure-auto·.patch-close 도 44px
- lib/prompt.css — 장면 칸의 무작위·잠금(36px), 외형 잠금 .param-lock(32px), 그림 고르기 머리 단추(36px)를 44px 로. 잠금 자리만큼 이름 칸 오른쪽을 띄운다
- lib/workspace-ui.js · lib/words.js — 모든 화면이 링크 여덟·설정을 지나야 본문에 닿았다. 첫 Tab 에 보이는 「본문으로 건너뛰기」(머리 다음 자리로 초점을 옮긴다)와 항해 nav 의 aria-label(ui.skip · ui.nav)
- *.html · lib/prompt-ui.js · lib/survey-ui.js — 껍데기 파일 꼬리표를 ?v=shell1 로 맞췄다(workspace.css·workspace-ui.js·words.js·prompt.css)
- tests/header-layout.cjs — 포인터별 문서 잠금·문서는 안 구름·굴림 자리는 구름, 도감을 굴리면 머리말이 접히고 항해는 내려가지 않음·맨 위면 원래 자리, 본문 건너뛰기(첫 Tab·Enter 로 초점 이동). tests/prompt-screen.cjs — 단추 44px

## 2026-10-20 · claude · 도감 — 화면 밖 칸은 안 그리고, 보던 카드와 필터를 주소에

- dex.html — 목록 칸 1,025개를 한꺼번에 그렸다. `.grid>.cell` 에 content-visibility:auto 를 주고, 그리기 전 높이(contain-intrinsic-size)는 그림 칸·빈 칸을 하나씩 재어 --cell-h-art·--cell-h 로 준다(폭이 바뀌거나 글꼴이 늦게 오면 다시 잰다). 어림이 실제와 같아 굴림 높이·목록 자리 되돌리기가 그대로다. 344 화면에서 처음 그리는 칸이 10개
- dex.html — 상세를 열 때 쌓던 기록 칸에 주소가 없어 새로고침·공유하면 보던 카드가 사라졌다. 열면 `?mech=<이름>` 을 pushState 로, 카드를 넘기거나 진화로 건너가면 replaceState 로 바꾸고, 닫으면(뒤로 가기·목록으로) 목록 주소로 돌아간다. 목록에서 앞으로 가기면 그 카드를 다시 연다
- dex.html — 필터(검색·화풍·세대·타입·폼·컷)를 localStorage 에만 두었다. 기본값이 아닌 것을 주소에 replaceState 로 적고, 주소에 필터가 있으면 그것이 저장값보다 먼저다. 검색 칸에 name·autocomplete=off·enterkeyhint
- lib/words.js — dex.filter.search.hint(자리글, … 로 끝남)
- tests/dex-nav.cjs — content-visibility·화면 밖 칸 수·어림 높이=실제, 열기·넘기기·닫기·앞으로 가기의 ?mech=, 필터 주소·새로고침·주소만 받은 새 창

## 2026-10-20 · claude · 일곱 판 — 새 런은 한 번 묻고 지운다

- run.html — 머리줄 「새 런」이 저장된 진행 중인 런을 확인 없이 바로 지웠다(결투의 처음부터 화면·탐사의 sv-confirm 에는 있는 단계). 누르면 아래에 묻는 줄이 펼쳐지고 「이어서 한다」·「지우고 새 런」 중 하나를 고른다. 끝 화면의 「다시 — 새 씨앗으로」는 런이 끝났으니 그대로 바로 간다
- lib/words.js — run.new.confirm · run.new.cancel · run.new.go
- tests/run-screen.cjs — 묻기만 하면 런이 그대로(새로고침해도), 계속하면 그대로, 지우면 로스터가 비고 저장된다

## 2026-10-20 · claude · 화면 다듬기 스킬 둘

- .claude/skills/frontend-design/ — 화면을 새로 만들거나 손볼 때 흔한 기본값을 피하고 주제에 맞는 색·서체·배치를 정하게 하는 지침. anthropics/skills 의 것을 그대로(Apache 2.0, LICENSE.txt 같이)
- .claude/skills/web-design-guidelines/ — "UI 검토해 줘" 에 화면 코드를 Vercel Web Interface Guidelines(접근성·포커스·터치 자리·대비)로 검사. 쓸 때마다 지침 원문을 GitHub 에서 받는다. vercel-labs/agent-skills 의 것을 그대로

## 2026-10-20 · claude · find-skills 스킬

- .claude/skills/find-skills/SKILL.md — "이런 일 하는 스킬 있나" 를 물으면 공개 스킬 모음(skills.sh, `npx skills find`)에서 찾아 설치까지 돕는 스킬. vercel-labs/skills v1.7.4 의 것을 그대로(MIT)

## 2026-10-20 · gpt · 연구소 캡슐 진열과 도감 연결

- index.html — 진화 가족이 겹치지 않는 무작위 진열·사용자 진열 우선, 캡슐 열기·정보판·도감/프롬프트 연결, 미리 읽은 오버드라이브 이미지 전환을 추가했다.
- lib/capsule.css — 타입별 액체 빛·유리 반사·금속 명판과 CSS 연구소 벽을 만들고 여섯 화면 크기·낮은 가로 화면·움직임 줄이기를 처리했다.
- lib/img.js — 테마별 pkm_hall_v1 진열 저장(최대 12)과 기본 화풍·장갑 순서의 캡슐 이미지 선택을 공통 계층에 추가했다.
- dex.html — 연구소 진열/내리기 버튼과 개수, mech 주소 바로 열기를 추가하고 목록 복귀 이력을 유지했다. 카드 전환 직후 방향키가 빠지지 않도록 키 처리 등록 시점도 맞췄다.
- lib/words.js — 캡슐 안내와 진열 버튼 문구, 기존 일곱 링크의 연구소 구역 명판을 낱말 표로 관리한다.
- tests/home-screen.cjs — 여섯 크기의 캡슐 배치·이미지 실패·진열·열기·전환·가족 무작위·도감 연결을 검사한다. 이전 홈에서 캡슐 검사 실패를 확인했다.
- AGENTS.md — 홈 화면 검사 명령을 추가했다.
- docs/HOME_CAPSULE_PLAN.md — 완료 조건과 CSS 벽 선택을 기록했다.

## 2026-10-20 · claude · 집 화면 정비 캡슐 줄 계획서

- docs/HOME_CAPSULE_PLAN.md — 집 화면을 메카 포켓몬이 하나씩 든 유리 캡슐 줄로 바꾸는 작업 계획(gpt 가 맡는다). 진열(도감에서 고르기)·타입 색 빛·열면 정보판과 도감·프롬프트 문·오버드라이브 보기·연구소 구역판 이름표·가로/폴드 배치·검사, 배경 그림(선택)의 그림 프롬프트까지
- AGENTS.md — 먼저 읽을 것 표에 계획서

## 2026-10-20 · gpt · book-atelier의 감상 중심 갤러리를 도감에 적용

- dex.html — 세대 바로가기와 접힌 상세 필터, 타입·번호를 보이는 작품 목록, 큰 그림 옆 여섯 폼 비교, 원본 전체화면 감상·방향키·스와이프를 추가. 기존 진화·필터·목록 복귀를 유지
- lib/gallery.css — 테마 색상은 유지하고 2:3 이미지 자리 예약·contain, 데스크톱 펼침면·모바일 한 열, 갤러리 여백과 서체를 적용
- lib/gallery.js — 전체화면의 배경 inert·Tab 순환·Esc·닫은 뒤 포커스 복귀를 공통 처리
- lib/words.js — 갤러리 안내·감상 조작·이미지 실패 문구를 낱말 표로 관리
- tests/gallery-screen.cjs — 344·390·690·1440px에서 로딩 전후 배치·탐색·큰 이미지·키보드·복귀 검사. 원본 도감에서는 실패 확인
- tests/dex-forms.cjs — 카드 제목과 마지막 정보 영역의 새 배치를 기준으로 검색·스크롤 검사 유지

## 2026-10-20 · gpt · 꼴깍몬 일상 3번 왼팔 연결 교정
- pkm-atelier-img-2/img/꼴깍몬_glossy_promo_f_casual3.webp — 끊겨 보이던 왼팔을 화장대까지 자연스럽게 잇도록 재생성해 같은 이름으로 교체했다(그림 커밋 93264e5). 얼굴·의상·귀걸이 장면과 기존 도감 슬롯은 유지한다.
- pkm-atelier-img-2/records/gulpin-20261020 — 이전 검수의 팔 정상 판정을 정정하고, 바뀐 생성기 입력·프롬프트·해시와 양팔 확대 검수 결과를 기록했다.

## 2026-10-20 · gpt · 샤프니아·샤크니아 이미지와 경장 정본 등록
- data/face-design.json — 두 캐릭터의 등록 상태와 원작에서 얼굴로 옮긴 근거를 반영했다. 확정한 경장 ①을 후속 생성 정본으로 유지하며 얼굴 선택값은 바꾸지 않았다.
- docs/CHARACTER_FACE_DESIGNS.md — 도구로 두 캐릭터의 그림 있음 표시·얼굴 근거·등록 종 수를 다시 그렸다.
- data/img.json — 자동 등록 3f008b5·9c698bd가 각 폼 3장·개방 3장·일상 3장씩 등록했다. 그림과 실제 UI·프롬프트·검수 기록은 pkm-atelier-img-2의 962fe7b·e894f8f에 반영했다. 샤프니아의 침구 접기 컷을 예시 활동에 맞춰 다시 만들고, 샤크니아의 카메라 렌즈 각인 표식은 해당 컷만 부분 수정했다.

## 2026-10-20 · gpt · 귀뚤뚜기 경장 정본 표시
- data/face-design.json — 확정한 경장 ①을 후속 생성 정본으로 표시했다.
- docs/CHARACTER_FACE_DESIGNS.md — 도구로 정본 표시와 등록 종 수를 다시 그렸다.
- 그림 작업 — pkm-atelier-img-2의 115281d에 8컷과 검수 기록을 반영했다. casual3은 스케이트 가짜 라벨이 세 번 수정 후에도 남아 사용자 지정 한도에 따라 제외했다.

## 2026-10-20 · gpt · 귀뚤톡크 경장 정본 표시
- data/face-design.json — 확정한 경장 ①을 후속 생성 정본으로 표시했다. 길고 좁은 얼굴·눈·코끝·입술을 원작 단서로 해석한 이유를 보완했다. 비버니·비버통의 기존 자동 등록과 어긋났던 정본 표시 두 곳도 실제 등록 상태와 동기화했다.
- docs/CHARACTER_FACE_DESIGNS.md — 도구로 정본 표시와 등록 종 수를 다시 그렸다.
- 그림 작업 — pkm-atelier-img-2의 c1602b0에 9컷과 실제 UI·프롬프트·검수 기록을 반영했다.

## 2026-10-20 · gpt · 꼴깍몬·꿀꺽몬 이미지와 경장 정본 등록
- data/face-design.json — 두 캐릭터의 그림 있음 상태를 반영해 경장 ①을 후속 생성의 정본으로 유지하고, 꿀꺽몬의 작은 붉은 눈·둥근 체적과 계열 얼굴 차이를 해석한 근거를 보완했다. 얼굴 선택값은 유지한다.
- docs/CHARACTER_FACE_DESIGNS.md — 도구로 두 캐릭터의 등록 상태와 등록 종 수 및 꿀꺽몬 얼굴 근거를 갱신했다.
- data/img.json — 자동 등록 1650147이 각 폼 3장·개방 3장·일상 3장을 등록했다. 그림 커밋은 d3b8f42·22925c3이며, 아케이드 기기와 운동화의 가짜 글자는 해당 컷만 부분 수정했다.

## 2026-10-20 · gpt · 로젤리아 경장 정본과 이미지 등록 완료
- data/face-design.json — 로젤리아의 폼·개방·일상 9장 등록을 반영해 경장 ①을 정본으로 유지한다. 얼굴 선택값은 바꾸지 않았다.
- docs/CHARACTER_FACE_DESIGNS.md — 얼굴 설계 도구로 로젤리아의 그림 있음 상태와 등록 종 수를 갱신했다.
- data/img.json — 자동 등록 4abdb94가 로젤리아 9장을 등록했다. 그림 커밋은 d3301eb이며, 가면무도회 첫 결과의 여분 팔은 같은 설정으로 다시 생성해 검수했다.

## 2026-10-20 · gpt · 네오비트 경장 정본과 이미지 등록 완료
- data/face-design.json — 네오비트 9장 등록 상태를 반영하고 확정한 경장 ①을 후속 생성의 정본으로 유지한다.
- docs/CHARACTER_FACE_DESIGNS.md — 도구로 네오비트의 그림 있음 상태와 등록 종 수를 갱신했다.
- data/img.json — 자동 등록 f5871be가 폼 3장·개방 3장·일상 3장을 등록했다. 그림 커밋은 9943367이며 차단된 자수 코르셋 예시는 수영장 사롱 장면으로 새로 예약·생성했다.

## 2026-10-20 · gpt · 얼굴 자료 인코딩 복구와 로젤리아 근거 보완
- data/face-design.json — 최신 커밋의 중간 바이트 손상으로 생성기가 읽지 못하던 파일을 직전 정상 자료에서 복원하고, 마이농·볼비트의 최신 확정 정보는 보존했다. 로젤리아의 속눈썹·가시·꽃잎을 얼굴로 해석한 근거도 보완했다.
- docs/CHARACTER_FACE_DESIGNS.md — 복구된 1,025종 자료에서 설계표를 다시 생성했다.

## 2026-10-20 · gpt · 마이농·볼비트 이미지와 경장 정본 등록
- data/face-design.json — 마이농·볼비트의 그림 있음 상태를 반영해 확정한 경장 ①을 후속 생성의 정본으로 유지한다. 얼굴 선택값은 바꾸지 않았다.
- docs/CHARACTER_FACE_DESIGNS.md — 얼굴 설계 도구로 두 캐릭터의 등록 상태와 등록 종 수를 갱신했다.
- data/img.json — 자동 등록이 두 캐릭터의 폼 3장·개방 3장·일상 3장씩을 등록했다. 그림 커밋은 49f0e4c·20ee5ca이며, 볼비트 역할극 컷은 거절된 무대 예시 대신 행사 스태프로 다시 예약·생성했다.

## 2026-10-19 · gpt · 썬더볼트·플러시 경장 정본과 이미지 등록 완료
- data/face-design.json — 두 캐릭터의 등록 상태를 반영하고 썬더볼트의 갈기·방전 모티프 얼굴 해석 근거를 적었다. 기존 얼굴 선택값은 유지한다.
- docs/CHARACTER_FACE_DESIGNS.md — 경장 ①이 정본인 두 캐릭터의 상태와 근거를 자료에서 다시 그리고, 기존 문서의 생략 표기 구간도 원본 자료로 복원했다.
- data/img.json — 자동 등록이 썬더볼트·플러시의 폼 3장·개방 3장·일상 3장씩을 등록했다. 그림 커밋은 a2ea9fc·ff3ddfa이며, 플러시 관찰실 계측기의 가짜 라벨을 부분 수정했다.

## 2026-10-19 · gpt · 요가램·썬더라이 이미지와 경장 정본 등록
- data/face-design.json — 썬더라이의 번개형 무늬와 볏에서 각진 턱·수평 눈·곧은 눈썹의 근거를 보완하고, 최신 그림 등록 상태를 맞춰 확정 경장을 후속 생성의 정본으로 유지한다.
- docs/CHARACTER_FACE_DESIGNS.md — 도구로 얼굴 설계와 경장 정본 상태를 다시 그렸다.

## 2026-10-19 · gpt · 입치트 경장 정본 등록
- data/face-design.json — 경장·중장·고기동, 각 개방과 일상컷 3장 등록 뒤 입치트를 그림 있음으로 표시해 확정한 경장 ①을 정본으로 유지한다.
- docs/CHARACTER_FACE_DESIGNS.md — 생성 도구로 설계표의 입치트 정본 상태와 등록 종 수를 갱신했다.

## 2026-10-19 · gpt · 깜까미 경장 정본 등록
- data/face-design.json — 경장·중장·고기동, 각 개방과 일상컷 3장 등록 뒤 깜까미를 그림 있음으로 표시해 확정한 경장 ①이 후속 생성의 정본임을 맞췄다.
- docs/CHARACTER_FACE_DESIGNS.md — 생성 도구로 설계표의 깜까미 정본 상태와 등록 종 수를 갱신했다.

## 2026-10-19 · gpt · 에나비·델케티 얼굴 설계 보완
- data/face-design.json — 둥근 에나비의 가는 눈·둥근 코끝과 길게 흐르는 델케티의 타원 윤곽·직선 콧대를 구분하고 원작 근거를 기록했다. build가 검출한 플로젤 설계 겹침도 도구의 재배정 결과로 맞췄다.
- docs/CHARACTER_FACE_DESIGNS.md — 도구로 다시 생성해 실제 신규 경장 프롬프트와 같은 얼굴 설계를 표시했다. 도감 등록 후 두 캐릭터를 그림 있음으로 표시해 정본 우선 상태도 맞췄다.

## 2026-10-19 · gpt · 루리리·코코파스 얼굴 설계 보완
- data/face-design.json — 원형 물방울과 각진 화산암의 특징을 각각 사람 얼굴 구조로 해석하고 코코파스 초안의 근거를 보완했다.
- docs/CHARACTER_FACE_DESIGNS.md — 생성 도구로 설계표를 다시 만들어 신규 경장 프롬프트와 맞췄다.

## 2026-10-18 · claude · 손 엄지 방향 · 경찰·간호사 코스튬 · 고른 옷은 제 모습대로
- lib/prompt-spec.js — book-atelier 와 같다. 손 줄에 "엄지는 그 손의 안쪽, 뒤집힌 손 없이"(낱말 수는 그대로 — 앵커 400 안), 경찰·간호사 예시를 부품 + 한 손 동작으로(금지어뿐이라 코스튬이 안 읽혔다), WARDROBE 에 "고른 옷은 제 색·부품을 지키고 원작은 작은 장식 하나까지".

## 2026-10-18 · claude · 일상컷 예시 장면 문장 모두 채우기 · 고른 전통 의상이 이긴다
- lib/prompt-spec.js — EXAMPLE_DETAIL: 장면 문장(6번째 칸)이 없어 영어 이름만 실리던 예시 136개에 옷차림 + 한 가지 동작을, 전통 의상은 짜임·여밈·실루엣을 적었다(book-atelier 와 같은 문장, 에디토리얼은 포켓몬 말로). 전통 의상 갈래 풀이를 "예시에 적힌 전통이 계통 설정·첨부 그림의 옷을 이긴다, 자동만 계통을 따른다" 로 — book-atelier 에서 아오자이를 골랐는데 책의 지역 옷이 나왔다.
- lib/prompt-lifestyle.js — 예시에 장면 문장이 없으면 EXAMPLE_DETAIL 을 싣는다.
- tests/prompt-casual.cjs — 모든 예시에 장면 문장, 아오자이 프롬프트, 풀이에 책·건담 말이 없는지.

## 2026-10-17 · claude · 일상컷 옷 갈아입히기
- lib/prompt-spec.js · lib/prompt-anthro.js — 일상컷에 WARDROBE 줄: 옷을 통째로 바꾸고, 첨부 그림에서는 얼굴·머리·몸만(갑옷·옷·겹·허리띠·술·장신구·머리 장식·배경은 아니다), 장면 설정의 옷이 한눈에 읽히게. book-atelier 춘향전에서 간호사 코스튬을 골랐는데 첨부한 한복이 그대로 나왔다 — 같은 구조라 여기도 넣었다.
- tests/prompt-casual.cjs — 일상컷에 WARDROBE 줄이 장면 앞에 있는지.

## 2026-10-15 · claude · 일상컷 다시 만들기 줄이기·막혔을 때 다른 장면으로·빈 컷 다시 채우기
- IMAGE_RULES.md — 최근 4종(노공룡·폭음룡·찌르버드·찌르호크) 일상컷 12장 중 3장이 비었다: 이미지 도구 안전 필터에 두 번씩 막힌 2장(리조트 샤워장 수영복, 바닥에 앉은 란제리를 아래에서 본 각도)과, 배경 관객·측면 방향 불일치로 세 번 다시 만들다 넘어간 1장. 6단계를 "다시 만드는 것"(비율·글자·손·다른 인물·예시 활동 없음·노출을 덮음)과 "적기만 하는 것"(프레이밍·방향·자세·표정·옷 세부)으로 나눴다. 7단계를 더했다 — 막히면 말만 바꿔 다시 보내거나 고정값을 낮추지 않고, 같은 갈래의 다른 예시 → 다른 (필수) 갈래 순서로 다시 계획한다. 그래도 막히면 비우고 보고한다. 빈 컷 다시 채우기 절차(refill 예약)를 적었다.
- tools/casual-ledger.py · tests/casual-ledger.py — build 가 그림 저장소 img/ 에 그림이 있는 컷만 등록분으로 센다(막혀 빈 컷의 설정이 "쓴 예시" 로 들어가던 것), 그림 저장소 둘 중 하나라도 없으면 멈춘다(세션마다 받은 저장소가 달라 장부가 66칸↔87칸으로 바뀌었다). PLAN.json 의 "refill": true·"kept": true. check 는 새 컷만 겹침을 보고 차례 조건은 건너뛴다. build 는 등록된 캐릭터라도 다시 채우는 컷이 기록에 오를 때까지 예약을 남긴다.
- docs/PROMPT_REWRITE.md — 요약.

## 2026-10-15 · gpt · 찌르호크 경장 정본 표시
- data/face-design.json — 아홉 장 자동 등록을 확인한 찌르호크 경장 ①의 정본 표시와 원작 해석 근거.
- docs/CHARACTER_FACE_DESIGNS.md — 찌르호크 정본 표시를 자료에서 다시 그림.

## 2026-10-15 · gpt · 찌르버드 경장 정본 표시
- data/face-design.json — 찌르버드 경장 ①의 원작 해석 근거와 정본 표시.
- docs/CHARACTER_FACE_DESIGNS.md — 정본 표시를 자료에서 다시 그림.

## 2026-10-15 · gpt · 폭음룡 경장 정본과 아홉 장 등록
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 폭음룡의 긴 윤곽·좁은 눈·뚜렷한 코와 아래 입술을 원작에서 해석하고 등록된 경장 ①을 정본으로 표시.
- docs/image-batches/exploud-20261015.md — 그림·기록 커밋, 경장 해시와 아홉 장 검수·자동 등록 완료 기록.

## 2026-10-15 · gpt · 노공룡 경장 정본과 이미지 작업 기록
- data/face-design.json · docs/CHARACTER_FACE_DESIGNS.md — 노공룡 얼굴 설계와 등록된 경장 ① 정본 표시. 도구의 충돌 해소로 미등록 초안 히포포타스·불비달마·우라오스가 조정됐으며, 기존 그림은 보존했다.
- docs/image-batches/loudred-20261015.md — 그림·기록 커밋과 경장 해시, 8장 등록 및 안전 필터로 건너간 일상 3번 기록.

## 2026-10-15 · claude · 배경의 흐릿한 실루엣은 두 번째 인물로 보지 않는다
- IMAGE_RULES.md — 극장 객석에 그림자처럼 비친 사람까지 "한 명만" 위반으로 보고 다시 만드는 일이 잦았다. 생성기의 "한 명만" 은 주인공을 다투는 두 번째 인물을 막는 말이라고 적고, 얼굴·세부가 없는 배경 실루엣·그림자·작은 군중은 허용했다. 다시 만드는 것은 얼굴이 알아볼 만큼 보이는 사람, 크기·초점이 그녀와 비슷한 사람, 그녀 몸에 닿거나 겹친 사람, 같은 얼굴이 하나 더 나온 경우다. 일상컷 6단계와 "그 밖의 원칙"(모든 컷)에 넣었다. 생성기 프롬프트는 그대로 둔다 — 프롬프트는 엄하게, 검수는 이 기준으로.

## 2026-10-15 · claude · 일상컷 노출이 약해진 것 되돌리기 — 소매 조건을 노출 조건으로
- IMAGE_RULES.md — 규칙을 보강한 뒤 일상컷 의상 문구에서 몸을 덮는 옷(긴소매·재킷·코트·카디건·셔츠)이 12% → 45%, 드러내는 옷이 크게 줄었다(615컷 실측). 내가 넣은 소매 조건(민소매가 많으면 소매 있는 상의)과 "새 옷 종류" 조건이 겉옷 쪽으로 밀었고, 서식 조항을 빼면서 드러나는 부위를 적던 말도 사라졌다. 세부 강도 줄의 bold 만으로는 의상 칸의 긴소매·겉옷을 이기지 못한다. 소매 조건을 지우고 노출 조건을 넣었다: 평상복 컷도 드러나는 부위 둘 이상을 옷 구조로 쓰고 방식은 컷마다 바꾸며, 덮는 겉옷·긴소매는 세 장 중 한 장까지(열어 입거나 짧게). 생성 후 대조에 "적은 노출이 그림에서 덮이지 않았나" 를 더했다.
- tools/casual-ledger.py · tests/casual-ledger.py — 덮는 겉옷(coat·jacket·cardigan·sweater)이 두 장 이상이면 check 가 막는다.
- docs/PROMPT_REWRITE.md — 요약.

## 2026-10-15 · claude · 파트너 돌봄 갈래 살리기, 역할극 규칙을 생성기 정의에 맞춤
- lib/prompt-spec.js · lib/prompt-anthro.js — 파트너 돌봄 갈래는 "포켓몬 동료를 돌보는 장면" 인데 일상컷마다 "한 명만, 곁에 생물 없음" 줄이 같이 나가 프롬프트가 스스로 부딪쳤다. 이 갈래만 "그녀 한 명 + 동료 한 마리(따로 선 생물, 몸에 붙지 않음, 사람 아님)" 줄로 바꾼다. 다른 갈래는 그대로다.
- tests/prompt-casual.cjs — 파트너 돌봄만 동료를 허락하고 다른 갈래는 한 명만인지 본다.
- IMAGE_RULES.md — 파트너 돌봄을 덜 쓴 갈래 셈에서 빼던 조항을 지우고, 동료를 장소·상황 칸에 종 이름으로 한 마리 적고 결과에서 따로 섰는지 보게 했다. 앞 칸에서 "역할극은 행사장 말고 그 역할 장면으로" 라고 썼는데, 생성기 갈래 정의는 "무대·테마 행사용 의상이지 실제 직장 유니폼이 아니다" 여서 거꾸로였다 — 무대 의상은 지키되 무대 종류(백스테이지·리허설·스튜디오·피팅룸·퍼레이드 등)를 바꾸라고 고쳤다.
- tools/casual-ledger.py · tests/casual-ledger.py — 파트너 돌봄을 셈에 넣고, 역할극 무대 검사 대신 빈·조용한 장소 세 장 중 한 장까지를 본다.
- *.html — prompt-spec.js·prompt-anthro.js 캐시 표.

## 2026-10-15 · claude · 일상컷 장부·배치 계획 — 동시 세션이 같은 장면을 고르지 않게
- tools/casual-ledger.py — 일상컷 장부(pkm-atelier-img-2/records/casual-ledger.json)를 만든다. build 는 그림 저장소 기록에서 컷마다 선택값과 옷 종류를 읽고, report 는 계획에 쓸 요약을, check 는 배치 계획이 장부 조건(예시 10명·한 바퀴, 덜 쓴 갈래, 필수 갈래 자리·다섯 명에 두 장, (방향, 프레이밍) 짝·새 값, 옷 종류 새로, 세 축, 채우기 문구, 역할극 무대)을 지키는지, reserve 는 통과한 계획을 예약으로 적는다. 54종 162컷을 세어 보니 선택값은 고르게 퍼졌지만 같은 예시가 캐릭터마다 돌아왔고(레이싱 피트 7번, 포핀 7번 — 게을킹·초염몽은 29초 차이로 같은 장면), 필수 갈래는 54종 모두 한 장·48종이 1번 컷, 의상·장면 문장이 같은 틀이었다. 2~3개 세션이 동시에 돌며 서로의 계획을 못 본 것이 한 원인이다.
- tests/casual-ledger.py — 기록 읽기·옷 종류, 각 조건 위반, 배치 안 겹침, 예약 뒤 다른 세션 계획 걸림, 만료, 시간대가 다른 시각 정렬, 등록 뒤 done.
- IMAGE_RULES.md — 비교 대상을 장부로 바꾸고(구도·옷·세 축은 최근 3명, 예시·갈래는 최근 10명, 예약과 배치 포함) 0단계 "배치로 계획하고 장부에 예약한 뒤 생성" 을 더했다. 같은 예시 재사용 금지·한 바퀴, 덜 쓴 갈래, 필수 갈래 자리 돌리기·두 장, 옷 종류 새로, 채우기 문구·글자 금지 문구·장면 문장 틀 금지, 역할극은 그 역할의 장면으로, 모티프 장신구는 필요한 컷에만. 서식처럼 굳은 "목선·소매·기장·겹침 명시" 조항과 손으로 옮기던 비교표, 방향·프레이밍 묶음 조건(짝 조건이 대신한다)은 뺐다.
- docs/PROMPT_REWRITE.md · AGENTS.md — 요약과 검사 목록.

## 2026-10-15 · gpt · 갈모매 등록과 테일로·스왈로·갈모매 27장 최종 검수
- data/face-design.json — 세 캐릭터의 확정 경장을 정본으로 유지하고 도감에 등록된 상태를 동기화했다.
- docs/CHARACTER_FACE_DESIGNS.md — 전체 1,025종 설계표를 정본 자료에서 다시 그려 등록 표시를 맞췄다. 원격 메타데이터도 전체 바이트의 Git 해시로 확인했다.
- 그림 저장소 records/wingull-20261014 — 일반 폼·개방·일상 각 셋의 실제 생성기 선택과 제출 원문, 원작 근거, 손과 구도·일상 다양성 검수 및 해시를 보존했다. 배경 새 제거·기차역 벤치 자세와 기장·세탁기 라벨과 양손 보완도 기록했다.
- 그림 저장소 records/taillow-20261014 · records/swellow-20261014 — 전체 27장 원본의 원격 Git 해시·썸네일 존재·폼 6개와 일상 3개 슬롯 등록을 검증했다. 테일로 수정본 전송 문제는 원본과 같은 해시로 복구했고 썸네일 자동화 정상 완료를 확인했다.

## 2026-10-14 · gpt · 스왈로 9장 등록 완료
- data/face-design.json — 스왈로의 확정 경장 얼굴 구조를 유지하며 등록 상태를 도감과 동기화했다.
- docs/CHARACTER_FACE_DESIGNS.md — 생성기에 적용한 정본 자료에서 등록 표시를 다시 그렸다.
- 그림 저장소 records/swellow-20261014 — 일반 폼 셋·개방 셋·해변 산책·철물점·악기 연습의 실제 UI·제출 원문·손과 다양성 검수·해시를 기록했다. 철물점 자 숫자 제거와 선택한 얕은 V 목선 수정도 보존했다.

## 2026-10-14 · gpt · 테일로 9장 등록과 제비·갈매기 얼굴 설계
- data/face-design.json — 테일로·스왈로·갈모매의 원작 체적과 눈·부리·날개 단서로 성인 얼굴을 구분하고 테일로 경장 정본의 등록 상태를 동기화했다.
- docs/CHARACTER_FACE_DESIGNS.md — 생성기에 적용한 정본 자료에서 설계표를 다시 그렸다.
- 그림 저장소 records/taillow-20261014 — 경장·중장·고기동과 개방 셋·일상 셋의 UI 선택·제출 원문·해시·손과 다양성 검수를 기록했다. 헬멧 가짜 라벨 제거와 최근 조합 비교에 따른 창가 컷 재생성도 보존했다.

## 2026-10-14 · gpt · 도토링·잎새코·다탱구 27장 등록 완료
- data/face-design.json — 확정한 세 인물의 얼굴 설계를 유지하고 신규 등록 상태를 도감 등록부와 동기화했다.
- docs/CHARACTER_FACE_DESIGNS.md — 등록 표시를 정본 자료에서 다시 그려 생성기와 설계표를 맞췄다.
- 그림 저장소 records/seedot-20261014 · records/nuzleaf-20261014 · records/shiftry-20261014 — 각 9장의 실제 생성기 선택값·제출 원문·해시·손과 일상 다양성 검수 및 수정 기록을 보존했다.

## 2026-10-14 · gpt · 도토링 계열 얼굴 설계 보완
- data/face-design.json — 도토리 체적·잎과 가면·긴 코와 흰 갈기에서 도토링·잎새코·다탱구의 윤곽과 이목구비를 각각 설계하고 근거를 기록했다. build가 요구하는 기존 등록 표시도 현재 img.json과 동기화했다.
- docs/CHARACTER_FACE_DESIGNS.md — 생성기 정본 자료에서 설계표를 다시 그려 실제 FACE 문장과 맞췄다.

## 2026-10-13 · claude · 일상컷 생성 후 대조에서 프레이밍 제외
- IMAGE_RULES.md — 6단계의 "고른 프레이밍대로 끊겼는지" 대조가 재생성을 너무 많이 불러 뺐다. 프레이밍이 고른 값보다 조금 넓거나 좁아도 다시 만들지 않고, 실제로 담긴 범위만 qa.json 에 적는다. 생성 전 프레이밍 선택 조건(짝·묶음 겹침 금지, 새 값 한 장)과 방향·표정·예시 활동·의상·글자·손·인물 대조는 그대로다.
- docs/PROMPT_REWRITE.md — 요약에서 프레이밍 대조를 뺐다.

## 2026-10-13 · claude · 일상컷 장면 설정 순서 보강 — 구도·세 축·의상·사유·결과 대조
- IMAGE_RULES.md — 새 순서를 처음 적용한 무장조·델빌·헬가 9장을 검토한 결과로 보강했다. 절차(잠금·예시·자동 없음)는 지켰지만 다양성은 틀을 복사했다: 최근 6종 18컷이 방향 3종 × 프레이밍 3종만 돌려 썼고 무장조는 비교 대상 대포무노와 차례까지 같았다, 세 축은 세 종이 같은 배열(SOURCE 영향도 9/9 subtle), 직접 입력 사유는 9장이 같은 두 문장, 의상은 9장 중 8장이 민소매, 장면 칸이 예시의 주 활동을 바꾼 컷 2장, 고른 프레이밍과 결과가 다른 컷 3장을 "9/9 통과" 로 기록했다. 비교 대상의 정의를 두고, 2단계에 일상컷에 쓰지 않는 값(얼굴이 안 보이는 프레이밍·등진 방향)·비교표·(방향, 프레이밍) 짝 겹침 금지·방향·프레이밍 묶음 겹침 금지·방향이나 프레이밍 새 값 한 장 이상(화각만은 안 침)·랜덤 먼저·세 축을 장면에 맞춰 고르기(SOURCE 영향도 구성 겹침 금지), 3단계에 목선·소매·기장·겹침과 평상복 컷 소매 조건·제목만 있는 예시의 주 활동, 4단계에 예시 원문·컷별 사유와 세 축 이유·생성 전 비교표·수정 재생성 기록, 5단계에 해당 걸러내기, 6단계로 생성 후 선택값과 결과의 컷별 대조(그림에서 본 것을 근거로, 두 번 어긋나면 값을 바꿔 다시)를 더했다. 보강안은 독립 검토를 한 번 더 거쳐 조건끼리 막히는 곳(2:3 문장 사유, 예시 의상과 목선 기재, 얼굴이 빠지는 프레이밍)과 우회로(화각만 바꾸기, 컷 차례만 섞기)를 고쳤다. 기존 등록 이미지는 그대로 둔다.
- docs/PROMPT_REWRITE.md — 같은 기준을 요약해 더했다.

## 2026-10-13 · claude · 일상컷 장면 설정 — 생성기 선택지 우선, 화면 비율 2:3 고정
- IMAGE_RULES.md — gpt 의 "일상컷 직접 입력 허용" 칸(e3f7aaf)이 직접 입력을 넓게 허용해, 고정하라는 두 값만 고르고 나머지를 글로 채우던 방식이 그대로 통과했다(기록된 일상컷에서 장면 예시·세부 강도 나머지 세 축·랜덤 잠금 사용 0장). 3절 끝에 "일상컷 장면 설정 순서"를 두었다: 고정값 잠금 → 갈래 → 장면 예시(목록에서 고르고 기획은 거기서 출발, 예시 직접 입력은 객관적 이유가 있을 때 세 장 중 한 장까지) → 나머지 선택 항목 전부 구체 값(자동·auto_ 금지) → 맞는 선택지가 없는 것만 짧게 직접 입력. 직접 입력이 고른 값을 다시 쓰거나 뒤집는 것, camera·custom 에 생성기가 이미 넣는 말(인물 유지·장갑 제거·성인 체형)이나 세 장 공통 문구를 넣는 것을 막고, 기록 형식과 제출 전 미통과 조건을 정했다. 표정·자세·방향·프레이밍을 "직접 입력"으로 설정해도 된다던 완화는 되돌렸다(직접 입력 칸이 없다). 화면 비율 2:3 을 고정값에 더했다 — 생성기는 2:3 이면 비율 줄을 내지 않으므로 이미지 도구 크기로 지정하고 결과 크기를 확인한다. 새로 만드는 일상컷에만 적용하고 기존 등록 이미지는 다시 만들지 않는다.
- docs/PROMPT_REWRITE.md — 같은 기준으로 일상컷 단락을 맞췄다.

## 2026-10-13 · gpt · 대포무노·딜리버드·만타인 이미지 27장 등록 검수
- docs/image-batches/20261013-224-226.json — 캐릭터별 9장 생성·손과 개방 구도·최근 일상컷 비교, 원본 해시·정본·이미지 커밋·썸네일·도감 자동 등록 결과를 기록했다. 그림은 열린 둘째 저장소에 추가했고 기존 파일은 보존했다.

## 2026-10-13 · gpt · 일상컷 직접 입력 허용과 실제 결과 다양성 검수
- IMAGE_RULES.md — 기존 선택지와 생성기 내 직접 입력을 함께 활용하도록 명시했다. 실제 이미지에서 최근 컷과 장소·활동·의상 실루엣·자세·구도를 비교하고, 비슷한 조합으로 수렴한 컷은 다시 기획·생성·검수한다. 정본·화풍·두 고정 강도 값과 기존 등록 이미지를 보존한다.
- docs/PROMPT_REWRITE.md — 같은 기준을 현재 생성 규칙에 반영했다. 프롬프트나 설정값이 다른 것만으로 다양화 성공을 판단하지 않고 실제 입력·제출 원문·비교 결과를 기록한다.

## 2026-10-13 · claude · 그림 저장소 나누기 — 새 그림은 pkm-atelier-img-2, 옛 주소 그대로
- lib/img.js — 그림 주소를 저장소 목록(BASES)에서 고른다. img.json 의 where 에 적힌 파일만 다음 저장소로 가고 나머지(옛 그림 전부)는 첫 저장소 주소가 한 글자도 안 바뀐다. 첫 저장소의 Pages 사이트가 1 GB 를 넘었다(약 1.18 GB).
- lib/prompt-ui.js — img.json 을 직접 읽는 생성기 화면도 setShards 로 저장소 자리를 맞춘다.
- tools/register-images.py — 그림 저장소 여럿을 읽어 where 를 적는다. 새 이름은 열린 저장소(번호가 가장 큰 것)에만 받고, 닫힌 저장소의 새 이름·두 저장소의 같은 이름은 등록 전체를 멈춘다. 둘째부터의 저장소를 못 받으면 자리를 지키고 경고만, 그 저장소에 적힌 그림이 있으면 --prune 을 거부한다.
- tools/roster.py — 그림 크기 검사가 여러 자리를 보고, 자리 이름을 실제 경로로 잇는다(전에는 "img" 를 박아 두었다).
- .github/workflows/register-images.yml — 둘째 저장소를 img-2 로 받는다(아직 없거나 못 받아도 등록은 돈다). 검사에 img-shards·register-images 를 더했다.
- tests/img-shards.cjs — 옛 주소 2,099개가 그대로인지, where 만 옮기는지(썸네일·되돌림 포함), BASES·SHARDS·워크플로·.gitignore 차례가 같은지 본다.
- tests/register-images.py — 저장소 여럿: where 적기·다시 돌려도 같음·닫힌 저장소·교체·같은 이름·못 받은 저장소·--prune. 차례마다 자료를 새로 읽게 했다(실패한 차례의 고침이 다음으로 새지 않게).
- tests/browser-harness.cjs — 둘째 저장소 주소를 체크아웃의 img-2/ 로 돌린다.
- tests/battle-screen.cjs — "그림 없는 카드" 를 리자몽으로 박아 둬서 리자몽 그림이 등록되자 실패했다. 기본 여섯 가운데 그림이 없는 카드를 자료에서 고른다.
- .gitignore — img·img-2 를 링크로 이어도 올라가지 않게(끝 / 를 뺐다).
- *.html — img.js·prompt-ui.js 캐시 표를 shards1 로.
- IMAGE_RULES.md · AGENTS.md · README.md — 어느 저장소에 올리나(새 그림은 열린 저장소, 교체만 제자리), 새 그림 WebP 품질 85·method 6(옛 그림은 다시 인코딩하지 않는다), 다음 저장소 더하는 법.

## 2026-10-13 · gpt · 포챠나·그라에나·지그제구리 27장 등록과 얼굴 정본
- data/face-design.json — 3종의 글로시 프로모 경장 정본을 표시하고 최신 도감의 등록 상태와 동기화했다. 지그제구리의 부드러운 체적과 작은 눈 가면을 사람 얼굴 구조로 해석한 이유를 보완했으며 모든 기존 얼굴 선택값을 유지했다.
- docs/CHARACTER_FACE_DESIGNS.md — 같은 자료에서 얼굴 설계 이유와 정본 안내를 다시 그렸다. 각 캐릭터의 일반 3폼·폼별 개방 3장·일상 3장, 실제 생성기 선택값·제출 프롬프트·교정 기록을 캐릭터별 이미지 커밋에 저장하고 자동 도감 등록을 확인했다.

## 2026-10-13 · gpt · 아차모 일상컷 3번 목 회전 교체
- pkm-atelier-img/img/아차모_glossy_promo_f_casual3.webp — 경장 정본을 참조해 얼굴·가슴·어깨가 같은 방향을 향하는 새 전망대 장면으로 교체했다. 기존 3번 등록 파일명을 유지하고 다른 여덟 장은 보존했다.

## 2026-10-13 · gpt · 물짱이·늪짱이·대짱이 27장 제작과 정본 표시
- data/face-design.json — 신규 3종의 글로시 프로모 경장 정본 등록 표시를 최신 도감과 동기화했다. 얼굴 구조와 선택값은 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 같은 자료에서 정본 안내와 등록 수를 다시 그렸다. 각 종의 기본 3폼·폼별 개방 3장·일상 3장을 이미지 저장소에 캐릭터별 커밋으로 추가하고 자동 썸네일·도감 등록을 확인했다.

## 2026-10-13 · gpt · 아차모·영치코·번치코 글로시 프로모 27장 제작 완료
- data/face-design.json — 현재 도감과 정본 존재 표시를 맞췄다. 1,025종 얼굴 선택값을 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 같은 자료에서 등록 표시를 다시 그렸다.
- data/img.json — 캐릭터별 경장·중장·고기동, 폼별 개방 3장, 일상컷 3장을 등록했다. 원격 원본·썸네일 각 27장을 검증하고 기존 이미지를 보존했다. 번치코 경장은 중단 전 해시로 복구해 이어 만들었다.

## 2026-10-13 · gpt · 마그카르고 9장 등록 완료

- data/img.json — 마그카르고의 경장·중장·고기동, 폼별 개방 3장, 일상 3장을 자동 등록으로 확인했다. 두 번째 일상 WebP는 기록된 원본 해시로 복구했다.
- data/face-design.json — 현재 도감과 정본 존재 표시를 동기화했다. 얼굴 설계와 선택값은 모두 유지했다.
- docs/CHARACTER_FACE_DESIGNS.md — 같은 얼굴 자료에서 등록 상태와 정본 안내를 다시 그렸다.

## 2026-10-13 · gpt · 마그마그 9장 등록 완료

- data/img.json — 마그마그의 경장·중장·고기동, 폼별 개방 3장, 일상 3장을 자동 등록으로 확인했다. 기존 등록과 이미지를 보존했다.
- data/face-design.json — 현재 도감과 정본 존재 표시를 동기화했다. 얼굴 설계와 선택값은 모두 유지했다.
- docs/CHARACTER_FACE_DESIGNS.md — 같은 얼굴 자료에서 등록 상태와 정본 안내를 다시 그렸다.

## 2026-10-13 · gpt · 헤라크로스 글로시 프로모 아홉 장 도감 등록
- data/img.json — 경장·중장·고기동과 폼별 개방, 일상컷 3장을 등록 도구로 추가했다. 기존 등록 항목을 보존했다.

## 2026-10-13 · gpt · 뮤츠·뮤 18장 등록과 얼굴 정본 표시
- data/img.json — 글로시 프로모 뮤의 경장·중장·고기동, 폼별 개방 3장, 일상 3장을 등록했다. 뮤츠 9장 자동 등록과 기존 자료를 보존했다.
- data/face-design.json — 현재 도감 등록 상태와 정본 표시를 동기화했다. 1,025종 얼굴 구조와 선택값은 유지했다.
- docs/CHARACTER_FACE_DESIGNS.md — 같은 자료에서 설계표를 다시 그려 뮤츠·뮤의 경장 정본 안내를 맞췄다.

## 2026-10-13 · gpt · 투구푸스·프테라·잠만보 이미지와 도감 완료
- data/img.json — 세 캐릭터의 폼 3·폼별 개방 3·일상 3을 등록·확인했다. 원격 원본·썸네일 각 27장을 해시와 이미지 디코딩으로 검증하고 다른 등록을 보존했다.
- data/face-design.json — 최신 도감 등록에 맞춰 정본 존재 표시만 동기화했다. 1,025종의 얼굴 선택값은 모두 보존했다.
- docs/CHARACTER_FACE_DESIGNS.md — 동일 자료에서 정본 표시와 등록 수를 다시 그렸다. 프테라의 중단 전 6장 원본을 복구해 이어 만들었고 빈 개방 WebP는 원래 해시로 복구했다.

## 2026-10-13 · gpt · 화석 캐릭터 도감 등록과 얼굴 기준 표시 동기화
- data/face-design.json — 암나이트·암스타·투구를 포함한 최근 이미지 등록 종의 registered 표시를 현재 도감과 동기화했다. 1,025종의 얼굴 구조·선택값은 바꾸지 않았다.
- docs/CHARACTER_FACE_DESIGNS.md — 같은 자료에서 문서를 다시 그려 등록 수와 정본 안내를 맞췄다.

## 2026-10-12 · claude · 실패하던 검사 셋 — 그림이 늘어 낡은 가정, 장갑 줄의 skin 오탐

- tests/gwent-sim.cjs — "꼬부기는 일상컷 없음"·"1세대 챔피언은 잠김"을 박아 두었는데 그림이 올라와 둘 다 바뀌었다. 일상컷 있는/없는 카드를 img.json 에서 골라 보고, 챔피언 그림 문턱은 세대마다 진짜 풀의 수(자기 17·이웃 8)로 맞는지, 아직 잠긴 챔피언이 있는지로
- tests/lane-sim.cjs — "진짜 풀에선 1세대를 못 고른다"·"1세대 챔피언은 잠김"이 같은 이유로 깨졌다. 세대 고르기 문턱(17)·챔피언 문턱을 세대마다 수로 보고, 모자란 세대·챔피언이 있는지로
- lib/prompt-spec.js — 손 줄의 장갑 "full-finger and skin-tight" 가 피부색 명사 검사("…-skin")에 걸렸다(실제 피부색이 실린 게 아니다). 뜻이 같은 "close-fitting" 으로 바꿔 tests/source-appearance.cjs 의 검사는 그대로 둔다. prompt.html 꼬리표 ?v=face3

## 2026-10-12 · claude · 생성기 기본 화풍을 glossy_promo 로

- lib/prompt-spec.js — DEFAULT_STYLE 을 cinematic_semi_real → glossy_promo. IMAGE_RULES·얼굴 설계표는 기본을 글로시 프로모 키아트로 적는데 생성기는 처음 열면 세미리얼 시네마틱이었다. 저장된 화풍이 있는 카드는 그대로
- prompt.html — prompt-spec 꼬리표 ?v=face2
- tests/prompt-engine.cjs — 기본 화풍과 화풍을 안 고른 프롬프트가 글로시 프로모인지

## 2026-10-12 · claude · 종별 얼굴 설계 — 겹침 정리와 생성기 연결

- data/face-design.json (새), tools/face-design.py (새) — 옛 설계표를 생성기 얼굴 항목의 값으로 옮겨 자료로. 옛 표는 1025종에 서로 다른 얼굴 428개(한 문장을 64종이 같이 씀), 눈 간격은 1025종 한 값, 같은 계열 76곳이 똑같은 얼굴이었다. 원작 특징 문장·몸 형태·타입·키와 무게에 낱말 표로 점수를 주고(직접 쓴 614종은 그 선택에 가산점), 도감 차례로 겹침을 푼다: 같은 계열 다섯 묶음(윤곽·눈·눈썹·코·입) 중 셋 이상, 전체 어느 둘도 둘 이상 다름. 몸 전체의 결(둥근·뾰족·긴)은 몸통·머리 특징에서만 읽어 다리·코 문장이 얼굴형을 정하지 않게 했다(핑복이 "단단한 면"이던 것). 옮긴 항목은 종마다 "조정"에 적는다
- docs/CHARACTER_FACE_DESIGNS.md — 자료를 그린 표로 다시(1.6MB → 1.0MB). 상태 줄에 서로 다른 얼굴·위반 수를 싣고, 각 종의 FACE 줄은 생성기가 만드는 줄과 같다
- lib/prompt-spec.js — 얼굴 항목에 눈 간격·눈썹을 더하고(안내 포함) FACE_KEYS, PROMPT_LINES.face
- lib/prompt-anthro.js — faceItems/faceLine: 새 인물(경장 ①)에만 WEAR·HEAD 뒤 FACE 줄. 직접 고른 얼굴 항목은 빼서 IDENTITY 와 두 벌·반대 지시가 안 생긴다. 이어가기·개방·일상·끔·자료 없음이면 없다
- lib/prompt-ui.js, lib/prompt.css, lib/words.js — "원작 특징" 칸 아래 "종별 얼굴 설계": 끄기, 고른 값 열하나(직접 고른 항목은 그어 둠)·이유·원작 단서·조정. 무작위 변경은 켜 둔 동안 얼굴 항목을 건드리지 않는다. data/face-design.json 을 못 읽으면 칸 없이 돈다. 꼬리표 ?v=face1
- IMAGE_RULES.md, docs/PROMPT_REWRITE.md, AGENTS.md — "생성기에 자동 주입되지 않는다·문장을 손으로 덧붙인다"를 생성기 연결과 고치는 법으로 바꿈. 앵커 예산은 얼굴 줄 몫으로 440낱말
- tests/face-design.cjs (새) — 자료 규칙(값·같은 얼굴 없음·계열 셋·전체 둘·눈 간격 한 값 아님), 새 인물에만 FACE·직접 고른 항목 우선·다 고르면 없음, 1025종 문서 줄=엔진 줄·예산. 주입을 끄면 실패한다. tests/prompt-screen.cjs — 칸 열하나·끄고 켜기·무작위 변경·이어가기에 없음

## 2026-10-12 · gpt · 원작 기반 캐릭터별 얼굴 설계 규칙

- IMAGE_RULES.md — 신규 경장의 얼굴을 원작 특징에 맞춰 설계하고 같은 화풍 안에서 구조를 구분. 무작위 배정 금지, 성인 인물·사람 얼굴 유지, 비교 검수·체크포인트 기록, 기존 경장 ① 우선과 후속 인물 고정 규칙 추가
- docs/PROMPT_REWRITE.md — 현재 규칙에 얼굴 설계표와 신규 경장용 추가 지시 사용을 연결. 기본 화풍 glossy_promo 및 이어가기·개방·일상에 외형을 다시 싣지 않는 계약 유지
- docs/CHARACTER_FACE_DESIGNS.md — 1,025종 얼굴 설계 제안과 원작 근거·이유·신규 경장용 문장. 개별 작성과 단서별 해석 초안을 구분하고, 기존 이미지 관찰 기록이나 자동 생성기 적용 자료가 아님을 명시
- AGENTS.md — 이미지 작업 시 얼굴 설계표 확인과 정본 이미지 우선 원칙을 연결

## 2026-10-10 · gpt · 일상컷 장면과 캐릭터 간 구성 다양화

- IMAGE_RULES.md — 세 장의 갈래·장소·활동·의상 실루엣을 달리하고, 최근 일상컷 작업 캐릭터 3명과 이번 작업의 앞선 캐릭터를 비교해 유사 장면을 다시 기획. 필수 갈래·프레이밍·방향의 고정 반복을 막고 비교 근거·조명·화각을 기록하며 생성 후 실제 차이를 확인
- docs/PROMPT_REWRITE.md — 현재 규칙 요약에 캐릭터 간 반복 확인과 장면·의상·구도 다양화를 동기화

## 2026-10-08 · claude · 도감 — 목록 자리 되돌리기, 그림·카드 넘기기, 휴대폰 뒤로 가기

- dex.html — 상세를 열 때 목록이 굴러 있던 자리를 적어 두고 "목록으로"에서 그 자리로(넘겨서 다른 카드를 봤으면 그 칸이 보이게 한 번 더 민다). 전엔 목록이 새로 그려지며 첫 칸으로 튀었다
- dex.html — 큰 그림 넘기기: 좌우 화살표·방향키·밀기로 이 화풍의 폼 초상(일반 → 폭주) → 연출컷 → 일상컷 차례, 끝을 넘으면 앞 카드(마지막 그림)·다음 카드(첫 그림). 큰 그림 밑에 ‹ 앞 카드 · 몇 / 전체 · 다음 카드 › 줄. 차례는 지금 거른 목록에서 그림이 있는 카드만. myth 도감과 같은 손
- dex.html — 휴대폰 뒤로 가기: 상세를 열면 기록을 한 칸 쌓고 popstate 면 목록으로. "목록으로"도 그 칸을 내린다. 카드를 넘겨도 칸은 하나라 뒤로 한 번이면 목록이다. 전엔 앞 화면으로 나갔다
- lib/words.js — dex.card.prev · dex.card.next · dex.card.count · dex.shot.prev · dex.shot.next. 모든 화면 words.js 꼬리표 ?v=dexnav1
- tests/dex-nav.cjs (새) — 굴린 자리 되돌리기(단추·뒤로 가기), 방향키로 그림·카드 넘기기와 끝의 앞·다음 카드, 밀기, 카드 줄, 넘겨도 기록 한 칸. 옛 dex.html 에서는 실패한다. tests/dex-filter-dom.cjs — 화면이 useLayoutEffect 를 써서 들여오기 줄에 더함. AGENTS.md 검사 목록에 한 줄

## 2026-10-08 · gpt · 일상컷 표정 다양화 규칙

- IMAGE_RULES.md — 일상컷 3장의 표정도 각각 다른 값으로 실제 UI에서 선택하고, 기존 얼굴 구조와 인물 정체성을 유지한 채 장면에 맞게 다양화. 계획·분류표·체크포인트에 표정 선택값도 기록
- docs/PROMPT_REWRITE.md — 현재 일상컷 규칙 요약에 표정 다양화를 동기화

## 2026-10-08 · claude · 결투 — 로비에 처음부터(저장 지우고 주 세대 다시 고르기)

- lane.html, gwent.html — 로비 도구 줄에 "처음부터". 한 번 더 묻는 칸(취소·지우기)을 거쳐 같이 쓰는 저장 pkm_duel_v1 을 지우고 고르기 화면으로. 컬렉션은 주 세대를 고를 때의 풀로 나뉘어, 그림이 늘기 전에 만든 프로필에는 새로 그린 카드가 안 들어왔다
- lib/words.js — lane.reset · lane.reset.go · lane.reset.note. 모든 화면 words.js 꼬리표 ?v=reset1
- tests/lane-screen.cjs, tests/gwent-screen.cjs — 처음부터: 취소면 그대로, 지우면 저장이 비고 고르기로, 다시 고르면 컬렉션 25·금 0·전적 0

## 2026-10-08 · gpt · 일상컷 3장 구성과 고정 강도 규칙

- IMAGE_RULES.md — 일상컷을 단독 3장으로 변경. 성인 역할극·수영복·란제리풍 패션 중 최소 한 장 포함, 이미지마다 자세·방향·프레이밍 다양화, 전체 강도 가장 강함·피부 노출 많이를 실제 UI에서 고정 선택하고 제출 프롬프트 확인
- AGENTS.md — 일상컷 기본 수량 안내를 3장으로 동기화
- docs/PROMPT_REWRITE.md — 현재 규칙의 일상컷 순서와 갈래·구도·강도 요약을 새 작업 규칙에 맞춤

## 2026-10-07 · gpt · 이미지 생성 기준 화풍을 글로시 프로모 키아트로

- IMAGE_RULES.md — 사용자 요청에 따라 새 캐릭터의 화풍 미지정 시 glossy_promo 를 실제 생성기 UI에서 선택하도록 명시. 명시적 화풍 요청과 기존 확정 캐릭터의 화풍은 보존

## 2026-10-06 · claude · 생성기 — 손 줄은 해부만, 고른 손 동작과 이어가기 손복장을 덮어쓰지 않게

- lib/prompt-spec.js — HANDS 를 손가락 수·분리만으로 줄였다. 손 자세 기본값(주먹·편 손바닥·카메라로 내민 손 금지)은 handsDefault 로 따로, 이어가기용 handsWear(첨부 그림의 장갑·맨손 그대로) 추가. 69b8b95 는 일상 끝에 "loose fist, open palm" 을 늘 붙여 컵 들기·사진 찍기·손 흔들기 같은 고른 자세와 부딪혔고, 이어가기에 "never fingerless" 장갑을 늘 붙여 맨손 인물에 장갑을 씌울 수 있었다
- lib/prompt-anthro.js — 액션: 고른 장면·자세가 없을 때만 handsDefault, 장갑 규칙은 새 인물만, 이어가기는 handsWear. 일상은 HANDS 만. 개방은 그대로
- prompt.html — prompt-spec·prompt-anthro 꼬리표 ?v=hands2
- tests/prompt-engine.cjs — 회귀 검사: HANDS 에 자세 말이 없고, 컵 들기·사진 찍기·손 흔들기·책 읽기·머리 정리·물건 들기 자세가 일상·액션에서 손 줄에 덮이지 않으며, 이어가기에 장갑 규칙이 붙지 않는다

## 2026-10-06 · claude · 생성기 — 손가락이 늘고 뭉치지 않게 손 줄, 개방에서 손·눈 색 고정

- lib/prompt-spec.js — ANATOMY 의 "both hands drawn correctly as hands" 한 줄을 HANDS 로 뺐다: 엄지 하나 손가락 넷·떨어져 있고 붙거나 겹치지 않음, 주먹·편 손바닥·어딘가에 얹은 손, 카메라로 내민 손·벌린 손가락 금지. 액션은 손가락 있는 밀착 장갑(손가락 없는 장갑 금지)·효과가 손가락에 감기지 않음을 더한다. 꼬부기·어니부기 그림에서 망가진 손이 다 내민 손·손가락 없는 장갑·손에 감긴 물줄기였다
- lib/prompt-spec.js — 개방의 "her hands and expression tighten" 을 지웠다(손을 움직이라는 말이라 고정한 손이 다시 그려졌다). "her eyes catch that light" 는 "눈 색은 그대로, 빛만 맺힘" 으로 — 개방 한 장씩 눈 색이 바뀌었다. 개방에는 HANDS(첨부 그림의 손 그대로)를 붙인다
- lib/prompt-anthro.js — 액션·이어가기 끝에 HANDS+장갑, 일상에 HANDS, 개방에 손 고정 줄
- prompt.html — prompt-spec·prompt-anthro 꼬리표 ?v=hands1
- tests/prompt-engine.cjs — 손 줄·장갑·개방 손 고정·눈 색 검사, 낱말 예산을 앵커 400·이어가기 310·개방 240·일상 360 으로(손 줄 몫)

## 2026-10-06 · claude · 폼 결투 — 리뷰 뒤 손질: 날씨 줄 타격, 두 화면의 저장 되읽기, 꼬리표

- lib/gwent.js — 상성 타격이 날씨 줄의 카드를 고르지 않는다(어차피 1로 세니 합이 안 바뀌고 맑은 줄의 표적을 놓쳤다)
- gwent.html, lane.html — 같은 저장을 두 화면·여러 탭이 쓰므로 storage 사건과 뒤로 가기(pageshow persisted)에 다시 읽는다 — 옛 프로필을 쥔 채 저장하면 그쪽 보상을 지웠다. collection.js 꼬리표를 ?v=gwent1 로(통계 그릇이 바뀌었다)
- gwent.html — 날씨 줄에 놓을 때 힘 미리보기가 1(엔진 합산과 같이)
- tests/gwent-sim.cjs, tests/gwent-screen.cjs, tests/lane-screen.cjs — 그 검사
- docs/GWENT_GAME.md — 타격 규칙에 날씨 줄 제외를 적음

## 2026-10-06 · claude · 폼 결투 — 규칙 문서, 검사 목록, README

- docs/GWENT_GAME.md — 플레이어가 읽는 규칙과 자료·저장·검사·굴려 본 숫자
- AGENTS.md, README.md, docs/GAME_CONCEPT.md — 가리킴과 검사 목록
- docs/superpowers/specs/2026-10-06-gwent-duel-design.md — 에이스 AI 와 선공 보정을 구현 결과대로(영웅만 아낀다, FIRST_BONUS 12, 맞대결은 결정 + 덱)

## 2026-10-06 · claude · 폼 결투 — 대결 판

- gwent.html — 상대 세 줄 ↑ 막대 ↓ 내 세 줄. 손패 카드를 고르면 세 줄에 그 줄의 힘(날씨판은 날씨 이름)이 떠서 줄을 짚는다. 개방은 카드마다 표적. 타격·결속·개방·날씨 표시와 연출. 옛 프로필의 빈 폼 결투 덱은 걸러 내기와 같은 번에 채운다(따로 하면 옛 프로필이 덮어썼다)
- tests/gwent-screen.cjs — 대결·결과·전적·상점·새로고침·옛 저장(decks.gwent 없는 프로필·풀 밖 날씨판)

## 2026-10-06 · claude · 폼 결투 — 화면 뼈대

- gwent.html — 고르기·로비·덱 짜기(날씨판 넣기/빼기)·상세(폼 셋과 힘)·규칙·멀리건·결과·전적·상점. 대결 판은 다음 칸. 같은 저장(pkm_duel_v1)의 decks.gwent·matches.gwent
- tests/gwent-screen.cjs — 덮개 흐름 검사 1(고르기 → 로비 → 덱 짜기 → 배우기 → 멀리건)
- lib/words.js — 탭 말을 '폼결투'로(띄면 덮개 탭에서 잘린다)

## 2026-10-06 · claude · 폼 결투 — 말·항해·집·허브

- lib/words.js — gwent.* 와 nav.gwent·home.gwent.* (공통 말은 lane.* 를 같이 쓴다)
- lib/workspace-ui.js — 탭 여덟, 폼 결투 제목·부제
- lib/workspace.css — 덮개에서 탭 일곱이 한 줄에 들도록 글자 11px
- index.html — 놀이 목록에 폼 결투
- *.html, lib/prompt-ui.js, lib/survey-ui.js — words·workspace-ui·workspace.css 를 ?v=gwent1 로
- tests/header-layout.cjs, tests/theme-screen.cjs — 화면 여덟

## 2026-10-06 · claude · 폼 결투 — AI·정산·균형 보고

- lib/gwent.js — AI 셋(신참 무작위·숙련 값 최대와 패스 둘·에이스 1라운드 영웅 아끼기와 일찍 접기), 정산(stats.gwent·보상·금·상점 돌림). 균형 보고로 FIRST_BONUS=12(선공 42%)
- lib/collection.js — 통계 그릇에 폼 결투 몫(bestRound·weather·opens), statsView 가 건넨다
- tests/gwent-sim.cjs — AI·정산 검사, 297판 + 난이도 맞대결 120판 균형 보고(에이스는 자기 덱으로 잰다)
- tests/lane-sim.cjs — 통계 그릇에 새 칸 셋

## 2026-10-06 · claude · 폼 결투 — 상성 타격·결속·개방·날씨

- lib/gwent.js — 놓을 때 상성 타격(2배 −2·4배 −3·바닥 1·영웅 제외), 계통 결속(각각 기본 힘), 개방(+5, 내 차례마다 −1), 날씨판(줄을 골라 양쪽 비영웅 1, 또 내면 걷힘)
- tests/gwent-sim.cjs — 그 검사

## 2026-10-06 · claude · 폼 결투 — 판

- lib/gwent.js — 시드 판·멀리건·선공 보너스·내기(줄 = 폼)·패스·턴·라운드·목숨·합산. 라운드 사이 보충 없음, 동점은 둘 다 잃음
- tests/gwent-sim.cjs — 그 검사

## 2026-10-06 · claude · 폼 결투 — 덱 규칙과 챔피언 덱

- lib/gwent.js — 덱 규칙 여섯(25·주 세대 15·전설 4·날씨판 3·같은 id 1·안 가진 카드), 자동 채우기, 챔피언 덱(에이스는 전설 4 + 날씨판 2)
- tests/gwent-sim.cjs — 그 검사

## 2026-10-06 · claude · 폼 결투 — 자료와 파생

- data/gwent.json — 폼 결투 자료(overrides·줄별 날씨 열쇠). 챔피언은 lane.json 것을 같이 쓴다
- lib/gwent.js — 둘째 결투 엔진의 뼈대: 힘 셋(경장 공격+특공·중장 방어+특방·고기동 속도×2, ÷20, 1~15)·계통·날씨판 id(이름|w)
- tests/gwent-sim.cjs — 파생 검사(정한 예·천장·날씨판 id)
- tests/forms.cjs — gwent.json 의 날씨 셋·overrides 범위

## 2026-10-06 · claude · 폼 결투(궨트식) 구현 계획

- docs/superpowers/plans/2026-10-06-gwent-duel.md — 아홉 과제: 자료·파생 → 덱 규칙·챔피언 → 판 → 타격·결속·개방·날씨 → AI·정산·균형 → 말·항해·허브 → 화면 뼈대 → 대결 판 → 문서

## 2026-10-06 · claude · 폼 결투(궨트식) 설계

- docs/superpowers/specs/2026-10-06-gwent-duel-design.md — 둘째 결투의 설계. 줄이 폼(힘이 폼마다 다름)·상성 타격·계통 결속·개방(열 출혈)·날씨판(가진 카드의 공짜 폼)·진영 능력 없음. 컬렉션·보상·상점은 진화 결투와 같이 쓴다

## 2026-10-06 · claude · 진화 결투 — 리뷰 뒤 손질: 덮개에서 가려지던 단추, 풀에서 빠진 카드

- lane.html — 패스·개방·? 를 위 막대에서 손패 칸 제목 줄로. 덮개 첫 판(길잡이 켜짐)에서 위 막대가 손패 칸에 깔려 패스를 누르면 "길잡이 끄기"가 눌렸다. 저장을 읽을 때 덱은 풀 안의 카드만 남긴다 — 그림이 내려간 카드가 덱에 남으면 "25/25 규칙 미달·안 가진 카드" 로 틀리게 말하고 뺄 길도 없었다. 컬렉션엔 남긴다(그림이 돌아오면 쓰게)
- tests/lane-screen.cjs — 첫 판 화면에서 굴리기 전에 패스·개방·? 자리를 짚어 그 단추가 잡히는지, 풀에서 빠진 카드가 든 옛 저장이 24/25 로 보이는지

## 2026-10-06 · claude · 진화 결투 — 규칙 문서·검사 목록

- docs/LANE_GAME.md — 한 판·진행·AI·자료·저장·검사 · docs/GAME_CONCEPT.md — 가리킴 · AGENTS.md — 먼저 읽을 것·검사 둘, 머리 검사는 화면 일곱 · README.md — lane.html · tests/header-layout.cjs — 통과 글에 화면 일곱

## 2026-10-06 · claude · 진화 결투 — 결과·보상 뒤집기·전적·상점·배우기

- lane.html — 결과(승·패·무·+금, 라운드별 줄 ●○·, 뒷장 다섯 — 세대만 보이는 뒷면을 눌러 일상컷으로 공개, 첫 승 3장·재대결 1장, 나머지는 놓친 카드, 떠나면 자동), 전적(챔피언별·난이도별·주 세대별·최고 줄·평균 라운드·카드별 승률·끝까지 키운 계통), 상점(뒷장 여섯·값표·희귀·새로 깔기), 배우기(규칙 넷·길잡이 다시). 판이 끝나면 한 번만 정산, 새로고침해도 이어진다. 옛 저장(deck 하나·stats 없음·모르는 이름)도 올려 쓴다
- tests/browser-harness.cjs — store(저장값 심기)는 탭에서 한 번만. 초기화 스크립트가 새로고침마다 다시 돌아 화면이 저장한 것을 덮었다 — "새로고침해도 이어진다" 를 볼 수 없었다
- tests/lane-screen.cjs — 이기기 직전 판 → 새로고침 이어짐 → 승리 → 뒷장 5·뒤집기·새로고침·놓친 카드 → 컬렉션·금·통계 → 로비·전적·상점(새로 깔기)·배우기 → 옛 저장

## 2026-10-06 · claude · 진화 결투 — 대결 화면

- lane.html — 멀리건(8장 펼쳐 2장 바꾸기), 대결: 상대 띠(초상·손패 부채·묘지·개방 썼는지), 세 줄이 가로로 셋(위 상대 스택·가운데 승부 칸 — 공격값·×2/×½/면역 배지·따는 쪽 화살표·속도/고기동/먼저·아래 내 스택, 앞 단계는 부채꼴), 막대(딴 줄 ●○·라운드·목숨·차례·패스·개방·?), 손패 띠. 손패 카드 → 상세에서 폼 셋 그림 나란히 고르고 "놓기" → 빛나는 줄을 누른다(같은 계통이면 "진화", 내 스택이 있으면 "교체"). 내 스택 → 옮기기(고기동)·개방. 상대 턴은 0.6초마다, 매 수 저장. 연출: 날아가는 카드·뒤집기·진화 빛·개방 터짐·옮기기 미끄러짐·배지 튀어오름·라운드 결과 띠와 딴 줄 테두리. 규칙 한눈에·첫 판 길잡이
- tests/lane-screen.cjs — 판을 손으로 짜서 저장에 넣고 멀리건 → 중장으로 놓기 → 진화(10) → 교체 자리 → 개방 → 고기동 옮기기 → 취소 → 패스 → 라운드 결과, 매 수 저장

## 2026-10-06 · claude · 진화 결투 — 첫 고르기·로비·덱 짜기

- lane.html — 저장(pkm_duel_v1 — 프로필 + matches.lane, 모르는 이름 걸러 내기), 그림(폼 초상·개방·일상컷), 카드 칸(경장 초상·힘·타입 칩·단계), 상세(폼 셋 그림이 나란히), 첫 고르기(17장 미만 세대는 "그림 n장 더"로 잠김), 로비(주 세대·덱 상태·컬렉션 n/풀/전체·금·난이도·챔피언 아홉 — 그림 모자라면 잠김·정복 띠), 덱 짜기(주 세대·규칙 줄·거르개 세대/계통·넣기 빼기·자동 채우기)
- tests/lane-screen.cjs — img.json 을 1~3세대 전부 등록된 것으로 바꿔 끼워 덮개에서 고르기 → 로비 → 덱 짜기 흐름, 44px·가로 넘침

## 2026-10-06 · claude · 진화 결투 — 낱말·머리 메뉴 일곱·껍데기

- lib/words.js — nav.lane · home.lane.* · lane.*(로비·덱 짜기·대결·결과·전적·상점·규칙·길잡이). 모든 화면의 words.js 를 v=lane1 로
- lib/workspace-ui.js — 메뉴 일곱(연구소·도감·프롬프트·전투·런·결투·탐사), 제목 표에 lane, 문양·제목을 연구소 링크로(v=lane1)
- lib/workspace.css — 덮개(599px 이하)는 연구소 탭을 숨기고 탭 글자 10px, 접어도 문양 + 제목 한 줄(44px)이 남아 연구소 링크. 낮은 화면은 연구소 탭 되살림(v=lane1)
- lane.html — 껍데기: 자료 읽기·.ln-screen
- index.html — 놀이 목록에 결투
- tests/header-layout.cjs — 화면 일곱·탭 7·덮개 규칙(연구소 탭 숨김·제목 링크·접은 제목 한 줄·탭 글자 안 잘림) · tests/theme-screen.cjs — lane.html

## 2026-10-06 · claude · 진화 결투 — AI·정산·균형 보고, 교체 규칙과 선공 보정

- lib/lane.js — AI(숙련·에이스는 줄 수가 느는 수만, 가장 싼 카드부터 · 신참은 값이 오르는 수 아무거나 · 개방·옮기기는 줄을 뒤집을 때만 · 앞서는데 상대 패스면 패스, 줄을 못 늘리면 패스), 정산(통계·최고 줄 수·끝까지 키운 계통·금·보상 뒷장·상점 돌림). 균형 보고로 바꾼 규칙 둘 — **교체**(내 스택이 있는 줄에 놓으면 있던 스택은 묘지로; 없으면 뒤에 놓는 쪽이 늘 이겨 선공 승률 6~20%) · **선공 보정 FIRST_CARDS = 2 를 1라운드 몫으로**(2라운드 보충에서 후공이 같은 수를 받는다; 판 전체 +1·+2 는 75~92% 로 널뜀). 297판 보고: 선공 47~49%, 세대별 30~61%, 숙련 덱·숙련 AI 가 신참 66%·숙련 38%·에이스 11%
- docs/superpowers/specs/2026-10-06-lane-duel-design.md — §1-3 정한 값, §3 교체, §7 AI 를 구현대로(에이스의 1라운드 아끼기·1단계 안 놓기는 재 보니 약해져서 뺌)
- tests/lane-sim.cjs — 교체·AI 합법 수·결정성·난이도·패스 규칙·정산, 균형 보고(--quick 아니면 297판)

## 2026-10-06 · claude · 진화 결투 — 진화·옮기기·개방·폼

- lib/lane.js — 진화(다음 단계만, 분기는 to 어느 쪽이든, 스택에 쌓이고 힘·타입·속도가 그 카드 것으로, 키운 보너스 +2 · 경장 +4 누적, 끝까지 키운 계통은 grown 에), 옮기기(고기동만·라운드에 한 번·빈 줄로 가거나 자리 바꿈), 개방(한 판에 한 번·힘 두 배·그 라운드만), 중장은 받는 2·4배를 1배로, 고기동은 동점을 이긴다. 손이 비어도 옮기기·개방이 남으면 자동 패스가 아니다
- tests/lane-sim.cjs — 위 전부(리자몽 땅 면역·이브이 분기 포함)

## 2026-10-06 · claude · 진화 결투 — 판 진행과 승부

- lib/lane.js — 판(손 8·멀리건 2·동전 선공·선공은 FIRST_CARDS 장 더), 놓기(빈 줄에 폼을 골라)·패스·자동 패스, 줄의 승부(힘 × 상성 — 두 타입은 유리한 쪽으로 때리고 둘을 곱해 맞는다, 동점은 고기동 → 속도 → 먼저 놓인 쪽, 빈 자리는 상대가), 라운드(딴 줄이 많은 쪽, 같으면 둘 다 잃음, 묘지, 보충 3장, 진 쪽 선공), 목숨 둘·세 라운드
- tests/lane-sim.cjs — 위 전부, 손으로 짠 판(rig)

## 2026-10-06 · claude · 진화 결투 — 엔진 뼈대: 파생·덱 규칙·챔피언 덱

- lib/lane.js — 파생(힘 = 종족값 합/50 → 4~14, 타입 둘, 속도, 계통 to, 전설; lane.json overrides 가 힘을 덮는다), 덱 규칙 넷(25·주 세대 15·전설 4·같은 카드 1)과 안 가진·풀에 없는 카드, 자동 채우기, 챔피언 아홉(자기 세대 17 + 이웃 8 — 신참 무작위·숙련 계통 완성된 것부터·에이스 전설 4), 그림 문턱(championReady)
- tests/lane-sim.cjs — 위 전부

## 2026-10-06 · claude · 진화 결투 — 보상 뒷장·금·상점·통계 그릇

- lib/collection.js — 보상 뒷장 5장(앞 2장은 내 계통의 빈 단계, 난이도별 전설 비율 0/10/35%·종족값 가중, 그 세대 먼저, 풀 안에서만)·뒤집기·자동 마무리, 금(승 10/20/35·패 3), 상점(진열 6·값 15~30·전설 +20·희귀 자리 15%·돌림·새로 깔기 10금), 통계 그릇(bumpStats·statsView)
- tests/lane-sim.cjs — 위 전부

## 2026-10-06 · claude · 진화 결투 — 자료와 공용 컬렉션

- data/lane.json — overrides(비어 있음)·champions(세대 아홉, 이웃 세대)
- lib/collection.js — 두 결투가 같이 쓰는 컬렉션: 풀(폼 초상 셋이 있는 카드)·계통(from/to 앞뒤·분기)·프로필(시작 컬렉션 = 주 세대 비전설 17 계통 단위 + 다른 세대 8)·놀이별 덱 보관·옛 저장 올리기
- tests/lane-sim.cjs — 풀·계통·프로필 검사 · tests/forms.cjs — 상성표 18×18, from/to 가 서로 맞나, lane.json

## 2026-10-06 · claude · 진화 결투 — 구현 계획

- docs/superpowers/plans/2026-10-06-lane-duel.md — 과제 열둘(자료·공용 컬렉션 → 엔진: 파생·덱·챔피언 → 판 진행·승부 → 진화·옮기기·개방·폼 → AI·정산·균형 → 낱말·머리 일곱·껍데기 → 고르기·로비·덱 짜기 → 대결 화면 → 결과·보상·전적·상점 → 문서 → 허브 링크), 과제마다 실패하는 검사 먼저·코드·기록·커밋
- docs/superpowers/specs/2026-10-06-lane-duel-design.md — §2 보기를 규칙대로(두 타입은 유리한 쪽으로 때린다 — 이상해씨는 독으로 6)

## 2026-10-06 · claude · 진화 결투(줄 싸움) — 설계 문서

- docs/superpowers/specs/2026-10-06-lane-duel-design.md — 넷째 놀이의 설계. 세 줄 1 대 1, 힘 × 상성, 동점은 속도, 줄 위에서 진화. 바깥 틀(목숨·패스·보상 뒤집기·금·상점·전적)은 myth-atelier 의 신기 결투에서. 카드 풀은 폼 초상 셋이 등록된 카드만. 컬렉션은 뒤에 올 궨트식 결투와 같이 쓴다(lib/collection.js). 코드는 아직 없다 — 구현 계획은 승인 뒤에

## 2026-10-02 · claude · 생성기 간결화 — 기준 시트를 없애고 원작 특징은 의상으로

- lib/prompt-anthro.js · lib/prompt-spec.js — myth-atelier 꼴로 다시 썼다. 카드 프롬프트 763~920낱말 → 경장 322 · 중장 이어가기 244 · 개방 191 · 일상 197(꼬부기). 장착점·가림·FAIL·판 규율·참조 역할 문단은 지웠다 — 등딱지·꼬리를 몸에 단 물건으로 적고 "옮기지 마라" 를 쌓을수록 모델이 보여 주려고 옮겨서 구도가 망가졌다(사용자 보고). 원작 특징은 부위마다 "어떻게 입나"(WEAR_PARTS: 등딱지→어깨 망토, 꼬리→허리띠 자락, 귀→머리 장식 …)로 적고, 표에 없는 몸 부위는 색만 PALETTE 로. 개방은 그 폼 그림을 첨부해 같은 그림에서 판만 연다(기준 폼별 OPEN_LINES, 타입별 TYPE_ENERGY). 일상 화풍은 장갑 말이 없는 CASUAL_STYLE_CORES
- lib/prompt-ui.js · lib/words.js · prompt.html — 출력은 액션·일상 둘(옛 폼 초상 저장값은 액션으로). 확대컷 세 칸 편집을 지우고 "원작 특징 — 의상으로" 칸(자료·출처·라이선스·자동 입는 법·머리 특징 표현). 개방이면 인물 기준·장면 선택을 숨긴다. 모든 화면 words.js 캐시 lean1
- tools/sync-styles.cjs — 화풍마다 ACTION_STYLE_CORES·CASUAL_STYLE_CORES 가 있는지 본다(옛 STYLE_PROFILES 대신)
- tools/capture-appearance-example.cjs · docs/examples — 꼬부기 예시를 새 화면에서 다시 떴다. 제출문에 설계 기록을 덧붙이지 않는다
- tests/prompt-engine.cjs — 새 계약으로 다시 썼다: 옛 법조문이 돌아오면 실패, 이어가기·개방·일상에 외형·색·입는 법이 새면 실패, 1025종 몸 부위 소음 없음, 낱말 예산. 일부러 어긴 판 셋이 실패하는 것을 봤다
- tests/prompt-appearance · prompt-action · prompt-casual · styles · source-appearance · *-dom · prompt-screen — 폼 초상·확대컷·대괄호 머리말 대신 새 출력. prompt-appearance 상한 13000 → 5200자(외형 서른 개 다 고른 새 인물 4725자)
- IMAGE_RULES.md · docs/PROMPT_REWRITE.md · docs/SOURCE_APPEARANCE.md · AGENTS.md — 순서는 경장 ①(첨부 없음, 인물 기준) → 중장·고기동(① 첨부) → 개방(그 폼 그림 첨부) → 일상(① 첨부). 이미 시트로 만든 여섯 종은 경장 그림을 ①로 잇는다
- tests/dex-forms.cjs 는 이 변경 전에도 이 체크아웃에서 실패한다(카드 그림 대기 시간 초과) — 손대지 않았다

## 2026-10-02 · claude · 머리 — 테마·밀도·접기를 ⚙ 하나로
- lib/workspace-ui.js — 테마·화면 밀도 줄은 두 칸 폭이 들쭉날쭉하고 모든 화면에서 한 줄을 먹었다. 메뉴 줄 끝의 ⚙ 하나로 접고, 누르면 같은 폭 두 칸과 아랫줄 머리 접기가 펼쳐진다. 바깥을 누르거나 Esc 면 닫힌다(ui settings1)
- lib/workspace.css — 예전 테마 줄 규칙을 걷고 ⚙·펼침 패널 모양. 고르개는 브라우저 화살표가 제 자리를 쓰므로 오른쪽 여백을 줄였다(css settings2)
- lib/words.js — ui.settings · ui.header.fold.short. 머리 접기 설명에서 "테마" 를 뺐다(words settings1)
- *.html · lib/prompt-ui.js · lib/survey-ui.js — 위 세 파일의 버전 표시를 settings1 로
- tests/header-layout.cjs · theme-screen.cjs — 테마·접기를 누르기 전에 ⚙ 를 연다. 접어도 ⚙ 는 남는다
- tests/dex-filter-dom.cjs — 머리가 useRef 를 쓴다. 가짜 훅 목록에 더한다
- tests/browser-harness.cjs — ESM_DIR 없이 돌리면 esm.sh 하위 모듈까지 abort 되어 Preact 화면이 안 그려졌다. 주석대로 CDN 으로 내보낸다

## 2026-09-21 · claude · 뒷태 기본 구도는 되돌렸다

- lib/prompt-spec.js · lib/prompt-anthro.js — 등 장비 종에 넣었던 "돌아보는 3/4 후면" 기본 구도를 뺐다. 등딱지 위치는 맞았지만 액션 카드가
  전부 뒷모습이 되는 구조는 틀렸다(사용자 판단). 액션은 카메라를 향하고, 등 장비는 몸에 가려지면 가려진 채가 맞다는 OCCLUSION 규칙만 남긴다
- tests/prompt-engine.cjs — 뒷모습을 강제하는 문장이 없는지

## 2026-09-21 · claude · 등 장비 종의 액션 기본 구도를 돌아보는 3/4 후면으로

- lib/prompt-spec.js · lib/prompt-anthro.js — 말로 세 번 막아도 등딱지가 어깨로 갔다. 정면 + "장비도 보이게" 가 모순이라서다.
  등 장비 종은 사용자가 방향·자세·카메라·프레임을 안 정했을 때 "몸통을 120도 돌리고 어깨 너머로 카메라를 돌아보는 3/4 후면" 이 기본.
  장비가 제자리에서 보이니 옮길 이유가 없다. 방향을 직접 고르면 그게 이긴다
- tests/prompt-engine.cjs — 등 장비 종은 기본 구도가 있고, 방향을 고르면 빠지고, 등 장비 없는 종엔 없다. 예산 950 / 폭주 1000
- lib/prompt-spec.js — "돌아본다" 를 모델이 정지한 뒷모습으로 그려서, 카메라 선택일 뿐 동작은 유지하라고 고쳤다: 어깨 뒤 45도 약간 낮게, 달리거나 비트는 동작 한가운데, 효과 그대로

## 2026-09-21 · claude · 등딱지와 꼬리가 어깨·엉덩이 옆으로 옮겨 붙던 것

- lib/prompt-spec.js — 이어가기 액션 출력이 "머리·발·장착 장비를 보여라" 였다. 등 장비는 정면에서 안 보이니 모델이 옆으로 옮겼다.
  "머리와 발만 잘리지 않게, 등 장비는 몸 돌림·3/4·낮은 카메라로 드러내되 옮기지 않고, 가려지면 가려진 채" 로 바꿨다
- lib/prompt-spec.js · lib/prompt-anthro.js — 등 장비 종(등딱지·꼬리·등 유닛)에만 OCCLUSION 문단: 몸통·골반 뒤에 붙어 같이 돌고,
  어깨·옆구리·엉덩이·팔로 옮기지 않는다. 어깨 위 테두리와 엉덩이 옆 꼬리 끝이면 충분. FAIL 조건 두 줄
- tests/prompt-engine.cjs — 등 장비 종은 OCCLUSION 이 있고 없는 종은 없는지, 출력이 장비 노출을 요구하지 않는지.
  낱말 예산 800 → 900, 폭주 950 (사용자 허락)

## 2026-09-21 · claude · 중장 액션에서 몸이 커지고 판이 잘게 깨지던 것

- lib/prompt-spec.js — 중장 액션 정의를 "열두 부위에 층층이" 나열에서 판 수 세기로 바꿨다(흉갑·복대·골반판 하나, 한쪽에 어깨·상완·전완·허벅지·무릎·정강이·부츠 각 하나).
  몸 윤곽은 고관절·허벅지·허리·무릎에서 시트 그대로, 맨살을 덮는 판은 위에 띄운다. 대포·무기·새 부속 금지
- lib/prompt-spec.js · lib/prompt-anthro.js — 모든 폼 공통 PLATE DISCIPLINE: 부위마다 주판 하나 + 보조판 둘까지, 발광선 판당 하나, 피스톤·호스는 관절과 장비 뿌리에만,
  등딱지는 등 너비 그대로(백팩으로 줄이지 않기). STYLE CORE 는 판을 그리지 판을 더하지 않는다
- tests/prompt-engine.cjs — 네 폼 액션에 규율 문장, 중장에 몸 윤곽·판 수·무기 금지 문장이 있는지. 옛 부위 나열이 돌아오면 실패
- docs/PROMPT_REWRITE.md — heavy 항목에 판 수 세기 설명

## 2026-09-21 · claude · 기준 시트 확대컷을 세 칸으로, 머리 장비는 폼이 정한다

- lib/prompt-spec.js · lib/prompt-anthro.js — 오른쪽 확대컷 4칸(얼굴·A·B·C)을 3칸(얼굴·머리–어깨 설계 언어·후면 장착부)으로.
  이유: 확대컷은 첨부 시 250픽셀로 줄어 못 읽히고, 폼 그림은 전신 두 뷰만 따르므로 표면 특징 세 개를 확대할 값이 없었다.
  A/B/C 순위 매기기(FEATURE_INSET_TERMS)를 지우고, 자료는 후면 장착부 한 칸만, 뿌리 있는 부위(INSET_MOUNT_PARTS)일 때만 채운다
- lib/prompt-spec.js — 폼별 머리 장비(경장 센서·중장 얼굴 개방형 헬멧·고기동 센서 핀·폭주는 기존 패널만)와 공통 얼굴 보존 규칙(headCommon),
  이어가기 액션에 역할 문단(referenceActionRoles: 정면=비율, 후면·장착부=장비 위치, 머리–어깨=문법, 폼=외장만)
- lib/prompt-spec.js — 화면에도 프롬프트에도 안 실리던 "헤드 크레스트 표현"(건담 시절 armor 그룹)을 지우고
  HEAD_FEATURE_OPTIONS(없음·기계 부품·헤어 장식·악세사리·센서 핀·직접 입력)로 바꿔 시트 칸에 살렸다
- lib/prompt-ui.js · lib/words.js · prompt.html — 확대컷 세 칸 편집, 머리 특징 표현 선택, 옛 front/rear/function 저장값은 버린다
- tests/prompt-engine.cjs · tests/prompt-appearance-dom.cjs · tests/source-appearance.cjs · tests/source-appearance-dom.cjs — 세 칸·머리 규칙·역할 문단·장착부 오염 검사
- IMAGE_RULES.md · docs/PROMPT_REWRITE.md · docs/SOURCE_APPEARANCE.md · AGENTS.md — 규칙과 검사 목록
- tests/prompt-appearance.cjs — 시트 글자 상한 12000 → 13000. 세 칸 역할·머리 규칙으로 11965 → 12723자. 더 늘면 문장을 깎는다

## 2026-09-21 · gpt · 1025종 외형 특징과 기준 시트 확대컷을 자동으로 채운다

- data/source-appearance.json · data/source-appearance-corrections.json — 전국도감 1~1025종의 출처가 있는 외형 특징과 기본 폼 보정 자료
- lib/prompt-anthro.js · lib/prompt-spec.js — 입력이 비어 있으면 종별 특징과 얼굴 외 확대컷 세 곳을 자동 적용하고 이어가기에는 승인 디자인을 유지
- lib/prompt-ui.js · lib/words.js · prompt.html — 포켓몬 선택으로 외형 자료를 연결하고 수동 입력은 선택 보정으로 표시, 자료 로드 실패 안내와 캐시 갱신
- tools/fetch-appearance.py · tools/appearance-requirements.txt — 외형 설명 수집·추출과 재생성 도구
- tests/source-appearance.cjs · tests/source-appearance-dom.cjs · tests/appearance-extractor.py — 1025종·4100개 프롬프트, 실제 Preact 화면, 잘못된 자료와 외형 추출 검사
- tests/prompt-engine.cjs · tests/prompt-dom-harness.cjs — 새 확대컷 명칭과 자료 로드 실패를 기존 검사에 연결
- docs/SOURCE_APPEARANCE.md · docs/PROMPT_REWRITE.md · IMAGE_RULES.md — 자동 적용 범위, 출처·라이선스, 검수 한계와 생성 순서 기록
- tools/capture-appearance-example.cjs · docs/examples/squirtle-auto-settings.json · docs/examples/squirtle-auto-generator.txt · docs/examples/squirtle-auto-submitted.txt — 꼬부기 경장 예시의 실제 생성기 설정·출력과 이미지 호출용 설계 문구 보관; 완성 이미지가 아닌 입력 기록

## 2026-09-21 · gpt · 기준 시트 확대컷 네 칸을 직접 정한다

- lib/prompt-anthro.js · lib/prompt-spec.js — 모호한 확대컷 분류를 고정된 얼굴·전면·후면·기능 목록과 원본 특징 추천으로 교체
- lib/prompt-ui.js · lib/words.js · prompt.html — 기준 시트에서 네 칸을 카드별로 고치고 저장하는 화면과 캐시 갱신
- tests/prompt-engine.cjs · tests/prompt-appearance-dom.cjs — 순서·중복·모드 격리와 화면 저장·복원 검사
- docs/PROMPT_REWRITE.md · IMAGE_RULES.md — 실제 생성 순서와 결과 판정 기준을 새 네 칸에 맞춤

## 2026-09-21 · claude · 패치 기록을 남기기 시작한다

- docs/PATCH.md — 이 파일. 두 세션이 손으로 적는 자리
- lib/patch.js — 화면과 검사가 같이 쓰는 해석기
- index.html — 집 화면에 패치 기록 단추와 칸
- lib/words.js · lib/workspace.css — 단추와 칸의 말과 결
- AGENTS.md — "5. 고쳤으면 적는다" 규칙
- tests/patch.cjs · tests/patch-screen.cjs — 모양 검사와 화면 검사

## 2026-09-21 · gpt · 이어가기 액션 프롬프트를 줄였다

- lib/prompt-anthro.js — 이어가기+액션 경로에 짧은 갈래. 1600낱말 → 456, 금지 지시 32 → 0
- lib/prompt-spec.js — 짧은 갈래가 쓸 문장과 폼별 요약, 장비 종류별 마운트 힌트
- tests/prompt-engine.cjs · tests/prompt-action.cjs · tests/styles.cjs — 짧은 갈래 검사

## 2026-09-20 · claude · 폼 그림은 액션 출력으로 만든다

- lib/prompt-spec.js — 액션 프로필에 카드용 기본값(한 명·세로 전신·얼굴이 카메라·앞 가림 없음).
  폼 초상 카메라를 자유로 풀어 봤다가 뒷모습이 나와서 되돌렸다
- IMAGE_RULES.md · docs/PROMPT_REWRITE.md — 순서표 ①~⑥ 의 출력을 액션으로
- tests/prompt-action.cjs — 카드용 기본값이 빠지면 실패한다

## 2026-09-20 · gpt · 도감에 촘촘히 보기와 갈래 거르개

- dex.html · lib/words.js — 촘촘히 보기 토글을 브라우저에 기억
- 화풍·생성 갈래·그림 유무로 거르기

## 2026-09-18 · claude · 그림을 올리면 등록까지 자동으로

- .github/workflows/register-images.yml — 그림 저장소를 읽어 data/img.json 에 적고 되커밋.
  썸네일 워크플로가 보내는 repository_dispatch 로 깨어난다
- pkm-atelier-img/.github/workflows/thumbs.yml — 썸네일을 만들고 코드 저장소를 깨운다
- IMAGE_RULES.md — "올리면 자동이다" 절
