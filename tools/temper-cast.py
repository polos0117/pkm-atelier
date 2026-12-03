#!/usr/bin/env python3
"""기질 쌍(temper cast) — 카드마다 기질 둘(base · second)을 붙여 data/temper-cast.json 을 만든다.

차례: 낱말 규칙(RULES_BASE · RULES_SECOND)이 도감 글 · 분류에서 먼저 고르고,
사람(Claude)이 카드를 다 읽고 판단한 표(JUDGE)가 그 위에 얹힌다.
JUDGE 한 줄은 `번호 base second 단서` — `=` 는 규칙 것을 그대로 받는다는 뜻,
`번호 = second 단서` 처럼 한쪽만 받을 수도 있다. 단서는 도감 글(없으면 분류)에서
그 판단이 나온 낱말이고, src 는 단서가 든 문장을 짧게 자른 것이다.

  python3 tools/temper-cast.py          # data/temper-cast.json 다시 쓰기 + 분포
  python3 tools/temper-cast.py --check  # 적힌 json — 낱말 · base≠second · 빠진 카드 · 쏠림 · 표와 같은지
  python3 tools/temper-cast.py --sample 7  # 아무 카드 15장
  python3 tools/temper-cast.py --hints  # 규칙이 고른 것과 글(판단 전 살펴보기)
"""
import json, os, re, sys, random, collections

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARD = os.path.join(ROOT, 'data', 'card.json')
OUT = os.path.join(ROOT, 'data', 'temper-cast.json')

BASE = {'shy': '수줍음', 'bold': '대담', 'calm': '침착', 'cheerful': '명랑', 'haughty': '도도',
        'gentle': '다정', 'mischievous': '장난', 'curious': '호기심', 'drowsy': '나른',
        'fiery': '다혈질', 'aloof': '시크', 'earnest': '성실'}
SECOND = {'glutton': '먹보', 'elegant': '우아', 'defiant': '맞받아침', 'sulky': '삐침',
          'nimble': '날렵', 'wary': '경계', 'bravado': '허세', 'frugal': '절제',
          'charming': '애교', 'tenacious': '집념', 'clumsy': '덜렁', 'tidy': '깔끔',
          'collector': '수집욕', 'timid': '겁', 'caring': '보살핌'}

# 쏠림 상한(일감: base 약 15% · 한 쌍 약 3%)
BASE_CAP, PAIR_CAP = 0.15, 0.03

# ── 1. 낱말 규칙 — 앞의 것이 먼저. 행동이 글에 박힌 낱말만(생김새 낱말은 안 쓴다) ──
RULES_BASE = [
    ('drowsy', r'졸음|낮잠|선잠|계속 잠들어|하품|꾸벅|게으|나른|느긋|빈둥|잠꾸러기|하루 대부분.{0,6}잔'),
    ('fiery', r'난폭|흉포|호전적|흉악|난동|성난|분노|격노|격분|기질[이은] 거칠|성질이 (거칠|사나|급)|화를 (잘 )?내|덤벼든|싸움을 좋아|공격적'),
    ('shy', r'수줍|부끄러|내성적|소심|겁이 많|겁쟁이|낯을 가'),
    ('gentle', r'얌전한|온순|상냥|온화한 성|다정|순한 성|착한|마음씨'),
    ('calm', r'침착|냉정|차분|평정|동요하지|태연'),
    ('cheerful', r'명랑|쾌활|활발|천진|발랄|장난기 없이 즐|즐거운 듯'),
    ('haughty', r'자존심|프라이드|거만|오만|도도|고고한|우쭐|잘난 척|멸시'),
    ('mischievous', r'장난|개구쟁이|짓궂|골탕|놀래|놀라게 하|속여|남을 속|교활|도둑질|못된 꾀|훔쳐|훔친'),
    ('curious', r'호기심|흥미를 (가|보)|궁금|신기한 것'),
    ('aloof', r'무리를 (짓|만들)지 않|혼자서? (살|지내|행동)|고독을|단독으로|무관심'),
    ('earnest', r'성실|부지런|바지런|열심히|묵묵히|충직|충실|단련|수행을|훈련'),
]
RULES_SECOND = [
    ('glutton', r'먹보|식욕|대식|배가 고프|배가 고픈|닥치는 대로|먹어 ?치|먹는 것을 좋아|먹성|많이 먹'),
    ('tenacious', r'집념|끈질|놓지 않|포기하지|끝까지|한 ?번 물'),
    ('tidy', r'깨끗|깔끔|씻는|씻어|청소|손질|몸단장|털을 고르'),
    ('collector', r'수집|반짝이는|보석을|보물|금화를 모|모아 (두|놓)'),
    ('charming', r'애교|귀엽|귀여|인기|사로잡|매료|사랑스'),
    ('caring', r'새끼를|새끼에게|돌보|보살|기른다|길렀|간호|치유|돌봐'),
    ('elegant', r'우아|기품|품위|춤추'),
    ('clumsy', r'덜렁|서투르|서툴|실수로|잊어버|멍하|넘어지|한심'),
    ('timid', r'겁|무서워|두려워|도망치|도망간|숨어 (지|버|있)'),
    ('sulky', r'삐지|삐쳐|토라|투정|심술|기분이 나빠|울기'),
    ('defiant', r'반격|맞서|에게 지지 않|물러서지|되받아'),
    ('bravado', r'허세|크게 보이|부풀려|으스대|으스댄|과시|뽐내|위협한다'),
    ('frugal', r'절약|저장해|비축|아껴|저축|조금씩'),
    ('wary', r'경계|조심|신중|위험을 감지|눈치'),
    ('nimble', r'재빠|날렵|민첩|날쌘|빠르게|스피드'),
]


def rule_pick(text, genus):
    s = text + ' ' + genus
    base = next(((k, m.group(0)) for k, p in RULES_BASE for m in [re.search(p, s)] if m), None)
    second = next(((k, m.group(0)) for k, p in RULES_SECOND for m in [re.search(p, s)]
                   if m and (not base or k != base[0])), None)
    return base, second


# ── 2. 판단 표 — 카드를 다 읽고 정했다. `번호 base second 단서` ──
JUDGE = """
1 calm frugal 영양을
2 cheerful calm 힘이 솟아
3 calm caring 달래준다
4 earnest tenacious 타오르고
5 fiery bravado 기분이 고조되면
6 bold haughty 고열의 불꽃
7 mischievous wary 물을 내뿜는다
8 earnest nimble 능숙하게
9 bold calm 두꺼운 철판도
10 earnest tenacious 지치지 않고
11 calm wary 단단한 껍질
12 earnest collector 꿀을 모으러
13 shy glutton 풀잎을 먹고
14 calm defiant 침을 세워서
15 fiery tenacious 또 찌르며
16 = wary 얌전한
17 earnest glutton 먹이를 찾으러
18 bold nimble 마하2
19 curious glutton 일단 갉고
20 fiery glutton 먹이를 잡기
21 fiery = 서투르다
22 aloof = 위험을 감지
23 drowsy wary 말고 쉰다
24 bold bravado 무서워 보이는
25 cheerful charming 인사법
26 bold frugal 전기를 모은다
27 earnest shy 굴을 만든다
28 gentle caring 나눠준다
29 gentle glutton 깨물어 먹는다
30 earnest caring 동료와 결속
31 gentle = 새끼를
32 bold defiant 용맹한
33 = wary 신경질적
34 bold fiery 호쾌하게
35 shy = 애교
36 shy calm 조용한 곳
37 gentle elegant 아름다워진다
38 haughty = 집념
39 cheerful sulky 노래한다
40 gentle tidy 고운 털
41 drowsy gentle 나누면서 잔다
42 mischievous glutton 살며시
43 shy drowsy 땅속에 들어가
44 drowsy sulky 끈적거려서
45 drowsy bravado 지쳐버린다
46 gentle timid 빼앗긴다
47 drowsy aloof 버섯이 생각
48 curious wary 레이더
49 mischievous tenacious 떨어지지 않는다
50 shy earnest 굴을 파며
51 earnest bold 파고들 수
52 haughty = 바지런히
53 = = 
54 shy sulky 두통이
55 calm tidy 강을 더럽힌
56 = = 
57 fiery aloof 화를 내지
58 = defiant 충직한
59 bold elegant 아름다운
60 cheerful tenacious 달라붙는다
61 mischievous nimble 빠져나와
62 = bold 단련한
63 drowsy timid 잠이 든
64 calm = 비축
65 calm haughty 강력한 초능력
66 earnest cheerful 심심풀이
67 earnest caring 일을 돕는다
68 fiery nimble 반사적으로
69 curious glutton 잡아먹는다
70 bold = 배가 고프면
71 mischievous charming 끌어들인다
72 calm aloof 동화되어
73 aloof tenacious 그물처럼
74 fiery defiant 화를 내므로
75 bold aloof 신경 쓰지
76 calm bold 단단해진다
77 haughty wary 인정받으면
78 haughty nimble 가장 발이 빠른
79 drowsy calm 낚는다
80 drowsy clumsy 셀러가 떨어지면
81 earnest glutton 전기를 먹으며
82 calm tenacious 끊임없이
83 earnest haughty 유파
84 cheerful clumsy 서투르지만
85 fiery nimble 시속 60km
86 cheerful gentle 기분 좋게
87 cheerful elegant 기운차게
88 cheerful glutton 악취
89 aloof clumsy 냄새를 맡지
90 mischievous defiant 튕겨낸다
91 aloof wary 닫아버리면
92 mischievous clumsy 날아가 버린다
93 mischievous curious 보고 있다
94 mischievous bold 어둠 속에서
95 bold tenacious 힘차게
96 drowsy glutton 꿈을
97 calm mischievous 잠재워
98 bold = 크게 보이려고
99 calm clumsy 거추장스럽다
100 fiery clumsy 자폭
101 fiery sulky 폭발해버린다
102 shy timid 도망태세
103 drowsy cheerful 움직임이 둔하다
104 shy tenacious 눈물을
105 = bravado 난폭
106 earnest nimble 자유자재로
107 fiery drowsy 쉬고 싶어
108 curious glutton 핥아
109 mischievous bravado 좋아한다
110 aloof bravado 독소는 강력하다
111 bold = 잊어버린다
112 bold calm 마그마
113 gentle nimble 도주 속도
114 shy wary 독특한 향
115 gentle = 길렀다
116 cheerful mischievous 겨루며 논다
117 aloof glutton 빨아들여
118 cheerful nimble 5노트
119 earnest caring 떠내려가지 않도록
120 calm aloof 신경 쓰지
121 aloof nimble 고속으로
122 mischievous earnest 팬터마임
123 bold wary 영역
124 haughty charming 섬세한 울음소리
125 calm tenacious 가만히
126 fiery bravado 두려움의 대상
127 fiery bold 던져버린다
128 = defiant 기질이 거칠어서
129 earnest clumsy 한심한
130 = tenacious 한번 난동
131 gentle calm 끄떡없다
132 curious earnest 똑같은 모습
133 curious cheerful 가능성
134 shy elegant 녹으면
135 fiery sulky 내뱉을
136 cheerful glutton 들이마신 공기
137 earnest tidy 체크하며
138 calm drowsy 떠다니듯
139 calm glutton 먹이만
140 shy wary 목격
141 = aloof 난폭한
142 bold glutton 이빨은
143 = glutton 졸음포켓몬
144 aloof elegant 영구 동토
145 fiery bold 천둥이 친다
146 calm caring 도왔다
147 shy gentle 환상
148 calm elegant 신비롭다
149 gentle caring 바다의 화신
150 aloof fiery 성격도
151 mischievous curious 털이
152 gentle bravado 온화한 분위기
153 cheerful caring 기운 나게
154 calm gentle 평안하게
155 shy fiery 화났을 때
156 bold = 위협한다
157 bold fiery 아지랑이
158 cheerful clumsy 살포시
159 fiery = 한 번 물고
160 bold nimble 돌진해온다
161 earnest wary 교대로 망을
162 shy nimble 날쌔다
163 earnest tidy 정해진 시간
164 calm curious 생각하기 시작하면
165 shy timid 겁이 많은
166 cheerful elegant 반짝이는 가루
167 calm frugal 약하게 만들기에는
168 bold tenacious 적극적으로 사냥
169 aloof nimble 속도를 늦추지
170 shy cheerful 통신 수단
171 mischievous bold 허점을 보이면
172 cheerful clumsy 감전되어
173 curious cheerful 별똥별
174 cheerful charming 통통 튀며
175 cheerful charming 행복이 가득
176 gentle charming 상냥한 사람
177 calm curious 바라보고
178 aloof calm 내다볼 수
179 gentle defiant 따끔하게
180 gentle frugal 저장해서
181 earnest caring 길잡이
182 cheerful elegant 춤을 추는
183 cheerful tidy 금방 말라서
184 gentle caring 감싸준다
185 shy timid 흉내를 낸다
186 bold charming 위협적인 목소리
187 shy caring 동료끼리
188 calm earnest 온도계
189 curious aloof 외국까지
190 mischievous glutton 덤벼든다
191 calm frugal 아침 이슬만
192 cheerful drowsy 활발하게
193 bold nimble 급브레이크
194 drowsy tidy 건조해지지
195 drowsy cheerful 신경 쓰지 않는다
196 calm elegant 사이코 파워를
197 aloof wary 흥분했을 때
198 mischievous collector 반짝반짝 빛나는
199 calm haughty 모두 해결해주지만
200 mischievous cheerful 겁주고 기뻐한다
201 curious aloof 수수께끼
202 shy defiant 먼저 공격하는
203 earnest wary 망보고
204 earnest bravado 크게 만든다
205 shy glutton 삼키는 순간
206 calm earnest 길을 잃지
207 aloof tenacious 달라붙어
208 drowsy glutton 삼킨 강철
209 shy timid 겁쟁이
210 shy bravado 겁쟁이인데다가
211 fiery bravado 정신을 잃게
212 calm haughty 무시무시하다
213 calm frugal 걸쭉한 주스
214 bold earnest 괴력을 자랑
215 mischievous collector 알을 훔친다
216 gentle glutton 손바닥을 핥고
217 earnest collector 먹이를 모으며
218 fiery drowsy 순환되고
219 drowsy fiery 수증기가
220 curious glutton 대시해버린다
221 calm tenacious 미끄러지지 않고
222 shy gentle 따뜻한 바다
223 drowsy glutton 얻어먹고
224 fiery tenacious 끊임없이 머리로
225 gentle caring 나눠주는
226 calm aloof 여유롭게
227 haughty elegant 문장 도안
228 bold bravado 존재를 어필
229 aloof bravado 지옥에서 온 사자
230 haughty elegant 왕족에게
231 cheerful mischievous 물을 끼얹는다
232 earnest caring 일을 돕는다
233 curious mischievous 수수께끼의 언어
234 shy wary 남획됐었던
235 curious earnest 마크를 그린다
236 fiery bravado 만만한 상대
237 mischievous nimble 물구나무
238 = charming 호기심이 왕성한
239 mischievous clumsy 콘센트를 찾는다
240 drowsy fiery 피로를 푼다
241 earnest gentle 우유를 짜지
242 gentle caring 친절해진다
243 bold nimble 번개의 스피드
244 fiery bold 정열이
245 calm elegant 맑게 하는
246 drowsy glutton 산 하나를 다 먹으면
247 fiery tenacious 가만히 있지 않는다
248 bold haughty 지축을 울리면서
249 aloof calm 사람들 몰래
250 haughty elegant 일곱 빛깔로
251 gentle caring 상처를 치료하고
252 = defiant 물러서지 않고
253 mischievous nimble 가볍게 뛰어다닌다
254 calm caring 소중히 키우고
255 cheerful charming 따끈따끈
256 cheerful bravado 무척 시끄럽다
257 fiery bold 가볍게 뛰어넘을
258 calm bold 위급해지면
259 cheerful earnest 진흙 속에서
260 earnest wary 둥지를 지킨다
261 bold glutton 무엇이든 먹는
262 aloof haughty 우수한 트레이너만을
263 curious collector 물건을 찾는 게
264 bold clumsy 굽은 길을
265 shy defiant 저항한다
266 calm frugal 아무것도 먹지 않고
267 cheerful collector 꽃가루를 모으러
268 calm sulky 잊지 않는다
269 mischievous wary 레이더로
270 drowsy gentle 물에 떠서
271 cheerful drowsy 수초로 된 침대
272 cheerful nimble 경쾌한 리듬
273 drowsy clumsy 떨어지기도
274 mischievous shy 불안하게
275 aloof calm 조용히 지낸다
276 shy sulky 쓸쓸함에 우는
277 haughty tidy 손질을 게을리하지
278 calm drowsy 날갯짓하지 않고
279 earnest glutton 건져 나른다
280 shy caring 따뜻한 마음을
281 calm elegant 미래를 내다볼
282 gentle caring 트레이너를 지키기
283 fiery defiant 자주 싸운다
284 shy calm 얌전히 지낸다
285 shy wary 위험을 느끼면
286 mischievous bold 큰일 난다
287 drowsy calm 가만히 누워
288 fiery nimble 가만히 있질 못하는
289 drowsy glutton 누운 채로
290 shy frugal 땅속에서 지내는
291 aloof glutton 수액을 매우 좋아한다
292 aloof calm 이상한 포켓몬
293 shy sulky 격렬하게 운다
294 fiery bravado 큰 목소리는
295 bold cheerful 의사소통
296 earnest tenacious 근성포켓몬
297 earnest nimble 기술이 뛰어난
298 gentle sulky 화가 나면
299 drowsy clumsy 천적을 끌어당기는
300 cheerful = 꼬리를 쫓아다니는
301 aloof calm 절대 다투지 않고
302 shy collector 보석의 결정을 먹는다
303 mischievous charming 덥석 문다
304 earnest frugal 진화할 때
305 bold defiant 영역 싸움
306 bold haughty 강함을 선망
307 earnest frugal 한 개만 먹는다
308 calm frugal 아무것도 먹지 않고
309 cheerful frugal 정전기를 털에 모은다
310 aloof wary 좀처럼 사람 앞에
311 cheerful caring 응원할 때는
312 cheerful earnest 응원하는 것을
313 cheerful elegant 도형을 그린다
314 haughty elegant 존경받는다
315 haughty elegant 기운이 넘친다
316 drowsy glutton 위액을
317 bold glutton 통째로 삼킨다
318 fiery wary 결코 가까이
319 = bold 바다의 건달
320 cheerful glutton 1톤의 먹이를
321 calm gentle 거대해서
322 drowsy calm 움직임이 둔해진다
323 fiery sulky 화났을 때
324 earnest tidy 부지런히 캐고
325 cheerful collector 진주를 찾고
326 haughty elegant 기묘한 스텝
327 drowsy clumsy 비틀거리는
328 calm tenacious 기다린다
329 earnest glutton 대량의 먹잇감
330 shy elegant 노랫소리
331 haughty elegant 아름답고 향기가
332 mischievous tenacious 달라붙어 걷는다
333 shy timid 눈에 잘 띄지
334 gentle defiant 온순한 성질
335 fiery defiant 라이벌
336 fiery tenacious 계속하여 싸운다
337 calm aloof 노려보기만
338 cheerful nimble 회전하면
339 calm curious 더듬는다
340 fiery bravado 크게 난동
341 bold tenacious 적응해버린다
342 = bravado 싸움을 좋아하는
343 calm earnest 다리 하나로
344 aloof calm 떠다닌다
345 calm glutton 감아버린다
346 calm frugal 영양분을 흡수
347 cheerful nimble 빠르게 헤엄친다
348 bold earnest 헤엄도 잘
349 earnest tenacious 강인한 생명력
350 gentle elegant 마음이 치유된다
351 curious sulky 성질도 난폭해진다
352 shy sulky 기분이나 컨디션
353 mischievous wary 어울리지 말라는
354 mischievous sulky 소중히 대하면
355 mischievous aloof 몰래 먹잇감에
356 aloof collector 영혼을 찾아
357 gentle caring 맛있어서 인기다
358 cheerful glutton 울기 시작한다
359 calm wary 위험을 감지하는
360 cheerful caring 서로 몸을 붙인다
361 cheerful nimble 뛰어다닌다
362 aloof haughty 단숨에 얼게
363 earnest caring 무리의 씨카이저에게
364 cheerful mischievous 코 위에 올려놓고
365 bold tenacious 복원된다
366 calm collector 진주는 매우 귀하다
367 aloof mischievous 불길한 일이
368 aloof elegant 체액을 빨아들인다
369 calm drowsy 살아 있는 화석
370 drowsy charming 자는 것을
371 = defiant 무리를 짓지 않고
372 calm frugal 공복으로 버틴다
373 cheerful fiery 크게 들떠
374 calm earnest 자력이 온몸에
375 earnest nimble 고속으로 비행
376 calm haughty 슈퍼컴퓨터
377 calm aloof 뇌나 심장을
378 aloof calm 얼음 아래에서
379 calm tenacious 1만 년 전에
380 curious charming 사람의 말을 이해
381 gentle wary 상냥한 마음씨
382 fiery haughty 사투를 반복
383 bold haughty 대지를 확장
384 haughty glutton 운석을 먹는다
385 drowsy gentle 1000년의 잠
386 aloof wary 레이저를 쏜다
387 cheerful sulky 시들어 버린다
388 gentle caring 등에 태우고
389 calm caring 둥지를 만들려고
390 cheerful mischievous 엉덩이에서 타오르고
391 = nimble 공중 내리찍기
392 bold mischievous 농락한다
393 = defiant 자존심이 강해서
394 = haughty 무리를 만들지 않고
395 haughty bravado 증명한다
396 bold bravado 무척 시끄럽다
397 fiery defiant 분쟁이 시작된다
398 aloof bold 혼자서 살아간다
399 earnest tidy 앞니를 갈아내고
400 = tidy 부지런한 일꾼
401 cheerful drowsy 실로폰
402 shy elegant 멜로디로
403 cheerful caring 신호를 보낸다
404 bold wary 싸움에 대비한다
405 calm drowsy 수면을 취해서
406 shy curious 민감하다
407 haughty elegant 즉효성
408 bold glutton 나무열매를 먹었다
409 bold clumsy 멍청해서
410 shy calm 화석이 발견
411 calm defiant 튼튼한 얼굴
412 earnest tidy 바로 만들어 고친다
413 haughty tidy 벗는 일은 없다
414 mischievous glutton 꿀을 훔쳐
415 earnest collector 꿀을 계속 모은다
416 haughty caring 거느리고
417 cheerful caring 나눠주려고
418 curious wary 상황을 살피고
419 cheerful caring 사람을 태운다
420 cheerful glutton 맛있다
421 shy defiant 아무렇지도 않다
422 shy sulky 정체 모를 액체
423 drowsy calm 충격을 분산
424 cheerful charming 껴안는다면
425 shy drowsy 습기가 많은
426 mischievous curious 행선지는
427 earnest tenacious 트레이닝을 할수록
428 gentle tidy 털갈이
429 mischievous haughty 저주의 말
430 haughty bravado 부하다
431 haughty elegant 리듬 체조
432 bold bravado 크게 보여서
433 cheerful nimble 뛰어오르면
434 mischievous bravado 엉덩이를 돌리면
435 mischievous tenacious 굴을 만든다
436 aloof sulky 닦이는 걸
437 calm aloof 학자도 많다
438 shy sulky 마를수록
439 earnest curious 열심히 흉내
440 cheerful sulky 울고불고
441 curious mischievous 말을 기억해서
442 mischievous defiant 나쁜 짓만
443 fiery glutton 무조건 공격해서
444 fiery collector 보석을 매장하는데
445 bold nimble 먹이를 잡아
446 drowsy glutton 털 안에 먹이를
447 curious calm 파동이라는
448 calm earnest 정직한 마음
449 drowsy wary 잠을 잔다
450 = bravado 흉포해진다
451 = tenacious 덤벼든다
452 fiery timid 하마돈에게는
453 mischievous charming 인기가 많아졌다
454 bold bravado 승리를 자축
455 drowsy glutton 한입에 먹는다
456 shy charming 유인한다
457 shy elegant 별과 같다
458 earnest caring 무리와 함께 싸운다
459 gentle caring 매우 좋아한다
460 fiery bold 블리자드
461 mischievous earnest 사인을 그려
462 calm earnest 분자 구조
463 curious clumsy 손은 무디다
464 bold defiant 튕겨내고
465 earnest tidy 스스로 잘라내어
466 fiery bravado 손꼽히는 수준
467 fiery drowsy 화구에서 사는
468 gentle caring 은총을 베푸는
469 bold caring 어른을 껴안고도
470 calm elegant 예리함을 자랑
471 aloof elegant 가루눈을
472 aloof wary 날갯소리를
473 bold tenacious 힘이 장사다
474 mischievous clumsy 의견이 나뉜다
475 earnest caring 급히 달려가
476 haughty bravado 명령할 뿐이다
477 aloof glutton 통째로 삼킨다
478 aloof tidy 가지런히 나열한다
479 = cheerful 놀라게 하는
480 calm earnest 지혜가 생겨났다
481 drowsy gentle 잠자고 있지만
482 bold earnest 같은 알에서
483 haughty calm 시간을 조종하는
484 haughty aloof 공간을 뒤틀리게
485 fiery tenacious 혈액이
486 earnest bold 대륙을
487 fiery aloof 난폭하다는 이유로
488 gentle caring 즐거운 꿈
489 calm tenacious 반드시 돌아온다
490 gentle curious 마음이 통하고
491 aloof mischievous 깊은 잠으로
492 cheerful caring 감사의 마음을
493 haughty calm 처음으로 태어난
494 cheerful caring 나누어 받으면
495 cheerful sulky 축 늘어진다
496 haughty tidy 항상 청결하게
497 haughty calm 째려보기만
498 cheerful glutton 구운 나무열매
499 fiery nimble 빠르고 예리해진다
500 bold earnest 격투 기술을
501 earnest defiant 반격한다
502 earnest tenacious 혹독한 수행
503 calm haughty 눈빛만으로
504 earnest = 경계심이
505 bold frugal 모아둔 나무열매
506 curious tenacious 잊지 않는다
507 earnest defiant 튕겨낸다
508 haughty bravado 우열을 가린다
509 mischievous charming 할퀴고는 웃는다
510 aloof nimble 소리를 전혀 내지
511 gentle collector 나누어 주는
512 fiery defiant 기질이 격하여
513 fiery calm 화산 동굴에서
514 fiery glutton 달콤한 것을
515 gentle caring 식물에 뿌려주면
516 calm tidy 물이 깨끗한
517 drowsy glutton 꿈을 먹고
518 drowsy sulky 선잠을
519 earnest clumsy 건망증이
520 earnest curious 기억력이 좋다
521 haughty earnest 프라이드도
522 cheerful caring 동료와 대화한다
523 bold nimble 전속력으로
524 shy calm 소리에 반응해
525 fiery tenacious 쫓아온다
526 bold drowsy 맑은 날에만
527 curious glutton 흔들흔들
528 gentle charming 복스럽다
529 mischievous glutton 해치기 때문에
530 bold nimble 드릴킹
531 gentle caring 마음 착한
532 earnest bold 각목을
533 earnest clumsy 조립하는 것은
534 bold fiery 덤벼든다
535 shy wary 경계하는 울음소리
536 cheerful elegant 고운 목소리로
537 calm caring 마사지에
538 earnest tenacious 수련한다
539 earnest bold 단련하고 단련한
540 earnest tidy 옷을 만들기
541 shy glutton 낙엽을 먹으며
542 gentle caring 포대기를
543 fiery glutton 앞뒤를 가리지
544 calm frugal 비축하고
545 fiery tenacious 격렬하게 다툰다
546 shy elegant 아름다워서
547 cheerful clumsy 찢어져
548 shy tidy 잘 정돈된
549 haughty elegant 최고의 향
550 fiery bold 흉포포켓몬
551 bold nimble 헤엄치듯
552 drowsy wary 잘 움직이지 않는다
553 = tenacious 인내력
554 drowsy calm 쓰러지지 않는다
555 fiery bold 파워가 올라간다
556 cheerful caring 귀중한 식량
557 shy frugal 돌멩이를
558 bold tenacious 최고의 무기다
559 shy wary 가죽으로 몸을 지킨다
560 fiery caring 소중히 여긴다
561 aloof calm 고대 도시
562 shy sulky 얼굴을 아는 사람을
563 haughty collector 왕의 부를
564 calm earnest 선조로
565 drowsy glutton 먹이를 찾아
566 curious glutton 나무열매나
567 bold clumsy 훨씬 더 잘하는
568 mischievous sulky 쓰레기봉투에서
569 fiery mischievous 즉사할 정도로
570 mischievous curious 둔갑하여
571 mischievous caring 외로움을 달랜다
572 cheerful = 으스댄다
573 haughty tidy 받아넘긴다
574 curious shy 나직이 운다
575 calm curious 별이 빛나는
576 haughty calm 최후를 보게
577 calm aloof 우주에서도
578 mischievous clumsy 예측할 수 없다
579 calm haughty 지혜를 얻는다
580 cheerful glutton 기쁘게 먹는다
581 haughty elegant 춤추기 시작한다
582 cheerful mischievous 살기 좋게
583 = calm 상냥한 기질
584 cheerful fiery 붙어서 태어났다
585 shy curious 계절을 알리는
586 calm elegant 봄을 나른다
587 cheerful glutton 볼주머니에
588 mischievous glutton 내용물만
589 bold defiant 돌격한다
590 mischievous caring 복통약
591 mischievous drowsy 가만히 대기할
592 aloof sulky 고대 도시의
593 aloof haughty 무리를 거느리고
594 gentle caring 도와주는
595 cheerful charming 달라붙어
596 mischievous tenacious 함정을
597 shy drowsy 이끼 낀 동굴을
598 calm tenacious 기어 다니며
599 earnest calm 톱니바퀴의 구조
600 earnest haughty 기업 로고
601 fiery earnest 고속 회전한다
602 shy timid 모여서
603 fiery = 식욕이
604 bold glutton 끌고 들어간다
605 curious calm 크게 발달한 뇌
606 mischievous aloof 기억을 조작
607 mischievous glutton 흡수하는 생명이
608 mischievous wary 램프인 척
609 aloof haughty 장례식이
610 cheerful mischievous 장난친다
611 bold tenacious 몸통박치기
612 gentle fiery 온화한 성격
613 drowsy sulky 코를 훌쩍인다
614 bold drowsy 한숨을 내쉬어
615 shy aloof 볼 일은 거의 없다
616 shy curious 신비한 체질
617 cheerful nimble 몸이 가벼워졌다
618 mischievous charming 살짝 웃고
619 = nimble 화려한 연타
620 earnest nimble 발차기는
621 = mischievous 교활하다
622 earnest calm 명령을 지금도
623 calm earnest 영구 기관
624 earnest tenacious 단련을 계속한다
625 haughty fiery 칼날을 가는
626 earnest caring 무리를 배신한
627 bold defiant 아무에게나 승부를
628 fiery bold 혈기왕성
629 cheerful clumsy 엉덩이의 해골
630 haughty collector 뼈로 몸을 장식
631 calm frugal 조금씩
632 earnest defiant 무리 지어 싸운다
633 fiery clumsy 닥치는 대로 물면서
634 fiery glutton 서로 뺏는다
635 = tenacious 멈추지 않는다
636 shy bravado 위협한다
637 haughty elegant 불꽃의 신
638 haughty calm 리더의 품격
639 bold caring 지키기 위해
640 aloof nimble 재빠른 몸동작
641 mischievous bravado 큰 폭풍을
642 mischievous fiery 미움받는다
643 haughty calm 진실을
644 haughty fiery 올바른 마음을
645 gentle caring 풍족하게
646 aloof sulky 얼어붙게
647 bold tenacious 이겨내고
648 cheerful elegant 노래하는 멜로디
649 aloof sulky 개조당해
650 bold calm 아무렇지 않다
651 = earnest 단련한다
652 calm defiant 방어 포즈
653 curious glutton 간식 대신
654 cheerful caring 신호를 보낸다
655 calm elegant 초능력으로
656 calm wary 빈틈없이
657 cheerful nimble 가벼운 몸을
658 aloof nimble 신출귀몰
659 shy timid 위험에 민감하다
660 drowsy caring 보온성이
661 fiery cheerful 흥분하면
662 = defiant 호전적이다
663 bold nimble 시속 500km
664 curious calm 어떤 기후나
665 calm defiant 상처 하나
666 cheerful elegant 화려한 색의
667 fiery curious 혈기가
668 haughty glutton 날것을 좋아하기
669 shy collector 꽃가루를 모아서
670 gentle caring 진심을 담아 돌본다
671 earnest caring 정원을 지키는
672 calm frugal 먹지 않아도
673 bold defiant 힘을 겨루어
674 mischievous bravado 얕잡아 보이지
675 bold bravado 일격에
676 haughty tidy 커트를
677 shy clumsy 난처해하고
678 aloof caring 방어 본능이
679 mischievous aloof 생기를 빨아들인다
680 aloof nimble 어지러울 정도로
681 haughty bold 나라를 만들게
682 haughty charming 매료하는
683 haughty caring 같은 편을 돕는
684 cheerful glutton 솜사탕처럼
685 gentle charming 촉감이 부드럽고
686 mischievous timid 그 틈에 도망간다
687 mischievous haughty 최면 능력과
688 earnest clumsy 호흡이 맞지
689 bold wary 감시한다
690 shy mischievous 적의 눈을 속인다
691 calm frugal 태양 빛을 받아
692 fiery bravado 탄환처럼
693 bold bravado 유조선을
694 drowsy frugal 스트레스를 받아서
695 cheerful earnest 혼자서 발전한다
696 = charming 응석꾸러기다
697 haughty bold 고대 세계의 왕
698 shy calm 얼어붙은 상태로
699 gentle fiery 격렬한 분노에
700 gentle elegant 아름다운 님피아가
701 bold bravado 포즈를 취한다
702 = glutton 훔친다
703 shy collector 광맥이 있고
704 shy timid 숨어들어
705 shy glutton 먹이에 대한 생각
706 cheerful bold 기세 좋게
707 curious collector 열쇠를 너무 좋아한
708 mischievous charming 유인하여
709 calm caring 나무들과 결속
710 mischievous curious 최면상태로
711 mischievous aloof 노크한다
712 calm tenacious 얼어붙게 해 고정
713 calm earnest 하룻밤 사이에
714 mischievous fiery 초음파를 맞으면
715 bold aloof 어둠 속을
716 gentle caring 생명을 나눠준다
717 aloof haughty 목숨을 빨아들이고
718 calm defiant 생태계를 위협하는
719 haughty collector 다이아를
720 = collector 빼앗는다고
721 fiery bravado 산 하나를
722 calm wary 소리 없이
723 haughty = 손질을
724 calm nimble 0.1초 만에
725 aloof wary 신뢰받기 전에
726 bold defiant 전투 의욕이
727 fiery caring 상냥한 일면
728 earnest clumsy 열심히 연습하면
729 cheerful elegant 춤을 춘다
730 haughty charming 매료시킨다
731 earnest tenacious 16연타
732 cheerful caring 새로운 풀과 나무가
733 gentle charming 사이가 좋다고
734 curious glutton 무엇이든 먹지만
735 calm tenacious 인내심이 강한
736 shy glutton 수액을 매우 좋아한다
737 drowsy glutton 낙엽을 소화할
738 aloof bold 연사할 수
739 cheerful clumsy 착각하고
740 fiery defiant 되받아쳤다는
741 = elegant 격정적인
742 calm defiant 가볍게 피하고
743 gentle sulky 비에 젖는 것을
744 bold bravado 위협한다
745 aloof nimble 궁지에 몰아넣는다
746 shy timid 눈물을 글썽인다
747 curious glutton 맛을 아직 모른다
748 aloof bravado 맹독을
749 earnest calm 미끄러지지 않고
750 earnest tenacious 지구력이
751 shy wary 수포를 뒤집어쓴다
752 gentle caring 돌봐준다
753 drowsy shy 새근새근
754 haughty elegant 얇고 예리하다
755 drowsy mischievous 적을 잠들게
756 mischievous drowsy 잠들어 버리게
757 mischievous wary 눈치채기 전에
758 haughty bravado 거느리고 있는
759 cheerful charming 귀엽지만
760 bold earnest 거처로 갖고 간다
761 shy timid 습격당할 때
762 haughty defiant 후려치고
763 haughty elegant 지워지지 않는
764 gentle tidy 향이 다르다
765 calm caring 약초를 찾아
766 earnest cheerful 정해진 역할을
767 shy = 뿔뿔이 흩어져
768 bold fiery 싸워서 진 쪽이
769 mischievous bravado 크게 만든다
770 haughty sulky 물을 싫어한다
771 drowsy calm 마르지 않는다
772 fiery wary 폭주하는 것을
773 earnest caring 유대
774 cheerful clumsy 산산이 조각나
775 = gentle 계속 잠들어
776 fiery glutton 유황이
777 shy defiant 마구잡이로
778 shy sulky 누더기 속을
779 bold glutton 바늘을 갉아서
780 = fiery 마음이 착하지만
781 calm tenacious 먹이를 기다린다
782 earnest cheerful 소통한다
783 bold bravado 우렁찬 소리를
784 bold haughty 고대의 전사가
785 curious bold 호기심이 왕성해서
786 cheerful mischievous 천진난만
787 calm wary 불필요한 싸움을
788 aloof fiery 무서운 재앙을
789 curious clumsy 경계심이 없고
790 earnest frugal 열심히 만들고
791 bold glutton 태양을 삼키는
792 calm collector 빛을 모두 빼앗아
793 curious shy 기생해서
794 bold bravado 근육을 자랑한다
795 haughty elegant 성질이 다르고
796 calm aloof 움직이지 않는 것도
797 bold cheerful 성질이 다르고
798 aloof nimble 성질이 다르고
799 bold = 배가 고픈
800 fiery tenacious 날뛰며
801 gentle earnest 만들어졌다
802 shy aloof 그림자 안에
803 mischievous cheerful 깔깔 웃는다
804 haughty elegant 빛나는 독액을
805 calm mischievous 갑자기 움직이기
806 mischievous fiery 놀라게 하고
807 bold nimble 달려나가면
808 shy earnest 무리 지어
809 bold earnest 최강이라고
810 cheerful earnest 텐션이
811 cheerful tenacious 열중한 나머지
812 calm earnest 천성이 온화해서
813 cheerful bold 싸울 준비가
814 earnest nimble 연마하는 연습
815 cheerful bravado 스탠드 플레이
816 shy timid 보이지 않게
817 drowsy mischievous 귀찮음이 많다
818 calm nimble 마하3
819 cheerful glutton 항상 나무열매를
820 bold glutton 욕심쟁이포켓몬
821 mischievous nimble 기민하게
822 calm tenacious 정확히 판단하는
823 earnest calm 하늘의 택시
824 shy curious 감지한다
825 shy wary 진화에 대비하고
826 curious calm 관측 범위는
827 = wary 조심성이
828 mischievous nimble 훔치며
829 cheerful charming 즐겁게 노래하는
830 gentle elegant 매우 아름답다
831 gentle clumsy 움직이지 못한다
832 haughty bravado 어필하기 위한
833 bold tenacious 놓지 않는다
834 fiery tenacious 단번에 늘여
835 cheerful glutton 먹보다
836 bold nimble 시속 90km
837 cheerful bold 아무렇지도 않게
838 earnest nimble 고속으로 회전
839 fiery bold 새빨갛게 타올라
840 shy glutton 파먹으면서
841 shy defiant 타액을 뱉는다
842 gentle caring 간식이었다
843 shy wary 몸을 숨긴다
844 earnest frugal 효율적으로
845 cheerful clumsy 실수로
846 drowsy glutton 배가 불러서
847 bold nimble 100노트
848 shy sulky 찌릿찌릿
849 = bravado 성미가 급하다
850 fiery glutton 우적우적
851 = bold 공격적인 성질
852 curious clumsy 세 살 아이
853 earnest bold 실력을 시험하기
854 shy haughty 골동품 식기
855 mischievous elegant 흘러 들어가게
856 calm timid 쏜살같이 도망
857 calm defiant 꼼짝 못 하게
858 calm fiery 소란을 피우면
859 mischievous collector 도둑질을
860 = charming 못된 꾀를
861 mischievous bold 묶어버린다
862 fiery bravado 우렁차게 외치면
863 fiery defiant 싸움에 열중해
864 aloof sulky 주의가 필요하다
865 haughty = 반격한다
866 cheerful charming 유머러스한
867 fiery sulky 무서운 기억을
868 gentle charming 번창한다
869 gentle cheerful 행복할 때
870 earnest defiant 팀워크로
871 fiery = 비축하고
872 shy glutton 눈을 먹는다
873 gentle defiant 용서하지 않는다
874 aloof earnest 정해진 일시에
875 drowsy tidy 얼음으로 식히고
876 earnest caring 기분을 읽는다
877 fiery glutton 금방 배가 고프다
878 gentle earnest 힘쓰는 일에
879 haughty bold 코의 악력은
880 bold clumsy 너무 작다
881 drowsy clumsy 움직임이 둔해
882 fiery nimble 시속 60km
883 calm clumsy 호흡이 자유롭지
884 calm sulky 비를 싫어해
885 shy earnest 동료의 협력으로
886 earnest = 보살피는
887 bold caring 기대하고
888 haughty defiant 라이벌로
889 calm defiant 잠들어 있던
890 aloof bold 운석 안에
891 earnest fiery 기세가 고조되어
892 earnest defiant 단련하고
893 fiery caring 식물들을 성장시킨다
894 cheerful nimble 전기 에너지를
895 aloof haughty 결정체다
896 bold fiery 괴력을
897 aloof nimble 고독과 정적을
898 haughty caring 마음을 치유하고
899 calm wary
900 fiery haughty
901 bold calm
902 aloof caring
903 mischievous nimble
904 haughty bravado
905 fiery charming
906 mischievous sulky
907 aloof elegant
908 mischievous elegant
909 drowsy cheerful
910 bold cheerful
911 gentle elegant
912 earnest tidy
913 earnest elegant
914 fiery elegant
915 gentle glutton
916 calm elegant
917 calm shy
918 calm defiant
919 shy nimble
920 fiery nimble
921 cheerful curious
922 fiery cheerful
923 bold caring
924 shy caring
925 cheerful earnest
926 gentle cheerful
927 earnest wary
928 shy frugal
929 gentle frugal
930 calm caring
931 fiery mischievous
932 earnest shy
933 earnest frugal
934 bold caring
935 earnest fiery
936 earnest bold
937 aloof tenacious
938 drowsy charming
939 drowsy gentle
940 cheerful nimble
941 drowsy frugal
942 shy bravado
943 haughty caring
944 mischievous curious
945 haughty mischievous
946 drowsy aloof
947 aloof mischievous
948 shy nimble
949 shy tenacious
950 fiery wary
951 curious fiery
952 mischievous fiery
953 earnest collector
954 aloof caring
955 shy curious
956 haughty nimble
957 curious earnest
958 bold collector
959 fiery collector
960 shy nimble
961 mischievous shy
962 mischievous clumsy
963 cheerful charming
964 earnest bravado
965 fiery cheerful
966 haughty bravado
967 calm nimble
968 calm bold
969 shy elegant
970 aloof elegant
971 gentle cheerful
972 drowsy caring
973 earnest elegant
974 cheerful gentle
975 bold gentle
976 aloof tidy
977 drowsy glutton
978 haughty charming
979 fiery tenacious
980 drowsy calm
981 gentle wary
982 drowsy clumsy
983 haughty bold
984 bold fiery
985 cheerful bravado
986 fiery aloof
987 mischievous elegant
988 bold wary
989 aloof bravado
990 calm nimble
991 mischievous cheerful
992 bold earnest
993 aloof fiery
994 haughty fiery
995 aloof bold
996 shy tenacious
997 aloof defiant
998 bold haughty
999 shy collector
1000 cheerful collector
1001 haughty sulky
1002 haughty aloof
1003 bold aloof
1004 mischievous fiery
1005 fiery haughty
1006 haughty defiant
1007 cheerful bold
1008 curious nimble
1009 bold elegant
1010 earnest nimble
1011 shy charming
1012 shy mischievous
1013 calm mischievous
1014 fiery glutton
1015 mischievous haughty
1016 haughty charming
1017 shy cheerful
1018 earnest calm
1019 calm glutton
1020 fiery haughty
1021 aloof fiery
1022 haughty nimble
1023 haughty earnest
1024 shy gentle
1025 haughty mischievous
"""


def parse_judge():
    out = {}
    for line in JUDGE.strip().splitlines():
        line = line.split('#')[0].strip()
        if not line:
            continue
        parts = line.split(None, 3)
        no = int(parts[0])
        if no in out:
            raise SystemExit('판단 표에 두 번: %d' % no)
        out[no] = (parts[1], parts[2] if len(parts) > 2 else '=', parts[3] if len(parts) > 3 else '')
    return out


def sentence_of(text, cue, width=46):
    """단서가 든 문장을 짧게 — 길면 단서를 가운데 두고 자른다."""
    sents = [x.strip() for x in re.split(r'(?<=[.!?])\s+', text) if x.strip()]
    hit = next((x for x in sents if cue in x), None)
    if hit is None:
        return None
    if len(hit) <= width:
        return hit
    i = hit.index(cue)
    a = max(0, min(i - (width - len(cue)) // 2, len(hit) - width))
    return ('…' if a else '') + hit[a:a + width].strip() + ('…' if a + width < len(hit) else '')


def build():
    cards = json.load(open(CARD, encoding='utf8'))['cards']['character']
    judge = parse_judge()
    rows, errs, stat = {}, [], collections.Counter()
    for c in cards:
        no, text, genus = c['no'], c.get('text', ''), c['genus']
        rb, rs = rule_pick(text, genus)
        j = judge.get(no)
        if j is None:
            errs.append('%d %s: 판단 표에 없다' % (no, c['name']))
            continue
        jb, js, cue = j
        base = rb[0] if jb == '=' and rb else jb
        second = rs[0] if js == '=' and rs else js
        if jb == '=' and not rb or js == '=' and not rs:
            errs.append('%d %s: = 인데 규칙이 고른 것이 없다' % (no, c['name']))
            continue
        # 규칙이 고른 칸 가운데 판단이 그대로 받은 것(= 또는 같은 값)과 바꾼 것
        for what, r, got in (('base', rb, base), ('second', rs, second)):
            if r:
                stat['%s 규칙 %s' % (what, '받음' if r[0] == got else '바꿈')] += 1
            else:
                stat['%s 규칙 없음 → 판단' % what] += 1
        if not cue:  # 규칙을 받았으면 규칙 단서
            cue = (rs[1] if js == '=' and rs else None) or (rb[1] if jb == '=' and rb else None) or ''
        src = None
        if cue and text:
            src = sentence_of(text, cue)
        if src is None:
            if cue and cue in genus or not cue:
                src = genus + ('' if text else ' (도감 글 없음 — 분류와 종 설정으로)')
            else:
                errs.append('%d %s: 단서 「%s」 가 글에 없다' % (no, c['name'], cue))
                continue
        rows[c['name']] = {'base': base, 'second': second, 'src': src}
    return cards, rows, errs, stat


def validate(cards, rows):
    errs = []
    for name, r in rows.items():
        if r['base'] not in BASE:
            errs.append('%s: base 「%s」 는 낱말에 없다' % (name, r['base']))
        if r['second'] not in SECOND and r['second'] not in BASE:
            errs.append('%s: second 「%s」 는 낱말에 없다' % (name, r['second']))
        if r['base'] == r['second']:
            errs.append('%s: base 와 second 가 같다' % name)
        if not r.get('src'):
            errs.append('%s: src 가 비었다' % name)
    for c in cards:
        if c['name'] not in rows:
            errs.append('%s: 빠졌다' % c['name'])
    n = len(rows) or 1
    bc = collections.Counter(r['base'] for r in rows.values())
    pc = collections.Counter((r['base'], r['second']) for r in rows.values())
    for k, v in bc.items():
        if v > n * BASE_CAP + 0.5:
            errs.append('base %s 가 %d (%.1f%% > %d%%)' % (k, v, 100 * v / n, BASE_CAP * 100))
    for k, v in pc.items():
        if v > n * PAIR_CAP + 0.5:
            errs.append('쌍 %s+%s 가 %d (%.1f%% > %d%%)' % (k[0], k[1], v, 100 * v / n, PAIR_CAP * 100))
    return errs


def dump(rows):
    lines = ['  %s: %s' % (json.dumps(k, ensure_ascii=False),
                           json.dumps(rows[k], ensure_ascii=False, separators=(', ', ': ')))
             for k in sorted(rows)]
    return '{\n' + ',\n'.join(lines) + '\n}\n'


def report(rows, stat):
    n = len(rows)
    bc = collections.Counter(r['base'] for r in rows.values())
    sc = collections.Counter(r['second'] for r in rows.values())
    pc = collections.Counter((r['base'], r['second']) for r in rows.values())
    print('카드 %d\n%s' % (n, '\n'.join('  %s %d' % kv for kv in sorted(stat.items()))))
    print('\nbase')
    for k, v in bc.most_common():
        print('  %-12s %-4s %4d  %4.1f%%' % (k, BASE[k], v, 100 * v / n))
    print('\nsecond')
    for k, v in sc.most_common():
        print('  %-12s %-4s %4d  %4.1f%%' % (k, SECOND.get(k) or BASE[k], v, 100 * v / n))
    print('\n쌍 위 12')
    for (b, s), v in pc.most_common(12):
        print('  %s+%s %d (%.1f%%)' % (b, s, v, 100 * v / n))


def main():
    args = sys.argv[1:]
    if '--hints' in args:
        cards = json.load(open(CARD, encoding='utf8'))['cards']['character']
        lo, hi = (int(x) for x in (args[args.index('--hints') + 1:] or ['1-1025'])[0].split('-'))
        for c in cards:
            if lo <= c['no'] <= hi:
                rb, rs = rule_pick(c.get('text', ''), c['genus'])
                print('%d|%s|%s|%s|%s|%s' % (c['no'], c['name'], c['genus'], c.get('text', '-'),
                                             rb and '%s(%s)' % rb, rs and '%s(%s)' % rs))
        return
    cards, rows, errs, stat = build()
    errs += validate(cards, rows)
    if errs:
        print('\n'.join(errs))
        raise SystemExit('문제 %d' % len(errs))
    if '--check' in args:  # 적힌 파일 자체를 본다 — 낱말 · base≠second · 빠짐 · 쏠림 · 표와 같은지
        saved = json.load(open(OUT, encoding='utf8'))
        errs = validate(cards, saved)
        if open(OUT, encoding='utf8').read() != dump(rows):
            errs.append('data/temper-cast.json 이 판단 표와 다르다 — python3 tools/temper-cast.py 로 다시 쓴다')
        if errs:
            print('\n'.join(errs))
            raise SystemExit('문제 %d' % len(errs))
        print('PASS 기질 쌍: 카드 %d · 낱말 · base≠second · 빠짐 없음 · 쏠림(base ≤15%% · 쌍 ≤3%%) · 표와 같음' % len(saved))
        return
    if '--sample' in args:
        rnd = random.Random(int(args[args.index('--sample') + 1]))
        for k in rnd.sample(sorted(rows), 15):
            print(k, rows[k])
        return
    open(OUT, 'w', encoding='utf8').write(dump(rows))
    report(rows, stat)


if __name__ == '__main__':
    main()
