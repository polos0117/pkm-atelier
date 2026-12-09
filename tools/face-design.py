#!/usr/bin/env python3
"""종별 얼굴 설계 — data/face-design.json 을 만들고 검사하고 docs/CHARACTER_FACE_DESIGNS.md 를 그린다.

    python3 tools/face-design.py build [--seed-doc <옛 설계표.md>]   # 고르고 겹침을 풀어 json 을 쓴다
    python3 tools/face-design.py render                             # json → 설계표 문서
    python3 tools/face-design.py impression                         # 인상(분위기 · 눈 색 — 나이도 같이)만 고쳐 쓴다(2026-11-09)
    python3 tools/face-design.py age                                # 나이(FACE_DESIGN.age 열쇠)만 다시 나눈다 — 19세 20 · 동안 20 · 20대 초 25 · 중 20 · 후 15%(2026-12-06), 다시 돌리면 바뀌는 것 0
    python3 tools/face-design.py relong                             # 긴 얼굴 특징을 셋 이상 겹친 종만 얼굴 값을 다시 고른다(2026-11-09)
    python3 tools/face-design.py spread                             # 체형 · 피부(그림 없는 진화 가족) · 앞머리 나누기(2026-11-16)
    python3 tools/face-design.py reface                             # 외형 문구 늘리기(2026-11-29, core v9 의 pkm 판) — 그림 없는 종만 비슷한 옛 값을 새 값으로 · 광대 · 눈매 디테일
    python3 tools/face-design.py alt [--card <이름> …] [--redo]       # 우리 2안(2026-11-29) — 그린 종(새 판 기본 화풍에 그림이 있는 종)이 아닌 종에 2안을 alt 칸에(1안은 그대로 · 그린 종은 --card 로 부를 때만)
    python3 tools/face-design.py parting [--card <이름> …] [--redo]   # 가르마(2026-11-29) — 그림 없는 종의 1안 · 그린 종이 아닌 종의 2안(옛 판 그림만 있는 종은 2안만)
    python3 tools/face-design.py pick <이름> <1|2>                   # 세계컷 여섯 장에서 고른 안 — 2 면 pick {light: 2}(생성기 · 지시문 묶음 · 일상컷이 2안을 쓴다)
    python3 tools/face-design.py picks [--repos img-repo,img-repo-2,…] [--dry]   # 그림 저장소 ① 기록(generation.design ours2 · 저장값 design 2)으로 pick 맞추기 — 등록 워크플로가 돌린다(GPT 세션 길)
    python3 tools/face-design.py --check                            # 쓰지 않고 규칙만 본다(검사가 부른다)

값은 생성기의 얼굴 항목(lib/prompt-spec.js 의 PARAM_DEFS, group face)의 열쇠 그대로다 — 생성기가 그대로 싣는다.
고르는 법은 무작위가 아니다. 원작 외형 단서(data/source-appearance.json 의 특징 문장·몸 형태)와 카드 자료
(키·무게·타입)에 낱말 표(CUES)로 점수를 주고, 앞선 값(직접 쓴 설계 또는 이 json 의 이전 값)에 가산점을 준다.
그다음 정해진 차례(도감 번호)로 겹침을 푼다:
  - 같은 진화 계열끼리는 얼굴 다섯 묶음(윤곽·눈·눈썹·코·입) 가운데 셋 이상이 달라야 한다.
  - 1,025종 어느 둘도 다섯 묶음 가운데 넷 이상이 같으면 안 된다(둘 이상 다르다).
겹치면 점수를 가장 적게 잃는 다음 후보로 옮기고, 무엇을 왜 옮겼는지 adjusted 에 적는다.
"""
import argparse, datetime, heapq, itertools, json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DATA = os.environ.get('PKM_FACE_DESIGN') or os.path.join(ROOT, 'data', 'face-design.json')   # PKM_FACE_DESIGN — 검사가 설계표 사본으로 돌릴 때(저장소 자료를 고치지 않게)
DOC = os.path.join(ROOT, 'docs', 'CHARACTER_FACE_DESIGNS.md')

GROUPS = [('윤곽', ['face shape', 'face length', 'face width', 'jaw & chin', 'cheeks']),
          ('눈', ['eye shape', 'eye size', 'eye tilt', 'eye spacing', 'eye detail']),
          ('눈썹', ['eyebrows']), ('코', ['nose character']), ('입', ['lips'])]
LINE_MIN, GLOBAL_MIN = 3, 2      # 계열 안·전체에서 달라야 할 묶음 수
# 어두운 피부엔 도톰한 입술 없음(2026-12-07 사용자 「어두운톤 계열 피부일때는 도톰한입술과 붉은 립스틱 느낌은 안하는게 좋을거 같아 … 다른 곳도 마찬가지」) — 삼국 · 원소 · 도시 · 신수와 같은 규칙
# (붉은 립 칸은 이 공방 생성기에 없다). 지시문 쪽은 lib/prompt-anthro.js 가 고른 피부로 한 번 더 막는다
DARK_SKIN = ('deep', 'bronze')
DARK_NO_LIPS = ('full lips', 'fuller lower lip')
DARK_LIPS_TO = ('medium lips', 'straight even lips', 'thin lips', 'bow-shaped upper lip', 'small mouth', 'softly downturned lips', 'cat-like mouth')

BASE = {'face shape': {'oval': .3}, 'face length': {'balanced': .4}, 'face width': {'medium': .4},
        'jaw & chin': {'balanced jawline': .3}, 'eye shape': {'almond': .3}, 'eye size': {'medium': .5},
        'eye tilt': {'level outer corners': .5}, 'eye spacing': {'average eye spacing': .6},
        'eyebrows': {'straight medium brows': .3}, 'nose character': {'balanced nose': .3}, 'lips': {'medium lips': .3},
        'cheeks': {'': .6}, 'eye detail': {'': .6}}
# 빈 값(FACE 줄에 없음)이 있는 칸(2026-11-29 외형 문구 늘리기) — 광대 · 눈매 디테일
OPTIONAL = ('cheeks', 'eye detail')
BF = 'youthful baby-cheeked'

# 낱말 표 — (정규식, 사람이 읽는 단서 이름, {항목: {값: 점수}}). 특징 문장 하나에 걸리면 그 문장을 단서로 적는다
R, A, L = 'softly rounded', 'angular', 'elongated'
CUES = [
    (r'\b(round|rounded|spherical|ball|orb|ovoid|plump|chubby|pudgy|fluffy|puffy|fuzzy|egg|blob|bubble|cotton|pillow|bulbous|puff|soft|dumpling|bun)\b', '둥글고 말랑한 체적',
     {'face shape': {R: 2, 'compact': 1}, 'face length': {'short': 1}, 'face width': {'wide': .8}, 'jaw & chin': {'soft rounded jaw': 2, 'receding soft chin': .8},
      'eye shape': {'large': .8}, 'nose character': {'rounded soft tip': 1.5, 'short nose with upturned tip': .8}, 'lips': {'full lips': .6, 'small mouth': .6},
      'eyebrows': {'short rounded brows': 1.5, 'fine soft arches': .6}}),
    (r'\b(sharp|spike|spikes|spiky|blade|blades|claw|claws|horn|horns|angular|crystal|crystalline|rock|rocky|stone|boulder|metal|metallic|steel|iron|plate|plates|geometric|triangular|diamond|square|rectangular|polyhedral|jagged|serrated|faceted|cube)\b', '단단한 면·뾰족한 선',
     {'face shape': {A: 2, 'sharp': 1.2}, 'jaw & chin': {'angular defined jaw': 2, 'square broad jaw': .8}, 'eye shape': {'sharp': 1, 'narrow': .6},
      'eye tilt': {'upturned outer corners': .6}, 'eyebrows': {'angled brows': 1.5, 'thick low brows': .6}, 'nose character': {'prominent defined nose': .8, 'straight slender bridge': .6},
      'lips': {'thin lips': .8, 'straight even lips': .8}}),
    (r'\b(long|elongated|slender|thin|serpent|serpentine|snake|eel|neck|tubular|whip|ribbon|ribbons|streamer|streamers|lanky|willowy|stalk)\b', '길게 흐르는 선',
     {'face shape': {L: 2}, 'face length': {'long': 2}, 'face width': {'narrow': 1}, 'jaw & chin': {'long chin with defined jaw': 1.6, 'narrow tapered chin': .8},
      'eye shape': {'almond': .8}, 'nose character': {'straight slender bridge': 1, 'long nose with low tip': .8}, 'eyebrows': {'long arched brows': 1, 'thin straight brows': .6}}),
    (r'\bhooked beak\b|\bhooked\b', '굽은 부리', {'nose character': {'aquiline nose with convex bridge': 3}, 'eye shape': {'sharp': .8}, 'eyebrows': {'angled brows': .8}}),
    (r'\b(flat|wide|broad|duck|bill)\b[^,;]*\b(beak|bill)\b|\bbill\b', '넓고 납작한 부리', {'nose character': {'broad low bridge': 2.5}, 'lips': {'wide mouth': 1.5}}),
    (r'\bbeak\b', '부리', {'nose character': {'prominent defined nose': 1.5, 'straight slender bridge': .8}, 'lips': {'small mouth': .8, 'thin lips': .5}, 'eye tilt': {'upturned outer corners': .5}}),
    (r'\b(long|pointed|thin)\b[^,;]*\bsnout\b', '길고 뾰족한 주둥이', {'nose character': {'long nose with low tip': 2.2, 'prominent defined nose': .8}, 'face length': {'long': .6}}),
    (r'\b(short|blunt|flat|stubby)\b[^,;]*\bsnout\b', '짧고 뭉툭한 주둥이', {'nose character': {'short nose with upturned tip': 1.8, 'broad low bridge': 1}}),
    (r'\b(round|rounded)\b[^,;]*\bsnout\b', '둥근 주둥이', {'nose character': {'rounded soft tip': 2}}),
    (r'\b(small|tiny)\b[^,;]*\bnose\b', '작은 코', {'nose character': {'small delicate nose': 2.5}}),
    (r'\b(large|big|bulbous|round)\b[^,;]*\bnose\b', '크고 둥근 코', {'nose character': {'rounded soft tip': 2, 'broad low bridge': 1}}),
    (r'\b(pointed|sharp|sharply)\b[^,;]*\bnose\b', '뾰족한 코', {'nose character': {'prominent defined nose': 2, 'straight slender bridge': 1}}),
    (r'\b(wide|large|enormous|gaping|huge|big|broad)\b[^,;]*\bmouth\b', '큰 입', {'lips': {'wide mouth': 3}, 'jaw & chin': {'wide heavy chin': .6}}),
    (r'\b(small|tiny|little)\b[^,;]*\bmouth\b', '작은 입', {'lips': {'small mouth': 3}}),
    (r'\b(smile|smiling|upturned)\b[^,;]*\bmouth\b|\bsmile\b', '웃는 입', {'lips': {'bow-shaped upper lip': 2.5}}),
    (r'\b(pointed|puckered|pucker|tubular|pursed)\b[^,;]*\b(mouth|beak|lips?)\b', '오므린 입', {'lips': {'fuller lower lip': 1.5, 'full lips': 1, 'small mouth': .6}}),
    (r'\b(prominent|large|puffy|swollen|thick|big)\b[^,;]*\blips?\b', '도톰한 입술', {'lips': {'full lips': 3, 'fuller lower lip': 1}}),
    (r'\bthin lips?\b', '얇은 입술', {'lips': {'thin lips': 3}}),
    (r'\b(powerful|large|strong|well-developed|protruding|heavy)\b[^,;]*\bjaws?\b', '힘센 턱', {'jaw & chin': {'wide heavy chin': 2, 'square broad jaw': 2}, 'face width': {'wide': .6}}),
    (r'\b(oversized|large|buck)\b[^,;]*\b(front )?teeth\b', '큰 앞니', {'lips': {'fuller lower lip': 1.2, 'bow-shaped upper lip': .8}, 'nose character': {'short nose with upturned tip': .5}}),
    (r'\b(fang|fangs|sharp teeth|pointed teeth|serrated)\b', '송곳니', {'jaw & chin': {'angular defined jaw': .8}, 'lips': {'straight even lips': .8}}),
    (r'\b(large|big|huge|saucer|saucer-like|enormous|wide)\b[^,;]*\beyes?\b', '큰 눈', {'eye shape': {'large': 2}, 'eye size': {'large': 2.5}}),
    (r'\b(small|tiny|beady|dot|dot-like|pinpoint)\b[^,;]*\b(eyes?|pupils?)\b', '작은 눈', {'eye size': {'small': 2.5}, 'eye shape': {'narrow': .6}}),
    (r'\b(narrow|slit|slit-like|squinting|thin)\b[^,;]*\b(eyes?|pupils?)\b|\bslit-pupil\b', '가는 눈', {'eye shape': {'narrow': 2.5}, 'eye size': {'small': .5}}),
    (r'\b(triangular|angular|slanted|sharp|glaring|fierce|menacing|stern|angry)\b[^,;]*\beyes?\b', '날카로운 눈', {'eye shape': {'sharp': 2.2}, 'eye tilt': {'upturned outer corners': 2}, 'eyebrows': {'angled brows': .8}}),
    (r'\balmond\b', '아몬드 눈', {'eye shape': {'almond': 3}}),
    (r'\b(heavy-lidded|sleepy|sleepy-looking|lazy|tired|tired-looking|droopy|drooping|half-closed|vacant|dull)\b', '졸린 눈', {'eye shape': {'drooping': 3}, 'eye tilt': {'downturned outer corners': 2.5}}),
    (r'\b(round|circular|oval|oval-shaped)\b[^,;]*\beyes?\b', '둥근 눈', {'eye shape': {'large': 1.2}, 'eye tilt': {'level outer corners': .8}}),
    (r'\b(sides? of (its|the) head|side-facing|on either side)\b', '옆으로 붙은 눈', {'eye spacing': {'wide-set eyes': 3}}),
    (r'\b(single|one|cyclopean)\b[^,;]*\beye\b', '외눈', {'eye spacing': {'close-set eyes': 1.5}}),
    (r'\b(bushy|thick|prominent|large|heavy)\b[^,;]*\b(eye)?brows?\b', '굵은 눈썹', {'eyebrows': {'thick low brows': 2.5, 'feathered full brows': 1.5}}),
    (r'\b(curly|fluffy|feathery|tufted)\b[^,;]*\b(eye)?brows?\b', '숱 많은 눈썹', {'eyebrows': {'feathered full brows': 3}}),
    (r'\b(mane|tuft|tufts|ruff|fluff|plume|plumes|fur collar)\b', '갈기·깃털 다발', {'eyebrows': {'feathered full brows': 1}}),
    (r'\b(dome-shaped|dome|round|spherical)\b[^,;]*\bhead\b', '둥근 머리', {'face shape': {R: 1}, 'face width': {'wide': .6}}),
    (r'\b(triangular|pointed|wedge)\b[^,;]*\bhead\b', '뾰족한 머리', {'face shape': {'heart-shaped': 1.2, 'sharp': .8}, 'jaw & chin': {'narrow tapered chin': 1}}),
    (r'\b(small|tiny)\b[^,;]*\bhead\b', '작은 머리', {'face shape': {'compact': 1}}),
    (r'\b(flat|flattened)\b[^,;]*\bface\b', '납작한 얼굴', {'nose character': {'broad low bridge': 1.5}, 'face width': {'wide': .8}}),
    (r'\b(heart|heart-shaped)\b', '하트 모양', {'face shape': {'heart-shaped': 2}, 'lips': {'bow-shaped upper lip': 1}}),
    (r'\b(ears?)\b[^,;]*\b(droop|drooping|floppy|hanging|lop)\b|\b(droop|drooping|floppy|lop)\b[^,;]*\bears?\b', '처진 귀', {'eye tilt': {'downturned outer corners': 1.2}, 'eyebrows': {'short rounded brows': .6}}),
    (r'\b(pointed|tall|long)\b[^,;]*\bears?\b', '선 귀', {'eye tilt': {'upturned outer corners': .8}, 'eyebrows': {'long arched brows': .6}}),
]
BODY_CUES = 3   # CUES 의 앞 셋(둥근·단단한·긴)은 몸 전체의 결
BODY_PARTS = {'body', 'head', 'face', 'skin', 'fur', 'shell', 'crest', 'horn', 'spike', 'spine', 'plate', 'mane', 'neck', 'carapace', 'hide',
              'coat', 'feather', 'scale', 'armor', 'structure', 'frame', 'core', 'torso', 'chest', 'belly', 'shape', 'form', 'protrusion', 'ridge', 'cap', 'helmet'}
SHAPE = {
    'ball': ('몸 형태 ball', {'face shape': {R: 2, 'compact': 1}, 'face length': {'short': 1.2}, 'jaw & chin': {'soft rounded jaw': 1.5}, 'eye size': {'large': .6}, 'eye spacing': {'wide-set eyes': .8}}),
    'blob': ('몸 형태 blob', {'face shape': {R: 1.5}, 'jaw & chin': {'receding soft chin': 1.5, 'soft rounded jaw': .8}, 'lips': {'full lips': .6}, 'eye spacing': {'wide-set eyes': .6}}),
    'squiggle': ('몸 형태 squiggle', {'face shape': {L: 2}, 'face length': {'long': 1.5}, 'face width': {'narrow': 1}}),
    'fish': ('몸 형태 fish', {'eye spacing': {'wide-set eyes': 2}, 'face shape': {'oval': .8}, 'lips': {'fuller lower lip': .6}}),
    'arms': ('몸 형태 arms', {'jaw & chin': {'balanced jawline': .6}}),
    'upright': ('몸 형태 upright', {'face shape': {'oval': .6}}),
    'legs': ('몸 형태 legs', {'face width': {'narrow': .6}, 'eye spacing': {'close-set eyes': .6}}),
    'quadruped': ('몸 형태 quadruped', {'eye spacing': {'wide-set eyes': .8}, 'nose character': {'balanced nose': .4}}),
    'wings': ('몸 형태 wings', {'eye tilt': {'upturned outer corners': 1}, 'nose character': {'straight slender bridge': .6}, 'eye spacing': {'close-set eyes': .6}}),
    'tentacles': ('몸 형태 tentacles', {'face shape': {'heart-shaped': 1}, 'eye shape': {'drooping': .6}, 'lips': {'small mouth': .8}}),
    'heads': ('몸 형태 heads', {'eye spacing': {'close-set eyes': 1}, 'face width': {'narrow': .6}}),
    'humanoid': ('몸 형태 humanoid', {'face shape': {'oval': .4}, 'nose character': {'balanced nose': .4}}),
    'bug-wings': ('몸 형태 bug-wings', {'face shape': {'heart-shaped': 1.2}, 'eye size': {'large': .8}, 'jaw & chin': {'narrow tapered chin': 1}}),
    'armor': ('몸 형태 armor', {'face shape': {A: 1.2}, 'jaw & chin': {'square broad jaw': 1.5}, 'eyebrows': {'thick low brows': .8}}),
}
TYPE = {
    'fairy': {'face shape': {'heart-shaped': .8}, 'lips': {'bow-shaped upper lip': .8}, 'eyebrows': {'fine soft arches': .8}, 'eye size': {'large': .5}},
    'psychic': {'eye shape': {'almond': .6}, 'eyebrows': {'thin straight brows': .8}, 'nose character': {'straight slender bridge': .4}},
    'ghost': {'eye shape': {'drooping': .6}, 'face width': {'narrow': .5}, 'lips': {'small mouth': .5}},
    'dragon': {'face shape': {A: .6, 'sharp': .4}, 'eyebrows': {'angled brows': .8}, 'face length': {'long': .5}},
    'fighting': {'jaw & chin': {'square broad jaw': .8}, 'eyebrows': {'thick low brows': .8}, 'face width': {'wide': .4}},
    'steel': {'face shape': {A: .6}, 'lips': {'straight even lips': .6}, 'nose character': {'straight slender bridge': .4}},
    'rock': {'face shape': {A: .5}, 'jaw & chin': {'square broad jaw': .6}, 'nose character': {'broad low bridge': .4}},
    'ground': {'face width': {'wide': .5}, 'nose character': {'broad low bridge': .6}},
    'water': {'face shape': {'oval': .5}, 'eye spacing': {'wide-set eyes': .4}, 'lips': {'fuller lower lip': .4}},
    'ice': {'nose character': {'straight slender bridge': .6}, 'lips': {'thin lips': .5}, 'eyebrows': {'thin straight brows': .5}},
    'fire': {'eye tilt': {'upturned outer corners': .6}, 'eyebrows': {'angled brows': .4}},
    'electric': {'eye tilt': {'upturned outer corners': .5}, 'nose character': {'short nose with upturned tip': .4}},
    'grass': {'face shape': {'oval': .4}, 'eyebrows': {'fine soft arches': .5}},
    'bug': {'face shape': {'heart-shaped': .5}, 'jaw & chin': {'narrow tapered chin': .5}},
    'poison': {'eye shape': {'narrow': .5}, 'lips': {'full lips': .4}},
    'dark': {'eye shape': {'sharp': .6}, 'eyebrows': {'angled brows': .6}, 'eye spacing': {'close-set eyes': .4}},
    'flying': {'eye tilt': {'upturned outer corners': .5}, 'nose character': {'straight slender bridge': .4}},
    'normal': {'nose character': {'balanced nose': .4}, 'lips': {'medium lips': .4}},
}
# ── 얼굴형 둘(v-line · inverted triangle) · 눈매 넷(phoenix · hooded · cat · peach-blossom) 단서(2026-11-16 사용자 「1,2,3,4 로 해줘」) ──
CUES += [
    (r'\b(fox|vulpine|cat|feline|kitten|lynx|sly|cunning)\b', '여우·고양이', {'eye shape': {'cat': 2.5}, 'face shape': {'v-line': .8}, 'eye tilt': {'upturned outer corners': .6}}),
    (r'\b(phoenix|plume|plumes|crest|crested|tail feathers?|flame|flames|fiery)\b', '깃 볏·불꽃', {'eye shape': {'phoenix': 1.6}}),
    (r'\b(sleep|sleeps|sleeping|drowsy|dozing|yawn|yawning|languid)\b', '졸음', {'eye shape': {'hooded': 2}}),
    (r'\b(flower|flowers|petal|petals|blossom|blossoms|bloom|bud|ribbon|ribbons|bow)\b', '꽃·리본', {'eye shape': {'peach-blossom': 1.6}, 'face shape': {'v-line': .6}}),
    (r'\b(wide|broad)\b[^,;]*\b(head|crest|shoulders?|hood|cowl|fins?)\b', '넓은 머리·어깨', {'face shape': {'inverted triangle': 1.6}}),
]
for _t, _d in {'fairy': {'eye shape': {'peach-blossom': .8}, 'face shape': {'v-line': .5}}, 'psychic': {'eye shape': {'phoenix': .5, 'cat': .4}},
               'dark': {'eye shape': {'cat': .8}}, 'ghost': {'eye shape': {'hooded': .8}}, 'dragon': {'eye shape': {'phoenix': .8}, 'face shape': {'inverted triangle': .5}},
               'fire': {'eye shape': {'phoenix': .6}}, 'ice': {'face shape': {'v-line': .6}}, 'flying': {'face shape': {'inverted triangle': .5}, 'eye shape': {'phoenix': .4}},
               'poison': {'eye shape': {'hooded': .4}}, 'grass': {'eye shape': {'peach-blossom': .5}}, 'steel': {'face shape': {'inverted triangle': .4}}}.items():
    for _k, _v in _d.items(): TYPE[_t].setdefault(_k, {}).update(_v)
BASE['face shape'].update({'v-line': .25, 'inverted triangle': .15})   # 단서가 드문 새 얼굴형도 계란형이 상한에 찰 때 다음 후보로 오게
SHAPE['wings'][1].setdefault('face shape', {})['inverted triangle'] = .6
SHAPE['bug-wings'][1]['face shape']['v-line'] = .6
SHAPE['squiggle'][1].setdefault('eye shape', {})['phoenix'] = .5
# 그림 없는 종의 쏠림 상한 — 한 값이 기본 화풍 그림 없는 종의 이만큼까지(계란형 40% · 둥근 턱 39% · 가는 눈 32% 였다). 그림 있는 종은 그대로(①이 정본)
FACE_CAP = {'face shape': .2, 'jaw & chin': .22, 'eye shape': .17}
DRAWN_W = 50.0   # 기본 화풍 ①이 있는 종의 얼굴은 움직이지 않는다

TYPE_KO = {'fairy': '페어리', 'psychic': '에스퍼', 'ghost': '고스트', 'dragon': '드래곤', 'fighting': '격투', 'steel': '강철', 'rock': '바위',
           'ground': '땅', 'water': '물', 'ice': '얼음', 'fire': '불꽃', 'electric': '전기', 'grass': '풀', 'bug': '벌레', 'poison': '독',
           'dark': '악', 'flying': '비행', 'normal': '노말'}

# 옛 설계표(2026-10-12 gpt)의 한글 문장 → 생성기 값. 직접 쓴 614종의 선택을 앞선 값으로 살리려고 한 번만 쓴다
SEED_MAP = {
    '윤곽': [('세로가 조금 긴 타원', {'face shape': 'oval', 'face length': 'balanced', 'face width': 'medium', 'jaw & chin': 'soft rounded jaw'}),
             ('가로세로 차이가 작은 둥근', {'face shape': R, 'face length': 'short', 'face width': 'wide', 'jaw & chin': 'soft rounded jaw'}),
             ('세로가 긴 윤곽', {'face shape': L, 'face length': 'long', 'face width': 'narrow', 'jaw & chin': 'long chin with defined jaw'}),
             ('넓은 광대와 하관', {'face shape': 'oval', 'face length': 'balanced', 'face width': 'wide', 'jaw & chin': 'wide heavy chin'}),
             ('면이 분명한', {'face shape': A, 'face length': 'balanced', 'face width': 'medium', 'jaw & chin': 'angular defined jaw'}),
             ('이마와 윗볼이 넓고', {'face shape': 'heart-shaped', 'face length': 'balanced', 'face width': 'medium', 'jaw & chin': 'narrow tapered chin'}),
             ('광대가 가장 넓고', {'face shape': 'sharp', 'face length': 'balanced', 'face width': 'medium', 'jaw & chin': 'narrow tapered chin'})],
    '눈': [('비교적 곧은 윗눈꺼풀', {'eye shape': 'narrow', 'eye size': 'medium', 'eye tilt': 'level outer corners'}),
           ('윗눈꺼풀의 아치가 둥근', {'eye shape': 'large', 'eye size': 'medium', 'eye tilt': 'level outer corners'}),
           ('양 끝이 완만하게 좁아지는 아몬드', {'eye shape': 'almond', 'eye size': 'medium', 'eye tilt': 'level outer corners'}),
           ('세로 높이가 낮고', {'eye shape': 'narrow', 'eye size': 'small', 'eye tilt': 'level outer corners'}),
           ('바깥 눈꼬리가 올라간', {'eye shape': 'sharp', 'eye size': 'medium', 'eye tilt': 'upturned outer corners'}),
           ('높이와 너비가 모두 큰', {'eye shape': 'large', 'eye size': 'large', 'eye tilt': 'level outer corners'}),
           ('홍채 위쪽을 덮는', {'eye shape': 'drooping', 'eye size': 'medium', 'eye tilt': 'downturned outer corners'}),
           ('완만한 수평 아몬드', {'eye shape': 'almond', 'eye size': 'medium', 'eye tilt': 'downturned outer corners'}),
           ('작고 둥근 눈', {'eye shape': 'large', 'eye size': 'small', 'eye tilt': 'level outer corners'}),
           ('열린 아몬드', {'eye shape': 'almond', 'eye size': 'large', 'eye tilt': 'level outer corners'}),
           ('타원형 눈', {'eye shape': 'large', 'eye size': 'medium', 'eye tilt': 'downturned outer corners'}),
           ('가로로 짧은 눈', {'eye shape': 'narrow', 'eye size': 'small', 'eye tilt': 'upturned outer corners'}),
           ('부드럽게 내려가는', {'eye shape': 'almond', 'eye size': 'medium', 'eye tilt': 'downturned outer corners'})],
    '눈썹': [('중간 두께의 직선', {'eyebrows': 'straight medium brows'}), ('가늘고 완만한 곡선', {'eyebrows': 'fine soft arches'}),
             ('긴 곡선', {'eyebrows': 'long arched brows'}), ('굵고 낮게', {'eyebrows': 'thick low brows'}), ('사선', {'eyebrows': 'angled brows'})],
    '코': [('짧은 중간 높이', {'nose character': 'small delicate nose'}), ('중간 길이의 곧은', {'nose character': 'balanced nose'}),
           ('둥글고 충분한 체적', {'nose character': 'rounded soft tip'}), ('길게 읽히는', {'nose character': 'long nose with low tip'}),
           ('가늘고 중간 길이', {'nose character': 'straight slender bridge'})],
    '입': [('얇고 선명한', {'lips': 'thin lips'}), ('좌우로 긴', {'lips': 'wide mouth'}), ('중앙 체적이 분명', {'lips': 'full lips'}),
           ('둥근 입술 윤곽', {'lips': 'small mouth'}), ('윗입술 중앙의 곡선', {'lips': 'bow-shaped upper lip'}), ('균형 잡힌', {'lips': 'medium lips'})],
}
SEED_W = {'species': 3.0, 'draft': 1.0}   # 직접 쓴 것은 굳게, 단서 초안은 원작 단서가 이기게
KEEP_W = 4.0                               # 이 json 의 이전 값 — 다시 돌려도 안 흔들린다
FRESH_HAIR = False                         # build --fresh-hair: 잠기지 않은 종의 이전 머리에 주는 가산점을 빼고 새로 고른다(2026-11-12 새 머리 재분배)

# ── 머리(2026-10-20) ─────────────────────────────────────────────────────────────
# 생성기가 머리를 스스로 고르면 보브·웨이브·하이 포니테일 몇 가지로 몰렸다(기록 84종 중 보브 23).
# 그래서 얼굴처럼 종마다 헤어스타일·길이·앞머리를 원작 단서로 고른다. 값은 생성기 머리 항목의 열쇠 그대로다.
# 인물은 모두 여성이라 남성 전용 값(ONLY 의 male — buzz cut·crew cut·fade·man bun·mullet·side part·swept back·shaggy)은 쓰지 않는다.
HAIR_KEYS = ['hairstyle', 'hair length', 'bangs']
LENGTHS = ['very short', 'short', 'medium', 'long', 'very long']
HAIR_CAP, BOB_CAP = 0.04, 0.03            # 한 헤어스타일이 1,025종에서 차지할 수 있는 몫 · 보브는 따로 더 낮게(2026-11-12 머리 34가지를 더하며 0.08·0.04 → 0.04·0.03)
# 적게 쓰인 헤어스타일 채우기(2026-10-27) — 앞서 정한 머리를 지키는 가산점(항목마다 +2.5) 때문에 새로 더한 머리(아프로·브레이드 …)가
# 한 번도 안 나왔다. FILL_MIN 종에 못 미치는 헤어스타일은 원작 단서가 FILL_SCORE 넘는 종 가운데 가장 잘 맞는 종을 미리 골라 FILL_PULL 만큼 당긴다
FILL_MIN, FILL_SCORE, FILL_PULL = 8, .7, 12.0
# 헤어스타일마다 맞는 길이(HAIR_LENGTH_LIMITS 와 같은 뜻 — 픽시·보브는 짧게, 한쪽 민 긴 머리는 길게)
HAIR_LEN = {
    'pixie cut': ['very short', 'short'], 'bob': ['short'], 'undercut': ['short', 'medium'], 'finger waves': ['short', 'medium'],
    'tight curls': ['short', 'medium'], 'blunt cut': ['short', 'medium', 'long'], 'asymmetric cut': ['short', 'medium', 'long'],
    'layered': ['short', 'medium', 'long'], 'feathered': ['short', 'medium', 'long'], 'wolf cut': ['short', 'medium', 'long'],
    'windswept': ['short', 'medium', 'long'], 'curly': ['short', 'medium', 'long'], 'slicked back': ['short', 'medium', 'long'],
    'wet-look slick': ['medium', 'long'], 'straight': ['medium', 'long', 'very long'], 'wavy': ['medium', 'long', 'very long'],
    'locs': ['medium', 'long', 'very long'], 'ponytail': ['medium', 'long', 'very long'], 'high ponytail': ['medium', 'long', 'very long'],
    'side ponytail': ['medium', 'long', 'very long'], 'half-up': ['medium', 'long', 'very long'], 'twin tail': ['short', 'medium', 'long', 'very long'],
    'braid': ['long', 'very long'], 'twin braids': ['medium', 'long', 'very long'], 'ringlet curls': ['medium', 'long', 'very long'],
    'hime cut': ['long', 'very long'], 'side-shaved long hair': ['long', 'very long'],
    'chignon': ['medium', 'long'], 'messy bun': ['medium', 'long'], 'top knot': ['medium', 'long'], 'low bun': ['medium', 'long'],
    'space buns': ['medium', 'long'], 'crown braid': ['long', 'very long'],
    # 2026-10-27 — 아프로·브레이드 계열과 섀기(생성기에서 여성 머리로도 쓴다)
    'shaggy': ['short', 'medium', 'long'], 'afro': ['short', 'medium'], 'afro puffs': ['medium', 'long'], 'box braids': ['long', 'very long'],
    'cornrows': ['short', 'medium', 'long'], 'fishtail braid': ['long', 'very long'], 'beach waves': ['medium', 'long', 'very long'],
}
# 계열을 잇는 묶음 — 진화하며 같은 묶음 안에 있거나, 이어지는 묶음으로 더 길고 공들인 쪽으로 간다
FAMILY = {'crop': ['pixie cut', 'bob', 'undercut', 'finger waves'],
          'sleek': ['straight', 'hime cut', 'blunt cut', 'slicked back', 'wet-look slick'],
          'layer': ['layered', 'feathered', 'wolf cut', 'windswept', 'asymmetric cut', 'side-shaved long hair', 'shaggy'],
          'curl': ['wavy', 'curly', 'tight curls', 'ringlet curls', 'locs', 'afro', 'beach waves'],
          'tail': ['ponytail', 'high ponytail', 'side ponytail', 'twin tail', 'half-up'],
          'braid': ['braid', 'twin braids', 'crown braid', 'box braids', 'cornrows', 'fishtail braid'],
          'bun': ['chignon', 'messy bun', 'top knot', 'low bun', 'space buns', 'afro puffs']}
FAM_OF = {s: f for f, ss in FAMILY.items() for s in ss}
FAM_KO = {'crop': '짧은 컷', 'sleek': '곧은 결', 'layer': '층 낸 컷', 'curl': '웨이브·곱슬', 'tail': '묶은 꼬리', 'braid': '땋은 머리', 'bun': '올림머리'}
GROW = {'crop': {'sleek', 'layer', 'curl', 'tail'}, 'sleek': {'tail', 'braid', 'bun', 'layer'}, 'layer': {'tail', 'curl', 'sleek', 'braid'},
        'curl': {'tail', 'bun', 'braid'}, 'tail': {'braid', 'bun'}, 'braid': {'bun'}, 'bun': set()}
ELAB = {s: 0 for s in ('pixie cut', 'bob', 'blunt cut', 'straight', 'undercut')}
ELAB.update({s: 1 for s in ('layered', 'feathered', 'wavy', 'ponytail', 'asymmetric cut', 'slicked back', 'wet-look slick', 'curly',
                            'half-up', 'windswept', 'wolf cut', 'tight curls', 'low bun', 'shaggy', 'beach waves', 'afro', 'cornrows')})
ELAB.update({s: 2 for s in ('high ponytail', 'side ponytail', 'twin tail', 'braid', 'side-shaved long hair', 'messy bun', 'top knot',
                            'finger waves', 'locs', 'space buns', 'afro puffs', 'fishtail braid')})
ELAB.update({s: 3 for s in ('twin braids', 'crown braid', 'chignon', 'ringlet curls', 'hime cut', 'box braids')})
BANGS_OK = {'hime cut': ['straight bangs'], 'slicked back': ['none'], 'wet-look slick': ['none'],
            'finger waves': ['none', 'side-swept bangs', 'long side bangs'],
            'undercut': ['none', 'side-swept bangs', 'long side bangs', 'long side bangs covering one eye', 'asymmetric bangs', 'choppy bangs'],
            'side-shaved long hair': ['side-swept bangs', 'long side bangs', 'long side bangs covering one eye', 'asymmetric bangs'],
            'pixie cut': ['none', 'side-swept bangs', 'choppy bangs', 'straight bangs', 'asymmetric bangs', 'parted bangs'],
            'cornrows': ['none'], 'afro': ['none', 'curtain bangs', 'choppy bangs'], 'afro puffs': ['none', 'curtain bangs', 'straight bangs']}
BANGS_BASE = {'straight bangs': .3, 'side-swept bangs': .3, 'curtain bangs': .3, 'parted bangs': .2, 'none': .2, 'long side bangs': .2,
              'choppy bangs': .2, 'asymmetric bangs': .1, 'long side bangs covering one eye': 0.0,
              # 2026-11-16 사용자 「1,2,3,4 로 해줘」 — 앞머리 넷
              'wispy see-through bangs': .2, 'short baby bangs': .1, 'face-framing side locks': .2, 'swept-back fringe': .1}
LEN_BASE = {'very short': 0.0, 'short': .3, 'medium': .4, 'long': .4, 'very long': .2}
# ── 과장된 2D 머리(2026-11-12) ──────────────────────────────────────────────────────
# 사용자 「pkm쪽은 헤어스타일이 제한적인거 같아. 2d 케릭터라 더 다양하고 과장되게 써도 되는데」 → 「위에 표에 더 많이 추가해서 분배해줘」 →
# 「응 그렇게 진행해줘」. 낱말 · 풀이는 lib/prompt-spec.js HAIR_BOLD_ROWS. 아직 기본 화풍 그림이 없는 종의 약 60% 가 이쪽으로 가게 BOLD_BONUS 를 준다.
BOLD_LEN = {
    'drill curls': ['long', 'very long'], 'drill sidelocks': ['long'], 'spiky hair': ['short', 'medium'],
    'giant twin tails': ['very long'], 'lopsided twin tails': ['medium', 'long'], 'looped twin tails': ['medium', 'long'],
    'triple ponytails': ['medium', 'long', 'very long'], 'spiky ponytail': ['long', 'very long'], 'segmented tail': ['very long'],
    'giant braid': ['very long'], 'floor-length hair': ['very long'], 'animal-ear buns': ['medium', 'long'],
    'buns with tails': ['long', 'very long'], 'cloud hair': ['short', 'medium', 'long'], 'lion mane': ['medium', 'long'],
    'wild flare': ['short', 'medium', 'long'], 'jellyfish cut': ['long'], 'flared bob': ['short'],
    'winged sidelocks': ['medium', 'long'], 'horn locks': ['short', 'medium', 'long'], 'pompadour': ['short', 'medium', 'long'],
    'fauxhawk': ['very short', 'short'], 'flame-tipped hair': ['short', 'medium', 'long'], 'wave-crest hair': ['long', 'very long'],
    'leaf-layered hair': ['medium', 'long'], 'razor-cut points': ['medium', 'long', 'very long'], 'zigzag spikes': ['short', 'medium', 'long'],
    'floating hair': ['long', 'very long'], 'wind-wing hair': ['long', 'very long'], 'blocky layers': ['short', 'medium', 'long'],
    'drip-tip hair': ['medium', 'long'], 'petal curls': ['short', 'medium', 'long'], 'mermaid waves': ['very long'],
    'side braid': ['long', 'very long'],
    # 2026-11-29 core v11 헤어스타일의 pkm 판(lib/prompt-spec.js HAIR_BOLD_ROWS 끝 여덟) — 보브 둘은 짧게, 나머지는 긴 · 아주 긴(글이 「long」 이거나 땋아 내리는 머리)
    'french braid': ['long', 'very long'], 'bubble ponytail': ['long', 'very long'], 'butterfly layers': ['long', 'very long'],
    'crimped waves': ['long', 'very long'], 'bob with front locks': ['short'], 'wavy bob': ['short'], 'half-up buns': ['long', 'very long'],
    'side-shaved braid': ['long', 'very long'],
}
V11_HAIR = ('french braid', 'bubble ponytail', 'butterfly layers', 'crimped waves', 'bob with front locks', 'wavy bob', 'half-up buns', 'side-shaved braid')
BOLD_FAM = {'crop': ['flared bob', 'fauxhawk', 'pompadour', 'bob with front locks', 'wavy bob'],
            'sleek': ['drill sidelocks', 'floor-length hair', 'jellyfish cut', 'razor-cut points', 'floating hair', 'drip-tip hair'],
            'layer': ['spiky hair', 'wild flare', 'winged sidelocks', 'horn locks', 'flame-tipped hair', 'leaf-layered hair', 'zigzag spikes',
                      'wind-wing hair', 'blocky layers', 'butterfly layers'],
            'curl': ['drill curls', 'cloud hair', 'lion mane', 'wave-crest hair', 'petal curls', 'mermaid waves', 'crimped waves'],
            'tail': ['giant twin tails', 'lopsided twin tails', 'looped twin tails', 'triple ponytails', 'spiky ponytail', 'segmented tail', 'bubble ponytail'],
            'braid': ['giant braid', 'side braid', 'french braid', 'side-shaved braid'], 'bun': ['animal-ear buns', 'buns with tails', 'half-up buns']}
BOLD_ELAB = {'flared bob': 1, 'fauxhawk': 1, 'pompadour': 2, 'drill sidelocks': 3, 'floor-length hair': 3, 'jellyfish cut': 2, 'razor-cut points': 2,
             'floating hair': 3, 'drip-tip hair': 2, 'spiky hair': 2, 'wild flare': 2, 'winged sidelocks': 2, 'horn locks': 2, 'flame-tipped hair': 2,
             'leaf-layered hair': 2, 'zigzag spikes': 2, 'wind-wing hair': 3, 'blocky layers': 2, 'drill curls': 3, 'cloud hair': 2, 'lion mane': 3,
             'wave-crest hair': 2, 'petal curls': 2, 'mermaid waves': 3, 'giant twin tails': 3, 'lopsided twin tails': 2, 'looped twin tails': 3,
             'triple ponytails': 3, 'spiky ponytail': 2, 'segmented tail': 3, 'giant braid': 3, 'side braid': 2, 'animal-ear buns': 2, 'buns with tails': 3,
             'french braid': 2, 'bubble ponytail': 2, 'butterfly layers': 1, 'crimped waves': 2, 'bob with front locks': 1, 'wavy bob': 1, 'half-up buns': 2,
             'side-shaved braid': 3}
BOLD_BANGS = {'pompadour': ['none'], 'fauxhawk': ['none', 'side-swept bangs'],
              'spiky hair': ['choppy bangs', 'asymmetric bangs', 'side-swept bangs', 'none'],
              'drill sidelocks': ['straight bangs', 'parted bangs', 'curtain bangs'], 'jellyfish cut': ['straight bangs'],
              'horn locks': ['parted bangs', 'choppy bangs', 'side-swept bangs', 'none'],
              'side-shaved braid': ['side-swept bangs', 'long side bangs', 'long side bangs covering one eye', 'asymmetric bangs']}   # 한쪽 민 머리는 옆 앞머리(side-shaved long hair 와 같이)
BOLD_BONUS = 0.5
# 원작 단서(HAIR_CUES 의 단서 이름) · 타입 · 몸 형태 → 새 머리 점수
BOLD_CUE = {
    '길게 늘어진 귀·더듬이·리본': {'giant twin tails': 1.6, 'buns with tails': 1.0, 'segmented tail': .6},
    '더듬이': {'horn locks': .8, 'animal-ear buns': .6}, '선 귀': {'animal-ear buns': 2.0, 'spiky hair': .4},
    '처진 귀': {'buns with tails': 1.2, 'drill sidelocks': .6}, '여러 갈래 꼬리': {'triple ponytails': 2.0, 'giant twin tails': 1.2},
    '긴 꼬리': {'segmented tail': 1.4, 'spiky ponytail': .8, 'giant braid': .8}, '복슬한 꼬리': {'cloud hair': 1.2, 'lion mane': .6},
    '볏·머리 깃': {'pompadour': 1.4, 'fauxhawk': 1.0, 'spiky ponytail': .6}, '갈기·목털': {'lion mane': 2.2, 'wild flare': 1.0},
    '털 다발': {'wild flare': .8, 'cloud hair': .6}, '가시·삐죽한 선': {'spiky hair': 2.0, 'zigzag spikes': .8, 'spiky ponytail': .8},
    '뿔': {'horn locks': 2.0}, '불꽃': {'flame-tipped hair': 2.4, 'spiky hair': .6},
    '지느러미·물결': {'wave-crest hair': 1.6, 'mermaid waves': 1.4, 'jellyfish cut': .4}, '꽃·꽃잎': {'petal curls': 2.0, 'drill curls': .4},
    '잎': {'leaf-layered hair': 2.0}, '덩굴·줄기': {'giant braid': 1.2, 'side braid': 1.0}, '알뿌리·씨앗': {'cloud hair': .6, 'looped twin tails': .6},
    '버섯 갓·둥근 덮개': {'jellyfish cut': 1.6, 'flared bob': 1.2}, '둥글고 폭신한 몸': {'cloud hair': 1.4, 'looped twin tails': .8, 'flared bob': .6},
    '구름·연기': {'cloud hair': 1.8, 'floating hair': .8}, '가면·드레스·보석': {'drill curls': 1.6, 'drill sidelocks': 1.2, 'floor-length hair': 1.0},
    '왕관': {'drill curls': .8, 'floor-length hair': .6}, '돌·강철 판': {'blocky layers': 1.8, 'razor-cut points': 1.0},
    '촉수': {'floating hair': 1.4, 'jellyfish cut': 1.4, 'drip-tip hair': .6}, '깃털·날개': {'winged sidelocks': 1.6, 'wind-wing hair': 1.6},
    '줄무늬·마디': {'segmented tail': 1.6}, '말린 선': {'drill curls': 1.4, 'petal curls': .6}, '번개': {'zigzag spikes': 2.4, 'spiky hair': .8},
    '얼음·결정': {'razor-cut points': 1.6, 'floor-length hair': .4}, '칼날': {'razor-cut points': 1.6, 'spiky ponytail': .6},
    '졸린 인상': {'cloud hair': .8}, '헝클어진 털': {'wild flare': 1.6}, '수염': {'drill sidelocks': .6},
    '별·초승달': {'looped twin tails': 1.0, 'animal-ear buns': .4},
}
# 2026-11-29 core v11 머리 여덟의 단서 점수 — 같은 단서 이름에 더한다
for _l, _d in {'덩굴·줄기': {'french braid': 1.0}, '긴 꼬리': {'bubble ponytail': .8}, '줄무늬·마디': {'bubble ponytail': 1.2, 'french braid': .6},
               '번개': {'crimped waves': 1.2}, '지느러미·물결': {'crimped waves': .4, 'wavy bob': .4}, '깃털·날개': {'butterfly layers': 1.2},
               '버섯 갓·둥근 덮개': {'wavy bob': .8, 'bob with front locks': .8}, '길게 늘어진 귀·더듬이·리본': {'bob with front locks': 1.2, 'half-up buns': .6},
               '선 귀': {'half-up buns': .8}, '둥글고 폭신한 몸': {'bubble ponytail': .6, 'wavy bob': .4}, '칼날': {'side-shaved braid': 1.0},
               '가시·삐죽한 선': {'side-shaved braid': .4}, '꽃·꽃잎': {'half-up buns': .4, 'butterfly layers': .4}, '처진 귀': {'french braid': .4}}.items():
    BOLD_CUE[_l] = {**BOLD_CUE.get(_l, {}), **_d}
BOLD_TYPE = {
    'fairy': {'petal curls': 1.0, 'looped twin tails': .8, 'cloud hair': .6, 'drill curls': .5},
    'psychic': {'floating hair': 1.0, 'floor-length hair': .8, 'drill sidelocks': .6},
    'ghost': {'floating hair': 1.2, 'floor-length hair': .6, 'drip-tip hair': .4},
    'dark': {'razor-cut points': .6, 'wild flare': .6, 'spiky ponytail': .4},
    'dragon': {'horn locks': .8, 'spiky ponytail': .8, 'giant braid': .6, 'lion mane': .4},
    'fighting': {'spiky ponytail': .8, 'pompadour': .6, 'fauxhawk': .6, 'segmented tail': .4},
    'steel': {'razor-cut points': 1.0, 'blocky layers': .6, 'fauxhawk': .4}, 'rock': {'blocky layers': 1.4},
    'ground': {'blocky layers': .8, 'giant braid': .6}, 'water': {'wave-crest hair': 1.2, 'mermaid waves': 1.0, 'jellyfish cut': .4},
    'ice': {'razor-cut points': 1.0, 'floor-length hair': .5, 'drill sidelocks': .4},
    'fire': {'flame-tipped hair': 1.6, 'spiky hair': .6, 'wild flare': .4}, 'electric': {'zigzag spikes': 1.6, 'spiky hair': .8},
    'grass': {'leaf-layered hair': 1.4, 'side braid': .5, 'petal curls': .4},
    'bug': {'animal-ear buns': .6, 'flared bob': .6, 'winged sidelocks': .6}, 'poison': {'drip-tip hair': 1.4, 'jellyfish cut': .4},
    'flying': {'wind-wing hair': 1.4, 'winged sidelocks': 1.0},
    'normal': {'cloud hair': .6, 'lopsided twin tails': .6, 'animal-ear buns': .6, 'buns with tails': .4},
}
for _t, _d in {'fighting': {'side-shaved braid': .6, 'french braid': .5}, 'dark': {'side-shaved braid': .6}, 'electric': {'crimped waves': .8},
               'flying': {'butterfly layers': .8}, 'fairy': {'half-up buns': .6, 'bubble ponytail': .4}, 'normal': {'wavy bob': .5, 'bob with front locks': .4, 'half-up buns': .4},
               'water': {'wavy bob': .4}, 'grass': {'french braid': .5, 'butterfly layers': .4}, 'psychic': {'bob with front locks': .5}, 'poison': {'crimped waves': .4},
               'bug': {'bob with front locks': .4}, 'dragon': {'french braid': .5}, 'steel': {'bob with front locks': .3}, 'ghost': {'butterfly layers': .3},
               'rock': {'side-shaved braid': .3}, 'ground': {'side-shaved braid': .3}, 'ice': {'wavy bob': .3}}.items():   # 2026-11-29 core v11 머리 여덟
    BOLD_TYPE[_t] = {**BOLD_TYPE[_t], **_d}
BOLD_SHAPE = {'ball': {'cloud hair': .6, 'looped twin tails': .6}, 'fish': {'mermaid waves': .8, 'wave-crest hair': .6},
              'squiggle': {'segmented tail': 1.0, 'giant braid': .6}, 'wings': {'wind-wing hair': .8, 'winged sidelocks': .6},
              'tentacles': {'floating hair': .6, 'jellyfish cut': .6}, 'heads': {'triple ponytails': 1.2, 'giant twin tails': .6},
              'quadruped': {'animal-ear buns': .6, 'lion mane': .4}, 'humanoid': {'drill sidelocks': .4, 'floor-length hair': .3},
              'bug-wings': {'winged sidelocks': .8, 'flared bob': .4}, 'armor': {'blocky layers': .8, 'razor-cut points': .4},
              'upright': {'spiky ponytail': .3}, 'arms': {'lopsided twin tails': .3}, 'legs': {'flared bob': .3},
              'blob': {'cloud hair': .6, 'drip-tip hair': .4}}
for _t, _d in {'squiggle': {'french braid': .6}, 'fish': {'wavy bob': .4}, 'heads': {'half-up buns': .6}, 'ball': {'bubble ponytail': .4}, 'wings': {'butterfly layers': .6}}.items():
    BOLD_SHAPE[_t] = {**BOLD_SHAPE[_t], **_d}   # 2026-11-29 core v11 머리 여덟
HAIR_LEN.update(BOLD_LEN)
for _f, _ss in BOLD_FAM.items(): FAMILY[_f] = FAMILY[_f] + _ss
FAM_OF.update({_s: _f for _f, _ss in BOLD_FAM.items() for _s in _ss})
ELAB.update(BOLD_ELAB)
BANGS_OK.update(BOLD_BANGS)
assert set(BOLD_LEN) == set(BOLD_ELAB) == set(FAM_OF) & set(BOLD_LEN), '새 머리 표끼리 열쇠가 다르다'
H_BAL, L_BAL, B_BAL, NEAR_PEN = 1.2, .5, .6, .7   # 많이 쓴 값일수록 깎는 정도(헤어스타일·길이·앞머리) · 가까운 번호의 다른 계열과 같은 헤어스타일 감점
HS, HL, HB = 'hairstyle', 'hair length', 'bangs'
# 낱말 표 — (정규식, 단서 이름, {항목: {값: 점수}}, 몸 쪽만 볼지). 특징 문장(부위+설명)에 건다
HAIR_CUES = [
    (r'\b(long|large|tall|big)\b[^,;]*\b(ears?|antenna|antennae|feelers?|ribbons?|streamers?)\b|\b(ribbon|ribbons|streamer|streamers|feeler|feelers)\b',
     '길게 늘어진 귀·더듬이·리본', {HS: {'twin tail': 2.2, 'twin braids': 1.2, 'side ponytail': .8}, HL: {'long': .6, 'very long': .4}}, False),
    (r'\b(antenna|antennae)\b', '더듬이', {HS: {'twin tail': .8, 'space buns': .8}, HB: {'parted bangs': .5}}, False),
    (r'\b(pointed|triangular)\b[^,;]*\bears?\b', '선 귀', {HS: {'high ponytail': .6, 'twin tail': .6, 'wolf cut': .4}}, False),
    (r'\b(droop\w*|floppy|lop|hanging)\b[^,;]*\bears?\b|\bears?\b[^,;]*\b(droop\w*|floppy|hanging)\b', '처진 귀',
     {HS: {'twin braids': 1.2, 'low bun': .5, 'side ponytail': .5}, HB: {'curtain bangs': .5}}, False),
    (r'\b(two|three|four|five|six|seven|eight|nine|ten|twin|paired|multiple|several|many)\b[^,;]*\btails\b', '여러 갈래 꼬리',
     {HS: {'twin tail': 1.8, 'twin braids': 1.0, 'ringlet curls': .6}, HL: {'very long': .6}}, False),
    (r'\b(long|flowing|thin|slender|whip-like|trailing|serpentine)\b[^,;]*\btail\b', '긴 꼬리',
     {HS: {'ponytail': 1.6, 'braid': 1.2, 'high ponytail': 1.0, 'side ponytail': .5}, HL: {'long': .6}}, False),
    (r'\b(fluffy|bushy|puffy|fan-like)\b[^,;]*\btails?\b', '복슬한 꼬리', {HS: {'curly': 1.0, 'ponytail': .4, 'messy bun': .4}}, False),
    (r'\btail\b', '꼬리', {HS: {'ponytail': .5, 'high ponytail': .3}}, False),
    (r'\b(crest|crests|plume|plumes|wisp|head feathers?)\b', '볏·머리 깃',
     {HS: {'top knot': 1.2, 'high ponytail': 1.2, 'slicked back': .8, 'wolf cut': .6}, HB: {'side-swept bangs': .5}}, False),
    (r'\b(mane|ruff|ruffs)\b', '갈기·목털', {HS: {'wolf cut': 1.8, 'layered': 1.0, 'curly': .6, 'feathered': .6, 'shaggy': .8, 'afro': .6}, HL: {'long': .3}}, False),
    (r'\b(tuft|tufts|tufty|cowlick)\b', '털 다발', {HS: {'wolf cut': .8, 'messy bun': .8, 'feathered': .6}, HB: {'choppy bangs': .5}}, False),
    (r'\b(spike|spikes|spiky|spiked|spiny|spines?|quills?|jagged)\b', '가시·삐죽한 선',
     {HS: {'wolf cut': 1.0, 'asymmetric cut': .8, 'windswept': .5}, HB: {'choppy bangs': 1.2}}, False),
    (r'\b(horn|horns|horn-like|tusk|tusks)\b', '뿔', {HS: {'top knot': .8, 'high ponytail': .6, 'slicked back': .5}, HB: {'parted bangs': .6, 'none': .4}}, False),
    (r'\b(flame|flames|fire|fiery|blaze|blazing|ember|embers|burning)\b', '불꽃',
     {HS: {'windswept': 2.2, 'wolf cut': .8, 'high ponytail': .6}, HB: {'side-swept bangs': .5}}, False),
    (r'\b(fins?|fin-like|wave|waves|wavy|flowing|water|bubbles?|gills?|webbed|flippers?|flipper-like|droplets?)\b', '지느러미·물결',
     {HS: {'wavy': 1.4, 'finger waves': .8, 'straight': .6, 'wet-look slick': .6, 'beach waves': 1.0, 'fishtail braid': .6}, HB: {'curtain bangs': .4, 'long side bangs': .4}}, False),
    (r'\b(flower|flowers|petal|petals|blossom|blossoms|bloom|bud|buds|corolla)\b', '꽃·꽃잎',
     {HS: {'crown braid': 1.8, 'half-up': 1.0, 'ringlet curls': .4}, HB: {'curtain bangs': .4}}, False),
    (r'\b(leaf|leaves|leafy|leaf-like|frond|fronds|moss)\b', '잎', {HS: {'half-up': 1.3, 'layered': .6, 'messy bun': .6}}, False),
    (r'\b(vine|vines|stem|stems|stalk|stalks|stem-like|branch|branches|twig|twigs|tendril|tendrils)\b', '덩굴·줄기',
     {HS: {'braid': 1.4, 'twin braids': .8, 'locs': .4, 'box braids': .8, 'fishtail braid': .6}, HL: {'long': .4}}, False),
    (r'\b(bulb|seed|seeds|sprout|acorn|pod|nut)\b', '알뿌리·씨앗', {HS: {'messy bun': 1.2, 'top knot': .6}}, False),
    (r'\b(mushroom|mushrooms|cap|caps|helmet|dome|dome-shaped)\b', '버섯 갓·둥근 덮개', {HS: {'bob': 1.5, 'blunt cut': 1.0, 'finger waves': .4}, HB: {'straight bangs': .8}}, False),
    (r'\b(round|rounded|roundish|spherical|ball|orb|ovoid|plump|chubby|fluffy|puffy|fuzzy|cotton|cotton-like|pillow|bulbous|puff|soft|woolly|wool|fleece|egg-shaped)\b',
     '둥글고 폭신한 몸', {HS: {'curly': 1.3, 'space buns': 1.2, 'tight curls': 1.0, 'messy bun': .4, 'afro': 1.2, 'afro puffs': .8}, HB: {'straight bangs': .4}}, True),
    (r'\b(cloud|clouds|cloud-like|smoke|gas|mist|fog|vapor)\b', '구름·연기', {HS: {'curly': .8, 'wavy': .6, 'windswept': .6, 'afro': .8}}, False),
    (r'\b(mask|mask-like|masquerade|gown|dress|skirt|veil|cape|cloak|robe|elegant|graceful|regal|tiara|jewel|jewels|gem|gems|pearl|pearls)\b',
     '가면·드레스·보석', {HS: {'chignon': 1.2, 'hime cut': 1.0, 'ringlet curls': .8, 'crown braid': .5}}, False),
    (r'\b(crown|crown-like|crowned)\b', '왕관', {HS: {'crown braid': 1.5, 'chignon': .6}}, False),
    (r'\b(rock|rocks|rocky|stone|stones|boulder|metal|metallic|steel|iron|plate|plates|armor|armored|block|blocky|cube|square|rectangular|geometric|hexagonal|polyhedral|gear|gears|magnet|magnets|bolt|bolts|screw|faceted)\b',
     '돌·강철 판', {HS: {'blunt cut': 1.4, 'asymmetric cut': 1.0, 'undercut': 1.0, 'side-shaved long hair': .8}, HB: {'straight bangs': .5, 'none': .4}}, False),
    (r'\b(tentacle|tentacles)\b', '촉수', {HS: {'locs': 1.6, 'ringlet curls': 1.0, 'twin braids': .8, 'box braids': 1.4}, HL: {'long': .5}}, False),
    (r'\b(feather|feathers|feathered|feathery|plumage|wing|wings|wing-like)\b', '깃털·날개',
     {HS: {'feathered': 1.6, 'layered': .8, 'windswept': .6}, HB: {'side-swept bangs': .5}}, False),
    (r'\b(stripe|stripes|striped|band|bands|ring|rings|segment|segments|segmented)\b', '줄무늬·마디',
     {HS: {'braid': .7, 'twin braids': .5, 'finger waves': .5, 'cornrows': 1.0, 'box braids': .5}}, False),
    (r'\b(curl|curls|curled|curly|curling|swirl|swirly|swirled|whorled|spiral|spirals|coil|coiled|coiling)\b', '말린 선',
     {HS: {'ringlet curls': 1.2, 'curly': 1.0, 'finger waves': .6}}, False),
    (r'\b(lightning|lightning-shaped|zigzag|zigzagging|zigzags|electric|spark|sparks|thunder\w*)\b', '번개',
     {HS: {'asymmetric cut': 1.0, 'windswept': .8, 'side ponytail': .5}, HB: {'asymmetric bangs': .8, 'choppy bangs': .5}}, False),
    (r'\b(ice|icy|snow|snowy|snowflake|frost|frosty|frozen|icicle|icicles|crystal|crystals|crystalline)\b', '얼음·결정',
     {HS: {'straight': 1.0, 'hime cut': .6, 'blunt cut': .6, 'chignon': .4}, HB: {'straight bangs': .5}}, False),
    (r'\b(blade|blades|scythe|scythes|sword|swords|sickle|sickles|axe|axe-like|razor|razor-sharp)\b', '칼날',
     {HS: {'asymmetric cut': 1.2, 'side-shaved long hair': 1.0, 'undercut': .6, 'high ponytail': .5}, HB: {'asymmetric bangs': .6, 'long side bangs': .5}}, False),
    (r'\b(hidden|covered|covering|obscured|single|one|cyclopean)\b[^,;]*\beyes?\b|\beyes?\b[^,;]*\b(hidden|covered|obscured)\b', '가린 눈·외눈',
     {HB: {'long side bangs covering one eye': 2.0}}, False),
    (r'\bforehead\b', '이마 장식', {HB: {'parted bangs': 1.0, 'none': .6}}, False),
    (r'\b(sleepy|lazy|drowsy|droopy)\b', '졸린 인상', {HS: {'messy bun': 1.0, 'low bun': .6}}, False),
    (r'\b(shaggy|messy|unkempt|scruffy|ragged|tattered|torn|disheveled)\b', '헝클어진 털',
     {HS: {'wolf cut': 1.0, 'messy bun': .8, 'layered': .6, 'shaggy': 1.2}, HB: {'choppy bangs': .8}}, False),
    (r'\b(whisker|whiskers|mustache|mustaches|beard|barbels?)\b', '수염', {HS: {'low bun': .6, 'twin braids': .5}, HB: {'curtain bangs': .5}}, False),
    (r'\b(star|stars|star-shaped|crescent|crescent-shaped|moon)\b', '별·초승달', {HS: {'space buns': .8, 'chignon': .5}, HB: {'parted bangs': .4}}, False),
]
# 원작이 사람 머리칼을 가진 종(가디안·루주라 등) — 그 머리를 먼저 따른다
HAIR_PART = [(r'\b(long|flowing|billowy|streaming)\b', {HS: {'straight': 1.4, 'wavy': 1.0}, HL: {'very long': .8, 'long': .6}}),
             (r'\b(wavy|billowy)\b', {HS: {'wavy': 1.5}}), (r'\b(spike|spiked|spiky|jutting|zigzag\w*)\b', {HS: {'wolf cut': 1.5, 'windswept': .8}}),
             (r'\b(curly|curled)\b', {HS: {'curly': 1.5}}), (r'\bsplit\b', {HS: {'twin tail': 1.5}}),
             (r'.', {HS: {'bob': .6, 'layered': .5, 'blunt cut': .4}})]
HAIR_SHAPE = {
    'ball': {HS: {'space buns': .8, 'curly': .6, 'bob': .5, 'pixie cut': .4}}, 'blob': {HS: {'messy bun': .8, 'curly': .6, 'wavy': .4}},
    'squiggle': {HS: {'braid': 1.4, 'straight': 1.0}, HL: {'very long': .6, 'long': .4}}, 'fish': {HS: {'wavy': 1.0, 'wet-look slick': .8, 'finger waves': .5, 'fishtail braid': 1.0, 'beach waves': .5}},
    'arms': {HS: {'ponytail': .4}}, 'upright': {HS: {'high ponytail': .3}}, 'legs': {HS: {'pixie cut': .4}},
    'quadruped': {HS: {'ponytail': .4, 'layered': .3}}, 'wings': {HS: {'feathered': 1.0, 'windswept': .6}},
    'tentacles': {HS: {'locs': .8, 'ringlet curls': .6, 'box braids': .8}}, 'heads': {HS: {'twin tail': 1.0, 'space buns': .6}},
    'humanoid': {HS: {'straight': .4, 'hime cut': .3, 'layered': .3}}, 'bug-wings': {HS: {'twin tail': .6, 'bob': .4, 'layered': .4}},
    'armor': {HS: {'blunt cut': .8, 'undercut': .6}},
}
HAIR_TYPE = {
    'fairy': {HS: {'ringlet curls': 1.0, 'twin tail': .6, 'crown braid': .5, 'curly': .3, 'afro puffs': .5}, HB: {'straight bangs': .4, 'curtain bangs': .3}},
    'psychic': {HS: {'hime cut': 1.0, 'chignon': .8, 'straight': .6}, HB: {'parted bangs': .5, 'straight bangs': .4}},
    'ghost': {HS: {'straight': .8, 'asymmetric cut': .4, 'hime cut': .4}, HB: {'long side bangs covering one eye': 1.4, 'asymmetric bangs': .8, 'long side bangs': .5}, HL: {'long': .4}},
    'dark': {HS: {'asymmetric cut': .8, 'side-shaved long hair': .6, 'wolf cut': .5, 'straight': .3, 'shaggy': .4}, HB: {'long side bangs covering one eye': .8, 'asymmetric bangs': .8, 'long side bangs': .5}},
    'dragon': {HS: {'high ponytail': 1.0, 'braid': .8, 'wolf cut': .6, 'side-shaved long hair': .5}, HL: {'long': .4}},
    'fighting': {HS: {'high ponytail': 1.2, 'top knot': 1.0, 'braid': .6, 'undercut': .6, 'cornrows': .6}, HB: {'none': .4, 'side-swept bangs': .3}},
    'steel': {HS: {'blunt cut': 1.0, 'asymmetric cut': .6, 'undercut': .5, 'wet-look slick': .4}, HB: {'straight bangs': .5}},
    'rock': {HS: {'blunt cut': .8, 'low bun': .6, 'undercut': .4}, HB: {'straight bangs': .4, 'none': .3}},
    'ground': {HS: {'low bun': .8, 'braid': .6, 'messy bun': .5, 'box braids': .4}, HB: {'side-swept bangs': .3}},
    'water': {HS: {'wavy': 1.0, 'finger waves': .5, 'straight': .4, 'wet-look slick': .3, 'beach waves': .6}, HB: {'curtain bangs': .4}},
    'ice': {HS: {'straight': .8, 'hime cut': .5, 'chignon': .5, 'blunt cut': .4}, HB: {'straight bangs': .5}},
    'fire': {HS: {'windswept': 1.2, 'wolf cut': .5, 'high ponytail': .5}, HB: {'side-swept bangs': .4, 'choppy bangs': .3}},
    'electric': {HS: {'windswept': .7, 'asymmetric cut': .6, 'side ponytail': .6, 'high ponytail': .4}, HB: {'choppy bangs': .5, 'asymmetric bangs': .4}},
    'grass': {HS: {'half-up': .8, 'crown braid': .5, 'messy bun': .5, 'braid': .4}, HB: {'curtain bangs': .4}},
    'bug': {HS: {'twin tail': .5, 'pixie cut': .5, 'layered': .4, 'bob': .3}, HB: {'straight bangs': .4}},
    'poison': {HS: {'wet-look slick': .6, 'side-shaved long hair': .6, 'undercut': .4, 'curly': .3}, HB: {'asymmetric bangs': .4}},
    'flying': {HS: {'feathered': .8, 'windswept': .6, 'layered': .5}, HB: {'side-swept bangs': .5}},
    'normal': {HS: {'ponytail': .6, 'layered': .5, 'half-up': .3, 'low bun': .3, 'afro': .3, 'shaggy': .3}, HB: {'curtain bangs': .3, 'side-swept bangs': .3}},
}

for _i, (_rx, _label, _tab, _body) in enumerate(HAIR_CUES):   # 새 머리 점수를 단서 표에 더한다(2026-11-12)
    if _label in BOLD_CUE: HAIR_CUES[_i] = (_rx, _label, {**_tab, HS: {**_tab.get(HS, {}), **BOLD_CUE[_label]}}, _body)
assert set(BOLD_CUE) <= {_c[1] for _c in HAIR_CUES}, '새 머리 단서 이름이 HAIR_CUES 에 없다'
for _t, _d in BOLD_TYPE.items(): HAIR_TYPE[_t] = {**HAIR_TYPE[_t], HS: {**HAIR_TYPE[_t].get(HS, {}), **_d}}
for _t, _d in BOLD_SHAPE.items(): HAIR_SHAPE[_t] = {**HAIR_SHAPE[_t], HS: {**HAIR_SHAPE[_t].get(HS, {}), **_d}}

# ── 가르마(2026-11-29) ──────────────────────────────────────────────────────────────
# 사용자 「머리길이, 가르마는 설계에서 안들어갔구나」 → 「둘 다 넣어주고 다른 공방도 같이 작업해줘」. pkm 은 길이 칸이 이미 있어 가르마만 더한다.
# 값은 생성기 parting 열쇠 그대로(넷 — 'swept back' 은 앞머리 swept-back fringe 와 같은 말이라 설계는 안 쓴다). 앞머리가 가르마를 드러낼 때만 있다:
# 앞머리 없음 · 얼굴을 감싸는 옆머리는 아무거나, 뒤로 넘긴 앞머리는 가운데 · 안 보임, 옆 · 긴 옆 · 한쪽 눈 · 비대칭 앞머리는 비낀 · 깊은 옆 가르마.
# 일자 · 베이비 · 삐침 · 시스루 · 커튼 · 가운데 가른 앞머리(parted bangs 는 이미 「가운데 가른」 이다)는 가르마를 가리거나 이미 말해 없다.
# 그림 없는 종(1안 · 2안)에만 — python3 tools/face-design.py parting. 그림 있는 종은 요청할 때 alt --card / parting --card(1안 잠금은 그대로).
PART = 'parting'
HAIR_ALL = HAIR_KEYS + [PART]   # 생성기 HAIR_KEYS(lib/prompt-spec.js)와 같다 — 가르마는 있을 때만 있는 칸
PARTS = ['center part', 'slight off-center part', 'deep side part', 'no visible part']
_SIDE = ['slight off-center part', 'deep side part']
PART_BANGS = {'none': PARTS, 'face-framing side locks': PARTS, 'swept-back fringe': ['center part', 'no visible part'],
              'side-swept bangs': _SIDE, 'long side bangs': _SIDE, 'long side bangs covering one eye': _SIDE, 'asymmetric bangs': _SIDE}
# 헤어스타일이 가르마를 좁힌다 — 넘긴 머리는 안 보임, 한쪽 민 머리는 깊은 옆, 둘로 묶는 머리는 가운데 쪽
PART_STYLE = {'slicked back': ['no visible part'], 'wet-look slick': ['no visible part'], 'pompadour': ['no visible part'], 'fauxhawk': ['no visible part'],
              'side-shaved long hair': ['deep side part'], 'undercut': ['deep side part', 'slight off-center part', 'no visible part']}
PART_STYLE['side-shaved braid'] = ['deep side part']   # 2026-11-29 core v11 — 한쪽 민 땋은 머리는 깊은 옆, 양쪽 반묶음 번은 둘로 묶는 머리
for _s in ('twin tail', 'twin braids', 'space buns', 'afro puffs', 'giant twin tails', 'lopsided twin tails', 'looped twin tails', 'animal-ear buns', 'buns with tails', 'triple ponytails', 'half-up buns'):
    PART_STYLE[_s] = ['center part', 'slight off-center part']
# 숱 · 결이 가르마를 덮는 머리(땋아 붙인 줄 · 아프로 · 구름 · 갈기 · 사방으로 뻗는 머리)는 가르마가 없다
PART_NONE = {'cornrows', 'afro', 'cloud hair', 'lion mane', 'wild flare', 'spiky hair', 'zigzag spikes', 'flame-tipped hair'}


def part_opts(h):
    """이 머리(헤어스타일 · 앞머리)에 맞는 가르마 — 없으면 [](가르마를 싣지 않는다)"""
    s, b = h.get(HS), h.get(HB)
    if not s or s in PART_NONE or b not in PART_BANGS: return []
    return [p for p in PART_BANGS[b] if p in PART_STYLE.get(s, PARTS)]


def part_pick(seed, h, cnt):
    """가르마 하나 — 종 이름 · 안 해시(seed) + 같은 앞머리에서 지금까지 쓴 수가 적은 쪽(고르게 — 앞머리마다 맞는 값이 달라 앞머리별로 센다).
    맞는 값이 없으면 ''. 고르면 cnt 에 센다"""
    ok = part_opts(h)
    if not ok: return ''
    p = min(ok, key=lambda p: (cnt.get((h.get(HB), p), 0) + h01(seed + '|' + p) * 2.0, p))
    part_count(cnt, h, p)
    return p


def part_count(cnt, h, p, d=1):
    cnt[(h.get(HB), p)] = cnt.get((h.get(HB), p), 0) + d


# 길이 글(2026-11-29) — 헤어스타일 낱말이나 괄호 풀이(HAIR_BOLD)가 길이를 말하는 머리는 길이 칸이 그 말과 맞아야 한다(「짧은 ··· 허리까지」 같은 반대말 없게).
# 우선 차례로 처음 걸린 말 — 매우 긴(무릎 · 바닥 · 허리) > 긴 > 짧은(보브 · 픽시). 걸리지 않는 머리는 「길이 없는 머리」 — 길이 칸이 정한다(HAIR_LEN 안에서)
LEN_WORDS = [(r'very long|\bknees?\b|\bfloor\b|\bwaist\b', ['very long']), (r'\blong\b', ['long', 'very long']), (r'\bshort\b|\bbob\b|\bpixie\b|\bcrop', ['very short', 'short'])]


def len_said(style, bold):
    """헤어스타일 글(낱말 + 괄호 풀이)이 말하는 길이들 — 말이 없으면 None(길이 없는 머리)"""
    t = (style + ' ' + (bold or {}).get(style, '')).lower()
    return next((ok for rx, ok in LEN_WORDS if re.search(rx, t)), None)



def spec():
    out = subprocess.run(['node', '-e', "global.window={};require('./lib/prompt-spec.js');const S=window.AtelierSpec;"
                          "process.stdout.write(JSON.stringify({keys:S.FACE_KEYS,defs:S.PARAM_DEFS.filter(d=>S.FACE_KEYS.includes(d.key))}))"],
                         cwd=ROOT, capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    opts = {d['key']: ([''] if d['key'] in OPTIONAL else []) + [o[0] for o in d['options'] if o[0] and o[0] != '__custom__'] for d in j['defs']}
    ko = {d['key']: {**{o[0]: o[1].split('— ', 1)[-1] for o in d['options']}, **({'': '없음'} if d['key'] in OPTIONAL else {})} for d in j['defs']}
    name = {d['key']: d['ko'] for d in j['defs']}
    return j['keys'], opts, ko, name


def hair_spec():
    """생성기 머리 항목 셋의 값·한글 이름, 여성 인물에 쓸 수 있는 헤어스타일, 길이가 고정되는 헤어스타일"""
    out = subprocess.run(['node', '-e', "global.window={};require('./lib/prompt-spec.js');const S=window.AtelierSpec;"
                          f"const K={json.dumps(HAIR_ALL)};"
                          "process.stdout.write(JSON.stringify({defs:S.PARAM_DEFS.filter(d=>K.includes(d.key)),only:S.ONLY,limits:S.HAIR_LENGTH_LIMITS,keys:S.HAIR_KEYS||null,bold:S.HAIR_BOLD||{},style:S.DEFAULT_STYLE,editions:S.DEFAULT_EDITIONS||[S.DEFAULT_STYLE]}))"],
                         cwd=ROOT, capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    by = {d['key']: d for d in j['defs']}
    opts = {k: [o[0] for o in by[k]['options'] if o[0] and o[0] != '__custom__'] for k in HAIR_ALL}
    ko = {k: {o[0]: o[1].split('— ', 1)[-1] for o in by[k]['options']} for k in HAIR_ALL}
    name = {k: by[k]['ko'] for k in HAIR_ALL}
    male = {k: {v for v, s in (j['only'].get(k) or {}).items() if s == 'male'} for k in HAIR_ALL}
    female = {k: [v for v in opts[k] if v not in male[k]] for k in HAIR_ALL}
    assert j['keys'] is None or j['keys'] == HAIR_ALL, ('HAIR_KEYS 가 생성기와 다르다', j['keys'])
    assert set(PARTS) <= set(female[PART]) and set(PART_BANGS) <= set(opts[HB]) and set(PART_STYLE) | PART_NONE <= set(female[HS]), '가르마 표가 생성기 값과 다르다'
    for s in HAIR_LEN:   # 길이를 말하는 헤어스타일 글과 길이 칸이 어긋나지 않게(2026-11-29)
        said = len_said(s, j['bold'])
        assert said is None or set(HAIR_LEN[s]) <= set(said), ('헤어스타일 글이 말하는 길이와 HAIR_LEN 이 다르다', s, HAIR_LEN[s], said)
    assert set(female[HS]) == set(HAIR_LEN), ('HAIR_LEN 이 여성 헤어스타일 전부를 덮지 않는다', set(female[HS]) ^ set(HAIR_LEN))
    assert set(sum(FAMILY.values(), [])) == set(HAIR_LEN) and set(ELAB) == set(HAIR_LEN)
    assert all(set(v) <= set(opts[HB]) for v in BANGS_OK.values()) and set(BANGS_BASE) == set(opts[HB])
    assert set(j['bold']) == set(BOLD_LEN), ('새 머리가 생성기(HAIR_BOLD)와 다르다', set(j['bold']) ^ set(BOLD_LEN))
    return {'opts': opts, 'ko': ko, 'name': name, 'male': male, 'female': female, 'limits': j['limits'], 'bold': j['bold'], 'style': j['style'], 'editions': j['editions']}


# ── 확정한 그림의 머리 — 그림 저장소의 기록(records)에서 읽는다(읽기만) ─────────────────────────
RECORD_DIRS = [os.path.join(ROOT, '..', d) for d in ('pkm-atelier-img/records', 'pkm-atelier-img/generation', 'pkm-atelier-img-2/records', 'pkm-atelier-img-3/records', 'pkm-atelier-img-4/records', 'pkm-atelier-img-5/records', 'pkm-atelier-img-6/records')]
RECORD_SKIP = re.compile(r'reject|before|initial|attempt|not-selected|original|previous|retry|repair|kept-|targeted|revised|framing', re.I)
CANON_LEN = {'pixie cut': 'short', 'bob': 'short', 'side-shaved long hair': 'long', 'buzz cut': 'very short', 'crew cut': 'very short'}
FAM_EXTRA = {'swept back': 'sleek', 'side part': 'crop', 'mullet': 'layer', 'buzz cut': 'crop', 'crew cut': 'crop', 'fade': 'crop', 'man bun': 'bun'}


def record_dirs():
    env = os.environ.get('PKM_RECORDS')
    dirs = env.split(os.pathsep) if env else RECORD_DIRS
    return [os.path.abspath(d) for d in dirs if os.path.isdir(d)]


def working_cards():
    """살아 있는(24시간 안) 일상컷 예약의 카드 이름 — 그 세션이 이미 이 표의 HAIR 줄로 ①을 만들었을 수 있다"""
    out = set()
    d = os.path.join(ROOT, '..', 'pkm-atelier-img-2', 'records', 'casual-reservations')
    now = datetime.datetime.now(datetime.timezone.utc)
    for f in (sorted(os.listdir(d)) if os.path.isdir(d) else []):
        try:
            j = json.load(open(os.path.join(d, f), encoding='utf-8'))
        except (ValueError, OSError):
            continue
        for c in j.get('characters') or []:
            try:
                t = datetime.datetime.fromisoformat(c.get('at') or j.get('at'))
            except (TypeError, ValueError):
                continue
            if (now - t).total_seconds() < 24 * 3600 and c.get('card'): out.add(c['card'])
    return out


def light_registered(img, style=None):
    """경장 ①이 등록된 종. style 을 주면 그 화풍(들)만 — 1안 잠금(머리 hair_locked · build 얼굴 · spread 체형 · 피부)은 기본 화풍의 판(lib/prompt-spec.js DEFAULT_EDITIONS) 그림을 센다
    (2026-11-12 사용자 「그림있는건 지금 기본화풍 기준으로」 — 옛 화풍 그림만 있는 종은 새 머리로 다시 고른다. 2026-11-29 기본 화풍 2판 — 옛 판(anime_25d_gloss) ① 도 1안을 그대로 잠근다)"""
    want = None if style is None else {style} if isinstance(style, str) else set(style)
    return {n for n, v in img.items() if any('light' in (b.get('byForm') or {}) for k, b in (v.get('byStyle') or {}).items() if want is None or k in want)}


def drawn_new(img, H):
    """그린 종 — 새 판 기본 화풍(lib/prompt-spec.js DEFAULT_STYLE)에 그림이 한 장이라도 있는 종(2026-11-29 다시 그리기 — 사용자 「2안을 추가 했으니 1안은 그대로 두고, 2안만 설계쪽에 추가하는걸로 하자」).
    2안 · 2안 가르마 같은 설계 도구는 이 종만 손대지 않는다(--card 로 부르면 2안만). 옛 판 그림만 있는 종은 2안을 새로 받는다 — 1안은 그 그림 그대로(1안은 data/img.json 에 그림이 있으면 잠근다)"""
    return {n for n, v in img.items() if (v.get('byStyle') or {}).get(H['style'])}


def read_records(dirs):
    """카드 이름 → 경장 ① 새 인물 기록들 [(종류, 경로, {항목: 원래 값}, HAIR 줄 있음)]. 종류 ui = 화면 저장값, prompt = 제출한 프롬프트"""
    found = {}
    # 칸 꼴(2026-11-11 — lib/prompt-anthro.js toSections)도 읽는다: 머리말 「Input: text only」 · 「Source: …」, 3칸 머리 「3. ARMOR — LIGHT」, 2칸의 「Hair: …」 줄.
    # 고른 머리 값(hairstyle: … 줄)은 두 꼴에서 같은 줄이다
    def from_prompt(t, path):
        if not re.match(r'(?:INPUT|Input): text only', t) or not ('FORM — LIGHT' in t or re.search(r'^\d\. [A-Z][A-Z ]* — LIGHT$', t, re.M)): return
        m = re.search(r'(?:SOURCE|Source): [^\n]*?\(([^)\n]+)\)', t)
        if not m: return
        vals = {}
        for k in HAIR_KEYS:
            mm = re.search(r'^' + re.escape(k) + r': (.+?)(?: — |$)', t, re.M)
            if mm: vals[k] = mm.group(1).strip()
        found.setdefault(m.group(1), []).append(('prompt', path, vals, '\n\nHAIR: ' in t or re.search(r'^Hair: ', t, re.M) is not None))
    def walk(o, path):
        if isinstance(o, dict):
            st = o.get('storage')
            if isinstance(st, dict) and isinstance(st.get('cards'), dict):
                c = st['cards'].get(st.get('last'))
                if isinstance(c, dict) and c.get('form') == 'light' and c.get('identityMode') == 'create' and c.get('mode', 'action') == 'action':
                    p = c.get('params') if isinstance(c.get('params'), dict) else {}
                    found.setdefault(st['last'], []).append(('ui', path, {k: p[k] for k in HAIR_KEYS if isinstance(p.get(k), str) and p[k]}, False))
            for v in o.values(): walk(v, path)
        elif isinstance(o, list):
            for v in o: walk(v, path)
        elif isinstance(o, str) and re.match(r'(?:INPUT|Input): text only', o): from_prompt(o, path)
    for d in dirs:
        for dp, dn, fn in os.walk(d):
            dn.sort()
            for f in sorted(fn):
                p = os.path.join(dp, f)
                if RECORD_SKIP.search(os.path.relpath(p, d)): continue
                rel = os.path.relpath(p, os.path.join(ROOT, '..'))
                try:
                    if f.endswith('.txt'): from_prompt(open(p, encoding='utf-8', errors='replace').read(), rel)
                    elif f.endswith('.json'): walk(json.load(open(p, encoding='utf-8')), rel)
                except (ValueError, OSError):
                    continue
    return found


def norm_hair(raw, H):
    """기록에 적힌 값 → 생성기 열쇠. 직접 쓴 말(short bob·long wavy)도 가까운 열쇠로. 못 읽으면 그 항목은 비운다"""
    out = {}
    s = (raw.get(HS) or '').strip().lower()
    if s:
        m = re.match(r'(very short|very long|short|medium|long|sleek)\s+(.+)$', s)
        st, ln = (m.group(2), m.group(1)) if m and s not in H['opts'][HS] else (s, None)
        st = {'shag': 'shaggy'}.get(st, st)
        if st not in H['opts'][HS]:
            st = 'bob' if 'bob' in st else 'ponytail' if st.endswith('ponytail') else None
        if st: out[HS] = st
        if ln in LENGTHS and not raw.get(HL): out[HL] = ln
    L = (raw.get(HL) or '').strip()
    if L in H['opts'][HL]: out[HL] = L
    elif L and out.get(HS) in CANON_LEN and H['limits'].get(out[HS], ['', ''])[1] == L: out[HL] = CANON_LEN[out[HS]]
    b = (raw.get(HB) or '').strip()
    if b in H['opts'][HB]: out[HB] = b
    return out


def pick_record(ev):
    """한 종의 기록 가운데 정본 하나 — 화면 저장값(ui)이 프롬프트보다, light-ui.json·light.txt 가 다른 이름보다 먼저"""
    main = ('light-ui.json', 'light.txt', 'light-prompt.txt', 'light.json')
    return sorted(ev, key=lambda e: (e[0] != 'ui', os.path.basename(e[1]) not in main, e[1]))[0]


def pick_for(ev, f):
    """잠글 때 적어 둔 기록(hair_record.path)을 먼저 — 같은 파일, 다음 같은 폴더, 없으면 pick_record(2026-11-26: 한 종에 옛 화풍 기록(10월)과 지금 정본 기록이 같이 있어 이름 순 첫 기록이 옛 것이었다)"""
    p = ((f or {}).get('hair_record') or {}).get('path') or ''
    same = [e for e in ev if p and e[1] == p] or [e for e in ev if p and os.path.dirname(e[1]) == os.path.dirname(p)]
    return pick_record(same or ev)


IMG_KINDS = ('image', 'image_checked')   # 정본 그림을 보고 읽었거나(그림 = 이 값) 그림으로 확인한(표 = 그림) 잠금 — 기록보다 먼저(2026-11-26)


def hair_score(card, rec, depth, final, H):
    sc = {k: {o: 0.0 for o in H['opts'][k]} for k in HAIR_KEYS}
    for b, w in BANGS_BASE.items(): sc[HB][b] += w
    for st in BOLD_LEN:   # 과장된 2D 머리 쪽으로 기울인다(2026-11-12 — 남은 종의 약 60%)
        if st in sc[HS]: sc[HS][st] += BOLD_BONUS
    for L, w in LEN_BASE.items(): sc[HL][L] += w
    why = {k: {o: [] for o in H['opts'][k]} for k in HAIR_KEYS}
    def add(tab, label, mul=1.0):
        for k, d in tab.items():
            for o, w in d.items():
                if o in sc[k]:
                    sc[k][o] += w * mul
                    if w * mul >= .6 and label not in why[k][o]: why[k][o].append(label)
    hits = {}
    for f in (rec or {}).get('features', []):
        part = f.get('part', '').lower()
        text = (part + ' ' + f.get('detail', '')).lower()
        quote = '‘' + f.get('detail', '') + '’'
        if part == 'hair':
            for rx, tab in HAIR_PART:
                if re.search(rx, text): add(tab, quote + '(원작의 머리칼)', 1.4)
            continue
        for i, (rx, label, tab, body) in enumerate(HAIR_CUES):
            if body and part not in BODY_PARTS: continue
            if not re.search(rx, text): continue
            hits[i] = hits.get(i, 0) + 1
            if hits[i] > 2: continue
            add(tab, quote)
    shape = (rec or {}).get('shape') or card.get('shape')
    if shape in HAIR_SHAPE: add(HAIR_SHAPE[shape], '몸 형태 ' + shape)
    for t in [card.get('element'), card.get('element2')]:
        if t in HAIR_TYPE: add(HAIR_TYPE[t], TYPE_KO.get(t, t) + ' 타입')
    hm = card.get('h') or 0
    if 0 < hm <= .5: add({HS: {'pixie cut': .8, 'bob': .8, 'twin tail': .5, 'space buns': .5}, HL: {'short': .9, 'very short': .4}}, f'키 {hm:g}m')
    elif hm <= .9: add({HL: {'short': .3, 'medium': .5}}, f'키 {hm:g}m')
    elif hm < 1.6: add({HL: {'medium': .3, 'long': .4}}, f'키 {hm:g}m')
    elif hm < 2.5: add({HL: {'long': .6, 'very long': .2}}, f'키 {hm:g}m')
    else: add({HL: {'very long': .8, 'long': .4}, HS: {'straight': .4, 'braid': .4}}, f'키 {hm:g}m')
    if depth == 0 and not final: add({HL: {'short': .3, 'medium': .3}}, '진화 전 단계')
    if depth >= 1 and final: add({HL: {'long': .4, 'very long': .3}}, '최종 진화')
    egg = card.get('egg') or []
    if 'no-eggs' in egg and not card.get('from') and not card.get('to'):
        add({HS: {'chignon': .6, 'crown braid': .5, 'hime cut': .4, 'ringlet curls': .4, 'floor-length hair': .6, 'drill curls': .4}, HL: {'very long': .4}}, '전설·환상')
    elif 'no-eggs' in egg and card.get('to'):
        add({HS: {'pixie cut': .5, 'space buns': .5, 'twin tail': .4, 'animal-ear buns': .6, 'looped twin tails': .5, 'flared bob': .4}}, '아기 단계')
    return sc, why


def hair_fam(s):
    return FAM_OF.get(s) or FAM_EXTRA.get(s)


def hair_edge_ok(p, c):
    """진화 한 걸음(p → c)에서 머리가 이어지나 — 같은 묶음에서 길이가 줄지 않거나, 이어지는 묶음으로 더 공들인 쪽"""
    a, b = p.get(HS), c.get(HS)
    if not a or not b: return True
    la, lb = p.get(HL), c.get(HL)
    longer = not la or not lb or LENGTHS.index(lb) >= LENGTHS.index(la)
    fa, fb = hair_fam(a), hair_fam(b)
    if fa == fb: return longer
    return fb in GROW.get(fa, set()) and ELAB.get(b, 1) >= ELAB.get(a, 1) and longer


def hair_triple(v):
    return tuple(v.get(k) for k in HAIR_KEYS)


def hair_caps(n):
    return {'all': int(HAIR_CAP * n), 'bob': int(BOB_CAP * n)}


def design_hair(cards, app, img, old, roots, H):
    """1,025종 머리. 확정한 ①이 있는 종은 기록값으로 잠그고, 나머지를 도감 번호 차례로 고른다"""
    n = len(cards)
    by = {c['name']: c for c in cards}
    caps = hair_caps(n)
    styles = H['female'][HS]
    def depth(c):
        d, cur, seen = 0, c, set()
        while cur.get('from') in by and cur['name'] not in seen:
            seen.add(cur['name']); cur = by[cur['from']]; d += 1
        return d
    reg = light_registered(img, H['editions'])
    dirs = record_dirs()
    found = read_records(dirs) if dirs else {}
    if not dirs: print('[머리] 그림 저장소 기록이 없다 — 잠금은 json 의 이전 값을 쓴다')
    out, locked = {}, {}
    for c in cards:
        if c['name'] not in reg: continue
        prev = (old.get(str(c['no'])) or {})
        if dirs:
            ev = found.get(c['name'], [])
            if ev:
                kind, path, raw, line = pick_for(ev, prev)
                vals = norm_hair(raw, H)
                if any(e[3] for e in ev) and prev.get('hair'):   # HAIR 줄로 확정한 값은 잠근 뒤 다시 build 해도 보존한다
                    vals = {**{k: v for k, v in prev['hair'].items() if k in HAIR_ALL}, **vals}   # 가르마(2026-11-29)도 — 그 HAIR 줄로 그렸다
                rec = {'path': path, 'kind': kind, 'raw': raw}
                # 정본 그림을 보고 읽어 둔 값(hair_record.kind image, 2026-11-26)은 기록보다 먼저 지킨다 — 기록에 머리가 없었거나(사용자 「포켓몬 우리 머리 못 읽는 것도 고쳐줘」),
                # GPT 설계를 골라 기록의 우리 지시문 HAIR 줄이 그림과 다르다(「새로 등록된거는 아마 내가 gpt 설계 이미지를 고른거 같은데」)
                if prev.get('hair_locked') and (prev.get('hair_record') or {}).get('kind') in IMG_KINDS:
                    vals, rec = prev.get('hair') or {}, prev['hair_record']
            elif prev.get('hair_locked'):   # 기록이 이 자리에 받아 둔 저장소에 없다(예: pkm-atelier-img-4) — 앞서 잠근 값을 지킨다
                vals, rec = prev.get('hair') or {}, prev.get('hair_record')
                if rec and os.path.isdir(os.path.join(ROOT, '..', rec['path'].split('/')[0])) and not os.path.exists(os.path.join(ROOT, '..', rec['path'])):
                    rec = None   # 저장소는 있는데 기록 파일이 지워졌다(옛 generation/) — 가리킬 기록이 없다
            else:
                vals, rec = {}, None
        else:
            vals, rec = (prev.get('hair') or {}, prev.get('hair_record')) if prev.get('hair_locked') else ({}, None)
        locked[c['name']] = (vals, rec)
    cnt, bcnt, lcnt = {}, {}, {}
    def put(name, v):
        out[name] = v
        if v.get(HS): cnt[v[HS]] = cnt.get(v[HS], 0) + 1
        if v.get(HL): lcnt[v[HL]] = lcnt.get(v[HL], 0) + 1
        if v.get(HB): bcnt[v[HB]] = bcnt.get(v[HB], 0) + 1
    # 그림을 보고 읽은 머리(hair_record.kind image, 2026-11-26)는 표가 고른 머리로 세지 않는다 — 상한 · 계열 잇기는 전처럼(그때는 빈 머리였다), 값만 표에 남긴다
    img_read = {nm for nm, (v, rec) in locked.items() if (rec or {}).get('kind') == 'image'}
    for name, (v, _) in locked.items(): put(name, {} if name in img_read else v)
    cap = {s: max(caps['bob' if s == 'bob' else 'all'], cnt.get(s, 0)) for s in H['opts'][HS]}
    target_s, target_l, target_b = n / len(styles), n / len(LENGTHS), n / len(H['opts'][HB])
    kids = {}
    for c in cards:
        if c.get('from') in by: kids.setdefault(c['from'], []).append(c['name'])
    order = sorted(cards, key=lambda c: c['no'])
    no_of = {c['name']: c['no'] for c in cards}
    at = {c['no']: c['name'] for c in cards}
    line_of = {}
    for c in cards: line_of.setdefault(roots[c['name']], []).append(c['name'])
    res = {}
    scores = {c['name']: hair_score(c, app.get(str(c['no'])), depth(c), not c.get('to'), H) for c in order if c['name'] not in locked}
    cur = {c['name']: (out.get(c['name']) or (old.get(str(c['no'])) or {}).get('hair') or {}) for c in order}
    def fits(nm, st):
        """지금 계열(부모·자식)의 머리와 이어지는 길이가 하나라도 있나"""
        c = by[nm]
        par = [cur[c['from']]] if c.get('from') in cur and cur[c['from']].get(HS) else []
        ch = [cur[k] for k in kids.get(nm, []) if cur.get(k, {}).get(HS)]
        return any(all(hair_edge_ok(pp, {HS: st, HL: L}) for pp in par) and all(hair_edge_ok({HS: st, HL: L}, k) for k in ch) for L in HAIR_LEN[st])
    have = {}
    for nm, v in cur.items():
        if v.get(HS): have[v[HS]] = have.get(v[HS], 0) + 1
    fill, taken = set(), working_cards()   # 다른 세션이 지금 만드는 종(살아 있는 일상컷 예약)은 바꾸지 않는다
    for st in sorted((x for x in styles if have.get(x, 0) < FILL_MIN), key=lambda x: (have.get(x, 0), x)):
        best = sorted(((v[0][HS][st], -no_of[nm], nm) for nm, v in scores.items()
                       if v[0][HS][st] >= FILL_SCORE and nm not in taken and fits(nm, st)), reverse=True)
        for _, _, nm in best[:FILL_MIN - have.get(st, 0)]:
            fill.add((nm, st)); taken.add(nm)
    for c in order:
        name, no = c['name'], c['no']
        if name in locked: continue
        sc, why = scores[name]
        prev = old.get(str(no)) or {}
        if prev.get('hair') and not prev.get('hair_locked') and not FRESH_HAIR:
            for k, v in prev['hair'].items():
                if k in sc and v in sc[k]: sc[k][v] += 2.5
        mates = [m for m in line_of[roots[name]] if m != name and m in out]
        rel = [out[m] for m in ([c['from']] if c.get('from') in out else [])], [out[k] for k in kids.get(name, []) if k in out]
        near = [out[at[j]] for j in range(no - 4, no + 5) if j != no and j in at and at[j] in out and roots[at[j]] != roots[name]]
        adj = [out[at[j]] for j in (no - 1, no + 1) if j in at and at[j] in out and roots[at[j]] != roots[name]]
        fams = {hair_fam(out[m].get(HS)) for m in mates if out[m].get(HS)}
        pb = [p.get(HB) for p in rel[0] if p.get(HB)]
        cands = []
        for s in styles:
            for L in HAIR_LEN[s]:
                for b in BANGS_OK.get(s, H['opts'][HB]):
                    raw = sc[HS][s] + sc[HL][L] + sc[HB][b]
                    v = raw - H_BAL * cnt.get(s, 0) / target_s - L_BAL * lcnt.get(L, 0) / target_l - B_BAL * bcnt.get(b, 0) / target_b
                    v -= NEAR_PEN * sum(1 for x in near if x.get(HS) == s)
                    if FAM_OF[s] in fams: v += .8
                    if (name, s) in fill: v += FILL_PULL
                    if b in pb: v += .5
                    cands.append((v, raw, {HS: s, HL: L, HB: b}))
        def fails(t):
            bad = []
            if cnt.get(t[HS], 0) >= cap[t[HS]]: bad.append('cap')
            if not all(hair_edge_ok(p, t) for p in rel[0]) or not all(hair_edge_ok(t, k) for k in rel[1]): bad.append('edge')
            if any(hair_triple(out[m]) == hair_triple(t) for m in mates): bad.append('same')
            if any(x.get(HS) == t[HS] for x in adj): bad.append('adj')
            return bad
        cands.sort(key=lambda x: (-x[0], hair_triple(x[2])))
        top = max(enumerate(cands), key=lambda e: (e[1][1], -e[0]))[1][2]
        chosen, relaxed = None, []
        for allow in ([], ['adj'], ['adj', 'same'], ['adj', 'same', 'edge']):
            for v, raw, t in cands:
                if not [f for f in fails(t) if f not in allow]: chosen = t; break
            if chosen: relaxed = allow; break
        assert chosen, name
        put(name, chosen)
        cues = []
        for k in HAIR_KEYS:
            for lab in why[k][chosen[k]][:1]: cues.append(f"{lab} → {H['name'][k]} {H['ko'][k][chosen[k]]}")
        note = []
        if chosen[HS] != top[HS]:
            reason = fails(top)
            what = {'cap': f'헤어스타일 상한({int(HAIR_CAP * 100)}%·보브 {int(BOB_CAP * 100)}%)에 닿아', 'edge': '진화 계열의 머리 잇기 규칙에 맞추려고',
                    'same': '같은 계열 종과 머리가 똑같아', 'adj': '도감 바로 옆 다른 계열과 헤어스타일이 겹쳐'}
            note.append((what[reason[0]] if reason else '많이 쓴 헤어스타일이라 고르게 나누려고') +
                        f" {H['ko'][HS][top[HS]]} → {H['ko'][HS][chosen[HS]]}")
        if not note and prev.get('hair') == chosen and not prev.get('hair_locked') and not FRESH_HAIR:   # 다시 돌려 같은 머리면 앞서 적은 조정을 남긴다
            old_note = (prev.get('adjusted') or '').split(HAIR_ADJ, 1)
            if len(old_note) == 2: note.append(old_note[1])
        if relaxed: note.append('풀 수 없어 ' + '·'.join({'adj': '옆 번호 다름', 'same': '계열 안 다름', 'edge': '계열 잇기'}[r] for r in relaxed) + ' 규칙을 늦춤')
        labels = []
        for k in (HS, HL, HB):
            for l in why[k][chosen[k]]:
                if l not in labels: labels.append(l)
        reasons = [l for l in labels if l.startswith('‘')][:2] + [l for l in labels if not l.startswith('‘')][:1]
        res[name] = {'cues': cues[:4], 'adjusted': ' '.join(note),
                     'why': ('·'.join(reasons) + '에서 ' if reasons else '원작 단서가 적어 분포가 빈 쪽에서 ') +
                            f"{H['ko'][HS][chosen[HS]]}{'' if FAM_KO[FAM_OF[chosen[HS]]] in H['ko'][HS][chosen[HS]] else '(' + FAM_KO[FAM_OF[chosen[HS]]] + ')'} · {H['ko'][HL][chosen[HL]]} · {H['ko'][HB][chosen[HB]]}"
                            + (f" — {by[c['from']]['name'] if c.get('from') in by else ''}에서 이어 {'같은 묶음' if c.get('from') in out and hair_fam(out[c['from']].get(HS)) == FAM_OF[chosen[HS]] else '더 공들인 묶음'}" if c.get('from') in out and out[c['from']].get(HS) else '')}
    for name, (v, rec) in locked.items():
        if rec and v:
            why = f"확정한 ① 그림의 기록값({rec['path']})을 그대로 따른다 — 표가 그림과 어긋나지 않게 잠금"
        elif rec:
            why = f"확정한 ① 그림이 정본 — 기록({rec['path']})에 머리 선택이 없어(모델 기본) 표가 정하지 않는다"
        else:
            why = '확정한 ① 그림이 정본 — 머리 기록을 찾지 못해 표가 정하지 않는다'
        res[name] = {'cues': [], 'adjusted': '', 'why': why, 'record': rec}
    for nm in img_read: out[nm] = locked[nm][0]
    return out, res, locked


def hair_items(hair, limits, bold=None):
    """생성기 HAIR 줄(lib/prompt-anthro.js hairItems)과 같은 낱말 — 문서에 그대로 보인다. 과장된 2D 머리는 괄호 풀이가 붙는다"""
    s, L, b = hair.get(HS), hair.get(HL), hair.get(HB)
    parts = []
    if s: parts.append((L + ' ' if L and s not in limits else '') + s + (f' ({bold[s]})' if bold and s in bold else ''))
    elif L: parts.append(L + ' hair')
    if b: parts.append('no bangs' if b == 'none' else b)
    p = hair.get(PART)   # 가르마(2026-11-29) — 앞머리 뒤, 「a … part」(안 보임은 관사 없이)
    if p: parts.append(p if p.startswith('no ') else 'a ' + p)
    return parts


def hair_line(hair, limits, bold=None):
    p = hair_items(hair, limits, bold)
    return 'HAIR: ' + ', '.join(p) + '.' if p else ''


def part_bad(name, h, undrawn, H, tag=''):
    """가르마 · 길이 글 규칙(2026-11-29) — 값은 생성기 열쇠(설계가 쓰는 넷) · 앞머리가 가르마를 드러낼 때만 · 헤어스타일에 맞게,
    그림 없는 종은 맞는 가르마가 있으면 꼭 있다 · 길이를 말하는 헤어스타일 글과 길이 칸이 맞는다"""
    bad, p = [], h.get(PART)
    if p is not None and p not in PARTS: bad.append(f"{name}{tag} 가르마 {p} 는 설계가 쓰는 값이 아니다")
    elif p and p not in part_opts(h): bad.append(f"{name}{tag} 가르마 {p} 가 {h.get(HS)} · {h.get(HB)} 와 맞지 않는다(앞머리가 가르마를 가리거나 이미 말한다)")
    elif not p and undrawn and part_opts(h): bad.append(f"{name}{tag} 가르마 없음 — python3 tools/face-design.py parting")
    said = len_said(h.get(HS) or '', H.get('bold'))
    if said and h.get(HL) and h[HL] not in said: bad.append(f"{name}{tag} {h[HS]} 글이 말하는 길이({'/'.join(said)})와 길이 {h[HL]} 가 다르다")
    return bad


def parting(names=None, redo=False):
    """가르마 — 앞머리가 가르마를 드러낼 때만(part_opts), 종 이름 · 안 해시와 쓴 수로 고르게. 이미 있는 가르마는 그대로(--redo 면 다시).
    1안 머리는 그림 없는 종(data/img.json 에 없는 종)만 — 그림이 있는 종(어느 판이든)의 1안은 그대로(2026-11-29 「1안은 그대로 두고」), 잠근 1안 머리(hair_locked)도.
    2안(alt) 머리는 그린 종(drawn_new — 새 판 기본 화풍에 그림이 있는 종)이 아닌 종 전부 — 옛 판 그림만 있는 종도 2안만 받는다. --card <이름> 이면 그 종만(그린 종도 2안만)"""
    H = hair_spec()
    cards, app, img = load_inputs()
    data = json.load(open(DATA)); faces = data['faces']
    by = {c['name']: c for c in cards}
    drawn = drawn_new(img, H)
    want = [by[n] for n in names] if names else [c for c in sorted(cards, key=lambda c: c['no']) if c['name'] not in drawn]
    cnt = {}
    def each(f, named=True):
        if not f.get('hair_locked') and f['name'] not in img: yield 1, f.get('hair') or {}
        if f.get('alt') and f['alt'].get('hair') and (named or f['name'] not in drawn): yield 2, f['alt']['hair']
    for f in faces.values():   # 쓴 수는 지금 있는 가르마 전부(잠근 1안 · 그린 종 몫 빼고 — 전과 같이 고를 몫만)
        for _, h in ([(1, f.get('hair') or {})] if not f.get('hair_locked') else []) + ([(2, f['alt']['hair'])] if f.get('alt') and f['alt'].get('hair') else []):
            if h.get(PART): part_count(cnt, h, h[PART])
    made, kept = {1: 0, 2: 0}, 0
    for c in want:
        f = faces[str(c['no'])]
        for v, h in each(f, bool(names)):
            if not h.get(HS): continue
            if h.get(PART) and not redo and h[PART] in part_opts(h): kept += 1; continue
            if h.get(PART): part_count(cnt, h, h.pop(PART), -1)
            p = part_pick(c['name'] + '|' + ALT_WORLD + '|' + str(v) + '|parting', h, cnt)
            if p: h[PART] = p; made[v] += 1
    data['note'] = DATA_NOTE
    data.setdefault('rules', {}).setdefault('hair', {})['parting'] = part_rules()
    with open(DATA, 'w', encoding='utf-8') as fh:   # build 와 같은 꼴
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    print(f'[가르마] 1안 {made[1]} · 2안 {made[2]} · 그대로 {kept} · 쓴 수 ' + ' · '.join(f'{p} {sum(n for (b, q), n in cnt.items() if q == p)}' for p in PARTS))


DATA_NOTE = 'tools/face-design.py 가 만든다. 값은 생성기 얼굴 항목(lib/prompt-spec.js)의 열쇠 그대로이고, 새 인물(경장 ①)에만 FACE 줄로 실린다. 손으로 고치면 build 를 다시 돌려 겹침 검사를 받는다. faces: 번호 → {name,en,line,how,registered,face:{얼굴 항목: 값},why,cues,adjusted,hair:{hairstyle,hair length,bangs,parting?},hair_locked,hair_why,hair_cues,hair_record?}. hair 는 생성기 머리 항목 열쇠 그대로이고 FACE 뒤 HAIR 줄로 실린다. impression {vibe, eyes, cues}(2026-11-09) 는 HAIR 뒤 IMPRESSION 줄 — 낱말은 lib/prompt-spec.js IMPRESSION_VIBES. age(2026-12-06 — 그 전엔 impression.age early · mid)는 lib/prompt-spec.js FACE_DESIGN.age 의 열쇠(nineteen · baby_faced · early_20s · mid_20s · late_20s — 삼국 · 원소 · 도시 공방과 같은 열쇠 · 같은 글)로 IMPRESSION 줄 바로 앞 AGE 줄 — 모든 종을 어린 차례(옛 나이 · 진화 단계 · 번호 해시)로 19세 20% · 동안 20% · 20대 초반 25% · 중반 20% · 후반 15%(tools/face-design.py age), 2안은 1안 나이를 쓴다(alt.age 가 있으면 그 값). hair_locked 는 기본 화풍의 판(lib/prompt-spec.js DEFAULT_EDITIONS — 옛 판 anime_25d_gloss · 새 판 DEFAULT_STYLE, 2026-11-29) 경장 ①이 등록된 종 — 그림 저장소 기록의 값(없으면 빈 hair)을 따른다. 과장된 2D 머리(HAIR_BOLD)는 HAIR 줄에 괄호 풀이가 붙는다. parting(2026-11-29)은 앞머리가 가르마를 드러낼 때만(rules.hair.parting) 그림 없는 종의 1안 · 2안(alt.hair)에 — HAIR 줄 앞머리 뒤. alt · pick 은 우리 2안 · 고른 안(tools/face-design.py alt · pick) — 2안은 새 판 기본 화풍(DEFAULT_STYLE)에 그림이 없는 종 전부(옛 판 그림만 있는 종도, 2026-11-29 다시 그리기). 그림이 있는 종(어느 판이든)의 1안은 그대로. outfit_detail(2026-11-29 세계컷 확장)은 의상 디테일 {부위: 부품 열쇠} 둘 — 부위 · 열쇠는 data/concept-mecha.json parts(detail.parts), 1안은 그림 없는 종만 · 2안(alt.outfit_detail)은 전부, 지시문엔 실루엣 줄 뒤 Costume details 줄(tools/face-design.py detail · alt). alt.palette(2026-12-07)는 2안 갑옷색 짜임 {family, lead, rest, metal, accent, why} — 계열(메인 hue) 안 shade · 나머지 색 · 금속 · 덧색(lib/prompt-spec.js PALETTE_ALT), 2안 PALETTE(Colours) 줄을 lib/prompt-anthro.js paletteAlt 가 짓는다 · 1안엔 없다 · 그린 종은 건너뛴다(tools/face-design.py palette — alt 뒤에). chest · alt.chest(2026-12-09)는 세계컷 가슴 재단 underboob · sideboob(비면 cleavage — lib/prompt-spec.js CHEST) — 메카 노출 줄의 가슴 창이 열린 종의 그림 없는 설계만, 노출 줄의 cleavage 마디를 바꾼다(lib/prompt-anthro.js chestCut · tools/face-design.py chest).'


def hair_rules():
    """설계표 rules.hair — 검사(tests/face-design.cjs)가 읽는 머리 규칙(build · v11 · detail 이 쓴다)"""
    return {'keys': HAIR_KEYS, 'cap': HAIR_CAP, 'bobCap': BOB_CAP, 'lengths': LENGTHS, 'length': HAIR_LEN, 'bangs': BANGS_OK,
            'family': FAMILY, 'familyLocked': FAM_EXTRA, 'grow': {k: sorted(v) for k, v in GROW.items()}, 'elab': ELAB, 'parting': part_rules()}


def part_rules():
    return {'values': PARTS, 'bangs': PART_BANGS, 'style': PART_STYLE, 'none': sorted(PART_NONE)}


def check_hair(faces, cards, img, H, quiet=False):
    bad = []
    n = len(cards)
    caps = hair_caps(n)
    roots = lines_of(cards)
    by = {c['name']: c for c in cards}
    reg = light_registered(img, H['editions'])
    cnt, lcnt = {}, {}
    for c in cards:
        f = faces.get(str(c['no'])) or {}
        h = f.get('hair')
        if not isinstance(h, dict): bad.append(f"{c['name']} 머리 없음"); continue
        # 잠금은 경장 ①이 등록된 종에만. 등록됐는데 안 잠긴 종은 이 표의 HAIR 줄로 만든 그림이라 표 = 그림이다(build 가 기록을 읽어 잠근다)
        if f.get('hair_locked') and c['name'] not in reg: bad.append(f"{c['name']} 경장 ①이 등록되지 않았는데 hair_locked")
        if not f.get('hair_why'): bad.append(f"{c['name']} hair_why 없음")
        for k, v in h.items():
            if k not in HAIR_ALL or v not in H['opts'][k]: bad.append(f"{c['name']} 머리 {k}={v} 는 생성기에 없는 값")
        img_read = f.get('hair_locked') and (f.get('hair_record') or {}).get('kind') == 'image'   # 그림을 보고 읽은 머리 — 상한 · 계열 잇기에 세지 않는다(2026-11-26)
        if h.get(HS) and not img_read:
            cnt[h[HS]] = cnt.get(h[HS], 0) + 1
            if f.get('hair_locked'): lcnt[h[HS]] = lcnt.get(h[HS], 0) + 1
        if f.get('hair_locked'): continue
        if set(h) - {PART} != set(HAIR_KEYS): bad.append(f"{c['name']} 머리 항목 셋이 다 없다"); continue
        if any(h[k] in H['male'][k] for k in HAIR_KEYS): bad.append(f"{c['name']} 남성 전용 머리 {h}")
        if h[HL] not in HAIR_LEN.get(h[HS], []): bad.append(f"{c['name']} {h[HS]} 에 맞지 않는 길이 {h[HL]}")
        if h[HB] not in BANGS_OK.get(h[HS], H['opts'][HB]): bad.append(f"{c['name']} {h[HS]} 에 맞지 않는 앞머리 {h[HB]}")
        bad += part_bad(c['name'], h, c['name'] not in img, H)
    for s, k in cnt.items():
        cap = caps['bob' if s == 'bob' else 'all']
        if k > max(cap, lcnt.get(s, 0)): bad.append(f'헤어스타일 {s} {k}종 — 상한 {cap}(확정 그림 {lcnt.get(s, 0)})을 넘는다')
    hair = {c['name']: ({} if (faces.get(str(c['no'])) or {}).get('hair_locked') and ((faces.get(str(c['no'])) or {}).get('hair_record') or {}).get('kind') == 'image' else (faces.get(str(c['no'])) or {}).get('hair') or {}) for c in cards}
    lock = {c['name']: bool((faces.get(str(c['no'])) or {}).get('hair_locked')) for c in cards}
    for c in cards:
        p = c.get('from')
        if p in by and not (lock[p] and lock[c['name']]) and not hair_edge_ok(hair[p], hair[c['name']]):
            bad.append(f"계열 잇기: {p} {hair_triple(hair[p])} → {c['name']} {hair_triple(hair[c['name']])}")
    line = {}
    for c in cards: line.setdefault(roots[c['name']], []).append(c['name'])
    for ms in line.values():
        for i in range(len(ms)):
            for j in range(i + 1, len(ms)):
                a, b = ms[i], ms[j]
                if lock[a] and lock[b]: continue
                if hair[a].get(HS) and hair_triple(hair[a]) == hair_triple(hair[b]): bad.append(f'같은 계열 {a}·{b} 머리가 똑같다')
    order = sorted(cards, key=lambda c: c['no'])
    for x, y in zip(order, order[1:]):
        if roots[x['name']] == roots[y['name']] or (lock[x['name']] and lock[y['name']]): continue
        s = hair[x['name']].get(HS)
        if s and s == hair[y['name']].get(HS): bad.append(f"도감 옆 번호 {x['no']}·{y['no']} 다른 계열인데 헤어스타일 {s} 가 같다")
    dirs = record_dirs()
    if dirs:   # 기록이 있는 곳에서는 잠근 값이 기록과 같은지 다시 읽어 본다
        found = read_records(dirs)
        for c in cards:
            f = faces.get(str(c['no'])) or {}
            if not f.get('hair_locked'): continue
            ev = found.get(c['name'])
            if not ev:
                if f.get('hair_record'): bad.append(f"{c['name']} 잠근 기록 {f['hair_record'].get('path')} 을 찾지 못했다")
                continue
            if (f.get('hair_record') or {}).get('kind') in IMG_KINDS:   # 그림이 정본 — 그림 파일이 있으면 된다
                if not os.path.exists(os.path.join(ROOT, '..', f['hair_record'].get('path') or '')): bad.append(f"{c['name']} 잠근 그림 {f['hair_record'].get('path')} 이 없다")
                continue
            kind, path, raw, _ = pick_for(ev, f)
            want = norm_hair(raw, H)
            if any(f['hair'].get(k) != v for k, v in want.items()): bad.append(f"{c['name']} 잠근 머리 {f['hair']} 가 기록 {path} {want} 와 다르다")
    if not quiet:
        top = sorted(cnt.items(), key=lambda x: -x[1])[:10]
        print(f"[머리] 잠금 {sum(lock.values())} · 헤어스타일 {len(cnt)}가지 · 많은 순 " + ' '.join(f'{s} {k}' for s, k in top) + f' · 문제 {len(bad)}')
    return bad


def compatible(t):
    s, ln, w, j = t['face shape'], t['face length'], t['face width'], t['jaw & chin']
    if s in (R, 'compact', BF) and (ln == 'long' or j in ('long chin with defined jaw', 'angular defined jaw', 'narrow tapered chin', 'square broad jaw')): return False
    if s == L and (ln != 'long' or w == 'wide' or j in ('wide heavy chin', 'receding soft chin', 'soft rounded jaw')): return False
    if s in (A, 'sharp') and j in ('soft rounded jaw', 'receding soft chin'): return False
    if s == 'heart-shaped' and (j not in ('narrow tapered chin', 'soft rounded jaw', 'balanced jawline') or w == 'narrow'): return False
    if ln == 'long' and s not in (L, 'oval', 'sharp', A): return False
    if ln == 'short' and s not in (R, 'compact', 'heart-shaped', 'oval', BF): return False
    if w == 'narrow' and j in ('square broad jaw', 'wide heavy chin'): return False
    if w == 'wide' and j in ('narrow tapered chin', 'long chin with defined jaw'): return False
    # 긴 얼굴 겹침(2026-11-09 사용자 「너무 긴 얼굴은 길이를 좀 줄이자」 → 「설계표도 다시 짜줘」) — 길쭉한 얼굴형 · 긴 길이 · 긴 턱끝 · 좁은 폭 가운데 둘까지
    if (s == L) + (ln == 'long') + (j == 'long chin with defined jaw') + (w == 'narrow') > LONG_MAX: return False
    e, z, tl = t['eye shape'], t['eye size'], t['eye tilt']
    if e == 'upturned' and tl != 'upturned outer corners': return False
    if e == 'drooping' and tl != 'downturned outer corners': return False
    if e == 'sharp' and tl == 'downturned outer corners': return False
    if e == 'large' and z == 'small' and tl != 'level outer corners': return False
    if e == 'narrow' and z == 'large': return False
    # 새 값(2026-11-16 사용자 「1,2,3,4 로 해줘」)
    if s == 'v-line' and (j not in ('narrow tapered chin', 'soft rounded jaw', 'balanced jawline') or w == 'wide'): return False
    if s == 'inverted triangle' and (j not in ('narrow tapered chin', 'balanced jawline', 'angular defined jaw') or w == 'narrow'): return False
    if e == 'phoenix' and (tl != 'upturned outer corners' or z == 'large'): return False
    if e == 'cat' and tl == 'downturned outer corners': return False
    if e == 'peach-blossom' and tl == 'upturned outer corners': return False
    # 외형 문구 늘리기(2026-11-29) — 새 눈 · 아기 볼 얼굴 · 광대 · 눈매 디테일
    ck, dt = t.get('cheeks', ''), t.get('eye detail', '')
    if e == 'fox' and (tl == 'downturned outer corners' or z == 'large'): return False
    if e == 'doe' and z == 'small': return False
    if e == 'sleepy half-lidded' and z == 'large': return False
    if e == 'double-lidded' and z == 'small': return False
    if s == BF and (ck or w == 'narrow'): return False          # 얼굴형 글에 이미 볼이 있다
    if ck == 'soft full cheeks' and (s in (A, 'sharp', 'inverted triangle', 'v-line', L) or j == 'angular defined jaw'): return False
    if ck.startswith('lean cheeks') and s in (R, 'compact', BF): return False
    if ck == 'high prominent cheekbones' and s in (A, 'inverted triangle'): return False   # 얼굴형 글에 이미 광대가 있다
    if dt == 'heavy upper lids' and (e in ('large', 'doe', 'hooded', 'sleepy half-lidded') or z == 'large'): return False
    return True


LONG_MAX = 2


def relong():
    """긴 얼굴 특징을 셋 이상 겹친 종만 얼굴 값을 다시 고른다(2026-11-09). 머리 · 인상 · 다른 종은 그대로.
    build 와 같은 점수(원작 단서 + 지금 값 가산점)와 같은 겹침 규칙(같은 계열 셋 이상 · 전체 둘 이상 다름)으로, 지금 값에서 가장 덜 옮기는 얼굴"""
    keys, opts, ko, name = spec()
    cards, app, img = load_inputs()
    data = json.load(open(DATA)); faces = data['faces']
    root = lines_of(cards)
    bad = [c for c in sorted(cards, key=lambda c: c['no']) if not compatible(faces[str(c['no'])]['face'])]
    moved_n = 0
    for c in bad:
        no = str(c['no']); f = faces[no]
        others = {k: v for k, v in faces.items() if k != no}
        taken = {groups(v['face']) for v in others.values()}
        four = [set() for _ in GROUPS]
        for v in others.values():
            g = groups(v['face'])
            for i in range(len(GROUPS)): four[i].add(tuple(x for j, x in enumerate(g) if j != i))
        mates = [faces[str(x['no'])] for x in cards if x['name'] != c['name'] and root[x['name']] == root[c['name']]]
        sc, why = score(c, app.get(no), keys, opts)
        for k, o in f['face'].items():
            if k in sc and o in sc[k]: sc[k][o] += KEEP_W
        ranked = {k: sorted(opts[k], key=lambda o: -sc[k][o])[:6] for k in keys}
        best = {k: sc[k][ranked[k][0]] for k in keys}
        def ok(t):
            g = groups(t)
            if g in taken: return False
            if any(tuple(x for j, x in enumerate(g) if j != i) in four[i] for i in range(len(GROUPS))): return False
            return all(diff(g, groups(m['face'])) >= LINE_MIN for m in mates)
        heap, seen, chosen = [(0.0, (0,) * len(keys))], set(), None
        while heap and len(seen) < 60000:
            cost, idx = heapq.heappop(heap)
            if idx in seen: continue
            seen.add(idx)
            t = {k: ranked[k][i] for k, i in zip(keys, idx)}
            if compatible(t) and ok(t): chosen = t; break
            for a in range(len(keys)):
                if idx[a] + 1 < len(ranked[keys[a]]):
                    n = list(idx); n[a] += 1; n = tuple(n)
                    if n not in seen: heapq.heappush(heap, (sum(best[keys[b]] - sc[keys[b]][ranked[keys[b]][n[b]]] for b in range(len(keys))), n))
        assert chosen, c['name']
        moved = [k for k in keys if chosen[k] != f['face'][k]]
        if moved:
            moved_n += 1
            note = '긴 얼굴 겹침을 줄임(2026-11-09) — ' + ', '.join(f"{name[k]} {ko[k][f['face'][k]]} → {ko[k][chosen[k]]}" for k in moved)
            f['adjusted'] = (f['adjusted'] + ' ' if f.get('adjusted') else '') + note
            f['face'] = chosen
            cues = []
            for k in keys:
                for lab in why[k][chosen[k]][:1]: cues.append(f"{lab} → {name[k]} {ko[k][chosen[k]]}")
            if cues: f['cues'] = cues[:6]
    with open(DATA, 'w', encoding='utf-8') as fh:   # build 와 같은 꼴
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    print(f'[긴 얼굴] 셋 이상 겹친 종 {len(bad)} · 다시 고른 종 {moved_n}')


# ── 외형 문구 늘리기(2026-11-29) ─────────────────────────────────────────────────────
# 사용자 「얼굴이 다 비슷비슷한 느낌」 → 시험 → 「e넣고 2번만 먼저하자」 → 「보조개는 없는게 낫겠어. 나머지는 넣어줘.」(core v9 — pkm 은 제 얼굴 항목에 같은 뜻을 더했다).
# 그림이 하나도 없는 종만(data/img.json 에 없는 종 — registered · hair_locked 종은 그 그림이 정본이라 FACE 줄을 그대로 둔다).
# 비슷한 옛 값만 새 값으로(종 이름 해시 몫, 인상 분위기 · 원작 단서가 쪽을 정한다), 새 칸 광대 · 눈매 디테일은 얼굴형 · 눈 · 분위기에 맞춰 더한다.
REFINE = {   # 칸: {옛 값: [(새 값, 몫 %)]}
    'face shape': {R: [(BF, 40)], 'compact': [(BF, 30)]},
    'eye shape': {'narrow': [('fox', 60)], 'sharp': [('fox', 25)], 'cat': [('fox', 30)], 'upturned': [('fox', 30)],
                  'large': [('doe', 60)], 'peach-blossom': [('doe', 15), ('double-lidded', 20)], 'almond': [('double-lidded', 40)],
                  'hooded': [('sleepy half-lidded', 50)], 'drooping': [('sleepy half-lidded', 30)]},
    'eyebrows': {'thin straight brows': [('short straight brows', 50)], 'short rounded brows': [('short straight brows', 30)],
                 'straight medium brows': [('short straight brows', 15)], 'long arched brows': [('thick arched brows', 40)],
                 'feathered full brows': [('thick arched brows', 30)], 'fine soft arches': [('faint pale brows', 35)]},
    'nose character': {'short nose with upturned tip': [('short snub nose', 50)], 'small delicate nose': [('short snub nose', 20), ('slim nose with a pointed tip', 20)],
                       'rounded soft tip': [('short snub nose', 20)], 'straight slender bridge': [('slim nose with a pointed tip', 40)]},
    'lips': {'medium lips': [('cat-like mouth', 35), ('softly downturned lips', 30)], 'thin lips': [('cat-like mouth', 15), ('softly downturned lips', 15)],
             'small mouth': [('cat-like mouth', 25)], 'straight even lips': [('softly downturned lips', 30)],
             'full lips': [('M-shaped upper lip', 35)], 'bow-shaped upper lip': [('M-shaped upper lip', 40)]},
}
VIBE_LIKE = {'fox': {'mischievous', 'clever', 'sassy', 'femme_fatale', 'seductive', 'provocative', 'haughty'},
             'doe': {'shy', 'gentle', 'cheerful', 'dreamy', 'wistful'}, 'sleepy half-lidded': {'sleepy', 'dreamy', 'decadent', 'melancholic'},
             'softly downturned lips': {'melancholic', 'wistful', 'stoic', 'icy', 'cool', 'mysterious', 'haughty'},
             'cat-like mouth': {'playful', 'mischievous', 'sassy', 'coquettish', 'cheerful', 'clever', 'provocative'}}
VIBE_NOT = {'softly downturned lips': {'cheerful', 'playful', 'sassy', 'coquettish', 'mischievous', 'passionate'},
            'cat-like mouth': {'melancholic', 'wistful', 'stoic', 'icy'}, 'doe': {'fierce', 'icy', 'haughty', 'femme_fatale'},
            'sleepy half-lidded': {'fierce', 'passionate', 'cheerful', 'playful'}, BF: {'regal', 'femme_fatale', 'icy', 'haughty', 'fierce'}}
REFACE_CUES = [(r'\b(fox|vulpine)', 'eye shape', 'fox'), (r'\b(deer|fawn|doe|antelope)\b', 'eye shape', 'doe'),
               (r'\beyelash', 'eye detail', 'long thick lashes'), (r'\bcheek', 'cheeks', 'soft full cheeks')]
CHEEK_OF = {'oval': ['high prominent cheekbones', 'soft full cheeks', 'lean cheeks with a slight hollow beneath the cheekbones'],
            'heart-shaped': ['high prominent cheekbones', 'soft full cheeks'], L: ['lean cheeks with a slight hollow beneath the cheekbones', 'high prominent cheekbones'],
            'sharp': ['high prominent cheekbones', 'lean cheeks with a slight hollow beneath the cheekbones'], 'v-line': ['lean cheeks with a slight hollow beneath the cheekbones', 'high prominent cheekbones'],
            R: ['soft full cheeks', 'high prominent cheekbones'], 'compact': ['soft full cheeks', 'high prominent cheekbones']}
SOFT_V = {'gentle', 'shy', 'cheerful', 'playful', 'dreamy', 'wistful', 'coquettish'}
SHARP_V = {'icy', 'cool', 'stoic', 'haughty', 'fierce', 'regal', 'femme_fatale', 'confident'}
LIDS_V = {'sleepy', 'decadent', 'seductive', 'provocative', 'mysterious', 'femme_fatale', 'melancholic'}
REFACE_DATE = '2026-11-29'


def reface():
    """그림 없는 종만 — 비슷한 옛 값을 새 값으로 다듬고 광대 · 눈매 디테일을 더한다. 한 번만(reface 칸이 있으면 건너뛴다).
    한 종을 고칠 때마다 다른 1,024종의 지금 값과 규칙(같은 얼굴 없음 · 넷 이상 같지 않음 · 계열 셋 이상 다름 · compatible)을 보고, 걸리면 그 바꿈을 뺀다"""
    keys, opts, ko, name = spec()
    cards, app, img = load_inputs()
    data = json.load(open(DATA)); faces = data['faces']
    for f in faces.values():
        for k in OPTIONAL: f['face'].setdefault(k, '')
        f['face'] = {k: f['face'][k] for k in keys}   # 칸 차례 = FACE_KEYS
    root = lines_of(cards)
    line = {}
    for c in cards: line.setdefault(root[c['name']], []).append(str(c['no']))
    def valid(no, t):
        if not compatible(t): return False
        g = groups(t)
        for o, f in faces.items():
            if o == no: continue
            h = groups(f['face'])
            if diff(g, h) < GLOBAL_MIN: return False
        return all(diff(g, groups(faces[m]['face'])) >= LINE_MIN for m in line[root[faces[no]['name']]] if m != no)
    cnt, n_done, n_skip = {}, 0, 0
    for c in sorted(cards, key=lambda c: c['no']):
        no = str(c['no']); f = faces[no]
        if c['name'] in img or f.get('registered') or f.get('hair_locked') or f.get('reface'): continue
        vibe = (f.get('impression') or {}).get('vibe', '')
        text = ' '.join((x.get('part', '') + ' ' + x.get('detail', '')) for x in (app.get(no) or {}).get('features', [])).lower()
        cue = {k: v for rx, k, v in REFACE_CUES if re.search(rx, text)}
        t, notes = dict(f['face']), []
        def put(k, v, why=''):
            if v == t[k]: return
            trial = dict(t, **{k: v})
            if compatible(trial) and valid(no, trial):
                notes.append(f"{name[k]} {ko[k][t[k]]} → {ko[k][v]}" + (f'({why})' if why else ''))
                t[k] = v
        for k in ('face shape', 'eye shape', 'eyebrows', 'nose character', 'lips'):
            if cue.get(k):
                put(k, cue[k], '원작 단서'); continue
            r = h01(c['name'] + '|v9|' + k) * 100
            for new, pct in REFINE[k].get(t[k], []):
                if vibe in VIBE_NOT.get(new, ()): continue
                if vibe in VIBE_LIKE.get(new, ()): pct = min(100, pct * 2)
                if r < pct: put(k, new); break
                r -= pct
        ck = ''
        if cue.get('cheeks'): ck = cue['cheeks']
        elif h01(c['name'] + '|v9|cheeks') < .55:
            pool = CHEEK_OF.get(t['face shape'], [])
            if vibe in SOFT_V and 'soft full cheeks' in pool: pool = ['soft full cheeks']
            elif vibe in SHARP_V: pool = [x for x in pool if x != 'soft full cheeks']
            if pool: ck = pool[int(h01(c['name'] + '|v9|ck') * len(pool)) % len(pool)]
        if ck:
            put('cheeks', ck, '원작 단서' if cue.get('cheeks') else '')
            if not t['cheeks'] and ck == 'soft full cheeks': put('cheeks', 'high prominent cheekbones')
        dt = ''
        if cue.get('eye detail'): dt = cue['eye detail']
        elif h01(c['name'] + '|v9|detail') < .5:
            r = h01(c['name'] + '|v9|dt')   # 분위기가 정하지 않으면 속눈썹 60 · 애교살 25 · 무거운 눈꺼풀 15
            dt = ('soft plump aegyo-sal fold under the eyes' if vibe in SOFT_V else 'heavy upper lids' if vibe in LIDS_V else
                  'long thick lashes' if r < .6 else 'soft plump aegyo-sal fold under the eyes' if r < .85 else 'heavy upper lids')
        if dt:
            put('eye detail', dt, '원작 단서' if cue.get('eye detail') else '')
            if not t['eye detail'] and dt == 'heavy upper lids': put('eye detail', 'long thick lashes')
        for k in keys:
            if t[k] != f['face'][k]: cnt[(k, t[k])] = cnt.get((k, t[k]), 0) + 1
        if notes: n_done += 1
        else: n_skip += 1
        f['face'] = t
        f['reface'] = REFACE_DATE + ' 외형 문구 늘리기 — ' + (', '.join(notes) or '그대로')
    with open(DATA, 'w', encoding='utf-8') as fh:   # build 와 같은 꼴
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    print(f'[외형 문구 늘리기] 그림 없는 종 {n_done + n_skip} · 바뀐 종 {n_done} · 그대로 {n_skip}')
    for (k, v), x in sorted(cnt.items(), key=lambda kv: (kv[0][0], -kv[1])): print(f'  {name[k]} {ko[k][v]} {x}')




def groups(t):
    return tuple(tuple(t[k] for k in ks) for _, ks in GROUPS)


def diff(a, b):
    return sum(1 for x, y in zip(a, b) if x != y)


def load_inputs():
    cards = json.load(open(os.path.join(ROOT, 'data', 'card.json')))['cards']['character']
    app = json.load(open(os.path.join(ROOT, 'data', 'source-appearance.json')))['entries']
    img = json.load(open(os.path.join(ROOT, 'data', 'img.json'))).get('img', {})
    return cards, app, img


def lines_of(cards):
    by = {c['name']: c for c in cards}
    root = {}
    for c in cards:
        cur, seen = c['name'], set()
        while by.get(cur, {}).get('from') in by and cur not in seen:
            seen.add(cur); cur = by[cur]['from']
        root[c['name']] = cur
    return root


def read_seed(path):
    s = open(path, encoding='utf-8').read()
    out = {}
    for m in re.finditer(r'\n### (\d{3,4}) · [^\n]*\n(.*?)(?=\n### \d{3,4} · |\Z)', s, re.S):
        no, body = int(m.group(1)), m.group(2)
        how = 'species' if '작성: 종별 직접 작성' in body else 'draft'
        rows = dict(re.findall(r'^\| (윤곽|눈|눈썹|코|입) \| (.*?) \|$', body, re.M))
        why = re.search(r'\*\*원작과 연결한 이유:\*\* (.*)', body)
        val = {}
        for g, table in SEED_MAP.items():
            for needle, v in table:
                if needle in rows.get(g, ''):
                    val.update(v); break
        out[no] = {'how': how, 'face': val, 'why': why.group(1).strip() if why and how == 'species' else ''}
    return out


HAIR_ADJ = '[머리] '


def face_adjusted(text):
    """adjusted 에서 얼굴 몫만 — 머리 조정은 '[머리] ' 뒤에 붙는다"""
    return '' if text.startswith(HAIR_ADJ) else text.split(' ' + HAIR_ADJ)[0]


def score(card, rec, keys, opts):
    sc = {k: {o: BASE[k].get(o, 0.0) for o in opts[k]} for k in keys}
    why = {k: {o: [] for o in opts[k]} for k in keys}
    def add(k, o, w, label):
        if o in sc[k]:
            sc[k][o] += w
            if w >= .6 and label not in why[k][o]: why[k][o].append(label)
    hits = {}
    for f in (rec or {}).get('features', []):
        part = f.get('part', '').lower()
        text = (part + ' ' + f.get('detail', '')).lower()
        for i, (rx, _, tab) in enumerate(CUES):
            # 몸 전체의 결(둥근·뾰족·긴)은 몸통·머리 쪽 특징에서만 읽는다 — 다리가 가늘다고 얼굴이 길어지지 않고, 코가 둥글다고 얼굴이 둥글어지지 않는다
            if i < BODY_CUES and part not in BODY_PARTS: continue
            if not re.search(rx, text): continue
            hits[i] = hits.get(i, 0) + 1
            if hits[i] > 2: continue          # 같은 단서가 여러 특징에 걸려도 두 번까지만 센다
            for k, d in tab.items():
                for o, w in d.items(): add(k, o, w, '‘' + f['detail'] + '’')
    shape = (rec or {}).get('shape') or card.get('shape')
    if shape in SHAPE:
        label, tab = SHAPE[shape]
        for k, d in tab.items():
            for o, w in d.items(): add(k, o, w, label)
    for t in [card.get('element'), card.get('element2')]:
        for k, d in TYPE.get(t, {}).items():
            for o, w in d.items(): add(k, o, w, TYPE_KO.get(t, t) + ' 타입')
    wkg, hm = card.get('w') or 0, card.get('h') or 0
    if wkg >= 150:
        for k, o in [('face width', 'wide'), ('jaw & chin', 'square broad jaw'), ('nose character', 'broad low bridge')]: add(k, o, .8, f'무게 {wkg:g}kg')
    if hm >= 2.5:
        for k, o in [('face length', 'long'), ('face shape', L)]: add(k, o, .8, f'키 {hm:g}m')
    if 0 < hm <= .4 and wkg <= 6:
        for k, o in [('face shape', 'compact'), ('face length', 'short')]: add(k, o, .8, f'키 {hm:g}m')
    return sc, why


def build(seed_doc=None):
    keys, opts, ko, name = spec()
    cards, app, img = load_inputs()
    old = json.load(open(DATA)).get('faces', {}) if os.path.exists(DATA) else {}
    seed = read_seed(seed_doc) if seed_doc else {}
    root = lines_of(cards)
    cards = sorted(cards, key=lambda c: c['no'])
    names = {c['name']: c for c in cards}
    taken, by_line, four = {}, {}, [set() for _ in GROUPS]
    faces, fallback = {}, []
    drawn = light_registered(img, hair_spec()['editions'])      # 기본 화풍 ①이 있는 종(2026-11-16 사용자 「1,2,3,4 로 해줘」) — 2026-11-29 부터 옛 판 · 새 판 둘 다(1안은 그대로)
    free_n = sum(1 for c in cards if c['name'] not in drawn)
    capn = {k: int(free_n * v) for k, v in FACE_CAP.items()}
    used = {k: {} for k in FACE_CAP}
    for c in cards:
        no, rec = c['no'], app.get(str(c['no']))
        sc, why = score(c, rec, keys, opts)
        prev = old.get(str(no))
        sd = seed.get(no)
        how = (prev or {}).get('how') or (sd or {}).get('how') or 'draft'
        prior = (prev or {}).get('face') or (sd or {}).get('face') or {}
        pw = (DRAWN_W if c['name'] in drawn else KEEP_W) if prev else SEED_W[how]
        for k, o in prior.items():
            if k in sc and o in sc[k]: sc[k][o] += pw
        ranked = {k: sorted(opts[k], key=lambda o: -sc[k][o])[:6] for k in keys}
        best = {k: sc[k][ranked[k][0]] for k in keys}
        mates = [faces[str(names[n]['no'])] for n in by_line.get(root[c['name']], [])]

        def ok(t, gmin, capped=True):
            g = groups(t)
            if g in taken: return False
            if capped and c['name'] not in drawn and any(used[k].get(t[k], 0) >= capn[k] for k in FACE_CAP): return False
            if gmin >= 2 and any(tuple(x for j, x in enumerate(g) if j != i) in four[i] for i in range(len(GROUPS))): return False
            return all(diff(g, groups(m['face'])) >= LINE_MIN for m in mates)
        def search(test):
            heap, seen, pops = [(0.0, (0,) * len(keys))], set(), 0
            while heap and pops < 40000:
                cost, idx = heapq.heappop(heap); pops += 1
                if idx in seen: continue
                seen.add(idx)
                t = {k: ranked[k][i] for k, i in zip(keys, idx)}
                if compatible(t) and test(t): return t
                for a in range(len(keys)):
                    if idx[a] + 1 < len(ranked[keys[a]]):
                        n = list(idx); n[a] += 1; n = tuple(n)
                        if n not in seen:
                            heapq.heappush(heap, (sum(best[keys[b]] - sc[keys[b]][ranked[keys[b]][n[b]]] for b in range(len(keys))), n))
            return None
        top = search(lambda t: True)        # 겹침을 보기 전의 가장 맞는 얼굴
        chosen = None
        for gmin, capped in ((GLOBAL_MIN, True), (GLOBAL_MIN, False), (1, True), (1, False)):   # 상한을 먼저 풀고, 넷 이상 같은 얼굴은 마지막에만
            chosen = search(lambda t: ok(t, gmin, capped))
            if chosen: break
            fallback.append(no)
        if c['name'] not in drawn:
            for k in FACE_CAP: used[k][chosen[k]] = used[k].get(chosen[k], 0) + 1
        assert chosen, no
        g = groups(chosen); taken[g] = no
        for i in range(len(GROUPS)): four[i].add(tuple(x for j, x in enumerate(g) if j != i))
        by_line.setdefault(root[c['name']], []).append(c['name'])
        moved = [k for k in keys if chosen[k] != top[k]]
        cues = []
        for k in keys:
            for lab in why[k][chosen[k]][:1]:
                cues.append(f"{lab} → {name[k]} {ko[k][chosen[k]]}")
        clash = []
        if moved:
            near = [m for m in mates if diff(groups(top), groups(m['face'])) < LINE_MIN]
            clash.append(('같은 계열 ' + '·'.join(m['name'] for m in near) + '와 겹쳐') if near else '다른 종과 넷 이상 겹쳐')
            clash.append('원작 단서의 다음 후보로 옮김 — ' + ', '.join(f"{name[k]} {ko[k][top[k]]} → {ko[k][chosen[k]]}" for k in moved))
        faces[str(no)] = {'name': c['name'], 'en': c.get('en', ''), 'line': root[c['name']], 'how': how,
                          'registered': c['name'] in img, 'face': chosen,
                          'why': (prev or {}).get('why') or (sd or {}).get('why') or '',
                          'cues': cues[:6], 'adjusted': ' '.join(clash) or (face_adjusted((prev or {}).get('adjusted', '')) if prev and prev.get('face') == chosen else '')}
        for k in LOOK_KEEP:   # 체형 · 피부(spread 가 정한다 — build 는 그대로 이어받는다)
            if (prev or {}).get(k) is not None: faces[str(no)][k] = prev[k]
        if (prev or {}).get('reface'): faces[str(no)]['reface'] = prev['reface']   # 외형 문구 늘리기(2026-11-29)는 한 번만 — 다시 build 해도 reface 가 또 돌지 않게
    H = hair_spec()
    hair, hres, locked = design_hair(cards, app, img, old, root, H)
    for c in cards:
        f, r = faces[str(c['no'])], hres[c['name']]
        f['hair'] = {k: hair[c['name']][k] for k in HAIR_ALL if hair[c['name']].get(k)}
        f['hair_locked'] = c['name'] in locked
        ph = (old.get(str(c['no'])) or {}).get('hair') or {}   # 가르마(2026-11-29) — 머리(헤어스타일 · 앞머리)가 그대로면 앞선 가르마를 지킨다
        if not f['hair_locked'] and ph.get(PART) and ph.get(PART) in part_opts(f['hair']): f['hair'][PART] = ph[PART]
        for k in ('alt', 'pick'):   # 우리 2안 · 고른 안(2026-11-29) — build 가 다시 돌아도 지운다면 안 된다(alt 가 만든다)
            if (old.get(str(c['no'])) or {}).get(k) is not None: f[k] = old[str(c['no'])][k]
        f['hair_why'] = r['why']
        f['hair_cues'] = r['cues']
        if f['hair_locked']: f['hair_record'] = r['record']
        if r['adjusted']: f['adjusted'] = (f['adjusted'] + ' ' if f['adjusted'] else '') + HAIR_ADJ + r['adjusted']
    for no, m in design_impression(cards, imp_spec()).items(): faces[no]['impression'] = m   # 인상(2026-11-09)
    for no, k in design_age(cards).items(): faces[no]['age'] = k   # 나이(2026-12-06 — FACE_DESIGN.age 열쇠)
    pcnt = {}   # 그림 없는 종에 가르마가 빠졌으면(머리가 새로 바뀌었으면) parting 과 같은 해시로 채운다
    for f in faces.values():
        if f['hair'].get(PART): part_count(pcnt, f['hair'], f['hair'][PART])
    for c in cards:
        f = faces[str(c['no'])]
        if c['name'] in img or f['hair_locked'] or f['hair'].get(PART): continue
        p = part_pick(c['name'] + '|' + ALT_WORLD + '|1|parting', f['hair'], pcnt)
        if p: f['hair'][PART] = p
    out = {'version': 1,
           'note': DATA_NOTE,
           'rules': {'lineMin': LINE_MIN, 'globalMin': GLOBAL_MIN, 'groups': [g for g, _ in GROUPS],
                     'hair': hair_rules()},
           'sources': ['data/card.json', 'data/source-appearance.json (Bulbapedia contributors, CC BY-NC-SA 2.5)'],
           'faces': faces}
    with open(DATA, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=0, separators=(',', ':'))
        f.write('\n')
    print(f'[얼굴] {len(faces)}종 · 겹침 풀이로 옮긴 종 {sum(1 for v in faces.values() if face_adjusted(v["adjusted"]))} · 전체 기준을 낮춘 종 {len(fallback)}')
    print(f'[머리] 잠금 {len(locked)} · 옮긴 종 {sum(1 for r in hres.values() if r["adjusted"])}')
    return out


def check(data=None, quiet=False):
    keys, opts, ko, name = spec()
    cards, app, img = load_inputs()
    data = data or json.load(open(DATA))
    faces = data['faces']
    bad = []
    if len(faces) != len(cards): bad.append(f'종 수 {len(faces)} ≠ 카드 {len(cards)}')
    root = lines_of(cards)
    for c in cards:
        f = faces.get(str(c['no']))
        if not f: bad.append(f"{c['no']} 없음"); continue
        if f['name'] != c['name']: bad.append(f"{c['no']} 이름 {f['name']} ≠ {c['name']}")
        for k in keys:
            if f['face'].get(k) not in opts[k]: bad.append(f"{c['name']} {k}={f['face'].get(k)} 는 생성기에 없는 값")
        if not compatible(f['face']): bad.append(f"{c['name']} 서로 맞지 않는 조합 {f['face']}")
        if f.get('skin') in DARK_SKIN and f['face'].get('lips') in DARK_NO_LIPS: bad.append(f"{c['name']} 1안 어두운 피부({f['skin']})에 도톰한 입술({f['face']['lips']})")
        fa = f.get('alt') or {}
        if (fa.get('skin') or f.get('skin')) in DARK_SKIN and (fa.get('face') or {}).get('lips') in DARK_NO_LIPS:
            bad.append(f"{c['name']} 2안 어두운 피부({fa.get('skin') or f.get('skin')})에 도톰한 입술({fa['face']['lips']})")
        # 그림은 날마다 올라온다 — build 뒤에 등록된 종(registered 가 아직 거짓)은 다음 build 까지 기다린다. 등록 안 된 종이 registered 면 틀렸다
        if f.get('registered') and c['name'] not in img: bad.append(f"{c['name']} registered 인데 img.json 에 없다")
    G = {no: groups(f['face']) for no, f in faces.items()}
    if len(set(G.values())) != len(G): bad.append('같은 얼굴이 둘 이상')
    line = {}
    for c in cards: line.setdefault(root[c['name']], []).append(str(c['no']))
    for r, ms in line.items():
        for i in range(len(ms)):
            for j in range(i + 1, len(ms)):
                d = diff(G[ms[i]], G[ms[j]])
                if d < LINE_MIN: bad.append(f'계열 {r}: {faces[ms[i]]["name"]}·{faces[ms[j]]["name"]} 묶음 {d}개만 다르다')
    seen = [dict() for _ in GROUPS]
    near = 0
    for no, g in G.items():
        for i in range(len(GROUPS)):
            k = tuple(x for j, x in enumerate(g) if j != i)
            if k in seen[i]: near += 1
            seen[i].setdefault(k, no)
    bad += check_hair(faces, cards, img, hair_spec(), quiet)
    bad += check_impression(faces, quiet)
    bad += check_look(faces, cards, img, quiet)
    bad += check_alt(faces, cards, img, keys, opts, quiet)
    bad += check_detail(faces, cards, img, quiet)
    bad += check_palette(faces, cards, img, quiet)
    bad += check_eyes(faces, cards, img, hair_spec(), quiet)
    bad += check_chest(faces, cards, img, quiet)
    if not quiet:
        print(f'[검사] {len(faces)}종 · 서로 다른 얼굴 {len(set(G.values()))} · 넷 이상 같은 쌍 {near} · 문제 {len(bad)}')
        for b in bad[:30]: print('  ' + b)
    return bad, near


# ── 인상(2026-11-09) — 나이감 · 분위기 · 눈 색. 전신 카드 크기에서도 보이는 얼굴 차이 ─────────────────────────
IMP_TYPE = {
    'normal': {'cheerful': 1, 'gentle': 1, 'playful': .6}, 'fire': {'passionate': 2, 'fierce': 1, 'cheerful': .5},
    'water': {'gentle': 1, 'cool': 1, 'cheerful': .5, 'elegant': .5}, 'grass': {'gentle': 1.3, 'shy': .8, 'sleepy': .8, 'cheerful': .5},
    'electric': {'playful': 1.5, 'cheerful': 1, 'passionate': .6}, 'ice': {'cool': 1.5, 'elegant': 1, 'melancholic': 1.2},
    'fighting': {'fierce': 1.5, 'passionate': 1, 'stoic': 1}, 'poison': {'mysterious': 1, 'playful': 1, 'cool': .6},
    'ground': {'stoic': 1.5, 'cool': .5, 'fierce': .5}, 'flying': {'cheerful': .8, 'playful': .8, 'fierce': .6, 'elegant': .6},
    'psychic': {'clever': 1.5, 'mysterious': 1, 'elegant': .6}, 'bug': {'shy': 1, 'playful': .8, 'cheerful': .6},
    'rock': {'stoic': 2, 'fierce': .5}, 'ghost': {'mysterious': 1.4, 'melancholic': 1.5, 'playful': .6},
    'dragon': {'regal': 1.5, 'fierce': 1, 'passionate': .5}, 'dark': {'cool': 1.1, 'mysterious': 1, 'fierce': .8, 'melancholic': 1},
    'steel': {'cool': 1.2, 'stoic': 1, 'clever': .6}, 'fairy': {'cheerful': 1, 'gentle': .9, 'elegant': 1, 'playful': .6},
}
# 인상 열둘 더함(2026-11-23 사용자 「인상중에 뭔가 섹시,도발, 퇴폐 느낌이 없네」 → 「다 넣어주고 공방 다 적용해줘」) — 타입마다 어울리는 새 분위기 점수
for _t, _w in {
    'normal': {'coquettish': .8, 'sassy': .5, 'mischievous': .4}, 'fire': {'sassy': 1.1, 'provocative': 1.3, 'seductive': .8, 'confident': .5},
    'water': {'dreamy': .9, 'wistful': .7, 'seductive': .7}, 'grass': {'wistful': .7, 'dreamy': .7, 'coquettish': .4, 'seductive': .4},
    'electric': {'sassy': .9, 'mischievous': 1.1, 'provocative': .6}, 'ice': {'icy': 2, 'haughty': .8, 'wistful': .5},
    'fighting': {'confident': 1.5, 'sassy': .8, 'provocative': .8}, 'poison': {'femme_fatale': 1.4, 'seductive': 1.3, 'decadent': 1.5},
    'ground': {'confident': .7, 'sassy': .4}, 'flying': {'confident': .7, 'coquettish': .6, 'haughty': .4},
    'psychic': {'dreamy': 1.1, 'haughty': .6, 'femme_fatale': .4}, 'bug': {'coquettish': .7, 'mischievous': .8},
    'rock': {'confident': .7, 'haughty': .3}, 'ghost': {'dreamy': .9, 'wistful': 1, 'decadent': 1.2, 'mischievous': .9},
    'dragon': {'haughty': 1.2, 'confident': .9, 'provocative': .7}, 'dark': {'femme_fatale': 1.2, 'decadent': 1.5, 'provocative': 1.3, 'mischievous': 1.2},
    'steel': {'icy': 1.2, 'haughty': .6, 'confident': .5}, 'fairy': {'coquettish': 1.2, 'dreamy': .8, 'seductive': .9},
}.items():
    for _v, _x in _w.items(): IMP_TYPE[_t][_v] = IMP_TYPE[_t].get(_v, 0) + _x
IMP_STAT = [  # 가장 높은 능력치(hp, 공격, 방어, 특공, 특방, 스피드)
    {'gentle': .3, 'sleepy': .5}, {'fierce': .8, 'passionate': .4}, {'stoic': .8}, {'clever': .6, 'mysterious': .3},
    {'gentle': .5, 'elegant': .3}, {'playful': .6, 'cheerful': .3}]
for _i, _w in enumerate([{'wistful': .3}, {'confident': .4, 'provocative': .3}, {'icy': .3, 'haughty': .2}, {'dreamy': .3, 'femme_fatale': .3},
                         {'wistful': .3, 'haughty': .2}, {'sassy': .4, 'mischievous': .3, 'coquettish': .2}]):   # 2026-11-23 새 분위기
    for _v, _x in _w.items(): IMP_STAT[_i][_v] = IMP_STAT[_i].get(_v, 0) + _x
IMP_TEXT = [  # 도감 글(한글) 낱말 — (정규식, 단서 이름, {분위기: 점수})
    (r'잠|졸|느긋|하품', '잠 · 느긋함', {'sleepy': 2}), (r'겁|소심|숨어|수줍', '겁 · 소심', {'shy': 2}),
    (r'난폭|사납|공격적|흉포|거칠|맹렬|영역', '사나움', {'fierce': 2}), (r'장난', '장난', {'playful': 2}),
    (r'우아|아름답|기품', '우아함', {'elegant': 1.5}), (r'화가 나|분노|화나', '분노', {'fierce': 1}),
    (r'지능|영리|똑똑|머리가 좋|지혜', '지능', {'clever': 1.5}), (r'슬프|슬픔|외로|고독|눈물', '슬픔', {'melancholic': 1.5}),
    (r'상냥|온순|다정|얌전|친절', '상냥함', {'gentle': 1.5}), (r'쾌활|명랑|활발|밝은 성격', '명랑', {'cheerful': 1.5}),
    (r'차분|냉정|침착', '침착', {'cool': 1.5}), (r'자존심|거만|오만|위엄', '자존심', {'regal': 1}),
    (r'신비|수수께끼|정체', '신비', {'mysterious': 1.5}), (r'열정|불타오|투지|뜨거운', '열정', {'passionate': 1.5}),
    # 2026-11-23 새 분위기
    (r'유혹|매혹|홀리|홀려|향기', '유혹', {'seductive': 1.5, 'femme_fatale': .5}), (r'독을|독이|맹독|독침|독가스', '독', {'femme_fatale': 1, 'decadent': .3}),
    (r'속이|속여|교활|꾀|훔치|훔쳐|장난을', '꾀', {'mischievous': 1.5}), (r'꿈|환상|환각|최면', '꿈', {'dreamy': 1.5}),
    (r'얼음|얼어|냉기|차가운|눈보라', '냉기', {'icy': 1.2}), (r'춤|노래|애교|귀여움을', '춤 · 애교', {'coquettish': 1.2}),
    (r'자존심|거만|오만|고고', '고고함', {'haughty': 1.2}), (r'그리|추억|떠나|기다리|헤어', '그리움', {'wistful': 1.3}),
    (r'도발|덤벼|싸움을 걸|시비', '도발', {'provocative': 1.5}), (r'자신감|당당|겁없|용감', '당당함', {'confident': 1.3}),
    (r'어둠|밤에|한밤|썩|더러운|쓰레기|진흙', '어둠 · 썩음', {'decadent': 1}), (r'기세|기운이 넘|성격이 급|화끈', '기세', {'sassy': 1.2}),
]
# 눈 색 — 노란 계열 줄이기(2026-12-02 사용자 「4개공방 눈 색에 노란색이 왜 이렇게 많은거 같아?」 → 「눈 색 작업해줘」): 갈색 종의 첫 칸이던 warm hazel 을
# 자연 갈색 넷(종 이름 해시로 하나 — core v13 eye_color dark_brown · soft_brown · grey_brown · black_brown 과 같은 뜻)으로. 칸이 목록이면 그 안에서 eye_word 가 고른다.
# 노란 눈(amber gold · honey-gold)은 원작 색이 노랑인 종(1안 · 2안)과 전기 타입(2안 — 번개)에만 남긴다(eye_keep). 2안의 노랑 hue 는 갈색으로 옮긴다(alt_eyes).
NAT_BROWN = ['dark brown', 'soft medium-brown', 'taupe grey-brown', 'deep black-brown']
IMP_EYES = {'red': ['crimson red', 'garnet red'], 'blue': ['sapphire blue', 'deep navy-blue'], 'yellow': ['amber gold', 'honey-gold'],
            'green': ['emerald green', 'jade green'], 'black': ['charcoal grey', 'dark violet-grey'], 'brown': [NAT_BROWN, 'chestnut brown'],
            'purple': ['violet', 'amethyst purple'], 'gray': ['silver grey', 'steel blue'], 'white': ['pale ice-blue', 'silver'],
            'pink': ['rose pink', 'soft magenta']}
IMP_EYES_DEFAULT = [NAT_BROWN, 'chestnut brown']   # 색이 없는 종(2026-12-02 — warm hazel · amber gold 에서)
YELLOW_EYE = re.compile(r'amber|gold|honey|hazel|citrine|chartreuse|sodium|yellow')   # 노란 계열 눈 낱말
YELLOW_KEEP = ('amber gold', 'honey-gold')
EYE_YELLOW_CAP = .12   # 한 안에서 노란 계열 눈 몫 상한 — 넘으면 경고(그린 종 포함), 새 설계만 세어 넘으면 문제(check_eyes)
EYES_DATE = '2026-12-02'


def is_yellow_eye(e):
    return bool(YELLOW_EYE.search(e or ''))


def eye_keep(c, e):
    """노란 눈을 남기는 종 — 원작 색이 노랑이거나 전기 타입(번개)이고 낱말이 amber gold · honey-gold(hazel 은 남기지 않는다)"""
    return e in YELLOW_KEEP and (c.get('color') == 'yellow' or 'electric' in (c.get('element'), c.get('element2')))


def eye_word(slot, seed):
    return slot if isinstance(slot, str) else slot[int(h01(seed + '|eyes brown') * len(slot)) % len(slot)]


def imp_eyes(c, avoid=''):
    """1안 눈 색 — 그 종의 색(IMP_EYES)의 두 칸 가운데 이름 해시로 하나(목록 칸은 eye_word). avoid(2안 눈)와 같으면 같은 색의 다음 낱말"""
    cols = IMP_EYES.get(c.get('color') or '', IMP_EYES_DEFAULT)
    i = 0 if h01(c['name'] + '|eyes') < .5 else 1
    e = eye_word(cols[i], c['name'])
    if e != avoid: return e
    words = lambda x: [x] if isinstance(x, str) else list(x)
    flat = words(cols[i]) + words(cols[1 - i]); k = flat.index(e)
    return next((w for w in flat[k:] + flat[:k] if w != avoid), e)
IMP_CAP = 0.045   # 한 분위기는 1,025종의 4.5% 까지(2026-11-23 분위기가 열넷 → 스물여섯이 되어 12% 에서 낮춤 — 고르게 46종 안팎)
IMP_KEEP = 0.8   # 다시 돌릴 때 있던 분위기에 주는 점수(2026-11-23 — 열둘을 더하며 바뀌는 종을 줄이려고)
IMP_CAP_VIBE = {'fierce': 0.04}   # 사나움은 4% 까지(2026-11-09 사용자 「사나움을 많이 줄여줘」 — 12% 에서)


def imp_spec():
    out = subprocess.run(['node', '-e', "global.window={};require('./lib/prompt-spec.js');const S=window.AtelierSpec;"
                          "process.stdout.write(JSON.stringify({ages:S.FACE_AGE_KO,ageText:S.FACE_DESIGN.age,vibes:S.IMPRESSION_VIBES}))"],
                         cwd=ROOT, capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    assert set(IMP_TYPE) <= {'normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'}
    for t in IMP_TYPE.values(): assert set(t) <= set(j['vibes']), t
    assert set(k for k, _ in AGE_SHARE) <= set(j['ages']) == set(j['ageText']), j['ages']
    return j


# 나이(2026-12-06 사용자 「공방마다 나이저장방식도 통일해줘. 삼국,원소,도시 쪽에 맞추면 돼.」 → 「설계표에 19세랑 동안 값도 같이 넣고 기존 이미지 있는것도 포함해서 재분배 시켜줘」).
# 설계표 faces[번호].age = lib/prompt-spec.js FACE_DESIGN.age 의 열쇠(삼국 · 원소 · 도시 공방 look.face.age 와 같은 열쇠 · 같은 글), 지시문엔 IMPRESSION 줄 앞 AGE 줄.
# 그림 있는 종까지 모두 다시 나눈다. 차례는 어린 쪽부터 — 옛 나이(early < mid, 2026-11-27 규칙 legacy_age) → 진화 단계(처음 < 가운데 < 홀로 < 마지막) → 번호 해시, 그 차례의 몫(분위수)대로.
# 옛 나이는 설계표에 남기지 않고 같은 규칙으로 다시 세니 build · impression · age 를 다시 돌려도 같은 값이다. 2안(alt)은 1안 나이를 그대로 쓴다
AGE_SHARE = [('nineteen', .20), ('baby_faced', .20), ('early_20s', .25), ('mid_20s', .20), ('late_20s', .15)]
AGE_STAGE = {'basic': 0, 'middle': 1, 'single': 2, 'final': 3}


def legacy_age(c, stage):
    """옛 나이(2026-11-27 ~ 12-06 impression.age) — 진화 전 · 중간은 early, 최종 진화는 mid / 진화 없는 종은 희귀 · 능력치 합 500 이상만 mid"""
    st = c.get('stats') or []
    total = sum(st) if len(st) == 6 else 400
    return {'basic': 'early', 'middle': 'early', 'final': 'mid'}.get(stage) or ('mid' if c.get('rare') or total >= 500 else 'early')


def design_age(cards):
    """종마다 나이 열쇠 — 어린 차례(옛 나이 · 진화 단계 · 번호 해시)로 줄 세워 AGE_SHARE 몫대로"""
    by = {c['name']: c for c in cards}
    def rank(c):
        stage = stage_of(c, by)
        return (0 if legacy_age(c, stage) == 'early' else 1, AGE_STAGE[stage], h01('age|' + str(c['no'])), c['no'])
    order = sorted(cards, key=rank)
    n, cum, bounds = len(order), 0.0, []
    for k, share in AGE_SHARE:
        cum += share; bounds.append((round(n * cum), k))
    out, i = {}, 0
    for j, c in enumerate(order):
        while j >= bounds[i][0]: i += 1
        out[str(c['no'])] = bounds[i][1]
    return out


def age_counts(ages):
    return ' · '.join(f"{k} {sum(1 for v in ages.values() if v == k)}" for k, _ in AGE_SHARE)


def age():
    """나이만 다시 나눈다(2026-12-06) — 옛 impression.age 는 지운다. 다시 돌리면 바뀌는 것 0"""
    cards, _, _ = load_inputs()
    data = json.load(open(DATA))
    ages, changed = design_age(cards), 0
    for no, k in ages.items():
        f = data['faces'][no]
        if f.get('age') != k or 'age' in (f.get('impression') or {}): changed += 1
        f['age'] = k
        (f.get('impression') or {}).pop('age', None)
    data['note'] = DATA_NOTE   # impression.age → age 를 적은 설명
    with open(DATA, 'w', encoding='utf-8') as fh:   # build 와 같은 꼴
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    print(f'[나이] 바뀐 종 {changed} · ' + age_counts(ages))


def stage_of(c, by):
    """진화 단계 — 처음 · 가운데 · 마지막 · 홀로(진화 없음)"""
    has_from, has_to = c.get('from') in by, any(x in by for x in (c.get('to') or []))
    return 'single' if not has_from and not has_to else 'basic' if not has_from else 'middle' if has_to else 'final'


def h01(s):
    h = 2166136261
    for ch in s.encode('utf-8'): h = ((h ^ ch) * 16777619) & 0xffffffff
    return h / 0xffffffff


def design_impression(cards, J, prev=None):
    """종마다 {vibe, eyes, cues}(나이는 design_age). 점수 — 타입(둘째 타입은 반) · 가장 높은 능력치 · 진화 단계 · 희귀 · 도감 글. 한 분위기 4.5% 상한(사나움 4%) — 점수 차가 큰 종부터 자리를 주고, 넘치면 다음 후보"""
    by = {c['name']: c for c in cards}
    vibes = list(J['vibes'])
    caps = {v: int(len(cards) * IMP_CAP_VIBE.get(v, IMP_CAP)) for v in vibes}
    used = {v: 0 for v in vibes}
    out, pre = {}, []
    for c in sorted(cards, key=lambda x: x['no']):
        sc, cues, stage = imp_score(c, by, vibes)
        if (prev or {}).get(str(c['no'])) in sc: sc[prev[str(c['no'])]] += IMP_KEEP   # 있던 분위기를 조금 더 — 새 분위기가 뚜렷이 앞설 때만 바꾼다(2026-11-23)
        order = sorted(vibes, key=lambda v: -sc[v])
        pre.append((c, sc, order, cues, stage))
    return assign_impression(cards, pre, vibes, caps, used, out)


def imp_score(c, by, vibes):
    """한 종의 분위기 점수(design_impression 과 2안 alt 가 같이 쓴다) — 타입(둘째 타입은 반) · 가장 높은 능력치 · 진화 단계 · 희귀 · 도감 글 · 이름 해시"""
    sc = {v: 0.0 for v in vibes}; cues = []
    for i, t in enumerate([c.get('element'), c.get('element2')]):
        for v, w in IMP_TYPE.get(t or '', {}).items(): sc[v] += w * (1 if i == 0 else .5)
    if c.get('element'): cues.append('타입 ' + c['element'] + ('/' + c['element2'] if c.get('element2') else ''))
    st = c.get('stats') or []
    if len(st) == 6:
        k = max(range(6), key=lambda i: st[i])
        for v, w in IMP_STAT[k].items(): sc[v] += w
        cues.append('능력치 ' + ['HP', '공격', '방어', '특공', '특방', '스피드'][k])
    stage = stage_of(c, by)
    if stage in ('final',): sc['regal'] += .6; sc['elegant'] += .6; sc['cool'] += .2; sc['haughty'] += .5; sc['seductive'] += .3; sc['femme_fatale'] += .2
    if stage == 'basic': sc['cheerful'] += .4; sc['shy'] += .3; sc['playful'] += .3; sc['coquettish'] += .3
    if stage == 'basic':   # 처음 단계(아기 · 애벌레 · 고치)에는 무르익은 분위기를 덜 준다(2026-11-23)
        for v in ('femme_fatale', 'seductive', 'decadent', 'haughty'): sc[v] -= .7
    if stage == 'middle': sc['sassy'] += .3; sc['provocative'] += .2
    if c.get('rare'): sc['regal'] += 1.5; sc['haughty'] += 1; sc['mysterious'] += .4; cues.append('희귀')
    for rx, name, w in IMP_TEXT:
        if re.search(rx, c.get('text') or ''):
            for v, x in w.items(): sc[v] += x
            cues.append('도감 글 ' + name)
    for v in vibes: sc[v] += h01(c['name'] + '|' + v) * .3   # 같은 점수를 고르게 가른다
    return sc, cues, stage


def assign_impression(cards, pre, vibes, caps, used, out):
    # 상한이 있는 분위기는 그 분위기가 가장 뚜렷한 종(첫째 · 둘째 점수 차가 큰 종)부터 자리를 준다 — 도감 번호 차례면 앞 세대가 자리를 다 썼다
    pick = {}
    for c, sc, order, cues, stage in sorted(pre, key=lambda x: -(x[1][x[2][0]] - x[1][x[2][1]])):
        vibe = next((v for v in order if used[v] < caps[v]), order[0])
        used[vibe] += 1; pick[c['name']] = vibe
    for c, sc, order, cues, stage in pre:
        # 나이는 2026-12-06 부터 impression 밖 faces[번호].age(design_age) — 옛 early · mid 규칙은 legacy_age 가 차례의 첫 기준으로만 쓴다
        out[str(c['no'])] = {'vibe': pick[c['name']], 'eyes': imp_eyes(c), 'cues': cues}
    return out


def impression():
    J = imp_spec()
    cards, app, img = load_inputs()
    data = json.load(open(DATA))
    imp = design_impression(cards, J, {no: (f.get('impression') or {}).get('vibe') for no, f in data['faces'].items()})
    for no, m in imp.items():
        old = data['faces'][no].get('impression') or {}
        if data['faces'][no]['name'] in img and old.get('eyes'): m['eyes'] = old['eyes']   # 그림 있는 종의 눈 색은 그대로(2026-12-02 — 1안 잠금)
        data['faces'][no]['impression'] = m
    for no, k in design_age(cards).items(): data['faces'][no]['age'] = k   # 나이(2026-12-06)
    with open(DATA, 'w', encoding='utf-8') as fh:   # build 와 같은 꼴
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    cnt = {}
    for m in imp.values(): cnt[m['vibe']] = cnt.get(m['vibe'], 0) + 1
    print('[인상] ' + ' · '.join(f"{J['vibes'][v][0]} {n}" for v, n in sorted(cnt.items(), key=lambda x: -x[1])))


def check_impression(faces, quiet=False):
    J = imp_spec(); bad = []
    cnt = {}
    for no, f in faces.items():
        m = f.get('impression')
        if not m: bad.append(f"{f['name']} 인상 없음"); continue
        if 'age' in m: bad.append(f"{f['name']} 옛 나이 impression.age {m['age']} — 나이는 faces[번호].age(python3 tools/face-design.py age)")
        if f.get('age') not in J['ages']: bad.append(f"{f['name']} 나이 {f.get('age')}")
        if 'age' in (f.get('alt') or {}) and f['alt']['age'] not in J['ages']: bad.append(f"{f['name']} 2안 나이 {f['alt']['age']}")
        if m.get('vibe') not in J['vibes']: bad.append(f"{f['name']} 분위기 {m.get('vibe')}")
        if not m.get('eyes'): bad.append(f"{f['name']} 눈 색 없음")
        cnt[m.get('vibe')] = cnt.get(m.get('vibe'), 0) + 1
    for v, n in cnt.items():
        cap = int(len(faces) * IMP_CAP_VIBE.get(v, IMP_CAP))
        if n > cap: bad.append(f'분위기 {v} {n}종 > {cap}')
    if len(faces) > 100:   # 나이 배분 = design_age(검사용 작은 사본은 건너뛴다)
        want = design_age(load_inputs()[0])
        off = [f['name'] for no, f in faces.items() if want.get(no) and f.get('age') != want[no]]
        if off: bad.append(f'나이가 배분(design_age)과 다르다 {len(off)}종 — python3 tools/face-design.py age: ' + ', '.join(off[:5]))
    return bad



# ── 체형 · 피부 · 앞머리 나누기(2026-11-16 사용자 「1,2,3,4 로 해줘」) ─────────────────────────────────────────
# 1,025종 가운데 944종이 같은 모래시계 몸(CARD_FIGURE) 하나였고, 피부는 종별 설계가 없었다. 그래서 기본 화풍 ①이 하나도 없는
# 진화 가족(같은 진화면 같은 몸 · 같은 피부)마다 키 · 무게 · 능력치 · 타입 · 몸 형태 · 도감 색에 점수를 주고, 한 값 상한을 두고 고른다.
# lib/prompt-spec.js CARD_BODY(손으로 정한 81종)는 그대로 이기고 이 표는 그다음 — 일상컷 BODY TYPE 줄 · 지시문 묶음 외형 칸 body type.
# 피부는 IMPRESSION 줄 「… in her twenties with <SKIN_WORDS>」. 앞머리는 잠기지 않은 종만, 많이 쓰인 값에서 새 넷으로 고르게 옮긴다.
LOOK_KEEP = ('body', 'skin', 'look_cues')
BODIES = ['hourglass', 'voluptuous', 'curvy_athletic', 'busty_slender', 'curvy', 'tall_curvy', 'strong_curvy', 'petite_curvy', 'pear_curvy',
          'willowy_curvy', 'lean_toned', 'petite_voluptuous',   # 삼국지 공방 BODY 와 같은 열둘(볼륨 · 굴곡이 있는 몸만)
          'athletic_hourglass', 'soft_plush', 'long_legged_curvy', 'muscular_curvy', 'wasp_waist', 'top_heavy_slim']   # 2026-11-29 core v11 여섯 — 다 볼륨 · 굴곡이 있는 몸
V11_BODIES = ('athletic_hourglass', 'soft_plush', 'long_legged_curvy', 'muscular_curvy', 'wasp_waist', 'top_heavy_slim')
# 근육 굴곡형(뚜렷한 근육 · 복근)은 건장형처럼 「어깨 형님」 이 되지 않게 격투 · 드래곤 · 땅 · 바위 · 강철 가족에만, 그 안에서 3% 까지(2026-11-29)
MUSCLE_TYPES, MUSCLE_CAP = ('fighting', 'dragon', 'ground', 'rock', 'steel'), .03


def muscle_ok(ms):
    r = rep_of(ms)
    return bool({r.get('element'), r.get('element2')} & set(MUSCLE_TYPES))
BODY_CAP, SKIN_CAP = .11, .2
# 건장형(strong_curvy — 「strong and broad-shouldered with firm muscle …」)은 큰 격투 · 땅 · 바위 · 강철 가족에만, 그림 없는 종의 2% 까지(2026-11-17 사용자 「건장형이 너무 많은거 같아. 실제이미지로 만들면 너무 어깨 형님들같아서」 → 「응 그렇게 진행해줘」).
# 대표 종(최종 진화) 키 1.6m · 무게 100kg 이상이고, 가족 안에 키 0.5m 이하(아기 단계)가 없을 때. 이미 그린 가족(단단지 · 깜지곰 · 링곰)은 그대로 둔다
STRONG_CAP, STRONG_H, STRONG_W, STRONG_TYPES, STRONG_BABY_H = .02, 1.6, 100, ('fighting', 'ground', 'rock', 'steel'), .5


def strong_ok(ms):
    r = rep_of(ms)
    return (r.get('h') or 0) >= STRONG_H and (r.get('w') or 0) >= STRONG_W and bool({r.get('element'), r.get('element2')} & set(STRONG_TYPES)) \
        and not any(0 < (m.get('h') or 0) <= STRONG_BABY_H for m in ms)
BODY_TYPE = {
    'fighting': {'curvy_athletic': 1, 'strong_curvy': .5, 'lean_toned': -3},   # 격투는 일상컷 복근 줄이 따로 있다(2026-11-12) — 슬림 근육형과 겹치지 않게
    'dragon': {'tall_curvy': 1, 'curvy_athletic': .5}, 'fairy': {'petite_voluptuous': .8, 'petite_curvy': .6, 'busty_slender': .5},
    'psychic': {'busty_slender': .8, 'willowy_curvy': .6, 'hourglass': .4}, 'normal': {'curvy': .8, 'petite_curvy': .4},
    'water': {'hourglass': .8, 'voluptuous': .6}, 'grass': {'pear_curvy': .8, 'curvy': .6}, 'fire': {'curvy_athletic': .8, 'voluptuous': .5},
    'electric': {'lean_toned': .8, 'curvy_athletic': .6}, 'ice': {'willowy_curvy': .8, 'busty_slender': .6}, 'ground': {'pear_curvy': .8, 'voluptuous': .5},
    'rock': {'pear_curvy': .8, 'voluptuous': .5, 'curvy_athletic': .3}, 'steel': {'hourglass': .6, 'tall_curvy': .5, 'curvy_athletic': .4}, 'poison': {'hourglass': .8, 'voluptuous': .5},
    'bug': {'lean_toned': .6, 'petite_curvy': .6, 'willowy_curvy': .4}, 'ghost': {'willowy_curvy': .8, 'busty_slender': .6},
    'dark': {'hourglass': .8, 'lean_toned': .5}, 'flying': {'willowy_curvy': .6, 'busty_slender': .5, 'lean_toned': .4},
}
BODY_STAT = [{'voluptuous': .8, 'curvy': .5}, {'curvy_athletic': .8, 'voluptuous': .3}, {'pear_curvy': .6, 'voluptuous': .4},
             {'busty_slender': .8, 'willowy_curvy': .5}, {'hourglass': .8, 'curvy': .4}, {'lean_toned': 1, 'curvy_athletic': .6}]
BODY_SHAPE = {'ball': {'petite_voluptuous': 1, 'voluptuous': .6}, 'blob': {'petite_voluptuous': .8, 'voluptuous': .8}, 'squiggle': {'willowy_curvy': 1},
              'fish': {'hourglass': .6}, 'humanoid': {'hourglass': .4, 'tall_curvy': .4}, 'quadruped': {'curvy_athletic': .5},
              'wings': {'willowy_curvy': .5, 'lean_toned': .4}, 'bug-wings': {'willowy_curvy': .5, 'lean_toned': .4}, 'armor': {'hourglass': .5, 'curvy_athletic': .3}}
# 2026-11-29 core v11 체형 여섯의 점수(타입 · 가장 높은 능력치 · 몸 형태 — body_score 가 키 · 무게도 본다)
for _t, _d in {'water': {'wasp_waist': .5}, 'fire': {'athletic_hourglass': .6}, 'fighting': {'muscular_curvy': 1.0, 'athletic_hourglass': .6},
               'dragon': {'long_legged_curvy': .6, 'athletic_hourglass': .4, 'muscular_curvy': .4}, 'fairy': {'soft_plush': .5, 'top_heavy_slim': .3},
               'psychic': {'long_legged_curvy': .5, 'top_heavy_slim': .4}, 'normal': {'soft_plush': .7}, 'grass': {'soft_plush': .5},
               'electric': {'athletic_hourglass': .5, 'long_legged_curvy': .4}, 'ice': {'long_legged_curvy': .5}, 'ground': {'soft_plush': .4, 'muscular_curvy': .3},
               'rock': {'muscular_curvy': .3}, 'steel': {'wasp_waist': .5, 'athletic_hourglass': .4}, 'poison': {'wasp_waist': .8, 'top_heavy_slim': .4},
               'bug': {'wasp_waist': .6, 'long_legged_curvy': .4}, 'ghost': {'wasp_waist': .4, 'top_heavy_slim': .4},
               'dark': {'wasp_waist': .5, 'athletic_hourglass': .4, 'top_heavy_slim': .4}, 'flying': {'long_legged_curvy': .6, 'top_heavy_slim': .3}}.items():
    BODY_TYPE[_t] = {**BODY_TYPE[_t], **_d}
for _i, _d in enumerate([{'soft_plush': .6}, {'muscular_curvy': .5, 'athletic_hourglass': .5}, {'soft_plush': .3}, {'top_heavy_slim': .5, 'wasp_waist': .3},
                         {'wasp_waist': .4}, {'long_legged_curvy': .6, 'athletic_hourglass': .4}]):
    BODY_STAT[_i] = {**BODY_STAT[_i], **_d}
for _t, _d in {'ball': {'soft_plush': .8}, 'blob': {'soft_plush': .8}, 'squiggle': {'wasp_waist': .5}, 'fish': {'wasp_waist': .4},
               'humanoid': {'long_legged_curvy': .4, 'athletic_hourglass': .3}, 'quadruped': {'athletic_hourglass': .4, 'long_legged_curvy': .4},
               'wings': {'top_heavy_slim': .3}, 'bug-wings': {'wasp_waist': .6}, 'armor': {'muscular_curvy': .3}, 'upright': {'long_legged_curvy': .3}}.items():
    BODY_SHAPE[_t] = {**BODY_SHAPE.get(_t, {}), **_d}
SKIN_COLOR = {'white': {'pale': 1, 'light': .6}, 'pink': {'pale': .8, 'light': .6}, 'yellow': {'light': .6, 'golden beige': .8},
              'blue': {'pale': .5, 'light': .6, 'medium': .3}, 'purple': {'pale': .5, 'light': .5, 'olive': .3}, 'green': {'olive': .8, 'light': .4},
              'brown': {'tan': .8, 'bronze': .6, 'golden beige': .5}, 'red': {'golden beige': .4, 'tan': .5, 'medium': .4},
              'gray': {'medium': .6, 'olive': .4, 'light': .3}, 'black': {'deep': 1, 'bronze': .6}}
SKIN_TYPE = {'fire': {'tan': .6, 'bronze': .4, 'golden beige': .4}, 'ground': {'bronze': .8, 'tan': .6, 'deep': .4}, 'rock': {'bronze': .6, 'tan': .4, 'deep': .4},
             'fighting': {'tan': .6, 'bronze': .5}, 'ice': {'pale': 1}, 'ghost': {'pale': .8}, 'fairy': {'light': .6, 'pale': .4},
             'water': {'light': .4, 'medium': .3}, 'grass': {'olive': .6, 'medium': .4}, 'electric': {'golden beige': .6, 'light': .3},
             'dark': {'deep': .8, 'bronze': .4}, 'steel': {'medium': .5, 'light': .3}, 'psychic': {'light': .5, 'pale': .3},
             'poison': {'olive': .4, 'medium': .4}, 'dragon': {'medium': .5, 'olive': .4}, 'flying': {'light': .5}, 'bug': {'olive': .5, 'golden beige': .3},
             'normal': {'medium': .5, 'light': .4}}
BANGS_NEW = ('wispy see-through bangs', 'short baby bangs', 'face-framing side locks', 'swept-back fringe')
BANGS_KEEP, BANGS_BAL = 1.0, 1.2   # 지금 앞머리를 지키는 가산점 · 고르게 나누는 무게 — 많이 쓰인 값에서만 옮긴다


def look_spec():
    out = subprocess.run(['node', '-e', "global.window={};require('./lib/prompt-spec.js');const S=window.AtelierSpec;"
                          "process.stdout.write(JSON.stringify({body:Object.keys(S.VOCAB_EN.body),card:S.CARD_BODY,skin:S.PARAM_DEFS.find(d=>d.key==='skin tone').options.map(o=>o[0]).filter(o=>o&&o!=='__custom__'),words:S.SKIN_WORDS}))"],
                         cwd=ROOT, capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    assert set(BODIES) <= set(j['body']), ('체형 열쇠가 VOCAB_EN.body 에 없다', set(BODIES) - set(j['body']))
    assert set(j['skin']) == set(j['words']), ('피부 선택지와 SKIN_WORDS 가 다르다', set(j['skin']) ^ set(j['words']))
    return j


def free_families(cards, img, H):
    """기본 화풍 ①이 하나도 없는 진화 가족 {뿌리: [카드]}"""
    drawn = light_registered(img, H['editions'])   # 1안 체형 · 피부 — 기본 화풍의 판 둘 다(2026-11-29)
    root = lines_of(cards)
    fam = {}
    for c in cards: fam.setdefault(root[c['name']], []).append(c)
    return {r: ms for r, ms in fam.items() if not any(m['name'] in drawn for m in ms)}


def rep_of(ms):
    """가족의 대표 — 능력치 합이 가장 큰 종(마지막 진화)"""
    return max(ms, key=lambda c: (sum(c.get('stats') or [0]), c['no']))


def body_score(c):
    sc = {b: h01(c['name'] + '|body|' + b) * .3 for b in BODIES}; cues = []
    def add(tab, label):
        if tab: cues.append(label)
        for b, w in tab.items(): sc[b] += w
    h, w = c.get('h') or 0, c.get('w') or 0
    bmi = w / max(h, .1) ** 2
    if h >= 1.8: add({'tall_curvy': 1.5, 'willowy_curvy': .8, 'long_legged_curvy': .8}, f'키 {h:g}m')
    elif 0 < h <= .7: add({'petite_curvy': 1.5, 'petite_voluptuous': 1.0}, f'키 {h:g}m')
    if bmi >= 50: add({'voluptuous': 1, 'pear_curvy': 1, 'soft_plush': .8}, f'무게 {w:g}kg')
    elif bmi >= 35: add({'voluptuous': .5, 'curvy': .5, 'pear_curvy': .5, 'soft_plush': .4}, f'무게 {w:g}kg')
    elif bmi <= 17: add({'willowy_curvy': 1, 'busty_slender': 1, 'lean_toned': .6, 'long_legged_curvy': .4, 'top_heavy_slim': .4}, f'가벼운 몸 {w:g}kg')
    st = c.get('stats') or []
    if len(st) == 6:
        k = max(range(6), key=lambda i: st[i]); add(BODY_STAT[k], '능력치 ' + ['HP', '공격', '방어', '특공', '특방', '스피드'][k])
    for i, t in enumerate([c.get('element'), c.get('element2')]):
        if t in BODY_TYPE: add({b: x * (1 if i == 0 else .5) for b, x in BODY_TYPE[t].items()}, TYPE_KO.get(t, t) + ' 타입')
    if c.get('shape') in BODY_SHAPE: add(BODY_SHAPE[c['shape']], '몸 형태 ' + c['shape'])
    return sc, cues


def skin_score(c, opts):
    sc = {v: h01(c['name'] + '|skin|' + v) * .3 for v in opts}; cues = []
    if c.get('color') in SKIN_COLOR:
        cues.append('도감 색 ' + c['color'])
        for v, x in SKIN_COLOR[c['color']].items(): sc[v] += x
    for i, t in enumerate([c.get('element'), c.get('element2')]):
        for v, x in SKIN_TYPE.get(t, {}).items(): sc[v] += x * (1 if i == 0 else .5)
    return sc, cues


LOOK_PREV_W = 2.0   # 앞서 정한 체형 · 피부를 지키는 가산점 — 새 그림이 올라와 한 가족이 빠져도 다른 가족이 밀리지 않게


def assign(fams, scorer, cap, prev=None, caps=None):
    """가족마다 점수 · 상한(종 수로 센다) — 가장 뚜렷한 가족(첫째 · 둘째 점수 차)부터 자리를 준다. prev 는 {뿌리: 앞선 값}"""
    pre = []
    for r, ms in fams.items():
        sc, cues = scorer(rep_of(ms))
        if prev and prev.get(r) in sc: sc[prev[r]] += LOOK_PREV_W
        order = sorted(sc, key=lambda v: -sc[v])
        pre.append((r, ms, order, cues, sc[order[0]] - sc[order[1]]))
    used, out = {}, {}
    # 앞서 정한 가족은 그 값을 그대로 지킨다(상한은 새 가족에만 — 그림이 올라와 가족이 빠질 때마다 다른 가족이 밀리지 않게)
    for r, ms, order, cues, _ in sorted(pre, key=lambda x: (not (prev and prev.get(x[0]) in x[2]), -x[4], x[0])):
        keep = prev and prev.get(r) in order
        v = prev[r] if keep else next((v for v in order if used.get(v, 0) + len(ms) <= (caps or {}).get(v, cap)), order[0])
        used[v] = used.get(v, 0) + len(ms); out[r] = (v, cues)
    return out, used


def spread():
    cards, app, img = load_inputs()
    data = json.load(open(DATA)); faces = data['faces']
    H, L = hair_spec(), look_spec()
    by_no = {c['name']: str(c['no']) for c in cards}
    fams = free_families(cards, img, H)
    # 체형 — CARD_BODY 가 있는 가족은 빼고
    bf = {r: ms for r, ms in fams.items() if not any(m['name'] in L['card'] for m in ms)}
    n_body = sum(len(ms) for ms in bf.values())
    prev = {k: {r: faces[by_no[rep_of(ms)['name']]].get(k) for r, ms in fams.items()} for k in ('body', 'skin')}
    # 건장형은 자격 있는 가족만 · 상한 안에서 — 앞선 건장형은 다 지키지 않고 다시 고른다(다른 체형 가족은 그대로)
    ok = {r for r, ms in bf.items() if strong_ok(ms)}
    for r in bf:
        if prev['body'].get(r) == 'strong_curvy': prev['body'][r] = None   # 건장형은 상한(2%) 안에서 새로 — 앞선 값을 지키지 않는다
    def bscore(c, _ok={rep_of(ms)['name'] for r, ms in bf.items() if r in ok}):
        sc, cues = body_score(c)
        if c['name'] not in _ok: sc['strong_curvy'] = -99.0
        return sc, cues
    bres, bused = assign(bf, bscore, max(1, int(n_body * BODY_CAP)), prev['body'], {'strong_curvy': max(1, int(n_body * STRONG_CAP))})
    sres, sused = assign(fams, lambda c: skin_score(c, L['skin']), max(1, int(sum(len(ms) for ms in fams.values()) * SKIN_CAP)), prev['skin'])
    # 그림 없는 가족만 다시 쓴다 — 나눈 뒤 그림이 올라온 가족은 그 체형 · 피부를 그대로 둔다(그린 일상컷과 같은 몸 — 2026-11-17)
    for r, ms in fams.items():
        for m in ms:
            f = faces[by_no[m['name']]]; cues = []
            for k in LOOK_KEEP: f.pop(k, None)
            if r in bres: f['body'] = bres[r][0]; cues += ['체형 ← ' + ' · '.join(bres[r][1][:4])]
            f['skin'] = sres[r][0]; cues += ['피부 ← ' + ' · '.join(sres[r][1][:3])]
            f['look_cues'] = cues + ['가족 ' + r + '(대표 ' + rep_of(ms)['name'] + ')']
    # 앞머리 — 잠기지 않은 종, 지금 값을 지키되 많이 쓰인 값에서 고르게 옮긴다(같은 계열 머리 셋이 똑같아지지 않게)
    root = lines_of(cards)
    allb = [b for b in H['female'][HB]]
    target = len(faces) / len(allb)
    cnt = {}
    for f in faces.values():
        b = (f.get('hair') or {}).get(HB)
        if b and f.get('hair_locked'): cnt[b] = cnt.get(b, 0) + 1
    moved = 0
    line = {}
    for c in cards: line.setdefault(root[c['name']], []).append(c['name'])
    order = sorted([c for c in cards if not faces[by_no[c['name']]].get('hair_locked') and (faces[by_no[c['name']]].get('hair') or {}).get(HS)],
                   key=lambda c: h01(c['name'] + '|bangs'))
    for c in order:
        h = faces[by_no[c['name']]]['hair']; cur = h.get(HB)
        ok_b = BANGS_OK.get(h[HS]) or BOLD_BANGS.get(h[HS]) or allb
        mates = [faces[by_no[m]]['hair'] for m in line[root[c['name']]] if m != c['name']]
        best = None
        for b in ok_b:
            t = dict(h, **{HB: b})
            if any(hair_triple(m) == hair_triple(t) for m in mates if m): continue
            v = (BANGS_KEEP if b == cur else 0) + BANGS_BASE.get(b, 0) + h01(c['name'] + '|' + b) * .3 - BANGS_BAL * cnt.get(b, 0) / target
            if best is None or v > best[0]: best = (v, b)
        b = best[1] if best else cur
        if b != cur: moved += 1; h[HB] = b
        cnt[b] = cnt.get(b, 0) + 1
    with open(DATA, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    print(f'[체형] 그림 없는 가족 {len(bf)}({n_body}종, CARD_BODY 가족 빼고) · ' + ' '.join(f'{k} {v}' for k, v in sorted(bused.items(), key=lambda x: -x[1])))
    print(f'[피부] 그림 없는 가족 {len(fams)}({sum(len(ms) for ms in fams.values())}종) · ' + ' '.join(f'{k} {v}' for k, v in sorted(sused.items(), key=lambda x: -x[1])))
    print(f'[앞머리] 옮긴 종 {moved} · ' + ' '.join(f'{k} {v}' for k, v in sorted(cnt.items(), key=lambda x: -x[1])))


def check_look(faces, cards, img, quiet=False):
    """체형 · 피부 — 값이 표에 있고, 한 가족은 같고, 상한을 넘지 않는다"""
    bad = []
    L = look_spec()
    root = lines_of(cards)
    fam = {}
    for c in cards:
        f = faces.get(str(c['no'])) or {}
        if f.get('body') is not None and f['body'] not in BODIES: bad.append(f"{c['name']} 체형 {f['body']} 는 표에 없다")
        if f.get('skin') is not None and f['skin'] not in L['skin']: bad.append(f"{c['name']} 피부 {f['skin']} 는 선택지에 없다")
        if f.get('body') and c['name'] in L['card']: bad.append(f"{c['name']} CARD_BODY 종인데 설계표 체형이 있다")
        fam.setdefault(root[c['name']], set()).add((f.get('body'), f.get('skin')))
    for r, v in fam.items():
        if len(v) > 1: bad.append(f'가족 {r} 체형 · 피부가 다르다 {sorted(map(str, v))}')
    for k, cap in (('body', BODY_CAP), ('skin', SKIN_CAP)):
        cnt = {}
        for f in faces.values():
            if f.get(k): cnt[f[k]] = cnt.get(f[k], 0) + 1
        n = sum(cnt.values())
        for v, x in cnt.items():
            if n and x > int(n * cap) + 40: bad.append(f'{k} {v} {x}종 — 상한 {int(n * cap)}을 크게 넘는다')   # 가족 단위라 큰 가족 하나만큼 넘칠 수 있다
    if not quiet:
        nb = sum(1 for f in faces.values() if f.get('body')); ns = sum(1 for f in faces.values() if f.get('skin'))
        print(f'[체형 · 피부] 체형 {nb}종 · 피부 {ns}종 · 문제 {len(bad)}')
    return bad


# ── 우리 2안(2026-11-29) ───────────────────────────────────────────────────────────
# 사용자 「세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장. 총 6장으로 바꿔줘」 · 「A1 추천대로 · A2 … 원소랑 포켓몬은 팔렛트 안에서 · A3 추천대로 · A4 추천대로 · A5 1안도 남기는식으로」.
# 같은 종의 둘째 설계 — 1안(faces[번호] 의 face · hair · impression · skin · body)은 그대로 두고 옆 칸 alt 에 1안과 다른 값만 적는다:
#   얼굴 열세 칸 모두(빈 칸인 광대 · 눈매 디테일은 비어도 된다) · 헤어스타일(다른 묶음) · 앞머리 · 머리색(그 종의 색 가운데 1안 메인색이 아닌 것 — lib/prompt-anthro.js creatureColours)
#   · 분위기 · 눈색(그 종의 색에서) · 피부 · 체형(같은 진화 가족은 같게). 나이 · 화풍 · 원작 특징 · 노출 · 구도는 같다. 실루엣은 지시문 묶음이 정한다(settings light.mecha_alt).
# 정하는 것은 규칙이다(종 이름 해시 + 원작 단서 점수) — 손으로 쓰지 않는다. 1안의 규칙(어울리지 않는 조합 · 긴 얼굴 · 광대 · 눈매 디테일 · 분위기 · 머리 길이와 앞머리 · 남성 전용 머리 ·
# 상한)을 그대로 지키고, 2안 얼굴도 「다른 얼굴」 로 센다 — 1,025종 1안 + 2안 어느 둘도 같지 않고 넷 이상 같지 않으며, 같은 계열은 셋 이상 다르다.
# 그림 없는 종(data/img.json 에 없는 종)만 받는다. 그림 있는 종은 사용자가 다시 그리자고 할 때 alt --card <이름> 으로.
# 고른 안은 pick {light: 2}(python3 tools/face-design.py pick <이름> 2) — 생성기 · 지시문 묶음 · 일상컷이 그 안을 쓴다(lib/prompt-state.js designOf).
ALT_DATE = '2026-11-29'
ALT_WORLD = 'light'
ALT_EYES = dict({k: [w for x in v for w in ([x] if isinstance(x, str) else x)] for k, v in IMP_EYES.items()}, orange=['tangerine orange', 'copper'], teal=['teal', 'aqua blue'])
HUE_EYES = {'pink': 'pink', 'red': 'red', 'orange': 'orange', 'yellow': 'yellow', 'green': 'green', 'teal': 'teal', 'blue': 'blue', 'purple': 'purple',
            'brown': 'brown', 'black': 'black', 'white': 'white', 'grey': 'gray'}
ALT_FACE_CAP = {'face shape': .2, 'jaw & chin': .22, 'eye shape': .17}
BODY_BAL2 = .8   # 2안 체형을 고르게 나누는 무게(2026-11-29 — 열여덟)


def alt_eyes(c, col, e1, hce, seed):
    """2안 눈색 — 그 종의 색 hue 의 눈 낱말(IMP_EYES 와 같은 표 + 주황 · 청록), 1안 눈색 · 1안 눈 hue 는 피하고 2안 머리 hue 와도 되도록 다르게.
    노란 계열(2026-12-02)은 원작 색이 노랑이거나 전기 타입인 종만 — 다른 종의 노랑 hue 는 자연 갈색 하나(eye_word)로 바꿔 갈색 hue 로 센다"""
    hue1 = c.get('color') or ''
    ok = c.get('color') == 'yellow' or 'electric' in (c.get('element'), c.get('element2'))
    brown = eye_word(NAT_BROWN, seed)
    def words(key):
        if key == 'yellow' and not ok: return [brown], 'brown'
        return [w for w in (ALT_EYES.get(key, []) if key else []) if ok or not is_yellow_eye(w)], key
    tiers = [[], [], []]
    for x in col['pool']:
        ws, key = words(HUE_EYES.get(x['hue']))
        xh = x['hue'] if key == HUE_EYES.get(x['hue']) else 'brown'
        for e in ws:
            if e == e1: continue
            t = 0 if key != hue1 and xh != hce['hue'] else 1 if key != hue1 else 2
            if e not in tiers[t]: tiers[t].append(e)
    for e in words(hue1)[0]:
        if e != e1 and all(e not in tt for tt in tiers): tiers[2].append(e)
    pool_e = next(tt for tt in tiers + [[w for w in NAT_BROWN if w != e1]] if tt)
    return pool_e[int(h01(seed + '|eyes') * len(pool_e)) % len(pool_e)]


def eyes(dry=False, unlock_drawn=False):
    """눈 색 — 노란 계열 줄이기(2026-12-02). 고치는 것은 노란 계열 눈 가운데 eye_keep 이 아닌 것만, 그리고 그림 없는 설계만:
    1안은 data/img.json 에 없는 종(그림 있는 종의 1안은 글자 하나 안 바뀐다), 2안은 새 판 기본 화풍에 그림이 없는 종(drawn_new). 새 값은 imp_eyes · alt_eyes(다시 돌려도 같은 값).
    --unlock-drawn(2026-12-02 사용자 「응 그 칸만 풀어서 바꿔줘」) — 그림 있는 종의 1안도 눈 색 칸 하나만 다시 고른다(다른 칸은 그대로)."""
    cards, app, img = load_inputs()
    H = hair_spec()
    data = json.load(open(DATA)); faces = data['faces']
    drawn = drawn_new(img, H)
    COL = colour_spec(cards, app)
    n1 = n2 = 0; kept = []
    for c in sorted(cards, key=lambda c: c['no']):
        f = faces[str(c['no'])]; a = f.get('alt') or {}
        im = f.get('impression') or {}; ai = a.get('impression') or {}
        e = im.get('eyes', '')
        if (unlock_drawn or c['name'] not in img) and is_yellow_eye(e):
            if eye_keep(c, e): kept.append(f"{c['name']} 1안 {e}")
            else:
                new = imp_eyes(c, ai.get('eyes', ''))
                if new != e: im['eyes'] = new; n1 += 1
        e2 = ai.get('eyes', '')
        if a and c['name'] not in drawn and is_yellow_eye(e2):
            if eye_keep(c, e2): kept.append(f"{c['name']} 2안 {e2}")
            else:
                col = COL[str(c['no'])]
                hce = next((x for x in col['pool'] if x['en'] == a.get('hair_color')), {'hue': ''})
                new = alt_eyes(c, col, im.get('eyes', ''), hce, c['name'] + '|alt')
                if new != e2:
                    ai['eyes'] = new; n2 += 1
                    if a.get('why'): a['why'] = a['why'].replace(f'눈 {e2} ', f'눈 {new} ')
    if not dry:
        with open(DATA, 'w', encoding='utf-8') as fh:   # build 와 같은 꼴
            json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    print(f'[눈 색] 1안 다시 고름 {n1} · 2안 다시 고름 {n2} · 노랑 남김 {len(kept)}' + (' (--dry — 적지 않음)' if dry else ''))
    for k in kept: print('  남김 ' + k)


def check_eyes(faces, cards, img, H, quiet=False):
    """노란 계열 눈 몫(2026-12-02) — 안마다 EYE_YELLOW_CAP(12%)을 넘으면 경고(그린 종 포함 — 잠근 1안은 못 바꾼다),
    새 설계(1안: 그림 없는 종 · 2안: 새 판에 안 그린 종)만 세어 넘으면 문제"""
    bad = []; drawn = drawn_new(img, H); by = {c['name']: c for c in cards}
    for v, get, locked in ((1, lambda f: (f.get('impression') or {}).get('eyes'), lambda n: n in img),
                           (2, lambda f: ((f.get('alt') or {}).get('impression') or {}).get('eyes'), lambda n: n in drawn)):
        es = [(f['name'], get(f)) for f in faces.values() if get(f)]
        new = [(n, e) for n, e in es if not locked(n)]
        y_all = sum(1 for _, e in es if is_yellow_eye(e)); y_new = sum(1 for _, e in new if is_yellow_eye(e))
        if es and y_all / len(es) > EYE_YELLOW_CAP and not quiet:
            print(f'  [경고] {v}안 노란 계열 눈 {y_all}/{len(es)} = {y_all / len(es):.1%} > {EYE_YELLOW_CAP:.0%} (그린 종 포함 — 새 설계만 {y_new}/{len(new)})')
        if new and y_new / len(new) > EYE_YELLOW_CAP: bad.append(f'{v}안 새 설계의 노란 계열 눈 {y_new}/{len(new)} = {y_new / len(new):.1%} > {EYE_YELLOW_CAP:.0%}')
        bad += [f'{n} {v}안 눈 {e} — 노란 계열은 원작 색 노랑 · 전기 타입만(eye_keep)' for n, e in new if is_yellow_eye(e) and not eye_keep(by[n], e)]
    return bad


def colour_spec(cards, app):
    """종마다 그 종의 색(lib/prompt-anthro.js creatureColours — 2안 · GPT 머리색 범위)과 1안 머리 hue(mainHue)"""
    rows = [{'no': c['no'], 'color': c.get('color') or '', 'series': ' / '.join(t for t in [c.get('element'), c.get('element2')] if t)} for c in cards]
    js = ("global.window=global;require('./lib/prompt-spec.js');require('./lib/prompt-anthro.js');const P=window.AtelierPrompt;"
          "const R=JSON.parse(require('fs').readFileSync(0,'utf8'));const out={};"
          "for(const r of R.rows){const st={sourceAppearance:R.app[r.no],cardColor:r.color,series:r.series};out[r.no]={pool:P.creatureColours(st),main:P.mainHue(st)};}"
          "process.stdout.write(JSON.stringify(out))")
    got = subprocess.run(['node', '-e', js], cwd=ROOT, input=json.dumps({'rows': rows, 'app': {str(c['no']): app.get(str(c['no'])) for c in cards}}),
                         capture_output=True, text=True, check=True).stdout
    return json.loads(got)


def alt_body1(c, f, L):
    """1안 체형 열쇠 — 손으로 정한 CARD_BODY → 설계표 body → 없으면 CARD_FIGURE(모래시계 쪽 글이라 hourglass 로 센다)"""
    return L['card'].get(c['name']) or f.get('body') or 'hourglass'


def merged(f):
    """1안 위에 alt 를 덮은 2안(lib/prompt-state.js designOf 와 같은 일)"""
    a = f.get('alt') or {}
    out = dict(f)
    out['face'] = {**f['face'], **(a.get('face') or {})}
    if a.get('hair'): out['hair'] = dict(a['hair'])
    out['impression'] = {**(f.get('impression') or {}), **(a.get('impression') or {})}
    for k in ('skin', 'body', 'hair_color', DETAIL_KEY, 'age', 'palette'):   # palette — 2안 갑옷색 짜임(2026-12-07)
        if a.get(k): out[k] = a[k]
    return out


def all_faces(faces):
    """1안 + 2안 얼굴 — (번호, 안, 얼굴)"""
    out = []
    for no, f in faces.items():
        out.append((no, 1, f['face']))
        if f.get('alt'): out.append((no, 2, merged(f)['face']))
    return out


def alt(names=None, redo=False):
    """우리 2안 — 2안이 없는 종마다(1안은 손대지 않는다). 대상은 그린 종(drawn_new — 새 판 기본 화풍에 그림이 있는 종)이 아닌 종 전부:
    그림 없는 종과 옛 판 그림만 있는 종(2026-11-29 다시 그리기 — 사용자 「2안을 추가 했으니 1안은 그대로 두고, 2안만 설계쪽에 추가」). --card 면 그 종만(그린 종도 2안만), --redo 면 다시"""
    keys, opts, ko, name = spec()
    cards, app, img = load_inputs()
    H, J, L = hair_spec(), imp_spec(), look_spec()
    data = json.load(open(DATA)); faces = data['faces']
    by = {c['name']: c for c in cards}
    root = lines_of(cards)
    line = {}
    for c in cards: line.setdefault(root[c['name']], []).append(str(c['no']))
    drawn = drawn_new(img, H)
    want = [by[n] for n in names] if names else [c for c in sorted(cards, key=lambda c: c['no']) if c['name'] not in drawn]
    for c in want:
        if redo: faces[str(c['no'])].pop('alt', None)
    want = [c for c in want if not faces[str(c['no'])].get('alt')]
    if not want:
        print('[2안] 새로 만들 종이 없다'); return
    want_c = want
    M = mecha_spec(cards, app, faces)   # 의상 디테일(2026-11-29) — 메카 표 · 원작이 쥔 부위
    dcnt = det_count(faces); n_items = sum(len(M['opts'][pt]) for pt in M['parts'])
    COL = colour_spec(cards, app)
    vibes = list(J['vibes'])
    n_alt = sum(1 for f in faces.values() if f.get('alt')) + len(want)
    # ── 얼굴 겹침 — 1안 전부 + 이미 있는 2안을 「다른 얼굴」 로 센다
    taken, four = set(), [set() for _ in GROUPS]
    def add_face(t):
        g = groups(t); taken.add(g)
        for i in range(len(GROUPS)): four[i].add(tuple(x for j, x in enumerate(g) if j != i))
    for _, _, t in all_faces(faces): add_face(t)
    used = {k: {} for k in ALT_FACE_CAP}; vused = {v: 0 for v in vibes}; hcnt = {}; pcnt = {}
    for f in faces.values():
        if f.get('alt'):
            m = merged(f)
            for k in ALT_FACE_CAP: used[k][m['face'][k]] = used[k].get(m['face'][k], 0) + 1
            vused[m['impression']['vibe']] = vused.get(m['impression']['vibe'], 0) + 1
        for h in [f.get('hair') or {}] + ([f['alt']['hair']] if f.get('alt') else []):
            if h.get(HS): hcnt[h[HS]] = hcnt.get(h[HS], 0) + 1
            if h.get(PART): part_count(pcnt, h, h[PART])
    capn = {k: max(2, int(n_alt * v)) for k, v in ALT_FACE_CAP.items()}
    vcap = {v: max(2, int(n_alt * IMP_CAP_VIBE.get(v, IMP_CAP)) + 1) for v in vibes}
    hcap = hair_caps(len(cards) + n_alt)
    # ── 체형 · 피부는 진화 가족마다 하나(1안 규칙과 같이)
    fam_look = {}
    for f in faces.values():
        if f.get('alt') and (f['alt'].get('body') or f['alt'].get('skin')): fam_look.setdefault(root[f['name']], (f['alt'].get('body'), f['alt'].get('skin')))
    bused, sused = {}, {}
    def fam_pick(c):
        r = root[c['name']]
        if r in fam_look: return fam_look[r]
        ms = [c2 for c2 in cards if root[c2['name']] == r]
        rep = rep_of(ms); f = faces[str(c['no'])]
        b1 = alt_body1(c, f, L)
        sc, _ = body_score(rep)
        bavg = max(1.0, n_alt / len(BODIES))   # 2026-11-29 — 체형 열여덟을 고르게(많이 쓴 체형일수록 깎는다 — 새 체형 여섯도 제 몫을 받게)
        for b in sc: sc[b] -= BODY_BAL2 * bused.get(b, 0) / bavg
        bod = [b for b in sorted(sc, key=lambda b: -sc[b]) if b != b1 and not (b1 == 'hourglass' and b == 'hourglass') and (b != 'strong_curvy' or strong_ok(ms))
               and (b != 'muscular_curvy' or muscle_ok(ms))]
        bcap = max(3, int(n_alt * BODY_CAP) + 1)
        k = sum(1 for m in ms if m in want_c)   # 상한은 종 수로 센다(1안 spread 와 같이)
        body = next((b for b in bod if bused.get(b, 0) + k <= (max(2, int(n_alt * MUSCLE_CAP)) if b == 'muscular_curvy' else bcap)), bod[0])
        s1 = f.get('skin')
        ssc, _ = skin_score(rep, L['skin'])
        sk = [v for v in sorted(ssc, key=lambda v: -ssc[v]) if v != s1]
        scap = max(3, int(n_alt * SKIN_CAP) + 1)
        skin = next((v for v in sk if sused.get(v, 0) + k <= scap), sk[0])
        bused[body] = bused.get(body, 0) + k; sused[skin] = sused.get(skin, 0) + k
        fam_look[r] = (body, skin)
        return fam_look[r]
    made = 0
    for c in want:
        no = str(c['no']); f = faces[no]; f1 = f['face']; imp1 = f.get('impression') or {}
        seed = c['name'] + '|alt'
        # 분위기 — 1안과 다르게, 2안끼리 상한
        sc, _, _ = imp_score(c, by, vibes)
        for v in vibes: sc[v] += h01(seed + '|' + v) * .6
        vorder = [v for v in sorted(vibes, key=lambda v: -sc[v]) if v != imp1.get('vibe')]
        vibe = next((v for v in vorder if vused.get(v, 0) < vcap[v]), vorder[0])
        # 얼굴 — 열세 칸 모두 1안과 다르게(빈 칸은 비어도 된다). 원작 단서 점수 + 이름 해시, 분위기에 안 맞는 값은 뺀다
        fsc, why = score(c, app.get(no), keys, opts)
        for k in keys:
            for o in opts[k]:
                fsc[k][o] += h01(seed + '|' + k + '|' + o) * .8
                if o and k in OPTIONAL: fsc[k][o] += .7
                if vibe in VIBE_LIKE.get(o, ()): fsc[k][o] += .6
        def allowed(k, o):
            if o == f1[k] and not (k in OPTIONAL and o == ''): return False
            if vibe in VIBE_NOT.get(o, ()): return False
            return True
        ranked = {k: [o for o in sorted(opts[k], key=lambda o: -fsc[k][o]) if allowed(k, o)] for k in keys}
        mates = [x for x in line[root[c['name']]] if x != no]
        mate_faces = [t for m in mates for _, _, t in all_faces({m: faces[m]})]
        def cheek_ok(t, gk):   # 광대는 윤곽 묶음, 눈매 디테일은 눈 묶음에서만 본다(reface 와 같은 규칙 — 분위기 · 얼굴형)
            ck, dt = (t['cheeks'] if 'cheeks' in gk else ''), (t['eye detail'] if 'eye detail' in gk else '')
            if ck:
                pool = CHEEK_OF.get(t['face shape'], [])
                if vibe in SOFT_V and 'soft full cheeks' in pool: pool = ['soft full cheeks']
                elif vibe in SHARP_V: pool = [x for x in pool if x != 'soft full cheeks']
                if ck not in pool: return False
            if dt and vibe in SOFT_V and dt != 'soft plump aegyo-sal fold under the eyes': return False
            if dt and vibe in LIDS_V and dt not in ('heavy upper lids', 'long thick lashes'): return False
            return True
        # 어울림 규칙(compatible)은 묶음 안에서만 걸린다(윤곽 · 눈) — 묶음마다 맞는 조합을 점수 차례로 늘어놓고, 다섯 묶음의 차례 번호로 찾는다
        glist = []
        for _, gk in GROUPS:
            rows = []
            for combo in itertools.product(*[ranked[k] for k in gk]):
                t = dict(f1, **dict(zip(gk, combo)))
                if compatible(t) and cheek_ok(t, gk): rows.append((sum(fsc[k][v] for k, v in zip(gk, combo)), dict(zip(gk, combo))))
            rows.sort(key=lambda r: (-r[0], tuple(r[1].values())))
            glist.append(rows)
        assert all(glist), ('2안 묶음에 맞는 조합이 없다', c['name'])
        def ok(t, capped):
            g = groups(t)
            if g in taken: return False
            if any(tuple(x for j, x in enumerate(g) if j != i) in four[i] for i in range(len(GROUPS))): return False
            if capped and any(used[k].get(t[k], 0) >= capn[k] for k in ALT_FACE_CAP): return False
            return all(diff(g, groups(m)) >= LINE_MIN for m in mate_faces)
        chosen = None
        G = len(glist)
        for capped in (True, False):
            heap, seen = [(0.0, (0,) * G)], set()
            while heap and len(seen) < 200000:
                cost, idx = heapq.heappop(heap)
                if idx in seen: continue
                seen.add(idx)
                t = {}
                for gi, i in enumerate(idx): t.update(glist[gi][i][1])
                t = {k: t[k] for k in keys}
                if ok(t, capped): chosen = t; break
                for a in range(G):
                    if idx[a] + 1 < len(glist[a]):
                        n = list(idx); n[a] += 1; n = tuple(n)
                        if n not in seen: heapq.heappush(heap, (sum(glist[b][0][0] - glist[b][n[b]][0] for b in range(G)), n))
            if chosen: break
        assert chosen, ('2안 얼굴을 못 찾았다', c['name'])
        add_face(chosen)
        for k in ALT_FACE_CAP: used[k][chosen[k]] = used[k].get(chosen[k], 0) + 1
        vused[vibe] = vused.get(vibe, 0) + 1
        # 머리 — 헤어스타일은 1안과 다른 묶음, 앞머리도 다르게. 같은 계열(1안 · 2안) 머리와 똑같지 않게, 상한(1안 + 2안)
        h1 = f.get('hair') or {}
        dep, cur = 0, c
        while cur.get('from') in by and dep < 9: cur = by[cur['from']]; dep += 1
        hsc, hwhy = hair_score(c, app.get(no), dep, not c.get('to'), H)
        mate_hair = [hair_triple(h) for m in mates for h in [faces[m].get('hair') or {}] + ([faces[m]['alt']['hair']] if faces[m].get('alt') else []) if h.get(HS)]
        cands = []
        for s in H['female'][HS]:
            if s == h1.get(HS): continue
            for Ln in HAIR_LEN[s]:
                for b in BANGS_OK.get(s, H['opts'][HB]):
                    if h1.get(HB) and b == h1[HB]: continue
                    v = hsc[HS][s] + hsc[HL][Ln] + hsc[HB][b] + h01(seed + '|' + s + '|' + Ln + '|' + b) * 1.2 - 1.5 * hcnt.get(s, 0) / max(1, (len(cards) + n_alt) / len(H['female'][HS]))
                    if h1.get(HS) and hair_fam(s) == hair_fam(h1[HS]): v -= 3
                    cands.append((v, {HS: s, HL: Ln, HB: b}))
        cands.sort(key=lambda x: (-x[0], hair_triple(x[1])))
        hair = None
        for strict in (True, False):
            for v, t in cands:
                capk = hcap['bob' if t[HS] == 'bob' else 'all']
                if hcnt.get(t[HS], 0) >= capk: continue
                if hair_triple(t) in mate_hair: continue
                if strict and h1.get(HS) and hair_fam(t[HS]) == hair_fam(h1[HS]): continue
                hair = t; break
            if hair: break
        assert hair, ('2안 머리를 못 찾았다', c['name'])
        hcnt[hair[HS]] = hcnt.get(hair[HS], 0) + 1
        hp = part_pick(c['name'] + '|' + ALT_WORLD + '|2|parting', hair, pcnt)   # 가르마(2026-11-29) — 앞머리가 드러낼 때만(parting 과 같은 해시)
        if hp: hair[PART] = hp
        # 머리색 — 그 종의 색에서 1안 메인색(hue)이 아닌 것. 없으면 같은 hue 의 다른 결
        col = COL[no]
        pool = [x for x in col['pool'] if x['hue'] != col['main']]
        if not pool: pool = [x for x in col['pool'] if x['en'] != col['main']]
        hce = pool[int(h01(seed + '|hair colour') * len(pool)) % len(pool)]; hc = hce['en']
        eyes = alt_eyes(c, col, imp1.get('eyes', ''), hce, seed)
        body, skin = fam_pick(c)
        # 의상 디테일(2026-11-29) — 1안 디테일과 하나도 안 겹치게, 같은 계열(1안 · 2안)과 같은 둘 없이
        davg = max(1.0, (sum(1 for x in faces.values() if x.get(DETAIL_KEY)) + sum(1 for x in faces.values() if (x.get('alt') or {}).get(DETAIL_KEY)) + 1) * 2 / n_items)
        det = det_pick(M, c, c['name'] + '|' + ALT_WORLD + '|2|detail', dcnt, det_line_sets(faces, line, root, c['name'], (no, 2)), det_items(f.get(DETAIL_KEY)), davg)
        for it in det_items(det): dcnt[it] = dcnt.get(it, 0) + 1
        dko = ' · '.join(f"{M['ko_part'][pt]} {M['ko'][pt][k]}" for pt, k in det.items())
        why = (f"2안({ALT_DATE}) — 분위기 {J['vibes'][vibe][0]} · 머리 {H['ko'][HS][hair[HS]]}({FAM_KO.get(hair_fam(hair[HS]), '')}) · 머리색 {hc} · 눈 {eyes} · 체형 {body} · 피부 {skin} · 디테일 {dko}")
        f['alt'] = {'face': {k: v for k, v in chosen.items() if v != f1[k]}, 'hair': hair, 'hair_color': hc,
                    'impression': {'vibe': vibe, 'eyes': eyes}, 'skin': skin, 'body': body, DETAIL_KEY: det, 'why': why}
        made += 1
    with open(DATA, 'w', encoding='utf-8') as fh:   # build 와 같은 꼴
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    print(f'[2안] 만든 종 {made} · 2안이 있는 종 {sum(1 for f in faces.values() if f.get("alt"))}')


def pick(name, variant):
    """고른 안 — 사용자가 세계컷 여섯 장 가운데 2안(3 · 4번)을 고르면 2, 1안이나 GPT 설계를 고르면 1(칸을 지운다)"""
    data = json.load(open(DATA)); faces = data['faces']
    f = next((v for v in faces.values() if v['name'] == name), None)
    if not f: sys.exit(f'카드가 없다: {name}')
    if variant == 2:
        if not f.get('alt'): sys.exit(f'{name} 에 2안이 없다 — python3 tools/face-design.py alt --card {name}')
        f['pick'] = {ALT_WORLD: 2}
    else:
        f.pop('pick', None)
    with open(DATA, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    print(f'[고른 안] {name} {ALT_WORLD} = {variant}안')


# ── 의상 디테일(2026-11-29 세계컷 확장) ─────────────────────────────────────────────────────
# 사용자 「가장 눈에 띄는 변화는 실루엣이나 체형, 외모, 머리스타일에 변화를 주는거라 그쪽도 더 늘려보자」 → 「응 추천대로해주고, 실루엣은 아까 위에 추천한거처럼 의상디테일 칸도 넣자」.
# 큰 실루엣 하나가 옷 전체를 정하던 것에 디테일 둘을 얹는다 — data/concept-mecha.json 의 부위 부품(parts — 어깨 · 흉부 · 팔 · 허리·골반 · 다리·부츠 · 등 유닛 · 머리)을
# 그대로 디테일 칸으로 쓴다(detail.parts). 값 outfit_detail = {부위: 부품 열쇠} 둘(서로 다른 부위) — 1안은 그림 없는 종(data/img.json 에 없는 종)만, 2안(alt.outfit_detail)은 전부.
# 고르는 법: 원작 특징이 쥔 부위(자동 초안 owns — 머리 장식 · 꼬리 · 날개)는 빼고, skin(드러난 어깨 · 쇄골 흉갑 · 하이컷 — 노출을 올린다)은 안 고른다.
# 점수 = 타입 추천 부품(types[타입][부위]) + 종 이름 해시 − 많이 쓴 값. 같은 진화 계열(1안 · 2안)끼리 같은 둘이 없고, 2안은 1안 디테일과 하나도 겹치지 않는다.
# 실루엣은 지시문 묶음이 정한다 — 그 타입 추천 실루엣 가운데 이 디테일과 맞는 것(owns · not_with)이 셋 이상 남는 둘만 고른다(묶음은 맞는 실루엣에서 고른다).
DETAIL_KEY = 'outfit_detail'
DET_TYPE_W, DET_HASH_W, DET_BAL = .8, 1.0, 1.2
DET_FIT_MIN = 3


def mecha_spec(cards, app, faces):
    """메카 표(data/concept-mecha.json)와 종마다 원작 특징이 쥔 부위(lib/concept-mecha.js speciesOf(...).owns) · 타입"""
    js = ("global.window=global;require('./lib/prompt-spec.js');require('./lib/prompt-anthro.js');const CM=require('./lib/concept-mecha.js');"
          "const fs=require('fs');const C=JSON.parse(fs.readFileSync('data/concept-mecha.json','utf8'));const R=JSON.parse(fs.readFileSync(0,'utf8'));"
          "const by={};R.cards.forEach(c=>{by[c.name]=c;});const M=CM.make(C,{faces:R.faces,appearance:R.app,cards:by,P:window.AtelierPrompt});"
          "const sp={};R.cards.forEach(c=>{const x=M.speciesOf(c.name)||{};sp[c.name]={owns:x.owns||[],types:x.types||[]};});"
          "process.stdout.write(JSON.stringify({C:C,sp:sp}))")
    got = subprocess.run(['node', '-e', js], cwd=ROOT, input=json.dumps({'cards': cards, 'app': app, 'faces': faces}), capture_output=True, text=True, check=True).stdout
    j = json.loads(got)
    C = j['C']
    D = C['detail']
    opts = {pt: [o for o in C['parts'][pt] if o.get('en') and not o.get('skin')] for pt in D['parts']}
    sil = {x['key']: x for x in C['silhouettes']}
    return {'C': C, 'sp': j['sp'], 'parts': D['parts'], 'opts': opts, 'sil': sil,
            'ko_part': {x['key']: x['ko'] for x in C['slots']}, 'ko': {pt: {o['key']: o['ko'] for o in C['parts'][pt]} for pt in D['parts']}}


def det_fits(M, sil_key, det):
    """lib/concept-mecha.js fits 와 같은 일 — 디테일 둘이 이 실루엣과 맞나"""
    sl = M['sil'].get(sil_key) or {}
    for pt, k in det.items():
        o = next((x for x in M['opts'].get(pt, []) if x['key'] == k), None)
        if not o or pt in (sl.get('owns') or []) or sil_key in (o.get('not_with') or []): return False
    return True


def det_pool(M, c):
    """그 종 타입 추천 실루엣(넓힌 여섯 — 두 타입이면 합친 것)"""
    out = []
    for t in [x for x in [c.get('element'), c.get('element2')] if x]:
        for k in (M['C']['types'].get(str(t).lower()) or {}).get('silhouette', []):
            if k not in out: out.append(k)
    return out or [k for k in M['sil'] if k != 'none']


def det_items(det):
    return {(pt, k) for pt, k in (det or {}).items()}


def det_pick(M, c, seed, cnt, avoid_sets, ban_items, avg):
    """디테일 둘 — 원작이 쥔 부위 · skin 값 빼고, 계열과 같은 둘(avoid_sets) · 금지 값(ban_items — 2안은 1안 값) 없이, 맞는 실루엣이 DET_FIT_MIN 개 이상 남게"""
    owns = set((M['sp'].get(c['name']) or {}).get('owns') or [])
    types = [str(t).lower() for t in [c.get('element'), c.get('element2')] if t]
    pool = det_pool(M, c)
    items = []
    for pt in M['parts']:
        if pt in owns: continue
        for o in M['opts'][pt]:
            if (pt, o['key']) in ban_items: continue
            v = h01(seed + '|' + pt + '|' + o['key']) * DET_HASH_W - DET_BAL * cnt.get((pt, o['key']), 0) / max(1.0, avg)
            for i, t in enumerate(types):
                if o['key'] in (M['C']['types'].get(t) or {}).get(pt, []): v += DET_TYPE_W * (1 if i == 0 else .5)
            items.append((v, pt, o['key']))
    best = None
    for strict in (True, False):
        for a in range(len(items)):
            for b in range(a + 1, len(items)):
                va, pa, ka = items[a]; vb, pb, kb = items[b]
                if pa == pb: continue
                det = {pa: ka, pb: kb} if M['parts'].index(pa) < M['parts'].index(pb) else {pb: kb, pa: ka}
                if frozenset(det_items(det)) in avoid_sets: continue
                if strict and sum(1 for k in pool if det_fits(M, k, det)) < DET_FIT_MIN: continue
                if best is None or va + vb > best[0] or (va + vb == best[0] and sorted(det.items()) < sorted(best[1].items())): best = (va + vb, det)
        if best: break
    assert best, ('디테일 둘을 못 찾았다', c['name'])
    return best[1]


def det_count(faces):
    cnt = {}
    for f in faces.values():
        for det in [f.get(DETAIL_KEY)] + [(f.get('alt') or {}).get(DETAIL_KEY)]:
            for it in det_items(det): cnt[it] = cnt.get(it, 0) + 1
    return cnt


def det_line_sets(faces, line, root, name, skip=None):
    """같은 진화 계열의 디테일 둘(1안 · 2안) — 겹치지 않게 피할 묶음"""
    out = set()
    for m in line[root[name]]:
        f = faces[m]
        for v, det in ((1, f.get(DETAIL_KEY)), (2, (f.get('alt') or {}).get(DETAIL_KEY))):
            if det and (m, v) != skip: out.add(frozenset(det_items(det)))
    return out


def detail(names=None, redo=False):
    """의상 디테일 — 1안은 그림 없는 종(data/img.json 에 없는 종)만, 2안은 2안이 있는 종 전부. 이미 있으면 그대로(--redo 면 다시).
    그림이 있는 종의 1안은 손대지 않는다(2026-11-29 「1안 그대로」) — 그 종의 1안 outfit_detail 은 없다"""
    cards, app, img = load_inputs()
    data = json.load(open(DATA)); faces = data['faces']
    M = mecha_spec(cards, app, faces)
    by = {c['name']: c for c in cards}
    root = lines_of(cards)
    line = {}
    for c in cards: line.setdefault(root[c['name']], []).append(str(c['no']))
    want = [by[n] for n in names] if names else sorted(cards, key=lambda c: c['no'])
    if redo:
        for c in want:
            f = faces[str(c['no'])]
            f.pop(DETAIL_KEY, None)
            if f.get('alt'): f['alt'].pop(DETAIL_KEY, None)
    cnt = det_count(faces)
    n_items = sum(len(M['opts'][pt]) for pt in M['parts'])
    made = {1: 0, 2: 0}
    for v in (1, 2):
        for c in want:
            no = str(c['no']); f = faces[no]
            tgt = f if v == 1 else f.get('alt')
            if tgt is None or tgt.get(DETAIL_KEY): continue
            if v == 1 and c['name'] in img: continue
            total = sum(1 for x in faces.values() if x.get(DETAIL_KEY)) + sum(1 for x in faces.values() if (x.get('alt') or {}).get(DETAIL_KEY))
            avg = max(1.0, (total + 1) * 2 / n_items)
            ban = det_items(f.get(DETAIL_KEY)) if v == 2 else det_items((f.get('alt') or {}).get(DETAIL_KEY))
            det = det_pick(M, c, c['name'] + '|' + ALT_WORLD + '|' + str(v) + '|detail', cnt, det_line_sets(faces, line, root, c['name'], (no, v)), ban, avg)
            tgt[DETAIL_KEY] = det
            for it in det_items(det): cnt[it] = cnt.get(it, 0) + 1
            made[v] += 1
    data['note'] = DATA_NOTE
    data.setdefault('rules', {})['hair'] = hair_rules()   # 머리 여덟(2026-11-29)이 든 규칙
    with open(DATA, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    print(f'[의상 디테일] 1안 {made[1]} · 2안 {made[2]} · 가진 1안 {sum(1 for f in faces.values() if f.get(DETAIL_KEY))} · 2안 {sum(1 for f in faces.values() if (f.get("alt") or {}).get(DETAIL_KEY))}')


def check_detail(faces, cards, img, quiet=False, M=None):
    """의상 디테일 — 값은 표의 부위 · 부품(skin 아님) · 서로 다른 부위 둘 · 원작이 쥔 부위 아님 · 그림 있는 종의 1안엔 없다 · 그림 없는 종 1안 · 모든 2안에 있다 ·
    2안은 1안 값과 안 겹친다 · 같은 계열(1안 · 2안)에 같은 둘이 없다 · 맞는 타입 추천 실루엣이 둘 이상"""
    bad = []
    M = M or mecha_spec(cards, json.load(open(os.path.join(ROOT, 'data', 'source-appearance.json')))['entries'], faces)
    root = lines_of(cards)
    sets = {}
    for c in cards:
        f = faces[str(c['no'])]
        owns = set((M['sp'].get(c['name']) or {}).get('owns') or [])
        for v, det in ((1, f.get(DETAIL_KEY)), (2, (f.get('alt') or {}).get(DETAIL_KEY))):
            tag = f"{c['name']} {v}안 의상 디테일"
            if det is None:
                if v == 1 and c['name'] not in img: bad.append(tag + ' 없음 — python3 tools/face-design.py detail')
                if v == 2 and f.get('alt'): bad.append(tag + ' 없음 — python3 tools/face-design.py detail')
                continue
            if v == 1 and c['name'] in img: bad.append(tag + ' — 그림이 있는 종의 1안은 그대로(디테일 없이)')
            if not isinstance(det, dict) or len(det) != 2: bad.append(tag + f' 은 서로 다른 부위 둘 {det}'); continue
            for pt, k in det.items():
                if pt not in M['parts'] or not any(o['key'] == k for o in M['opts'][pt]): bad.append(tag + f' {pt}={k} 는 표의 값이 아니다(skin 값 · 없는 값)')
                elif pt in owns: bad.append(tag + f' {pt} 는 원작 특징이 쥔 부위')
            if list(det) != [pt for pt in M['parts'] if pt in det]: bad.append(tag + ' 칸 차례가 표와 다르다')
            if sum(1 for k in det_pool(M, c) if det_fits(M, k, det)) < 2: bad.append(tag + ' 과 맞는 타입 추천 실루엣이 둘이 안 된다')
            sets.setdefault(root[c['name']], []).append((c['name'], v, frozenset(det_items(det))))
        a, b = det_items(f.get(DETAIL_KEY)), det_items((f.get('alt') or {}).get(DETAIL_KEY))
        if a & b: bad.append(f"{c['name']} 2안 의상 디테일이 1안과 겹친다 {sorted(a & b)}")
    for r, ms in sets.items():
        for i in range(len(ms)):
            for j in range(i + 1, len(ms)):
                if ms[i][2] == ms[j][2]: bad.append(f'계열 {r}: {ms[i][0]} {ms[i][1]}안 · {ms[j][0]} {ms[j][1]}안 의상 디테일이 같다')
    if not quiet:
        n1 = sum(1 for f in faces.values() if f.get(DETAIL_KEY)); n2 = sum(1 for f in faces.values() if (f.get('alt') or {}).get(DETAIL_KEY))
        print(f'[의상 디테일] 1안 {n1} · 2안 {n2} · 문제 {len(bad)}')
    return bad


# ── 2안 갑옷색 짜임(2026-12-07 사용자 「세계컷 설계 1,2 안의 색상 구성을 다르게 해줘. 삼국공방처럼」 → 「같은 계열 안에서 바꾸기」) ──────────────
# 삼국 공방 palette_personal(계열 · shade · 금속 · 덧색 — 2안은 세 칸 모두 1안과 다르다)의 포켓몬 판. 1안 PALETTE 줄(그 종의 색, 몸 색 먼저)은 그대로 두고
# 2안 alt.palette = {family, lead, rest, metal, accent, why}: family = 그 종의 메인색 hue(도감 색 — 「같은 계열」), lead = 그 계열 shade(1안 첫 색과 다른 결 — 같은 hue 면 밝기를 바꾼다),
# rest = 1안 색 가운데 계열 hue · 덧색이 아닌 것(1안 차례 — 1안 첫 색이 다른 hue 면 둘째 색으로 내려간다), metal = 계열에 어울리는 금속,
# accent = 그 종의 색(creatureColours — 원작 · 타입색 · 결) 또는 무채색 결 가운데 계열 · 2안 머리색 hue 가 아니고 1안 첫 색이 아닌 것.
# 계열 안에서 (lead, metal, accent) 짝은 겹치지 않고, 같은 진화 계열의 (lead, metal) 은 되도록 다르게. 그린 종(drawn_new — 2안 잠금)은 건너뛴다(--card 로 부를 때만).
PAL_KEY = 'palette'
PAL_DATE = '2026-12-07'
PAL_TONE = {'l': re.compile(r'\b(pale|light|pastel|soft)\b'), 'd': re.compile(r'\b(dark|deep)\b')}
PAL_SHADE_V = {   # shade 의 밝기(l 밝음 · m 중간 · d 어두움) — 1안 첫 색과 같은 hue 면 다른 밝기를 먼저
    'red': {'crimson': 'm', 'scarlet': 'm', 'ruby': 'd', 'cherry': 'm', 'brick': 'd', 'coral_red': 'l'},
    'pink': {'rose': 'm', 'blush': 'l', 'magenta': 'd', 'bubblegum': 'm', 'dusty_rose': 'm', 'salmon': 'l'},
    'yellow': {'lemon': 'l', 'golden': 'm', 'mustard': 'd', 'sunflower': 'm', 'butter': 'l', 'honey': 'm'},
    'green': {'emerald': 'm', 'forest': 'd', 'mint': 'l', 'moss': 'd', 'jade': 'm', 'lime': 'l'},
    'blue': {'sky': 'l', 'cobalt': 'd', 'azure': 'm', 'navy': 'd', 'powder': 'l', 'cerulean': 'm'},
    'purple': {'violet': 'm', 'plum': 'd', 'lavender': 'l', 'amethyst': 'm', 'orchid': 'm', 'lilac': 'l'},
    'brown': {'chestnut': 'm', 'caramel': 'l', 'chocolate': 'd', 'cinnamon': 'm', 'mocha': 'd', 'tan_brown': 'l'},
    'white': {'pearl': 'l', 'snow': 'l', 'ivory': 'l', 'cream': 'l', 'silver_white': 'l', 'moon': 'l'},
    'black': {'jet': 'd', 'onyx': 'd', 'charcoal': 'd', 'ink': 'd', 'obsidian': 'd', 'soft_black': 'd'},
    'grey': {'slate': 'd', 'steel_grey': 'm', 'ash': 'm', 'silver_grey': 'l', 'dove': 'l', 'pewter': 'm'}}
PAL_METAL_WORDS = {'silver', 'gold', 'golden', 'bronze', 'copper', 'brass', 'steel', 'chrome', 'platinum', 'gunmetal'}


def pal_clash(T, metal, accent):
    """덧색 낱말이 금속 낱말과 겹치나(「polished silver trim and a touch of silver」)"""
    mt = next((y for y in T['metals'] if y['key'] == metal), {'en': ''})
    return bool(set(str(accent).lower().replace('-', ' ').split()) & set(mt['en'].split()) & PAL_METAL_WORDS)


PAL_W = {'hash': 1.0, 'bal': 1.2, 'value': 1.0, 'own': 1.0, 'type': .6}


def palette_spec(cards, app):
    """종마다 1안 색(lib/prompt-anthro.js palette) · 그 종의 색(creatureColours) · 메인 hue(mainHue)와 표(S.PALETTE_ALT · HAIR_HUES)"""
    rows = [{'no': c['no'], 'color': c.get('color') or '', 'series': ' / '.join(t for t in [c.get('element'), c.get('element2')] if t)} for c in cards]
    js = ("global.window=global;require('./lib/prompt-spec.js');require('./lib/prompt-anthro.js');const P=window.AtelierPrompt,S=window.AtelierSpec;"
          "const R=JSON.parse(require('fs').readFileSync(0,'utf8'));const out={};"
          "for(const r of R.rows){const st={sourceAppearance:R.app[r.no],cardColor:r.color,series:r.series};out[r.no]={pal:P.palette(st),pool:P.creatureColours(st),main:P.mainHue(st)};}"
          "process.stdout.write(JSON.stringify({sp:out,T:S.PALETTE_ALT,hues:S.HAIR_HUES,types:S.TYPE_HAIR}))")
    got = subprocess.run(['node', '-e', js], cwd=ROOT, input=json.dumps({'rows': rows, 'app': {str(c['no']): app.get(str(c['no'])) for c in cards}}),
                         capture_output=True, text=True, check=True).stdout
    j = json.loads(got)
    hues = [(h, re.compile(r'\b(' + r + r')\b')) for h, r in j['hues']]
    j['hue'] = lambda t: next((h for h, rx in hues if rx.search(str(t or '').lower())), '')
    extra = [(h, re.compile(r'\b(' + r + r')\b')) for h, r in j['T'].get('accentHues') or []]   # 덧색 hue — HAIR_HUES 로 못 읽는 낱말(tan · beige · ochre …)만
    j['ahue'] = lambda t: j['hue'](t) or next((h for h, rx in extra if rx.search(str(t or '').lower())), '')
    return j


def pal_value(word):
    w = str(word or '').lower()
    return 'l' if PAL_TONE['l'].search(w) else 'd' if PAL_TONE['d'].search(w) else 'm'


def pal_parts(PS, c, f):
    """한 종의 2안 갑옷색 재료 — (계열, 1안 색, shade 후보, 금속 후보, 덧색 후보[(글, 점수)], 2안 머리 hue)"""
    sp = PS['sp'][str(c['no'])]; T = PS['T']; hue = PS['hue']
    fam = sp['main']
    if fam not in T['shades']: return None
    p1 = sp['pal']
    hc = ((f.get('alt') or {}).get('hair_color')) or ''
    hair = PS['ahue'](hc)
    shades = [x['key'] for x in T['shades'][fam] if x['en'] not in p1]
    metals = [m['key'] for m in T['metals'] if fam in m['fit']]
    types = {str(PS['types'].get(str(t).lower(), '')) for t in [c.get('element'), c.get('element2')] if t}
    first = p1[0] if p1 else ''
    acc = []
    for x in [y['en'] for y in sp['pool']] + list(T['neutrals']):
        h = PS['ahue'](x)
        if not PS['hue'](x) or x in [a for a, _ in acc] or x == first or x == hc or h == fam or h == hair: continue   # 덧색은 머리 hue 표(HAIR_HUES)로 읽히는 낱말만
        acc.append((x, PAL_W['own'] if x in p1 else PAL_W['type'] if x in types else .3 if x not in T['neutrals'] else 0))
    return fam, p1, shades, metals, acc, hair


def pal_rest(PS, fam, p1, accent):
    return [x for x in p1 if PS['hue'](x) != fam and x != accent]


def pal_acc_bad(PS, fam, p1, metal, accent, hair):
    """덧색이 묻히는 자리(2026-12-07 검토) — hue 를 못 읽음 · 계열 · 2안 머리색 · 나머지 색 · 금속 갈래와 같은 hue. 빈 목록이면 괜찮다"""
    h = PS['ahue'](accent)
    if not PS['hue'](accent): return ['hue 를 못 읽는 덧색(HAIR_HUES)']
    out = []
    if h == fam: out.append(f'계열 {fam} 과 같은 hue')
    if hair and h == hair: out.append(f'2안 머리색 hue {hair}')
    rh = {PS['ahue'](y) for y in pal_rest(PS, fam, p1, accent)}
    if h in rh: out.append(f'나머지 색과 같은 hue {h}')
    mt = next((y for y in PS['T']['metals'] if y['key'] == metal), {})
    if mt.get('hue') == h: out.append(f"금속 {metal}({mt['hue']}) 과 같은 갈래")
    return out


def palette(names=None, redo=False):
    """2안 갑옷색 짜임 — 2안이 있고 그린 종(drawn_new)이 아닌 종마다(--card 면 그 종 — 그린 종도). 이미 있으면 그대로(--redo 면 다시). 1안은 손대지 않는다"""
    cards, app, img = load_inputs()
    H = hair_spec()
    data = json.load(open(DATA)); faces = data['faces']
    PS = palette_spec(cards, app); T = PS['T']
    by = {c['name']: c for c in cards}
    drawn = drawn_new(img, H)
    root = lines_of(cards)
    want = [by[n] for n in names] if names else [c for c in sorted(cards, key=lambda c: c['no']) if c['name'] not in drawn]
    if redo:
        for c in want: (faces[str(c['no'])].get('alt') or {}).pop(PAL_KEY, None)
    used, cnt_l, cnt_m, cnt_a, line_pairs = set(), {}, {}, {}, {}
    for c in cards:
        a = (faces[str(c['no'])].get('alt') or {}).get(PAL_KEY)
        if a:
            used.add((a['family'], a['lead'], a['metal'], a['accent'])); cnt_l[(a['family'], a['lead'])] = cnt_l.get((a['family'], a['lead']), 0) + 1
            cnt_m[(a['family'], a['metal'])] = cnt_m.get((a['family'], a['metal']), 0) + 1; cnt_a[a['accent']] = cnt_a.get(a['accent'], 0) + 1; line_pairs.setdefault(root[c['name']], set()).add((a['lead'], a['metal']))
    made, skip = 0, []
    for c in want:
        f = faces[str(c['no'])]
        if not f.get('alt') or f['alt'].get(PAL_KEY): continue
        parts = pal_parts(PS, c, f)
        if not parts or not parts[2] or not parts[3] or not parts[4]: skip.append(c['name']); continue
        fam, p1, shades, metals, acc, hair = parts
        v1 = pal_value(p1[0]) if p1 and PS['hue'](p1[0]) == fam else ''
        nf = sum(1 for x in faces.values() if (x.get('alt') or {}).get(PAL_KEY, {}).get('family') == fam) + 1
        seed = c['name'] + '|' + ALT_WORLD + '|palette'
        sl = sorted(shades, key=lambda k: -(h01(seed + '|l|' + k) * PAL_W['hash'] - PAL_W['bal'] * cnt_l.get((fam, k), 0) * len(shades) / nf
                                            + (PAL_W['value'] if v1 and PAL_SHADE_V[fam].get(k) != v1 else 0)))
        ml = sorted(metals, key=lambda k: -(h01(seed + '|m|' + k) * PAL_W['hash'] - PAL_W['bal'] * cnt_m.get((fam, k), 0) * len(metals) / nf))
        nn = (sum(cnt_a.get(y, 0) for y in T['neutrals']) + 1) / len(T['neutrals'])   # 무채색 결은 고르게
        al = sorted(acc, key=lambda xs: -(xs[1] + h01(seed + '|a|' + xs[0]) * .5
                                          - (PAL_W['bal'] * cnt_a.get(xs[0], 0) / nn * .5 if xs[0] in T['neutrals'] else 0)))
        got = None
        for strict in (True, False):
            for k in sl:
                for m in ml:
                    if strict and (k, m) in line_pairs.get(root[c['name']], set()): continue
                    for x, _ in al:
                        if (fam, k, m, x) in used or pal_clash(T, m, x) or pal_acc_bad(PS, fam, p1, m, x, hair): continue
                        got = (k, m, x); break
                    if got: break
                if got: break
            if got: break
        if not got and not any(not pal_acc_bad(PS, fam, p1, '', x, hair) for x, _ in acc):   # 어느 덧색도 묻힌다(그 종의 색이 다 무채색) — 덧색 없이
            got = next(((k, m, '') for k in sl for m in ml if (fam, k, m, '') not in used), None)
        if not got: skip.append(c['name']); continue
        k, m, x = got
        rest = pal_rest(PS, fam, p1, x)
        sh = next(y for y in T['shades'][fam] if y['key'] == k); mt = next(y for y in T['metals'] if y['key'] == m)
        moved = f" · 1안 첫 색 {p1[0]} 은 둘째 색으로" if p1 and PS['hue'](p1[0]) != fam and p1[0] in rest else ''
        f['alt'][PAL_KEY] = {'family': fam, 'lead': k, 'rest': rest, 'metal': m, 'accent': x,
                             'why': f'2안 갑옷색({PAL_DATE}) — 계열 {fam} · 주색 {sh["ko"]}({sh["en"]}) · 금속 {mt["ko"]} · 덧색 {x or "없음(어느 덧색도 묻힌다)"}{moved}'}
        used.add((fam, k, m, x)); cnt_l[(fam, k)] = cnt_l.get((fam, k), 0) + 1; cnt_m[(fam, m)] = cnt_m.get((fam, m), 0) + 1; cnt_a[x] = cnt_a.get(x, 0) + 1
        line_pairs.setdefault(root[c['name']], set()).add((k, m)); made += 1
    data['note'] = DATA_NOTE
    with open(DATA, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    have = sum(1 for x in faces.values() if (x.get('alt') or {}).get(PAL_KEY))
    print(f'[2안 갑옷색] 새로 {made} · 가진 2안 {have} · 못 정한 종 {len(skip)}' + (' — ' + ', '.join(skip[:20]) if skip else ''))


def pal_text(T, a):
    """lib/prompt-anthro.js paletteAlt 와 같은 글(문서용)"""
    sh = next((y for y in T['shades'].get(a.get('family'), []) if y['key'] == a.get('lead')), None)
    mt = next((y for y in T['metals'] if y['key'] == a.get('metal')), None)
    if not sh or not mt or a.get('accent') is None: return ''
    r = [x for x in a.get('rest') or [] if x]
    rs = ', '.join(r[:-1]) + ' and ' + r[-1] if len(r) > 1 else (r[0] if r else '')
    acc = T['accent'].replace('{accent}', a['accent']) if a['accent'] else ''
    return (T['tpl'] if len(r) > 1 else T['tplRest1'] if r else T['tplOne']).replace('{lead}', sh['en']).replace('{rest}', rs).replace('{metal}', mt['en']).replace('{accent}', acc)


def check_palette(faces, cards, img, quiet=False, PS=None):
    """2안 갑옷색 — 그린 종이 아닌 2안은 다 있다 · 계열 = 메인 hue · shade 는 그 계열 표에 있고 1안 색 낱말이 아니다 · 금속은 계열에 어울린다 ·
    덧색은 그 종의 색 · 무채색 결이고 계열 · 2안 머리색 hue 가 아니며 1안 첫 색이 아니다 · rest 는 1안 색에서 정한 그대로 · 계열 안 (shade, 금속, 덧색) 겹침 없음 · 1안엔 없다"""
    bad = []
    app = json.load(open(os.path.join(ROOT, 'data', 'source-appearance.json')))['entries']
    PS = PS or palette_spec(cards, app); T = PS['T']
    drawn = drawn_new(img, hair_spec())
    seen = {}
    for c in cards:
        f = faces[str(c['no'])]
        tag = f"{c['name']} 2안 갑옷색"
        if f.get(PAL_KEY): bad.append(f"{c['name']} 1안에 갑옷색 짜임이 있다 — 1안은 그 종의 색 그대로")
        a = (f.get('alt') or {}).get(PAL_KEY)
        if not a:
            if f.get('alt') and c['name'] not in drawn: bad.append(tag + ' 없음 — python3 tools/face-design.py palette')
            continue
        parts = pal_parts(PS, c, f)
        if not parts: bad.append(tag + ' — 계열 hue 를 못 읽었다'); continue
        fam, p1, shades, metals, acc, hair = parts
        if a.get('family') != fam: bad.append(tag + f" 계열 {a.get('family')} ≠ 메인 hue {fam}")
        if a.get('lead') not in shades: bad.append(tag + f" 주색 {a.get('lead')} 은 {fam} 계열 shade 가 아니거나 1안 색 낱말")
        if a.get('metal') not in metals: bad.append(tag + f" 금속 {a.get('metal')} 은 {fam} 계열에 안 어울린다")
        if a.get('accent') == '':
            if any(not pal_acc_bad(PS, fam, p1, '', x, hair) for x, _ in acc): bad.append(tag + ' 덧색 없음 — 묻히지 않는 덧색이 있다')
        elif a.get('accent') not in [x for x, _ in acc]: bad.append(tag + f" 덧색 {a.get('accent')} — 그 종의 색 · 무채색 결이 아니거나 계열 · 머리색 hue · 1안 첫 색")
        if a.get('rest') != pal_rest(PS, fam, p1, a.get('accent')): bad.append(tag + f" 나머지 색 {a.get('rest')} ≠ 1안 색에서 정한 것 {pal_rest(PS, fam, p1, a.get('accent'))}")
        if not pal_text(T, a): bad.append(tag + ' — 글을 못 만든다')
        if pal_clash(T, a.get('metal'), a.get('accent')): bad.append(tag + f" 덧색 {a.get('accent')} 이 금속 {a.get('metal')} 과 같은 낱말")
        for why in (pal_acc_bad(PS, fam, p1, a.get('metal'), a.get('accent'), hair) if a.get('accent') else []): bad.append(tag + f" 덧색 {a.get('accent')} 이 묻힌다 — {why}")
        k = (a.get('family'), a.get('lead'), a.get('metal'), a.get('accent'))
        if k in seen: bad.append(tag + f' — 계열 안 짝이 {seen[k]} 과 같다 {k[1:]}')
        seen.setdefault(k, c['name'])
    if not quiet:
        n = sum(1 for f in faces.values() if (f.get('alt') or {}).get(PAL_KEY))
        print(f'[2안 갑옷색] {n}종(그린 종 {len(drawn)} 은 2안 잠금) · 문제 {len(bad)}')
    return bad


# ── 세계컷 가슴 재단(2026-12-09) ──────────────────────────────────────────────────────────────
# 사용자 「세계컷, 일상컷 공통 의상중에 언더붑이나 사이드붑의상도 있음 좋겠는데」 → 「모든 공방」(공방 공통 규칙). 설계마다 chest — 1안은 설계표 chest, 2안은 alt.chest.
# 비면 cleavage(지금 글 그대로) · underboob · sideboob(lib/prompt-spec.js CHEST — 글은 다섯 공방이 같다). 지시문은 노출 줄의 cleavage 마디만 바꾼다(lib/prompt-anthro.js chestCut).
# 이 공방의 노출 줄은 메카 노출(MECHA_EXPOSE — 네 곳 가운데 종 이름 해시로 두 곳)이라 가슴 창(chest)이 열린 종의 설계만 받는다 — 나머지는 가슴을 장갑이 덮는다.
# 나누기: 그림이 있는 설계는 건드리지 않는다(1안 — data/img.json 에 경장 ① 이 있는 종, 2안 — 새 판에 그린 종 · 고른 안 2). 가슴 창이 열린 설계를
# 번호 · 안 차례로 세며 다섯에 하나 underboob(0) · 하나 sideboob(2) — 잠근 설계도 세기만 해서 그림이 늘어도 다른 설계의 값이 안 바뀐다.
# 1안 · 2안이 이웃 자리라 같은 종 두 안이 같은 non-cleavage 가 되지 않는다. 바꾼 지시문이 낱말 상한(CHEST_CAPS — 검사의 상한)을 넘으면 cleavage.
CHEST_KEY = 'chest'
CHEST_CYCLE = ['underboob', 'cleavage', 'sideboob', 'cleavage', 'cleavage']
CHEST_CAPS = {'create': 1200, 'reference': 800, 'line': 700}   # tests/prompt-sections.cjs WORDS(새 인물 · 이어가기) · tests/face-design.cjs 앵커 예산(1안 줄 꼴 glossy_promo — 그 검사의 입력 그대로)


def chest_spec(cards, app, faces):
    """종 · 안마다 — 노출 줄에 cleavage 마디가 있나(from), 가슴 재단 값별 낱말 수 최댓값(caps 종류별), 바뀌었나. 생성기 손(lib/prompt-anthro.js · lib/prompt-state.js) 그대로"""
    js = ("const fs=require('fs'),vm=require('vm');const ctx={window:{},console};vm.createContext(ctx);"
          "for(const f of ['prompt-spec','casual-tree','casual-tree-v2','concept-mecha','prompt-anthro','prompt-lifestyle'])vm.runInContext(fs.readFileSync('lib/'+f+'.js','utf8'),ctx);"
          "const S=ctx.window.AtelierSpec,P=ctx.window.AtelierPrompt,ST=require('./lib/prompt-state.js');const R=JSON.parse(fs.readFileSync(0,'utf8'));"
          "const concept=JSON.parse(fs.readFileSync('data/concept-mecha.json','utf8')),tree=JSON.parse(fs.readFileSync('data/casual-tree.json','utf8'));"
          "const W=t=>(t.match(/\\S+/g)||[]).length,out={},cuts=['cleavage'].concat(Object.keys(S.CHEST));"
          "for(const c of R.cards){const f=R.faces[String(c.no)];if(!f)continue;for(const v of [1,2]){if(v===2&&!f.alt)continue;"
          "const base=ST.designOf(f,v);const inp=(d,x)=>Object.assign({mech:c.name,sourceName:c.en,series:[c.element,c.element2].filter(Boolean).join(' / '),sourceAppearance:R.app[String(c.no)],faceDesign:d,style:S.DEFAULT_STYLE,params:[],outputMode:'action',identityMode:'create',form:'light',gen:c.gen,mechaTable:concept,tree:tree},x);"
          "const r={from:'',words:{},swapped:{}};for(const cut of cuts){const d=Object.assign({},base);if(cut==='cleavage')delete d.chest;else d.chest=cut;"
          "const e=P.mechaExposureCut(inp(d,{}),c.en);r.from=e.from;r.swapped[cut]=e.swapped;if(cut!=='cleavage'&&!/cleavage/.test(e.from))continue;"
          "const w={create:0,reference:0,line:v===1?W(P.buildPrompt({mech:c.name,sourceName:c.en,series:c.element,sourceAppearance:R.app[String(c.no)],faceDesign:d,style:'glossy_promo',params:[],outputMode:'action',identityMode:'create',form:'light'},{sections:false})):0};"
          "for(const form of ['light','heavy','mobility'])for(const im of ['create','reference'])w[im]=Math.max(w[im],W(P.buildPrompt(inp(d,{form:form,identityMode:im}))));r.words[cut]=w;}"
          "out[c.no+'|'+v]=r;}}process.stdout.write(JSON.stringify({keys:Object.keys(S.CHEST),d:out}))")
    got = subprocess.run(['node', '-e', js], cwd=ROOT, input=json.dumps({'cards': cards, 'app': app, 'faces': faces}), capture_output=True, text=True, check=True).stdout
    return json.loads(got)


def chest_locked(f, v, reg, drawn):
    """그림이 있는 설계 — 1안: 경장 ① 이 등록된 종(어느 화풍 · 판이든), 2안: 새 판에 그린 종 · 2안을 고른 종"""
    if v == 1: return f['name'] in reg
    return f['name'] in drawn or (f.get('pick') or {}).get(ALT_WORLD) == 2


def chest_slot(f, v):
    return f if v == 1 else (f.get('alt') or {})


def chest(dry=False):
    """세계컷 가슴 재단을 나눈다 — 잠근 설계는 그대로, 나머지는 CHEST_CYCLE 자리 값(다시 돌려도 같은 값)"""
    cards, app, img = load_inputs()
    H = hair_spec()
    data = json.load(open(DATA)); faces = data['faces']
    reg, drawn = light_registered(img), drawn_new(img, H)
    J = chest_spec(cards, app, faces)
    i, cnt, over = 0, {}, []
    for c in sorted(cards, key=lambda c: c['no']):
        f = faces[str(c['no'])]
        for v in (1, 2):
            r = J['d'].get(f"{c['no']}|{v}")
            if not r or not re.search('cleavage', r['from']): continue
            want = CHEST_CYCLE[i % len(CHEST_CYCLE)]; i += 1
            if chest_locked(f, v, reg, drawn): cnt['잠금'] = cnt.get('잠금', 0) + 1; continue
            if want != 'cleavage':
                w = r['words'].get(want) or {}
                if any(w.get(k, 0) > cap for k, cap in CHEST_CAPS.items()): over.append(f"{c['name']} {v}안 {want} {w}"); want = 'cleavage'
            slot = chest_slot(f, v)
            if want == 'cleavage': slot.pop(CHEST_KEY, None)
            else: slot[CHEST_KEY] = want
            cnt[f'{v}안 {want}'] = cnt.get(f'{v}안 {want}', 0) + 1
    print(f'[가슴 재단] 가슴 창이 열린 설계 {i} — ' + ' · '.join(f'{k} {n}' for k, n in sorted(cnt.items())))
    for o in over: print('  [낱말 상한] cleavage 로 —', o)
    if dry: return
    data['note'] = DATA_NOTE
    with open(DATA, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')


def check_chest(faces, cards, img, quiet=False):
    """가슴 재단 — 값은 CHEST 열쇠 · 값이 있으면 그 설계의 노출 줄에 cleavage 마디가 있어 정말 바뀌었나 · 같은 종 두 안이 같은 non-cleavage 가 아닌가"""
    bad = []
    if not any(chest_slot(f, v).get(CHEST_KEY) for f in faces.values() for v in (1, 2)): return bad
    J = chest_spec(cards, app_of(), faces)
    for c in cards:
        f = faces[str(c['no'])]; vals = {}
        for v in (1, 2):
            x = chest_slot(f, v).get(CHEST_KEY)
            if x is None: continue
            vals[v] = x
            if x not in J['keys']: bad.append(f"{c['name']} {v}안 가슴 재단 {x} — {'/'.join(J['keys'])} 가운데 하나(비우면 cleavage)"); continue
            r = J['d'].get(f"{c['no']}|{v}") or {}
            if not re.search('cleavage', r.get('from', '')) or not (r.get('swapped') or {}).get(x): bad.append(f"{c['name']} {v}안 가슴 재단 {x} — 노출 줄에 cleavage 마디가 없어 안 바뀐다(가슴 창이 닫힌 종)")
        if vals.get(1) and vals.get(1) == vals.get(2): bad.append(f"{c['name']} 1안 · 2안 가슴 재단이 둘 다 {vals[1]}")
    return bad


def app_of():
    return json.load(open(os.path.join(ROOT, 'data', 'source-appearance.json')))['entries']


# ── core v11 새 값을 그림 없는 종의 1안에도(2026-11-29 — v9 reface · v10 parting 과 같이 그림 없는 종만) ──────────────────────
# 체형: 그림 없는 진화 가족(손으로 정한 CARD_BODY 가족 빼고) 가운데 가족 이름 해시 V11_BODY_SHARE 몫이 새 체형 여섯 가운데 가장 맞는 것으로(근육 굴곡형은 muscle_ok · MUSCLE_CAP).
# 머리: 그림 없는 종 가운데 종 이름 해시 V11_HAIR_SHARE 몫이 같은 묶음의 새 머리 여덟 가운데 하나로 — 길이 · 앞머리 · 가르마 · 계열 잇기 · 같은 계열 · 옆 번호 · 상한 규칙을 다 지킬 때만.
V11_BODY_SHARE, V11_HAIR_SHARE = .35, .3


def v11():
    cards, app, img = load_inputs()
    data = json.load(open(DATA)); faces = data['faces']
    H, L = hair_spec(), look_spec()
    by = {c['name']: c for c in cards}; no_of = {c['name']: str(c['no']) for c in cards}
    root = lines_of(cards)
    fam = {}
    for c in cards: fam.setdefault(root[c['name']], []).append(c)
    # 체형
    free = {r: ms for r, ms in fam.items() if not any(m['name'] in img for m in ms) and not any(m['name'] in L['card'] for m in ms)}
    n_body = sum(len(ms) for ms in free.values())
    cnt = {}
    for f in faces.values():
        if f.get('body'): cnt[f['body']] = cnt.get(f['body'], 0) + 1
    moved_b = 0
    for r, ms in sorted(free.items()):
        if h01(r + '|v11|body') >= V11_BODY_SHARE: continue
        sc, cues = body_score(rep_of(ms))
        cand = [b for b in sorted(V11_BODIES, key=lambda b: -sc[b]) if (b != 'muscular_curvy' or muscle_ok(ms))]
        cap = max(2, int(n_body * BODY_CAP))
        b = next((b for b in cand if cnt.get(b, 0) + len(ms) <= (max(1, int(n_body * MUSCLE_CAP)) if b == 'muscular_curvy' else cap)), None)
        if not b: continue
        for m in ms:
            f = faces[no_of[m['name']]]; old = f.get('body')
            if old: cnt[old] -= 1
            f['body'] = b; cnt[b] = cnt.get(b, 0) + 1
            f['look_cues'] = [x for x in (f.get('look_cues') or []) if not x.startswith('체형 ←')] + [f'체형 ← core v11(2026-11-29, 옛 {old or "모래시계"}) · ' + ' · '.join(cues[:3])]
        moved_b += len(ms)
    # 머리
    caps = hair_caps(len(cards))
    hcnt = {}
    for f in faces.values():
        if (f.get('hair') or {}).get(HS): hcnt[f['hair'][HS]] = hcnt.get(f['hair'][HS], 0) + 1
    line = {}
    for c in cards: line.setdefault(root[c['name']], []).append(c['name'])
    order = sorted(cards, key=lambda c: c['no'])
    nbr = {}
    for x, y in zip(order, order[1:]): nbr.setdefault(x['name'], []).append(y['name']); nbr.setdefault(y['name'], []).append(x['name'])
    kids = {}
    for c in cards:
        if c.get('from') in by: kids.setdefault(c['from'], []).append(c['name'])
    hairs = lambda n: faces[no_of[n]].get('hair') or {}
    pcnt = {}
    for f in faces.values():
        h = f.get('hair') or {}
        if h.get(PART) and not f.get('hair_locked'): part_count(pcnt, h, h[PART])
    moved_h = 0
    for c in order:
        f = faces[no_of[c['name']]]; h = f.get('hair') or {}
        if c['name'] in img or f.get('hair_locked') or not h.get(HS) or h01(c['name'] + '|v11|hair') >= V11_HAIR_SHARE: continue
        fm = hair_fam(h[HS])
        hsc, _ = hair_score(c, app.get(no_of[c['name']]), 0, not c.get('to'), H)
        for s in sorted([s for s in V11_HAIR if FAM_OF.get(s) == fm and s != h[HS]], key=lambda s: -hsc[HS].get(s, 0)):
            if hcnt.get(s, 0) >= caps['all']: continue
            Ln = h[HL] if h[HL] in HAIR_LEN[s] else HAIR_LEN[s][-1 if LENGTHS.index(h[HL]) > LENGTHS.index(HAIR_LEN[s][-1]) else 0]
            okb = BANGS_OK.get(s) or H['opts'][HB]
            b = h[HB] if h[HB] in okb else max(okb, key=lambda x: (BANGS_BASE.get(x, 0), x))
            t = {HS: s, HL: Ln, HB: b}
            if any(hair_triple(hairs(m)) == hair_triple(t) for m in line[root[c['name']]] if m != c['name']): continue
            if any(hairs(m).get(HS) == s and root[m] != root[c['name']] for m in nbr.get(c['name'], [])): continue
            if c.get('from') in by and not hair_edge_ok(hairs(c['from']), t): continue
            if any(not hair_edge_ok(t, hairs(k)) for k in kids.get(c['name'], [])): continue
            old = dict(h)
            if h.get(PART): part_count(pcnt, h, h[PART], -1)
            h.clear(); h.update(t)
            p_ = old.get(PART) if old.get(PART) in part_opts(h) else part_pick(c['name'] + '|' + ALT_WORLD + '|1|parting', h, pcnt)
            if p_:
                h[PART] = p_
                if p_ == old.get(PART): part_count(pcnt, h, p_)
            hcnt[old[HS]] -= 1; hcnt[s] = hcnt.get(s, 0) + 1
            f['hair_why'] = (f.get('hair_why') or '') + f' · core v11(2026-11-29) 같은 묶음의 새 머리 ← 옛 {old[HS]}'
            moved_h += 1
            break
    data.setdefault('rules', {})['hair'] = hair_rules()
    data['note'] = DATA_NOTE
    with open(DATA, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    print(f'[core v11 1안] 그림 없는 가족 체형 {moved_b}종 · 머리 {moved_h}종 · 체형 ' + ' '.join(f'{b} {cnt.get(b, 0)}' for b in V11_BODIES) +
          ' · 머리 ' + ' '.join(f'{s} {hcnt.get(s, 0)}' for s in V11_HAIR))


IMG_REPOS = ('pkm-atelier-img', 'pkm-atelier-img-2', 'pkm-atelier-img-3', 'pkm-atelier-img-4', 'pkm-atelier-img-5', 'pkm-atelier-img-6')


def record_pick(r, name):
    """① 기록 하나(records/<폴더>/light-ui.json)가 말하는 고른 안 — generation.design ours2 · 저장값 design 2 면 2,
    ours1 · gpt1 · gpt2 · gpt_free · 저장값 design 1 이면 1, 아무 말이 없는 옛 기록은 None(안 센다)"""
    g = (r.get('generation') or {}).get('design') or r.get('generation_design') or ''
    st = ((r.get('storage') or {}).get('cards') or {}).get(name) or {}
    if g == 'ours2': return 2
    if g in ('ours1', 'gpt1', 'gpt2', 'gpt_free'): return 1
    if r.get('design') == 2 or st.get('design') == 2: return 2
    if r.get('design') == 1 or st.get('design') == 1: return 1
    return None


def picks(repos=None, check_only=False):
    """그림 저장소 기록에서 고른 안 맞추기(2026-11-29 사용자 「워크플로에서 자동으로 고치게해줘. gpt는 저번에 텍스트 잘못고쳐서 사고친 이력이 있거든」).
    ① 기록(records/<폴더>/light-ui.json)의 고른 안(record_pick)을 종마다 가장 늦은 기록(폴더 끝 날짜 · 폴더 이름 차례)으로 pick 에 — 2 면 {light: 2}, 1 이면 지운다.
    GPT 세션 길은 기록만 올리고 설계표를 손대지 않는다 — 등록 워크플로가 이것을 돌린다(--repos img-repo,img-repo-2,…)"""
    data = json.load(open(DATA)); faces = data['faces']
    by = {f['name']: f for f in faces.values()}
    dirs = [os.path.abspath(r) for r in repos if os.path.isdir(r)] if repos else [os.path.join(ROOT, '..', r) for r in IMG_REPOS if os.path.isdir(os.path.join(ROOT, '..', r))]
    if not dirs: sys.exit('그림 저장소(' + ' · '.join(IMG_REPOS) + ')를 코드 저장소 옆에 받거나 --repos 로 준다')
    seen = {}
    for base in dirs:
        rd = os.path.join(base, 'records')
        if not os.path.isdir(rd): continue
        for k in sorted(os.listdir(rd)):
            f = os.path.join(rd, k, 'light-ui.json')
            if not os.path.isfile(f): continue
            try: r = json.load(open(f, encoding='utf-8'))
            except (ValueError, OSError): continue
            for name in ((r.get('storage') or {}).get('cards') or {}):
                v = record_pick(r, name)
                if v is None or name not in by: continue
                at = ((re.search(r'(\d{8})(?:-[^/]*)?$', k) or [None, '00000000'])[1], k)
                seen.setdefault(name, []).append((at, v))
    out = []
    for name, lst in sorted(seen.items()):
        v = max(lst)[1]; f = by[name]
        if v == 2 and not f.get('alt'): out.append(f'{name} — 2안 그림인데 설계표에 2안이 없다(건너뜀)'); continue
        if (f.get('pick') or {}).get(ALT_WORLD, 1) != v:
            out.append(f'{name} — {v}안')
            if v == 2: f['pick'] = {ALT_WORLD: 2}
            else: f.pop('pick', None)
    if not check_only:
        with open(DATA, 'w', encoding='utf-8') as fh:
            json.dump(data, fh, ensure_ascii=False, indent=0, separators=(',', ':')); fh.write('\n')
    print('[고른 안 맞추기' + (' — 대조만' if check_only else '') + '] ' + (' · '.join(out) or '바뀐 것 없음'))
    return out


def check_alt(faces, cards, img, keys, opts, quiet=False):
    """2안 — 그린 종(drawn_new)이 아니면 다 있다 · 값은 생성기 열쇠 · 1안과 모든 칸이 다르다 · 1안 + 2안 얼굴 겹침 규칙 · 머리 규칙 · 가족 체형 · 피부 · pick"""
    bad = []
    H, J, L = hair_spec(), imp_spec(), look_spec()
    root = lines_of(cards)
    drawn = drawn_new(img, H)   # 2026-11-29 — 새 판 기본 화풍에 그림이 없는 종은 다 2안이 있다(옛 판 그림만 있는 종도)
    for c in cards:
        no = str(c['no']); f = faces[no]; a = f.get('alt')
        p = f.get('pick')
        if p is not None and (p != {ALT_WORLD: 2} or not a): bad.append(f"{c['name']} pick {p} — {{'{ALT_WORLD}': 2}} 이고 2안이 있어야 한다")
        if not a:
            if c['name'] not in drawn: bad.append(f"{c['name']} 새 판({H['style']})에 그림이 없는데 2안이 없다 — python3 tools/face-design.py alt")
            continue
        m = merged(f)
        for k in keys:
            if m['face'].get(k) not in opts[k]: bad.append(f"{c['name']} 2안 {k}={m['face'].get(k)} 는 생성기에 없는 값")
            elif m['face'][k] == f['face'][k] and not (k in OPTIONAL and f['face'][k] == ''): bad.append(f"{c['name']} 2안 {k} 가 1안과 같다")
        if not compatible(m['face']): bad.append(f"{c['name']} 2안 서로 맞지 않는 조합")
        h, h1 = a.get('hair') or {}, f.get('hair') or {}
        if set(h) - {PART} != set(HAIR_KEYS): bad.append(f"{c['name']} 2안 머리 항목 셋이 다 없다")
        else:
            if any(h[k] not in H['opts'][k] or h[k] in H['male'][k] for k in HAIR_KEYS): bad.append(f"{c['name']} 2안 머리 값 {h}")
            bad += part_bad(c['name'], h, c['name'] not in drawn, H, ' 2안')
            if h[HL] not in HAIR_LEN.get(h[HS], []): bad.append(f"{c['name']} 2안 {h[HS]} 에 맞지 않는 길이 {h[HL]}")
            if h[HB] not in BANGS_OK.get(h[HS], H['opts'][HB]): bad.append(f"{c['name']} 2안 {h[HS]} 에 맞지 않는 앞머리 {h[HB]}")
            if h[HS] == h1.get(HS): bad.append(f"{c['name']} 2안 헤어스타일이 1안과 같다")
            if h1.get(HB) and h[HB] == h1[HB]: bad.append(f"{c['name']} 2안 앞머리가 1안과 같다")
        if not a.get('hair_color'): bad.append(f"{c['name']} 2안 머리색 없음")
        im, im1 = a.get('impression') or {}, f.get('impression') or {}
        if im.get('vibe') not in J['vibes'] or im.get('vibe') == im1.get('vibe'): bad.append(f"{c['name']} 2안 분위기 {im.get('vibe')}")
        if not im.get('eyes') or im.get('eyes') == im1.get('eyes'): bad.append(f"{c['name']} 2안 눈색 {im.get('eyes')}")
        if a.get('skin') not in L['skin'] or a.get('skin') == f.get('skin'): bad.append(f"{c['name']} 2안 피부 {a.get('skin')}")
        if a.get('body') not in BODIES or a.get('body') == alt_body1(c, f, L): bad.append(f"{c['name']} 2안 체형 {a.get('body')}")
    # 얼굴 겹침 — 1안 + 2안을 다 「다른 얼굴」 로
    A = [(no, v, groups(t)) for no, v, t in all_faces(faces)]
    sig = {}
    for no, v, g in A:
        if g in sig and v == 2 or g in sig and sig[g][1] == 2: bad.append(f"같은 얼굴 {faces[no]['name']} {v}안 · {faces[sig[g][0]]['name']} {sig[g][1]}안")
        sig.setdefault(g, (no, v))
    for i in range(len(GROUPS)):
        seen = {}
        for no, v, g in A:
            k = tuple(x for j, x in enumerate(g) if j != i)
            if k in seen and (v == 2 or seen[k][1] == 2) and seen[k][0] != no: bad.append(f"넷 이상 같은 얼굴 {faces[no]['name']} {v}안 · {faces[seen[k][0]]['name']} {seen[k][1]}안")
            seen.setdefault(k, (no, v))
    line = {}
    for no, v, g in A: line.setdefault(root[faces[no]['name']], []).append((no, v, g))
    for ms in line.values():
        for x in range(len(ms)):
            for y in range(x + 1, len(ms)):
                a1, b1 = ms[x], ms[y]
                if a1[0] == b1[0] or (a1[1] == 1 and b1[1] == 1): continue
                if diff(a1[2], b1[2]) < LINE_MIN: bad.append(f"계열 {faces[a1[0]]['name']} {a1[1]}안 · {faces[b1[0]]['name']} {b1[1]}안 묶음 {diff(a1[2], b1[2])}개만 다르다")
    # 머리 — 상한(1안 + 2안) · 같은 계열 머리가 똑같지 않다
    n_alt = sum(1 for f in faces.values() if f.get('alt'))
    caps = hair_caps(len(cards) + n_alt); cnt = {}
    for f in faces.values():
        for h in [f.get('hair') or {}] + ([f['alt'].get('hair') or {}] if f.get('alt') else []):
            if h.get(HS): cnt[h[HS]] = cnt.get(h[HS], 0) + 1
    one = {}
    for f in faces.values():
        if (f.get('hair') or {}).get(HS): one[f['hair'][HS]] = one.get(f['hair'][HS], 0) + 1
    for s, k in cnt.items():
        if k > max(caps['bob' if s == 'bob' else 'all'], one.get(s, 0)): bad.append(f'헤어스타일 {s} 1안 + 2안 {k} — 상한 {caps["bob" if s == "bob" else "all"]}')
    for r, ms in line.items():
        tri = []
        for no in sorted({x[0] for x in ms}):
            f = faces[no]
            if f.get('alt'): tri.append((no, hair_triple(f['alt']['hair'])))
        for no, t in tri:
            for m in {x[0] for x in ms}:
                others = ([faces[m].get('hair') or {}] if m != no else []) + ([faces[m]['alt']['hair']] if faces[m].get('alt') and m != no else [])
                if any(hair_triple(o) == t for o in others if o.get(HS)): bad.append(f"같은 계열 {faces[no]['name']} 2안 머리가 {faces[m]['name']} 와 똑같다")
    # 체형 · 피부 — 2안끼리 한 가족은 같다
    fam = {}
    for c in cards:
        a = faces[str(c['no'])].get('alt')
        if a: fam.setdefault(root[c['name']], set()).add((a.get('body'), a.get('skin')))
    for r, v in fam.items():
        if len(v) > 1: bad.append(f'가족 {r} 2안 체형 · 피부가 다르다 {sorted(map(str, v))}')
    if not quiet:
        print(f"[2안] {n_alt}종 · 고른 안 2안 {sum(1 for f in faces.values() if f.get('pick'))} · 문제 {len(bad)}")
    return bad


def face_line(f, keys, opts):
    """생성기와 같은 FACE 줄(lib/prompt-anthro.js faceLine) — 문서에 그대로 보인다"""
    t = dict(f['face'])
    soft = {'face shape': {'elongated': 'softly elongated'}, 'face length': {'long': 'slightly long'},
            'jaw & chin': {'long chin with defined jaw': 'defined jaw with a slightly longer chin'}}   # lib/prompt-spec.js FACE_SOFT 와 같다(2026-11-09)
    long_face = any(soft[k].get(t[k]) for k in soft)
    for k in soft: t[k] = soft[k].get(t[k], t[k])
    eye = 'open rounded' if t['eye shape'] == 'large' else t['eye shape']
    space = {'close-set eyes': 'close-set', 'average eye spacing': 'average spacing', 'wide-set eyes': 'wide-set'}[t['eye spacing']]
    raw = f['face']   # 보통 값(길이 balanced · 폭 medium · 눈 크기 medium)은 싣지 않는다(2026-11-29 「e넣고」 — 생성기와 같이)
    shape = ', '.join([f"{t['face shape']} face"] + ([f"{t['face length']} length"] if raw['face length'] != 'balanced' else [])
                      + ([f"{t['face width']} width"] if raw['face width'] != 'medium' else []))
    part = [shape + (' — only gently longer than average, never stretched or gaunt' if long_face else ''), t['jaw & chin'], t.get('cheeks', ''),
            ', '.join([f"{eye} eyes"] + ([f"{t['eye size']} size"] if raw['eye size'] != 'medium' else []) + [t['eye tilt'], space]), t.get('eye detail', ''), t['eyebrows'],
            t['nose character'] if 'nose' in t['nose character'] else t['nose character'] + ' nose', t['lips']]   # 광대 · 눈매 디테일은 빈 값이면 없다(2026-11-29)
    return "FACE (her own structure, not the style's default face): " + '; '.join(p for p in part if p) + '.'


def imp_row(m, J, age=''):
    if not m: return '| 인상 | 정하지 않음 |'
    return f"| 인상 | {J['ages'].get(age, '나이 없음')} · {J['vibes'][m['vibe']][0]} · 눈 {m['eyes']} · {J['vibes'][m['vibe']][3]} |"


def render():
    global HAIR_COLOR
    HAIR_COLOR = subprocess.run(['node', '-e', "global.window={};require('./lib/prompt-spec.js');process.stdout.write(window.AtelierSpec.PROMPT_LINES.hairColor.replace('{color}','{color}'))"],
                                cwd=ROOT, capture_output=True, text=True, check=True).stdout   # 2안 머리색 줄(lib/prompt-spec.js PROMPT_LINES.hairColor)
    keys, opts, ko, name = spec()
    data = json.load(open(DATA))
    faces = data['faces']
    bad, near = check(data, quiet=True)
    cards_, app_, img_ = load_inputs()
    M = mecha_spec(cards_, app_, faces)   # 의상 디테일 한글(2026-11-29)
    dko = lambda det: ' · '.join(f"{M['ko_part'][pt]} {M['ko'][pt][k]}" for pt, k in (det or {}).items())
    DET_LINE_EN = lambda det: 'Costume details: ' + '; '.join(next(o['en'] for o in M['opts'][pt] if o['key'] == k) for pt, k in det.items()) + '.'
    PT = palette_spec(cards_, app_)['T']   # 2안 갑옷색(2026-12-07) — 지시문 Colours 줄과 같은 글
    pko = lambda a: ' · '.join([f"계열 {a['family']}", '주색 ' + next(y['ko'] for y in PT['shades'][a['family']] if y['key'] == a['lead']),
                                '나머지 ' + (', '.join(a['rest']) or '없음'), '금속 ' + next(y['ko'] for y in PT['metals'] if y['key'] == a['metal']), '덧색 ' + (a['accent'] or '없음')])
    H = hair_spec()
    J = imp_spec()
    hcount = {}
    for f in faces.values():
        if f['hair'].get(HS): hcount[f['hair'][HS]] = hcount.get(f['hair'][HS], 0) + 1
    G = [groups(f['face']) for f in faces.values()]
    gens = [(1, 151), (152, 251), (252, 386), (387, 493), (494, 649), (650, 721), (722, 809), (810, 905), (906, 1025)]
    out = [
        '# PKM Atelier — 종별 얼굴 설계표',
        '',
        f'범위: 전국도감 001–{len(faces):04d} · 자료: `data/face-design.json`(이 문서는 `python3 tools/face-design.py render` 로 그린다. 손으로 고치지 않는다)',
        '',
        '같은 화풍(기본 `glossy_promo`)에서 캐릭터 얼굴이 닮아 가는 것을 막는 설계다. 값은 생성기 얼굴 항목의 열쇠 그대로이고,',
        '**생성기가 새 인물(경장 ①)의 프롬프트에 FACE 줄로 싣는다** — 화면의 "종별 얼굴 설계" 칸에서 끌 수 있고, 얼굴 항목을 직접 고르면',
        '그 항목은 FACE 줄에서 빠지고 IDENTITY 가 쥔다. 이어가기·개방·일상에는 싣지 않는다(①을 첨부해 인물을 지킨다).',
        '',
        '## 원칙',
        '',
        '- 모든 인물은 20대 성인 여성이다. 원작이 아기·유체여도 아동 비율로 만들지 않는다. 사람 피부·사람 코와 입을 유지하고, 부리·주둥이·복안 같은 것은 사람 얼굴의 비율로만 옮긴다.',
        '- 이미 확정한 경장 ①이 있으면 그 그림이 정본이다. 이 표와 달라도 다시 그리지 않는다(`registered` — 지금 그림이 등록된 종).',
        '- 고르는 법은 무작위가 아니다. 원작 외형 특징·몸 형태·타입·키와 무게에 낱말 표로 점수를 주고(`tools/face-design.py` 의 CUES), 앞서 직접 쓴 설계에 가산점을 준다. 그러고 나서 도감 번호 차례로 겹침을 푼다.',
        f'- 같은 진화 계열끼리는 다섯 묶음(윤곽·눈·눈썹·코·입) 가운데 **{LINE_MIN}개 이상**이 다르다. 1,025종 어느 둘도 넷 이상이 같지 않다(**{GLOBAL_MIN}개 이상** 다르다). 겹쳐서 옮긴 항목은 각 종의 "조정"에 적는다.',
        '- 긴 얼굴 — 길쭉한 얼굴형 · 긴 길이 · 긴 턱끝 · 좁은 폭 가운데 **둘까지만** 고른다(2026-11-09 — 셋 이상 겹친 159종이 기괴하게 길어져 `relong` 으로 다시 골랐다). FACE 줄에서는 그 낱말을 「살짝」으로 쓰고 「늘어나지 않게」를 붙인다.',
        '- 이 숫자는 글로 쓴 설계가 겹치지 않는다는 뜻이다. 그림이 실제로 구별되는지는 생성 뒤에 같은 계열·최근 캐릭터와 나란히 보고 확인한다.',
        '- 머리색은 이 표가 정하지 않는다(원작 색). 헤어스타일·길이·앞머리는 아래 "머리" 규칙으로, 나이감·분위기·눈 색은 아래 "인상" 규칙으로, 체형·피부는 아래 "체형 · 피부" 규칙으로 정한다.',
        '',
        '## 머리',
        '',
        '생성기가 머리를 스스로 고르면 몇 가지로 몰렸다(그림 기록 84종 중 보브 23·웨이브 13·하이 포니테일 8). 그래서 얼굴처럼 종마다',
        '헤어스타일·길이·앞머리를 원작 단서로 고르고, **생성기가 새 인물(경장 ①)에만 FACE 뒤에 `HAIR:` 줄로 싣는다** — 같은 칸에서 끄고,',
        '헤어스타일을 직접 고르면 HAIR 줄이 통째로, 길이만 고르면 컷과 길이가, 앞머리만 고르면 앞머리와 가르마가, 가르마만 고르면 가르마가 빠진다.',
        '',
        '- 값은 생성기 머리 항목의 열쇠 그대로다. 인물은 모두 여성이라 남성 전용 값(버즈컷·크루컷·페이드·맨번·멀릿·사이드 파트·스웹트 백·섀기)은 쓰지 않는다.',
        '- 길이는 컷에 맞춘다(`HAIR_LENGTH_LIMITS` 와 같은 뜻 — 픽시는 짧게, 보브는 짧은 머리, 한쪽 민 긴 머리는 길게). 히메컷은 일자 앞머리, 넘긴 머리는 앞머리 없음.',
        f'- 한 헤어스타일은 1,025종의 {int(HAIR_CAP * 100)}%(={hair_caps(len(faces))["all"]}종), 보브는 {int(BOB_CAP * 100)}%(={hair_caps(len(faces))["bob"]}종)를 넘지 않는다. 확정한 그림이 이미 그보다 많으면 새로 고르지 않는다.',
        '- 같은 진화 계열은 같은 묶음(' + ' · '.join(f'{FAM_KO[k]}' for k in FAMILY) + ') 안에서 길이가 줄지 않거나, 이어지는 묶음으로 더 공들인 쪽으로 간다. 계열 안 두 종이 똑같지는 않고, 도감 바로 옆 번호의 다른 계열과는 헤어스타일이 다르다.',
        f'- **기본 화풍의 판(' + ' · '.join(f'`{k}`' for k in H['editions']) + f' — 2026-11-29 부터 새 판 `{H["style"]}`, 옛 판 그림도 그대로 센다) 경장 ①이 등록된 종은 그림 저장소 기록(`records/*-ui.json`·제출 프롬프트)의 값으로 잠근다**(`hair_locked`). 기록에 머리 선택이 없으면(모델 기본) 표가 정하지 않는다. 다른 화풍 그림만 있는 종은 잠그지 않고 다시 고른다(2026-11-12).',
        '- 과장된 2D 머리 34가지(2026-11-12 — 드릴 롤 · 거대 트윈테일 · 구름 머리 · 불꽃처럼 솟은 머리 …, `HAIR_BOLD`)는 원작 단서 · 타입 · 몸 형태에 점수를 받고 가산점(BOLD_BONUS)으로 기본 화풍 그림이 없는 종의 약 60% 를 차지한다. HAIR 줄에는 낱말 뒤에 괄호로 모양 풀이가 붙는다.',
        '- core v11 헤어스타일 열둘의 pkm 판(2026-11-29 사용자 「가장 눈에 띄는 변화는 실루엣이나 체형, 외모, 머리스타일에 변화를 주는거라 그쪽도 더 늘려보자」 → 「응 추천대로해주고」): 같은 뜻이 있는 넷은 그 값(하이 포니테일 · 양갈래 땋은 머리 · 꼬리 달린 번 · 일자컷 + 긴 길이), 나머지 여덟을 `HAIR_BOLD` 줄로 더했다 — ' + ' · '.join(H['ko'][HS][x] for x in V11_HAIR) + '. 보브 둘은 짧게 고정, 나머지는 긴 · 아주 긴(길이 칸). 그림 없는 종의 1안은 `v11` 이 종 이름 해시 30% 몫만 같은 묶음의 새 머리로(계열 잇기 · 상한 · 옆 번호 규칙을 지킬 때만), 2안은 전부 다시 고르며 새 값도 후보에 든다.',
        '- 가르마(2026-11-29 사용자 「머리길이, 가르마는 설계에서 안들어갔구나」 → 「둘 다 넣어주고」 — 길이 칸은 이미 있어 가르마만 더했다): **앞머리가 가르마를 드러낼 때만** 생성기 가르마 값 넷(' + ' · '.join(H['ko'][PART][p] for p in PARTS) + ') 가운데 하나 — 앞머리 없음 · 얼굴을 감싸는 옆머리는 아무거나, 뒤로 넘긴 앞머리는 가운데 · 없음, 옆 · 긴 옆 · 한쪽 눈 · 비대칭 앞머리는 비낀 · 깊은 옆. 일자 · 베이비 · 삐침 · 시스루 · 커튼 · 가운데 가른 앞머리는 가르마를 가리거나 이미 말해 없다. 넘긴 머리(슬릭 · 퐁파두르 · 포호크)는 없음, 한쪽 민 머리는 깊은 옆, 둘로 묶는 머리는 가운데 쪽, 숱 · 결이 덮는 머리(' + ' · '.join(H['ko'][HS][s] for s in sorted(PART_NONE)) + ')는 가르마 없음. HAIR 줄에는 앞머리 뒤에 「a … part」.',
        '- 그림 없는 종의 1안과 그린 종(새 판 기본 화풍에 그림이 있는 종)이 아닌 종의 2안에 `python3 tools/face-design.py parting` 이 종 이름 · 안 해시와 쓴 수로 고르게 넣는다(그림 있는 종의 1안은 어느 판이든 그대로 — 옛 판 그림만 있는 종은 2안만, 새 판에 그린 종은 요청할 때 `alt --card` · `parting --card` 로 2안만). 길이를 말하는 헤어스타일 글(픽시 · 보브 · 한쪽 민 긴 머리 · 바닥까지 · 무릎까지 …)은 길이 칸이 그 말과 맞는다 — 나머지 「길이 없는 머리」 는 길이 칸이 정한다.',
        '',
        '## 인상',
        '',
        '전신 카드 크기에서는 턱 · 코 같은 구조 차이가 잘 안 보여 얼굴이 닮아 갔다(2026-11-09 사용자 「pkm쪽 얼굴 느낌을 지금보다 다양화」). 그래서 종마다',
        '나이 · 분위기 스물여섯(눈빛 · 아이라인이 따라온다 — 2026-11-23 섹시 · 도발 · 퇴폐 · 팜파탈 … 열둘 더함) · 눈 색을 고르고, **생성기가 새 인물(경장 ①)에만 HAIR 뒤에 `AGE:` 줄 · `IMPRESSION:` 줄로 싣는다**.',
        '',
        '- 나이(2026-12-06 사용자 「공방마다 나이저장방식도 통일해줘. 삼국,원소,도시 쪽에 맞추면 돼.」 → 「설계표에 19세랑 동안 값도 같이 넣고 기존 이미지 있는것도 포함해서 재분배 시켜줘」)는 설계표 `age` 칸 — `lib/prompt-spec.js` `FACE_DESIGN.age` 의 열쇠(삼국 · 원소 · 도시 공방과 같은 열쇠 · 같은 글)이고 그 글이 그대로 `AGE:` 줄이 된다. 그림 있는 종까지 모두, 어린 차례(옛 나이 20대 초반 → 중반 · 진화 단계 처음 → 가운데 → 홀로 → 마지막 · 번호 해시)로 ' + ' · '.join(f"{J['ages'][k]} {round(v * 100)}%" for k, v in AGE_SHARE) + ' 를 나눈다(`python3 tools/face-design.py age` — 다시 돌려도 같다). 2안은 1안 나이를 쓴다. 생성기에서 나이(apparent age)를 직접 고르면 `AGE:` 줄이 빠진다. 그 전(2026-11-09 ~ 12-06)엔 `impression.age`(초반 · 중반)가 IMPRESSION 줄 「woman in her …」 에 실렸다 — 옛 그림 기록의 지시문은 그대로다.',
        '- 분위기는 타입(둘째 타입은 반) · 가장 높은 능력치 · 진화 단계 · 희귀 · 도감 글 낱말에 점수를 주고, 한 분위기는 1,025종의 4.5% 를(2026-11-23 — 분위기가 스물여섯이 되어 12% 에서), 사나움은 4% 를 넘지 않는다(2026-11-09).',
        '- 눈 색은 도감 색에서 두 가지 중 하나. 생성기에서 눈 색을 직접 고르면 그 값이 이긴다(IMPRESSION 줄에서 눈 색만 빠진다).',
        '- 이미 등록된 그림은 그대로다 — 새로 그리는 ① 부터.',
        '',
        '## 체형 · 피부',
        '',
        '1,025종 가운데 944종이 같은 모래시계 몸(`CARD_FIGURE`) 하나였고 피부는 종별 설계가 없었다(2026-11-16 사용자 「1,2,3,4 로 해줘」). 그래서 **기본 화풍 ①이 하나도 없는 진화 가족**마다',
        '(같은 진화면 같은 몸 · 같은 피부) 대표 종(능력치 합이 가장 큰 종)의 키 · 무게 · 가장 높은 능력치 · 타입 · 몸 형태 · 도감 색에 점수를 주고 `python3 tools/face-design.py spread` 로 고른다.',
        '',
        f'- 체형은 볼륨 · 굴곡이 있는 열여덟(삼국지 공방과 같은 글, `VOCAB_EN.body` — 2026-11-29 core v11 여섯: 탄탄한 모래시계 · 말랑 풍만 · 롱다리 굴곡 · 근육 굴곡 · 개미허리 · 상체 볼륨)에서, 한 체형은 그 종들의 {int(BODY_CAP * 100)}% 까지. 손으로 정한 `CARD_BODY`(81종)가 이기고, 이 표는 그다음 — 일상컷 BODY TYPE 줄 · 지시문 묶음 외형 칸 body type. 그림이 있는 가족은 그대로(`CARD_FIGURE`).',
        f'- 건장형(어깨 넓고 단단한 근육)은 큰 격투 · 땅 · 바위 · 강철 가족(대표 종 키 {STRONG_H:g}m · 무게 {STRONG_W}kg 이상, 아기 단계 없음)에만, {int(STRONG_CAP * 100)}% 까지 — 2026-11-17 「어깨 형님들 같아서」 로 줄였다(그 자리는 풍만 · 서양배 · 모래시계 · 굴곡 쪽). 이미 그린 가족은 그대로.',
        f'- 피부는 외형 칸 skin tone 의 여덟 값에서, 한 값은 {int(SKIN_CAP * 100)}% 까지. 새 인물(경장 ①)의 IMPRESSION 줄에 「… in her twenties with <피부>」 로 실리고, 피부를 직접 고르면 빠진다.',
        f'- 근육 굴곡형(뚜렷한 근육 · 복근)은 건장형처럼 어깨가 커지지 않게 격투 · 드래곤 · 땅 · 바위 · 강철 가족에만, {int(MUSCLE_CAP * 100)}% 까지. 그림 없는 가족의 1안은 `v11` 이 가족 이름 해시 {int(V11_BODY_SHARE * 100)}% 몫만 새 체형 여섯 가운데 가장 맞는 것으로, 2안은 열여덟을 고르게 나눈다(많이 쓴 체형일수록 깎는다).',
        '- 앞머리 넷(시스루 · 베이비 뱅 · 얼굴을 감싸는 옆머리 · 뒤로 넘긴 앞머리)을 더하고, 잠기지 않은 종에서 많이 쓰인 값부터 고르게 옮겼다.',
        '- 얼굴형 둘(V라인 · 역삼각형) · 눈매 넷(봉황눈 · 덮인 눈 · 고양이 눈 · 도화눈)을 더하고, 그림 없는 종에서 한 얼굴형은 20% · 턱은 22% · 눈매는 17% 까지(`FACE_CAP` — 계란형 40% · 둥근 턱 39% · 가는 눈 32% 였다). 그림 있는 종의 얼굴은 움직이지 않는다.',
        '- 외형 문구 늘리기(2026-11-29 — core v9 의 pkm 판, 보조개는 뺐다): 눈매 넷(여우눈 · 사슴눈 · 나른한 눈 · 쌍꺼풀 눈) · 눈썹 셋 · 코 둘 · 입 셋 · 얼굴형 하나(아기 볼)를 더하고, 새 칸 광대(윤곽 묶음) · 눈매 디테일(눈 묶음)은 빈 값이면 FACE 줄에 없다. `reface` 가 **그림이 하나도 없는 종만** 비슷한 옛 값을 종 이름 해시 몫으로 새 값으로 다듬고(인상 분위기 · 원작 단서가 고르는 쪽을 정한다) 광대 · 눈매 디테일을 더했다. 그림 있는 종의 FACE 줄은 그대로다.',
        '',
        '## 의상 디테일',
        '',
        '큰 실루엣 하나가 옷 전체를 정하던 것에 디테일 둘을 얹는다(2026-11-29 사용자 「실루엣은 아까 위에 추천한거처럼 의상디테일 칸도 넣자」). 칸은 메카 표(`data/concept-mecha.json`)의 부위 부품을 그대로 쓴다 — ' + ' · '.join(f"{M['ko_part'][pt]} {len(M['opts'][pt])}" for pt in M['parts']) + '(노출을 올리는 값 — 드러난 어깨 · 쇄골 흉갑 · 하이컷 — 은 빼고).',
        '',
        '- 값 `outfit_detail` = 서로 다른 부위 둘. **1안은 그림이 없는 종만**(그림 있는 종의 1안은 그대로 — 디테일 없음), **2안은 전부**(`alt.outfit_detail`). `python3 tools/face-design.py detail`(1안 · 빠진 2안), `alt` 가 2안과 같이 고른다.',
        '- 원작 특징이 쥔 부위(머리 장식 · 꼬리 · 날개 — 메카 자동 초안 owns)는 빼고, 타입 추천 부품에 점수 · 종 이름 해시 · 많이 쓴 값은 깎는다. 같은 진화 계열(1안 · 2안)에 같은 둘이 없고, 2안은 1안 값과 하나도 겹치지 않는다.',
        '- 지시문엔 실루엣 줄 바로 뒤 `Costume details: …; ….`(칸 꼴). 실루엣이 그 부위를 쥐거나(owns) 그 값과 맞지 않는 실루엣(not_with)이면 그 디테일은 빠진다 — 지시문 묶음은 디테일과 맞는 실루엣에서 고르고, 디테일은 그 타입 추천 실루엣 셋 이상과 맞는 둘만 고른다. 생성기에서 그 부위 부품을 직접 고르면 디테일이 빠진다.',
        '- GPT 주문(`light-free.txt`)엔 `[COSTUME DETAILS: …]` 칸 — 부위 목록에서 서로 다른 부위 둘, 우리 1안 · 2안 짝과 같지 않게, 고른 실루엣이 쥔 부위는 빼고(`tools/world-fill-check.cjs` 가 본다).',
        '',
        '## 우리 2안',
        '',
        '세계컷(① 경장)은 여섯 장이다(2026-11-29 사용자 「세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장. 총 6장으로 바꿔줘」) — 1 · 2 = 1안(이 표의 위 칸), 3 · 4 = 2안(아래 「2안」 칸), 5 = GPT 1, 6 = GPT 2.',
        '2안은 같은 종의 둘째 설계다. `python3 tools/face-design.py alt` 가 **그린 종(새 판 기본 화풍 `' + H['style'] + '` 에 그림이 있는 종)이 아닌 종**마다 — 그림 없는 종과 옛 판 그림만 있는 종 — 규칙으로 정해 `faces[번호].alt` 에 1안과 다른 값만 적는다(1안은 그대로).',
        '2026-11-29 다시 그리기(사용자 「처음 이미지 그릴 때보다 설계 규칙도 많이 바꼈지? 그러면 새로 받는게 좋을 거 같아. 2안을 추가 했으니 1안은 그대로 두고, 2안만 설계쪽에 추가하는걸로 하자」) — 기본 화풍 2판을 열고, 옛 판 그림만 있던 737종에도 2안을 더했다. 그래서 지금은 1,025종 모두 세계컷이 여섯 장이다.',
        '',
        '- 다른 것 — 얼굴 열세 칸 모두(빈 광대 · 눈매 디테일은 비어도 된다) · 헤어스타일(1안과 다른 묶음) · 앞머리 · 머리색 · 분위기 · 눈색 · 피부 · 체형 · 장갑 실루엣(지시문 묶음 settings `light.mecha_alt` — 타입 추천 여덟(2026-12-07 — 그린 종은 넓히기 전 여섯) 가운데 1안이 아니고 2안 디테일과 맞는 것) · 의상 디테일(1안 값과 안 겹침) · 갑옷색 짜임(2026-12-07 — 아래). 같은 것 — 나이 · 화풍 · 원작 특징 · 노출 · 구도 · 자세 · 타입 효과.',
        '- 2026-11-29 세계컷 확장(실루엣 27 · 타입 추천 여섯 · 체형 열여덟 · 머리 여덟 더함 · 의상 디테일)으로 1,025종의 2안을 모두 다시 골랐다(`alt --redo` — 아직 아무도 2안을 고르지 않았다, pick 0).',
        '- **갑옷색 짜임**(2026-12-07 사용자 「세계컷 설계 1,2 안의 색상 구성을 다르게 해줘. 삼국공방처럼」 → 「같은 계열 안에서 바꾸기」) — 1안 `Colours:` 줄은 그 종의 색 그대로(몸 색 먼저). 2안은 `alt.palette` 로 짠다: 계열(도감 색 hue) 안의 주색 shade(1안 첫 색과 다른 결 — 같은 hue 면 밝기를 바꾼다) · 나머지 그 종의 색(1안 차례 — 1안 첫 색이 다른 hue 면 둘째로 내려간다) · 테두리 금속 · 덧색 하나(그 종의 색 · 타입색 · 무채색 결 — 머리 hue 표로 읽히는 낱말만, hue 가 계열 · 2안 머리색 · 나머지 색 · 금속 갈래(금 · 놋쇠 노랑, 로즈골드 분홍, 구리 주황, 청동 갈색, 은 · 크롬 · 백금 · 건메탈 회색, 흑강 검정)와 다르게 — 2026-12-07 검토, 어느 덧색도 묻히는 종은 덧색 없이). 계열 안 (주색, 금속, 덧색) 짝은 겹치지 않는다. 지시문은 `Colours: mostly <주색>, with <나머지> as secondary colours, <금속> trim and a touch of <덧색>.`(`lib/prompt-spec.js` PALETTE_ALT · `lib/prompt-anthro.js` paletteAlt). 그린 종(2안 잠금)은 받지 않는다 — `palette`(새 2안 · `alt --redo` 뒤에 꼭 다시).',
        '- 머리색 · 눈색은 **그 종의 색 안에서**(원소 공방과 같은 A2) — 원작 특징 글의 색 · 타입색 · 도감 색의 옅은 · 짙은 결(`lib/prompt-anthro.js` creatureColours) 가운데 1안 메인색(도감 색) hue 가 아닌 것. 2안 지시문엔 `HAIR COLOR: her hair is …` 줄이 실린다(1안은 지금처럼 종의 메인색).',
        '- 1안 규칙을 그대로 지킨다 — 어울리지 않는 조합 · 긴 얼굴 · 광대(얼굴형 · 분위기) · 눈매 디테일(분위기) · 분위기에 안 맞는 눈 · 입 · 머리 길이와 앞머리 · 남성 전용 머리 · 상한. 2안 얼굴도 「다른 얼굴」 로 센다 — 1안 + 2안 어느 둘도 같지 않고 넷 이상 같지 않으며, 같은 계열(1안 · 2안)끼리는 셋 이상 다르다. 같은 진화 가족의 2안은 같은 체형 · 피부.',
        '- 새 판에 그린 종은 사용자가 다시 그리자고 할 때만 `alt --card <이름>`(2안만). 사용자가 여섯 장에서 2안(3 · 4번)을 고르면 고른 안 `pick: {light: 2}` — 그림 등록 워크플로가 ① 기록의 `generation.design`(ours2)으로 적는다(`picks --repos …`, GPT 세션은 이 표를 손대지 않는다 · Claude 세션은 `pick <이름> 2`). 생성기 · 지시문 묶음 · 일상컷(BODY TYPE 줄) · 비슷한 등록작 찾기가 그 안을 쓴다(`lib/prompt-state.js` designOf).',
        '',
        '## 지금 상태',
        '',
        f'- 서로 다른 얼굴 {len(set(G))} / {len(faces)} · 넷 이상 같은 쌍 {near} · 규칙 위반 {len(bad)}',
        f'- 직접 쓴 설계 {sum(1 for f in faces.values() if f["how"] == "species")}종, 원작 단서 규칙으로 고른 것 {sum(1 for f in faces.values() if f["how"] == "draft")}종 · 겹침을 풀며 옮긴 종 {sum(1 for f in faces.values() if face_adjusted(f["adjusted"]))} · 머리를 옮긴 종 {sum(1 for f in faces.values() if HAIR_ADJ in f["adjusted"])}',
        f'- 그림이 이미 있는 종(①이 정본) {sum(1 for f in faces.values() if f["registered"])}',
        f'- 2안 {sum(1 for f in faces.values() if f.get("alt"))}종 · 2안을 고른 종 {sum(1 for f in faces.values() if f.get("pick"))}',
        f'- 의상 디테일: 1안 {sum(1 for f in faces.values() if f.get(DETAIL_KEY))}종(그림 없는 종) · 2안 {sum(1 for f in faces.values() if (f.get("alt") or {}).get(DETAIL_KEY))}종',
        f'- 2안 갑옷색 짜임: {sum(1 for f in faces.values() if (f.get("alt") or {}).get(PAL_KEY))}종(그린 종은 2안 잠금 — 1안 색 그대로)',
        '- 체형 분포(1안 설계 · 2안): ' + ' · '.join(f"{b} {sum(1 for f in faces.values() if f.get('body') == b)}/{sum(1 for f in faces.values() if (f.get('alt') or {}).get('body') == b)}" for b in BODIES),
        '- 항목별로 쓰인 값의 수: ' + ' · '.join(f"{name[k]} {len({f['face'][k] for f in faces.values()})}/{len(opts[k])}" for k in keys),
        f'- 머리: 확정 그림으로 잠근 종 {sum(1 for f in faces.values() if f.get("hair_locked"))}(기록값 있음 {sum(1 for f in faces.values() if f.get("hair_locked") and f["hair"])}) · 새로 고른 종 {sum(1 for f in faces.values() if not f.get("hair_locked"))}',
        f'- 가르마: 1안 {sum(1 for f in faces.values() if f["hair"].get(PART))} · 2안 {sum(1 for f in faces.values() if f.get("alt") and f["alt"]["hair"].get(PART))} — ' + ' · '.join(f"{H['ko'][PART][p]} {sum(1 for f in faces.values() for h in [f['hair']] + ([f['alt']['hair']] if f.get('alt') else []) if h.get(PART) == p)}" for p in PARTS),
        '- 헤어스타일 분포(잠금 포함): ' + ' · '.join(f"{H['ko'][HS][s]} {k}" for s, k in sorted(hcount.items(), key=lambda x: (-x[1], x[0]))),
        '',
        '## 고치는 법',
        '',
        '`data/face-design.json` 의 값을 고친 뒤 `python3 tools/face-design.py build` → `render` 를 돌린다. build 는 고친 값을 앞선 값으로 굳게 지키고,',
        '그 때문에 다른 종과 겹치면 그쪽을 옮긴다. `node tests/face-design.cjs` 가 규칙과 생성기 연결을 본다.',
        '',
    ]
    for g0, g1 in gens:
        sub = [(int(no), f) for no, f in faces.items() if g0 <= int(no) <= g1]
        if not sub: continue
        out += [f'## {gens.index((g0, g1)) + 1}세대 · {len(sub)}종', '']
        for no, f in sorted(sub):
            t = f['face']
            head = f"### {no:03d} · {f['name']} ({f['en']})"
            meta = f"계열 기준: {f['line']} · 설계: {'직접 쓴 설계' if f['how'] == 'species' else '원작 단서 규칙'} · {'**그림 있음 — ①이 정본**' if f['registered'] else '새 경장에 적용'}"
            out += [head, '', meta, '',
                    '| 묶음 | 설계 |', '|---|---|',
                    f"| 윤곽 | {ko['face shape'][t['face shape']]} · 길이 {ko['face length'][t['face length']]} · 폭 {ko['face width'][t['face width']]} · {ko['jaw & chin'][t['jaw & chin']]}" + (f" · 광대 {ko['cheeks'][t['cheeks']]}" if t.get('cheeks') else '') + " |",
                    f"| 눈 | {ko['eye shape'][t['eye shape']]} · 크기 {ko['eye size'][t['eye size']]} · {ko['eye tilt'][t['eye tilt']]} · {ko['eye spacing'][t['eye spacing']]}" + (f" · {ko['eye detail'][t['eye detail']]}" if t.get('eye detail') else '') + " |",
                    f"| 눈썹 | {ko['eyebrows'][t['eyebrows']]} |",
                    f"| 코 | {ko['nose character'][t['nose character']]} |",
                    f"| 입 | {ko['lips'][t['lips']]} |",
                    '| 머리 | ' + (' · '.join(f"{H['name'][k]} {H['ko'][k][f['hair'][k]]}" for k in HAIR_ALL if f['hair'].get(k)) or '정하지 않음') +
                    (' (확정 그림으로 잠금)' if f.get('hair_locked') else '') + ' |',
                    imp_row(f.get('impression'), J, f.get('age')),
                    '| 체형 · 피부 | ' + (' · '.join(x for x in ['체형 ' + f['body'] if f.get('body') else '', '피부 ' + f['skin'] if f.get('skin') else ''] if x) or '정하지 않음(그림 있는 가족 · CARD_BODY)') + ' |']
            if f.get(DETAIL_KEY): out += [f"| 의상 디테일 | {dko(f[DETAIL_KEY])} |"]
            out += ['']
            if f['why']: out += [f"**이유:** {f['why']}", '']
            if f.get('hair_why'): out += [f"**머리:** {f['hair_why']}", '']
            if f.get('hair_cues'): out += ['**머리 단서:** ' + ' · '.join(f['hair_cues']), '']
            if f['cues']: out += ['**원작 단서:** ' + ' · '.join(f['cues']), '']
            if f.get('look_cues'): out += ['**체형 · 피부 단서:** ' + ' · '.join(f['look_cues']), '']
            if f['adjusted']: out += [f"**조정:** {f['adjusted']}", '']
            if f.get('reface') and not f['reface'].endswith('그대로'): out += [f"**외형 문구 늘리기:** {f['reface'].split(' — ', 1)[-1]}", '']
            out += ['```text', face_line(f, keys, opts), '```', '']
            if hair_line(f['hair'], H['limits'], H['bold']): out += ['```text', hair_line(f['hair'], H['limits'], H['bold']), '```', '']
            if f.get(DETAIL_KEY): out += ['```text', DET_LINE_EN(f[DETAIL_KEY]), '```', '']
            if f.get('alt'):   # 우리 2안(2026-11-29) — 1안 옆 칸. 지시문 묶음 light-prompt2.txt 의 FACE · HAIR · HAIR COLOR 줄과 같은 글
                a, m = f['alt'], merged(f)
                t2 = m['face']
                out += [f"**2안**{' — **고른 안**(pick)' if f.get('pick') else ''}: {a.get('why', '').split(' — ', 1)[-1]}", '',
                        '| 2안 | 설계 |', '|---|---|',
                        f"| 윤곽 | {ko['face shape'][t2['face shape']]} · 길이 {ko['face length'][t2['face length']]} · 폭 {ko['face width'][t2['face width']]} · {ko['jaw & chin'][t2['jaw & chin']]}" + (f" · 광대 {ko['cheeks'][t2['cheeks']]}" if t2.get('cheeks') else '') + " |",
                        f"| 눈 | {ko['eye shape'][t2['eye shape']]} · 크기 {ko['eye size'][t2['eye size']]} · {ko['eye tilt'][t2['eye tilt']]} · {ko['eye spacing'][t2['eye spacing']]}" + (f" · {ko['eye detail'][t2['eye detail']]}" if t2.get('eye detail') else '') + " |",
                        f"| 눈썹 · 코 · 입 | {ko['eyebrows'][t2['eyebrows']]} · {ko['nose character'][t2['nose character']]} · {ko['lips'][t2['lips']]} |",
                        '| 머리 | ' + ' · '.join(f"{H['name'][k]} {H['ko'][k][m['hair'][k]]}" for k in HAIR_ALL if m['hair'].get(k)) + f" · 머리색 {m['hair_color']} |",
                        imp_row(m.get('impression'), J, m.get('age')),
                        f"| 체형 · 피부 | 체형 {m['body']} · 피부 {m['skin']} |"] + ([f"| 의상 디테일 | {dko(m[DETAIL_KEY])} |"] if m.get(DETAIL_KEY) else []) + ([f"| 갑옷색 | {pko(m[PAL_KEY])} |"] if m.get(PAL_KEY) else []) + ['',
                        '```text', face_line(m, keys, opts), '```', '', '```text', hair_line(m['hair'], H['limits'], H['bold']), '```', '',
                        '```text', HAIR_COLOR.format(color=m['hair_color']), '```', ''] + (['```text', DET_LINE_EN(m[DETAIL_KEY]), '```', ''] if m.get(DETAIL_KEY) else []) + \
                       (['```text', 'Colours: ' + pal_text(PT, m[PAL_KEY]) + '.', '```', ''] if m.get(PAL_KEY) else [])
    with open(DOC, 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(out))
    print(f'[문서] {DOC} · {len(faces)}종')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', nargs='?', choices=['build', 'render', 'impression', 'age', 'relong', 'spread', 'reface', 'alt', 'pick', 'picks', 'parting', 'detail', 'palette', 'v11', 'eyes', 'chest'])
    ap.add_argument('--repos')
    ap.add_argument('--dry', action='store_true')
    ap.add_argument('rest', nargs='*')
    ap.add_argument('--card', action='append')
    ap.add_argument('--redo', action='store_true')
    ap.add_argument('--seed-doc')
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--fresh-hair', action='store_true')
    ap.add_argument('--unlock-drawn', action='store_true')   # eyes — 그림 있는 종 1안의 눈 색 칸만 풀기(2026-12-02)
    a = ap.parse_args()
    FRESH_HAIR = a.fresh_hair
    if a.cmd == 'build': build(a.seed_doc)
    elif a.cmd == 'render': render()
    elif a.cmd == 'impression': impression()
    elif a.cmd == 'age': age()
    elif a.cmd == 'relong': relong()
    elif a.cmd == 'spread': spread()
    elif a.cmd == 'reface': reface()
    elif a.cmd == 'alt': alt(a.card, a.redo)
    elif a.cmd == 'parting': parting(a.card, a.redo)
    elif a.cmd == 'detail': detail(a.card, a.redo)
    elif a.cmd == 'palette': palette(a.card, a.redo)
    elif a.cmd == 'v11': v11()
    elif a.cmd == 'eyes': eyes(a.dry, a.unlock_drawn)
    elif a.cmd == 'chest': chest(a.dry)
    elif a.cmd == 'picks': picks(a.repos.split(',') if a.repos else None, a.dry)
    elif a.cmd == 'pick':
        if len(a.rest) != 2 or a.rest[1] not in ('1', '2'): sys.exit('python3 tools/face-design.py pick <카드> <1|2>')
        pick(a.rest[0], int(a.rest[1]))
    if a.check or not a.cmd:
        bad, _ = check()
        sys.exit(1 if bad else 0)
