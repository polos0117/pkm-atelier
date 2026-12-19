#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""일상컷 장부 — 여러 세션이 동시에 일상컷을 만들어도 같은 장면·구도·옷을 고르지 않게 한다.

장부는 그림 저장소 하나에 둔다: pkm-atelier-img-2/records/casual-ledger.json
(그림 저장소를 더 늘려도 장부는 여기 하나다). 한 칸이 캐릭터 하나, 상태는 둘이다.
  done      그림 저장소 기록(records/<종>-<날짜>/casualN-ui.json)에서 읽어 온 등록분.
            차례는 등록 시각으로 센다 — data/img.json 의 added_at → added 날짜 → 기록 폴더 날짜 →
            git 이력(얕은 clone 이면 믿지 않는다)
  reserved  생성 전에 세션이 먼저 적어 둔 계획. 세션마다 따로 records/casual-reservations/<세션>.json 에
            둔다(한 파일에 같이 쓰면 push 가 엇갈려 남의 예약을 지웠다). 24시간이 지났거나 그 캐릭터가
            등록되면 읽을 때 빠진다(장부 안에 남은 옛 reserved 칸도 읽기는 한다)

  python3 tools/casual-ledger.py build   — 기록을 다시 읽어 done 칸을 만든다(reserved 는 지킨다)
  python3 tools/casual-ledger.py report  — 계획에 쓸 요약(최근 장소/하는 일·구도 짝·덜 쓴 장소 묶음·옷 종류·필수 갈래 자리)
  python3 tools/casual-ledger.py view [--fresh] — 장부 + 살아 있는 예약을 합친 JSON(계획기가 읽는다).
                                                  --fresh 면 기록을 다시 읽어 done 을 새로 센다
  python3 tools/casual-ledger.py check  PLAN.json — 계획이 IMAGE_RULES 3절 "일상컷 장면 설정 순서" 의
                                                  장부 조건을 지키는지 본다. 어기면 1 로 끝난다
  python3 tools/casual-ledger.py reserve PLAN.json — check 를 통과하면 세션 예약 파일에 적는다
                                                  (그다음 그림 저장소를 commit·push 해야 다른 세션이 본다.
                                                  보통은 node tools/casual-plan.cjs … --reserve --push 가 다 한다)
  python3 tools/casual-ledger.py verify [--session S] [--card C] — 예약이 reserve 가 적은 그대로인가(도장).
                                                  손으로 쓰거나 고친 예약이면 1 로 끝난다 — 생성 전에 본다
  python3 tools/casual-ledger.py skips [기록 폴더] — qa.json 의 skipped(막혀 비운 컷)가 IMAGE_RULES 3절 7 순서
                                                  (같은 지시문 한 번 → low 까지 → 다른 장면 → 다른 장소 묶음)를 끝까지
                                                  밟았는가. 모자라면 1 로 끝난다 — 그 묶음은 덜 끝났다(올리기 전에 본다)

예약 파일은 손으로 쓰거나 고치지 않는다 — reserve 가 캐릭터마다 도장(stamp: 그 칸의 sha256)을 같이 적는다.
check 를 안 거친 예약은 도장이 없거나 안 맞는다(2026-10-25 히포포타스: 계획을 손으로 고쳐 레지스틸과 같은 장면 둘·
같은 구도 셋을 받았고, 아무것도 막지 않았다). 바꿀 것이 있으면 계획기 --avoid·--keep 으로 다시 정한다.

계획은 손으로 짜지 않는다 — node tools/casual-plan.cjs <카드>… --session <이름> 이 장부·예약·생김새 색인
(data/casual-look.json)을 읽어 정하고, 이 check 를 통과할 때까지 다시 고른다.

PLAN.json 꼴(배치 하나 — 같이 만드는 캐릭터 전부):
  {"session": "아무 이름", "characters": [
     {"card": "무장조", "species": "skarmory-20261016",
      "cuts": [{"cut": 1, "era": "...", "place": "...", "act": "...", "ofam": "...", "item": "...",
                "expr": "...", "pose": "...", "orient": "...", "frame": "...", "lens": "...",
                "axes": {"action_level": "...", "source_influence": "...", "separates_preference": "..."},
                "garments": ["dress", ...], "scene": "(선택)", "outfit": "(선택)"}, ...]}]}

빠진 컷 다시 채우기(안전 필터에 막혀 비었거나 넘어간 컷): 그 캐릭터에 "refill": true 를 주고, 이미 등록된
컷에는 "kept": true 를 붙여 세 장을 다 적는다. 새로 만드는 컷만 장소·하는 일·구도·옷·채우기 문구를 보고, 차례에 매인
조건(필수 갈래 자리 돌리기·다섯 명에 두 장·덜 쓴 장소 묶음·새 값)은 보지 않는다. 세 장 안의 조건(값이 서로 다름·필수 갈래
한 장 이상·덮는 겉옷 한 장까지)은 그대로 본다.

두 열쇠(2026-10-29 일상컷 트리, B안): 새 컷은 트리 길(시대 era · 장소 place · 하는 일 act · 의상 계열 ofam · 옷 item —
data/casual-tree.json)로 적는다. 옛 컷(갈래 cat · 예시 ex)은 트리 변환표(legacy)로 같은 길을 붙여 읽는다 — 장부 파일은 그대로 두고
읽을 때만(view·check·report). 규칙은 그대로 옮겼다: 같은 예시 → 같은 장소·하는 일, 덜 쓴 갈래 → 덜 쓴 장소 묶음,
작은 갈래 한 바퀴 → 작은 묶음 한 바퀴, 필수 갈래 → 의상 계열이 역할극·수영복·란제리풍·레트로(옛 칸은 갈래 이름으로도).
안 쓰는 방향·프레이밍과 얼굴 클로즈업 조건은 트리 표(banned · frame_rules.face_close)에서 읽는다.

버전2 컷(2026-10-30, docs/CASUAL_TREE_V2.md — treeV 2, 계획기 --v2)엔 하는 일 · 방향이 없다. 읽을 때 비교 열쇠를 붙인다
(lib/casual-plan.js pathOf 와 같다): 하는 일 act ← 짓(소품 동작 use, 없으면 몸 자세:오른손:왼손) · 방향 orient ← 몸 방향+머리 방향 ·
자세 pose ← 자세 추천. 그래서 버전1 · 버전2 컷이 섞인 장부도 같은 규칙으로 견준다. 작은 묶음 한 바퀴는 버전1 길의 규칙이라 버전2 컷엔 안 본다.
버전2 컷의 트리 검사는 안 쓰는 값(몸 방향 · 프레이밍)과 얼굴 클로즈업 조건만 — 칸끼리 맞는지는 계획기 · 지시문 묶음(plannedV2)이 본다.

기본 경로는 이 저장소 옆의 ../pkm-atelier-img, ../pkm-atelier-img-2, ../pkm-atelier-img-3, ../pkm-atelier-img-4, ../pkm-atelier-img-5, ../pkm-atelier-img-6 다(--repos 로 바꾼다).
장부·예약은 그대로 둘째 저장소에 — 새 그림의 기록은 열린 저장소(지금 여섯째 — 2026-12-03 부터)에 쌓인다."""
from pathlib import Path
import argparse, datetime, glob, importlib.util, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPOS = [os.path.join(os.path.dirname(ROOT), n) for n in ("pkm-atelier-img", "pkm-atelier-img-2", "pkm-atelier-img-3", "pkm-atelier-img-4", "pkm-atelier-img-5", "pkm-atelier-img-6")]
LEDGER = os.path.join(os.path.dirname(ROOT), "pkm-atelier-img-2", "records", "casual-ledger.json")
# 예약은 세션마다 따로 파일(2026-10-22) — 한 장부 파일에 다들 쓰다 push 가 엇갈리면 남의 예약을 지웠다(밤선인·파치리스, 체리꼬·샤비)
RESERVATIONS = "casual-reservations"

REQUIRED = {"adult_roleplay", "swimwear", "lingerie", "retro_glamour"}  # 옛 칸의 필수 갈래 이름(레트로 글래머 2026-10-26)
TREE_FILE = os.path.join(ROOT, "data", "casual-tree.json")
TREE2_FILE = os.path.join(ROOT, "data", "casual-tree-v2.json")
# 버전2 컷의 칸(lib/casual-plan.js V2_FIELDS)
V2_KEYS = ("era", "place", "weather", "time", "moment", "event", "evkind", "light", "spot", "depth", "view", "ofam", "item", "posture", "support", "frame", "body", "head", "camera", "right", "left", "use", "legs", "gaze", "expr", "preset", "turn", "ostyle", "aspect")   # aspect — 화면비(2026-11-23, lib/casual-plan.js V2_FIELDS 와 같다)
EX_WINDOW = 10          # 같은 장소·하는 일(옛 칸은 같은 예시)은 최근 10명 안에서 다시 쓰지 않는다
CMP_WINDOW = 3          # 구도·옷·세 축 비교는 최근 3명
CMP_RESERVED = 3        # 그 비교에 넣는 다른 세션 예약도 가장 최근 셋까지(2026-10-27 — 전부 넣으면 예약이 쌓일 때 SOURCE 구성 일곱 가지·옷 종류가 다 막혔다)
GROUP_WINDOW = 10       # 덜 쓴 장소 묶음은 최근 10명으로 센다(옛 「덜 쓴 갈래」)
GROUP_LOW = 5           # 그중 사용 횟수 하위 5개(같은 횟수는 함께)
# 도장 — 이 시각 전의 예약은 도장이 없어도 읽는다(도입 전에 적은 것)
STAMP_SINCE = "2026-10-25T02:55:00+00:00"
SMALL_GROUP = 8         # 길(장소·하는 일)이 이 수 이하인 묶음은 한 바퀴를 다 돌기 전까지 같은 길을 다시 쓰지 않는다(옛 「작은 갈래」)
PATH_KEYS = ("era", "place", "act", "ofam", "item")
TWO_REQUIRED_EVERY = 5  # 다섯 명에 한 명은 필수 갈래를 두 장(세 장 시절 규칙)
CUTS, TEN_CUTS, NINE_CUTS, MID_CUTS, LEGACY_CUTS = 11, 10, 9, 7, 3  # 2026-11-30 — 새 캐릭터는 열한 장(열 장 + 보통 계획 장면 한 장, 사용자 「최대 생성 이미지수를 한장씩 더」), 열 장으로 짠 계획(count 없는 옛 계획 파일 · count 10)과 열 장으로 등록된 캐릭터 다시 채우기는 열 장. 2026-11-11 — 새 캐릭터는 열 장(아홉 장 + 갈래 · 상황 자유 한 장), 아홉 장으로 등록된 캐릭터 다시 채우기는 아홉 장. 2026-11-09 — 새 캐릭터는 아홉 장(필수 셋 한 장씩 + 코스튬 + 상황 노출 + 자유 넷), 일곱 장(2026-11-07 ~ 11-08) · 세 장으로 등록된 캐릭터 다시 채우기는 그때 규칙
MAX_CUT = CUTS
OWN_CUT = 90  # 캐릭터만의 컷(2026-11-13, data/casual-own.json number) — 묶음 장수 · 묶음 규칙 · 겹침 비교 · 예약에 세지 않는다. 기록 읽기는 1..MAX_CUT 만 돌아 casual90-ui.json 을 안 읽는다
OFREE_N = 2   # 옷 자유 컷(2026-11-09) — 아홉 장에 두 장, lib/casual-plan.js OFREE_N


def repeat_limit(n):
    """방향 · 프레이밍 같은 값 몇 장까지 — lib/casual-plan.js repeatLimit"""
    return 2 if n > LEGACY_CUTS else 1


def frame_limit(n):
    """같은 프레이밍 몇 장까지 — lib/casual-plan.js frameLimit(열한 장이면 셋 — 쓰는 프레이밍이 여섯뿐)"""
    return 3 if n > TEN_CUTS else repeat_limit(n)


# 인물 사건 필수(2026-11-30 사용자 「인물 사건은 필수로 나오게 하는게 좋을거 같고」) — 새 열한 장 묶음엔 캐릭터 사건(표 events 의 types · traits)이 한 장 이상,
# 두 장까지(lib/casual-plan.js TYPE_EVENT_MAX), 그 가운데 종 특징 사건은 한 장까지(TRAIT_EVENT_MAX). 열 장 묶음 · 다시 채우기는 안 본다
CHAR_EVENT_MAX, TRAIT_EVENT_MAX = 2, 1
# 사건 컷 거리 섞기(2026-11-30 사용자 「액션이라고 해서 몸 전체가 나오는 구도만 쓰는것도 좀 심심할거 같기한게」) — 가까운 프레이밍(얼굴 클로즈업 · 가슴 위 · 허리 위)의 사건은
# 새 열한 장 묶음에 한 장까지(lib/casual-plan.js CLOSE_EVENT_FRAMES · CLOSE_EVENT_MAX). 섞임(가까운 것 하나 · 넓은 것 하나)은 계획기가 먼저 고르는 것 — 검사는 수만 본다
CLOSE_EVENT_FRAMES, CLOSE_EVENT_MAX = ("face_close", "chest_up", "waist_up"), 1


def same_axes_limit(n):
    """비교 대상 한 명과 세 축이 같은 컷이 몇 장 이상이면 겹침 — lib/casual-plan.js sameAxesLimit"""
    return n - 2 if n > LEGACY_CUTS else 2
RESERVE_HOURS = 24      # 이보다 오래된 reserved 는 끝난 것으로 보지 않고 버린다

# 옷 종류 — 계획의 garments 는 이 말만 쓴다. 기록에서 읽을 때는 의상 문장에서 찾는다
GARMENTS = {
    "dress": r"\b(dress|gown|sundress|kaftan|qipao|cheongsam)\b",
    "jumpsuit": r"\b(jumpsuit|romper|playsuit|boilersuit)\b",
    "overalls": r"\b(overalls?|dungarees|bib (shorts|trousers))\b",
    "coat": r"\b(coat|trench|parka|cape)\b",
    "jacket": r"\b(jacket|blazer|bomber|windbreaker)\b",
    "cardigan": r"\bcardigan\b",
    "vest": r"\b(vest|waistcoat|gilet)\b",
    "sweater": r"\b(sweater|jumper|hoodie|sweatshirt|pullover)\b",
    "shirt": r"\bshirt\b",
    "blouse": r"\bblouse\b",
    "knit_top": r"\bknit(ted)? (top|tee)\b",
    "tank": r"\b(tank|camisole|cami)\b",
    "crop_top": r"\b(crop(ped)? top|bandeau|bralette|sports bra)\b",
    "skirt": r"\bskirt\b",
    "shorts": r"\bshorts\b",
    "trousers": r"\b(trousers|pants|jeans|culottes|slacks)\b",
    "leggings": r"\b(leggings|tights)\b",
    "swimsuit": r"\b(swimsuit|one-piece|monokini|rash ?guard)\b",
    "bikini": r"\bbikini\b",
    "lingerie_set": r"\b(lingerie|bustier|corset|teddy)\b",
    "slip": r"\bslip\b",
    "robe": r"\b(robe|kimono-style robe|wrap robe)\b",
    "apron": r"\bapron\b",
    "uniform": r"\buniform\b",
    "traditional": r"\b(hanbok|kimono|yukata|sari|ao dai|dirndl|hanfu)\b",
    "bodysuit": r"\b(bodysuit|leotard|catsuit)\b",  # 할로윈 · 포켓몬 코스튬(2026-11-01)
}
# 몸을 덮는 겉옷 — 피부 노출 bold 를 의상이 지워 버리지 않게 세 장 중 한 장까지
COVERING = {"coat", "jacket", "cardigan", "sweater"}
FILLER = [
    (r"no (outer|extra) (layer|jacket)", "덧옷이 없다는 채우기 문구"),
    (r"unlettered|unlabell?ed|no lettering|no text|no logo|no signs?\b|without (letters|text|labels?)", "글자 금지 문구(생성기가 이미 넣는다)"),
]


def now():
    return datetime.datetime.now(datetime.timezone.utc).astimezone().isoformat(timespec="seconds")


_CT = None


def ct():
    """트리 검사기(tools/casual-tree.py)의 길 함수 — 같은 허용 관계를 쓴다"""
    global _CT
    if _CT is None:
        sp = importlib.util.spec_from_file_location("casual_tree", os.path.join(ROOT, "tools", "casual-tree.py"))
        _CT = importlib.util.module_from_spec(sp)
        sp.loader.exec_module(_CT)
    return _CT


def spec():
    """일상컷 트리 표와 거기서 센 것 — 묶음마다의 모든 길(장소/하는 일), 장소의 묶음"""
    with open(TREE_FILE, encoding="utf-8") as f:
        tree = json.load(f)
    C = ct()
    places = {p["key"]: p for p in tree["places"]}
    keys = {}
    for e in tree["eras"]:
        for p in C.places_in(tree, e["key"]):
            for a in C.activities_at(tree, p["key"]):
                if C.outfit_families(tree, e["key"], p["key"], a):
                    keys.setdefault(p["group"], set()).add(p["key"] + "/" + a["key"])
    presets = {x["key"]: x for x in tree.get("presets", [])}
    try:
        with open(TREE2_FILE, encoding="utf-8") as f:
            tree2 = json.load(f)
    except (OSError, ValueError):
        tree2 = {}
    # 버전2 표의 새 장소(도서관 · 온실 …)도 묶음을 안다 — 버전1 길 목록엔 넣지 않는다
    for p in tree2.get("extra_places") or []:
        places.setdefault(p["key"], p)
    return {"tree": tree, "tree2": tree2, "places": places, "groups": [g["key"] for g in tree["groups"]],
            "group_paths": {g: sorted(v) for g, v in keys.items()}, "presets": presets,
            "required": set((tree.get("required") or {}).get("outfits") or []),
            # 세 장 시절의 필수 갈래(레트로도) — 세 장 기록을 읽을 때만(2026-11-07 레트로를 필수에서 뺐다)
            "required_legacy": set((tree.get("required") or {}).get("outfits") or []) | set((tree.get("required") or {}).get("legacy_outfits") or []),
            # 포켓몬 코스튬(2026-11-01) — 필수 갈래와 따로 세 장에 한 장(새로 정하는 캐릭터만)
            "costume": (tree.get("costume_required") or {}).get("outfit") or "",
            "costume_not_frames": (tree.get("costume_required") or {}).get("not_frames") or [],
            # 상황 노출(2026-11-09) — 아홉 장에 한 장
            "situ_keys": set((tree.get("situ_required") or {}).get("keys") or []),
            "situ_not_frames": (tree.get("situ_required") or {}).get("not_frames") or [],
            # 게임 코스프레(2026-11-15) — 열 장에 한 장, 필수에서 상황 노출 자리. 장소 · 물가 재단 · 안 쓰는 프레이밍
            "cosplay": (tree.get("cosplay_required") or {}).get("outfit") or "",
            "cosplay_places": set((tree.get("cosplay_required") or {}).get("places") or []),
            "cosplay_water": set((tree.get("cosplay_required") or {}).get("water_places") or []),
            "cosplay_water_cuts": set((tree.get("cosplay_required") or {}).get("water_cuts") or []),
            "cosplay_not_frames": (tree.get("cosplay_required") or {}).get("not_frames") or [],
            # 수영복 버전 — 물가에서만(2026-12-01)
            "cosplay_water_only": set((tree.get("cosplay_required") or {}).get("water_only") or []),
            # 수위 낮춤 캐릭터(2026-12-01 — 게임 · 애니 목록의 modest: true)와 덮는 재단(modest_ok) — 수위 낮춤은 덮는 재단만 · 상황 노출 없음
            **cosplay_lists(),
            # 캐릭터 사건(2026-11-30 인물 사건 필수) — 타입 사건(types) · 종 특징 사건(traits)의 열쇠. 틀 사건(<틀>.<소품>)은 캐릭터 사건이 아니다
            "char_events": {r["key"] for r in tree2.get("events") or [] if r.get("types") or r.get("traits")},
            "trait_events": {r["key"] for r in tree2.get("events") or [] if r.get("traits")}}


def cosplay_lists():
    """게임 · 애니 · 만화 코스프레 목록 — 수위 낮춤 캐릭터 (게임 · 작품 열쇠, 이름 열쇠) 와 덮는 재단(lib/game-cosplay.js isModest · cutsFor 와 같다)"""
    modest, cov, outfits = set(), set(), {}
    for name in ("game-cosplay.json", "anime-cosplay.json"):
        try:
            with open(os.path.join(ROOT, "data", name), encoding="utf-8") as f:
                d = json.load(f)
        except (OSError, ValueError):
            continue
        for cut in d.get("cuts") or []:
            for outfit in cut.get("outfits") or []:
                outfits[outfit["key"]] = (cut["key"], outfit["design"])
        cov |= {c["key"] for c in d.get("cuts") or [] if c.get("modest_ok") is True}
        for g in d.get("games") or []:
            for ch in g.get("characters") or []:
                if ch.get("modest") is True:
                    for n in [ch.get("name")] + list(ch.get("aka") or []):
                        modest.add((g["key"], name_key(n)))
    return {"cosplay_modest": modest, "cosplay_covered": cov, "cosplay_outfits": outfits}


def name_key(x):
    """캐릭터 이름 견주기 — 대소문자 · 띄어쓰기 · 부호를 빼고(lib/game-cosplay.js nameKey)"""
    return re.sub(r"[^a-z0-9\u00c0-\uffff]+", "", str(x or "").strip().lower())


def cos_modest(c, sp):
    x = (c or {}).get("cosplay") or {}
    return (x.get("game"), name_key(x.get("character"))) in sp.get("cosplay_modest", set())


SP = None


def sp_():
    global SP
    if SP is None:
        SP = spec()
    return SP


def jit_of(c):
    """버전2 컷의 짓 — 소품 동작, 없으면 몸 자세:오른손:왼손(lib/casual-plan.js jitOf)"""
    return c.get("use") or "%s:%s:%s" % (c.get("posture") or "", c.get("right") or "-", c.get("left") or "-")


def is_v2(c):
    return bool(c) and c.get("treeV") == 2


def with_path(c, sp=None):
    """옛 칸(갈래·예시)에 트리 길을 붙인다 — lib/casual-tree.js fromLegacy 와 같다. 이미 길이 있으면 그대로.
    버전2 컷엔 비교 열쇠(act ← 짓 · orient ← 몸+머리 · pose ← 자세 추천)를 붙인다"""
    if is_v2(c):
        return {**c, "act": jit_of(c), "orient": "%s+%s" % (c.get("body") or "", c.get("head") or ""), "pose": c.get("preset") or None}
    if not c or c.get("place"):
        return c
    sp = sp or sp_()
    L = sp["tree"].get("legacy") or {}
    v = L.get("%s/%s" % (c.get("cat"), c.get("ex") or "")) or L.get("%s/" % c.get("cat")) or L.get("everyday/") or {}
    if v.get("preset"):
        pr = sp["presets"].get(v["preset"]) or {}
        v = {"era": pr.get("era"), "place": pr.get("place"), "act": pr.get("act"), "outfit": pr.get("outfit"), "item": pr.get("item")}
    return {**c, "era": v.get("era"), "place": v.get("place"), "act": v.get("act"), "ofam": v.get("outfit"), "item": v.get("item") or "", "legacy": True}


def path_key(c):
    return "%s/%s" % (c.get("place"), c.get("act"))


def group_of(c, sp=None):
    p = (sp or sp_())["places"].get(c.get("place"))
    return p["group"] if p else None


def is_required(c, sp=None, legacy=False):
    sp = sp or sp_()
    return c.get("ofam") in sp["required_legacy" if legacy else "required"] or c.get("cat") in REQUIRED


def garments_of(text):
    t = (text or "").lower()
    return sorted(g for g, p in GARMENTS.items() if re.search(p, t))


def registered():
    """data/img.json 의 들어온 시각·날짜 — 기록 폴더의 시각은 이것을 먼저 쓴다"""
    try:
        with open(os.path.join(ROOT, "data", "img.json"), encoding="utf-8") as f:
            d = json.load(f)
    except (OSError, ValueError):
        return {}, {}
    return d.get("added_at") or {}, d.get("added") or {}


REG = None


def added_at(repo, rel, card=None, files=()):
    """그 캐릭터 일상컷이 들어온 시각. 차례는 이것으로 센다.

    1) data/img.json 의 added_at(등록기가 적는 UTC 시각, 최근 30일) 2) added 날짜 3) 폴더 이름의 날짜(<종>-YYYYMMDD)
    4) 온전한 이력에서 기록 폴더를 처음 커밋한 시각. 얕은 받기(shallow)의 이력은 믿지 않는다 — 모든 파일이 마지막 커밋에
    더해진 것으로 보여 128칸이 한 시각에 뭉쳤고, "최근 10명" 이 엉뚱한 옛 캐릭터가 되었다(2026-10-22 점검)."""
    global REG
    if REG is None:
        REG = registered()
    at, day = REG
    got = sorted(at[f] for f in files if f in at)
    if got:
        return got[-1].replace("Z", "+00:00")
    days = sorted(day[f] for f in files if f in day)
    if days:
        return days[-1] + "T12:00:00+00:00"
    m = re.search(r"-(\d{4})(\d{2})(\d{2})$", os.path.basename(rel))
    if m:
        return "%s-%s-%sT12:00:00+00:00" % m.groups()
    try:
        shallow = subprocess.run(["git", "-C", repo, "rev-parse", "--is-shallow-repository"], capture_output=True, text=True).stdout.strip()
        if shallow == "false":
            out = subprocess.run(["git", "-C", repo, "log", "--diff-filter=A", "--format=%aI", "--", rel],
                                 capture_output=True, text=True).stdout.split()
            if out:
                return out[-1]
    except OSError:
        pass
    return now()


def read_records(repos):
    """기록에서 컷을 읽되, 그림 저장소 img/ 에 그 컷 그림이 실제로 있는 것만 센다 —
    막혀서 비었거나 넘어간 컷의 설정은 기록에 남아 있어도 등록분이 아니다"""
    imgs = set()
    for repo in repos:
        d = os.path.join(repo, "img")
        if os.path.isdir(d):
            imgs.update(os.listdir(d))
    replacement_ui = {}
    for repo in repos:
        state_path = Path(repo) / 'records/automation/state.json'
        if not state_path.exists():
            continue
        state = json.loads(state_path.read_text())
        for run in state.get('runs', []):
            for ch in run.get('queue', []):
                for replacement in ch.get('replacements', []):
                    slot = replacement.get('slot', '')
                    if replacement.get('status') == 'accepted' and re.fullmatch(r'casual[1-7]', slot):
                        relative = replacement['ui']['path']
                        if not relative.startswith('records/automation/') or '..' in Path(relative).parts:
                            raise ValueError('invalid replacement UI path')
                        replacement_ui[(ch['name'], int(slot[-1]))] = Path(repo) / relative
    entries = []
    for repo in repos:
        base = os.path.join(repo, "records")
        if not os.path.isdir(base):
            continue
        for d in sorted(os.listdir(base)):
            cuts, card, files, styles = [], None, [], []
            for i in range(1, MAX_CUT + 1):
                f = os.path.join(base, d, "casual%d-ui.json" % i)
                # 다시 채운 컷 — 막힌 앞 시도의 casualN-ui.json 이 남아 있어도 등록된 그림을 만든 상태는 casualN-refill-ui.json 이다
                # (2026-10-24 미라몽·치렁·마자: 막힌 장면이 등록분으로 읽혀 다시 채우기 예약이 안 풀리고 비교 대상이 늘어 계획기가 멈췄다)
                refill = os.path.join(base, d, "casual%d-refill-ui.json" % i)
                if os.path.exists(refill):
                    f = refill
                if not os.path.exists(f):
                    c = imported_cut(os.path.join(base, d), i)   # 사용자가 준 그림만 있고 생성기 상태가 없는 컷
                    mine = [n for n in imgs if c and n.startswith(c["card"] + "_") and n.endswith("_f_casual%d.webp" % i)]
                    if c and (mine or not imgs):
                        card = card or c["card"]; files += mine
                        cuts.append({k: v for k, v in c.items() if k != "card"})
                    continue
                try:
                    with open(f, encoding="utf-8") as h:
                        record = json.load(h)
                        st = storage_of(record)
                except (ValueError, OSError):
                    continue
                card = st.get("last") or record.get("card") or card
                if (card, i) in replacement_ui:
                    record = json.loads(replacement_ui[(card, i)].read_text())
                    st = storage_of(record)
                cd = (st.get("cards") or {}).get(card) or (st if "scenes" in st else {})
                c = cd.get("scenes", {}).get("casual")
                if not c or not card:
                    continue
                mine = [n for n in imgs if n.startswith(card + "_") and n.endswith("_f_casual%d.webp" % i)]
                if imgs and not mine:
                    continue
                files += mine
                if isinstance(cd.get("style"), str) and cd["style"]:
                    styles.append(cd["style"])
                ax = c.get("axes") or {}
                if is_v2(c):
                    cuts.append({"cut": i, "treeV": 2, **{k: c.get(k) or None for k in V2_KEYS}, "ocolor": c.get("ocolor") or None, "shade": c.get("shade") or None, "situ": c.get("situ") or None, "cosplay": c.get("cosplay") or None, "ofree": bool(c.get("ofree")) or None, "sfree": bool(c.get("sfree")) or None, "xfree": bool(c.get("xfree")) or None, "expose": c.get("expose") or None,
                                 **{k: c[k] for k in VARY_KEYS if c.get(k)},
                                 "axes": {k: ax.get(k) for k in ("action_level", "source_influence", "separates_preference")},
                                 "garments": garments_of(c.get("outfit"))})
                    continue
                cuts.append({"cut": i, **{k: c.get(k) or None for k in
                                          ("cat", "ex") + PATH_KEYS + ("ocolor", "shade", "cosplay", "expr", "pose", "orient", "frame", "lens")},
                             "axes": {k: ax.get(k) for k in ("action_level", "source_influence", "separates_preference")},
                             "expose": c.get("expose") or None, "garments": garments_of(c.get("outfit"))})
            if cuts:
                e = {"species": d, "card": card, "repo": os.path.basename(repo),
                     "at": added_at(repo, os.path.join("records", d), card, files), "status": "done", "cuts": cuts}
                # 화풍(2026-11-29 기본 화풍 2판 — 다시 그리기): 생성기 상태의 style, 없으면 그림 이름 <카드>_<화풍>_f_casualN 의 가운데 토막.
                # 예약(style 이 있는 것)은 같은 화풍의 등록분이 올라와야 끝난다 — 옛 판 일상컷이 있는 카드를 새 판으로 다시 그리는 예약이 지워지지 않게
                styles += [n[len(card) + 1:n.rindex("_f_casual")] for n in files if card and n.startswith(card + "_") and "_f_casual" in n and not styles]
                if styles:
                    e["style"] = max(sorted(set(styles)), key=styles.count)
                entries.append(e)
    return entries


def imported_cut(d, i):
    """casualN-import.json(사용자가 준 그림을 그 컷 자리에 올린 기록)만 있고 casualN-ui.json 이 없으면 — 그 폴더의 계획(plan-v2.json · plan.json)에서
    그 컷의 선택값을 읽는다. 기록이 계획과 맞는다고 적은 것(plan_match)만 — 맞춰 보지 않은 그림을 계획대로 셈하지 않는다(2026-10-24 해골몽 2번)"""
    p = os.path.join(d, "casual%d-import.json" % i)
    if not os.path.exists(p):
        return None
    try:
        with open(p, encoding="utf-8") as h:
            imp = json.load(h)
    except (ValueError, OSError):
        return None
    if not imp.get("plan_match"):
        return None
    card = re.match(r"(.+?)_", (imp.get("output") or {}).get("file") or "")
    for name in ("plan-v2.json", "plan.json"):
        q = os.path.join(d, name)
        if not os.path.exists(q):
            continue
        try:
            with open(q, encoding="utf-8") as h:
                plan = json.load(h)
        except (ValueError, OSError):
            continue
        for ch in plan.get("characters") or []:
            if card and ch.get("card") != card.group(1):
                continue
            for c in ch.get("cuts") or []:
                if c.get("cut") == i:
                    ax = c.get("axes") or {}
                    if is_v2(c):
                        return {"card": ch.get("card"), "cut": i, "treeV": 2, **{k: c.get(k) or None for k in V2_KEYS},
                                "axes": {k: ax.get(k) for k in ("action_level", "source_influence", "separates_preference")},
                                "garments": sorted(c.get("garments") or [])}
                    return {"card": ch.get("card"), "cut": i, **{k: c.get(k) or None for k in ("cat", "ex") + PATH_KEYS + ("expr", "pose", "orient", "frame", "lens")},
                            "axes": {k: ax.get(k) for k in ("action_level", "source_influence", "separates_preference")},
                            "garments": sorted(c.get("garments") or [])}
    return None


def storage_of(record):
    """생성기 상태 — 보통은 storage 가 곧 상태({last, cards}). 브라우저 localStorage 를 통째로 적은 기록은
    {"pkm_prompt_v2": "<상태 JSON 글>"} 꼴이라 풀어 읽는다(다시 채우기 기록 casualN-refill-ui.json)"""
    st = record.get("storage") or {}
    if "cards" not in st and "scenes" not in st and isinstance(st.get("pkm_prompt_v2"), str):
        try:
            st = json.loads(st["pkm_prompt_v2"])
        except ValueError:
            st = {}
    return st


def load(path):
    if not os.path.exists(path):
        return {"entries": []}
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save(path, doc):
    doc["note"] = ("일상컷 장부. tools/casual-ledger.py 가 쓴다 — 손으로 고치지 않는다. "
                   "생성 전에 reserve 로 계획을 적고 push 한 뒤 생성한다. IMAGE_RULES.md 3절 \"일상컷 장면 설정 순서\".")
    doc["updated"] = now()
    doc["entries"] = sorted(doc["entries"], key=when)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=1)
        f.write("\n")


def when(e):
    """시각으로 정렬한다 — 세션마다 시간대가 달라 글자 차례로는 틀린다"""
    try:
        t = datetime.datetime.fromisoformat(e.get("at") or "")
    except ValueError:
        return datetime.datetime.min.replace(tzinfo=datetime.timezone.utc)
    return t if t.tzinfo else t.replace(tzinfo=datetime.timezone.utc)


def fresh(e):
    if e.get("status") != "reserved":
        return True
    try:
        t = datetime.datetime.fromisoformat(e["at"])
    except (KeyError, ValueError):
        return False
    return (datetime.datetime.now(datetime.timezone.utc) - t).total_seconds() < RESERVE_HOURS * 3600


VARY_KEYS = ("vary", "staging", "placeParts")   # 일상컷 반복 줄이기(2026-12-19 — 판 · 방향형 컷 · 장소 조각, lib/casual-plan.js VARY_FIELDS). 계획기가 보조 축 · 장소 조각의 쓴 횟수를 센다 — 장부 비교엔 안 쓴다. 칸이 있을 때만 싣는다(옛 칸 그대로)
RESERVE_TAIL = ("ocolor", "shade", "situ", "ofree", "sfree", "xfree", "axes", "garments", "expose", "lead", "kept", "cosplay", "often", "vary", "staging", "placeParts")   # often — 자유 장면의 공방 안 자주 쓴 것(2026-12-03, 열쇠 목록 — 장부 비교엔 안 쓴다) · ocolor — 옷 색(2026-11-07) · shade — 그 묶음의 구체 색(2026-11-16, lib/casual-plan.js chooseShades) · situ — 상황 노출(2026-11-09) · cosplay — 게임 코스프레(2026-11-15, 세 공방이 같이 센다)


def reserve_keys(c):
    """예약 파일에 적는 칸 — 버전2 컷은 treeV 와 버전2 칸 전부(짓 · 몸+머리 는 장부가 다시 만든다), 버전1 컷은 지금까지 그대로"""
    if is_v2(c):
        return ("cut", "treeV") + V2_KEYS + RESERVE_TAIL
    return ("cut", "cat", "ex") + PATH_KEYS + ("expr", "pose", "orient", "frame", "lens") + RESERVE_TAIL


def stamp_of(session, e):
    """예약 칸 하나의 도장 — reserve 가 check 를 통과시킨 그대로인지(세션·캐릭터·시각·컷·다시 채우기)"""
    import hashlib
    body = {"session": session, "card": e.get("card"), "species": e.get("species"), "at": e.get("at"),
            "refill": bool(e.get("refill")), "cuts": e.get("cuts") or []}
    if e.get("style"):   # 화풍(2026-11-29 — 계획기가 적는다). 없던 예약의 도장은 그대로
        body["style"] = e["style"]
    return hashlib.sha256(json.dumps(body, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")).hexdigest()


def stamp_problem(session, e):
    """도장이 맞으면 None, 아니면 까닭. 도입 전(STAMP_SINCE 앞)의 예약은 따지지 않는다"""
    try:
        if datetime.datetime.fromisoformat(str(e.get("at"))) < datetime.datetime.fromisoformat(STAMP_SINCE):
            return None
    except ValueError:
        return "예약 시각을 읽을 수 없다"
    if not e.get("stamp"):
        return "도장이 없다 — reserve 를 거치지 않고 적은 예약"
    if e["stamp"] != stamp_of(session, e):
        return "도장이 안 맞는다 — reserve 뒤에 손으로 고친 예약"
    return None


def verify(args):
    """예약 파일이 reserve 가 적은 그대로인가 — 손으로 쓰거나 고친 칸을 찾는다. --session·--card 로 좁힌다"""
    d = os.path.join(os.path.dirname(args.ledger), RESERVATIONS)
    bad = n = 0
    for name in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if not name.endswith(".json"):
            continue
        with open(os.path.join(d, name), encoding="utf-8") as f:
            r = json.load(f)
        session = r.get("session") or name[:-5]
        if args.session and session != args.session:
            continue
        for e in r.get("characters") or []:
            if args.card and e.get("card") != args.card:
                continue
            if not args.session and not args.card and not fresh({**e, "status": "reserved", "at": e.get("at") or r.get("at")}):
                continue
            n += 1
            why = stamp_problem(session, e)
            if why:
                bad += 1
                print("  ✗ %s · %s: %s" % (name, e.get("card"), why))
    if bad:
        print("예약 %d칸 가운데 %d칸이 reserve 가 적은 것과 다르다 — 계획기로 다시 정한다(node tools/casual-plan.cjs … --reserve --push)" % (n, bad))
        sys.exit(1)
    if not n and (args.session or args.card):
        print("그런 예약이 없다")
        sys.exit(1)
    print("예약 %d칸 — 도장 맞음" % n)


def reservations(ledger, stale=False):
    """세션마다의 예약 파일(records/casual-reservations/<세션>.json) — 24시간 안의 것만(stale 이면 지난 것도)"""
    d = os.path.join(os.path.dirname(ledger), RESERVATIONS)
    out = []
    if not os.path.isdir(d):
        return out
    for n in sorted(os.listdir(d)):
        if not n.endswith(".json"):
            continue
        try:
            with open(os.path.join(d, n), encoding="utf-8") as f:
                r = json.load(f)
        except (OSError, ValueError):
            continue
        for e in r.get("characters") or []:
            e = {**e, "status": "reserved", "session": r.get("session") or n[:-5], "at": e.get("at") or r.get("at")}
            if stale or fresh(e):
                out.append(e)
    return out


def pathed(e):
    return {**e, "cuts": [with_path(c) for c in e.get("cuts") or []]}


def done_for(done, e):
    """예약 e 의 캐릭터가 등록을 마쳤나 — done = {카드: {등록분의 화풍}}. 화풍을 적은 예약(2026-11-29 계획기)은 같은 화풍의 등록분만,
    화풍이 없는 예약(그 전)은 어느 등록분이든(전과 같이)"""
    got = done.get(e.get("card"))
    return bool(got) and (not e.get("style") or e["style"] in got)


def live(doc, ledger=None):
    """장부의 칸 + 세션별 예약. 등록된 캐릭터(done)의 예약은 빼고(다시 채우기는 남긴다), 같은 캐릭터 예약은 늦은 것 하나만.
    칸마다 트리 길을 붙여 준다(옛 칸은 변환표로) — 계획기·check 가 같은 열쇠로 본다"""
    es = [pathed(e) for e in doc["entries"] if fresh(e)]
    if ledger:
        es += [pathed(e) for e in reservations(ledger)]
        # 계획기가 정한 드러내는 방식(expose)은 생성기 상태에 남지 않는다 — 같은 컷(번호·길)의 예약에서 옮겨 온다
        plans = {(r.get("card"), c.get("cut"), path_key(with_path(c))): c.get("expose") for r in reservations(ledger, stale=True) for c in r.get("cuts") or [] if c.get("expose")}
        for e in es:
            if e.get("status") != "reserved":
                for c in e["cuts"]:
                    k = (e.get("card"), c.get("cut"), path_key(c))
                    if not c.get("expose") and plans.get(k):
                        c["expose"] = plans[k]
    done = {}
    for e in es:
        if e.get("status") != "reserved":
            done.setdefault(e["card"], set()).add(e.get("style"))
    completed_cuts = {(e["card"], c.get("cut"), path_key(c))
                      for e in es if e.get("status") != "reserved" for c in e["cuts"]}
    last = {}
    for e in sorted(es, key=when):
        if e.get("status") == "reserved":
            if done_for(done, e) and not e.get("refill"):
                continue
            if e.get("refill") and e.get("cuts") and all(
                    (e.get("card"), c.get("cut"), path_key(c)) in completed_cuts
                    for c in e["cuts"]):
                continue
            last[e.get("card")] = e
    return sorted([e for e in es if e.get("status") != "reserved"] + list(last.values()), key=when)


def build(args):
    gone = [r for r in args.repos if not os.path.isdir(os.path.join(r, "records"))]
    if gone:
        # 세션마다 받아 둔 저장소가 다르면 장부가 줄었다 늘었다 한다 — 다 받은 곳에서만 다시 만든다
        raise SystemExit("그림 저장소가 없다: %s — pkm-atelier 옆에 넷 다 받은 뒤 build 한다" % ", ".join(gone))
    old = load(args.ledger)
    done = read_records(args.repos)
    cards = {}
    for e in done:
        cards.setdefault(e["card"], set()).add(e.get("style"))
    got = {(e["card"], c["cut"], path_key(with_path(c))) for e in done for c in e["cuts"]}

    def pending(e):
        """등록되지 않은 예약 — 새 캐릭터(또는 그 화풍으로 아직 안 그린 캐릭터 — 다시 그리기)이거나, 다시 채우는 컷이 아직 기록에 없다"""
        if e.get("status") != "reserved" or not fresh(e):
            return False
        if not done_for(cards, e):
            return True
        return bool(e.get("refill")) and any((e["card"], c["cut"], path_key(with_path(c))) not in got
                                             for c in e["cuts"] if not c.get("kept"))
    keep = [e for e in old.get("entries", []) if pending(e)]
    save(args.ledger, {"entries": done + keep})
    print("장부: done %d · reserved %d → %s" % (len(done), len(keep), args.ledger))


def cut_pairs(entries):
    return {(c.get("orient"), c.get("frame")) for e in entries for c in e["cuts"]}


def group_counts(entries, sp):
    n = {k: 0 for k in sp["groups"]}
    for e in entries:
        for c in e["cuts"]:
            k = group_of(c, sp)
            if k in n:
                n[k] += 1
    # 장소가 다 새것(표 start_median — 2026-11-23 놀이공원)인 묶음은 쓴 묶음의 가운데 값에서 — 계획기(lib/casual-plan.js freshFill)와 같은 셈
    used = sorted(v for v in n.values() if v > 0)
    if used:
        mid = used[len(used) // 2]
        for g in n:
            ps = [p for p in sp["places"].values() if p.get("group") == g]
            if not n[g] and ps and all(p.get("start_median") for p in ps):
                n[g] = mid
    return n


def low_groups(entries, sp):
    n = group_counts(entries, sp)
    if not n:
        return set()
    cut = sorted(n.values())[min(GROUP_LOW, len(n)) - 1]
    return {k for k, v in n.items() if v <= cut}


def report(args):
    doc, sp = load(args.ledger), spec()
    es = live(doc, args.ledger)
    print("장부 %s — 칸 %d (reserved %d)" % (args.ledger, len(es), sum(e["status"] == "reserved" for e in es)))
    print("\n[최근 %d명 · 다시 쓰지 않는 장소/하는 일]" % EX_WINDOW)
    for e in es[-EX_WINDOW:]:
        print("  %-8s %-9s %s" % (e["card"], e["status"], " · ".join(path_key(c) for c in e["cuts"])))
    print("\n[최근 %d명 · (방향, 프레이밍) 짝 · 옷 종류 · 세 축]" % CMP_WINDOW)
    for e in es[-CMP_WINDOW:]:
        for c in e["cuts"]:
            ax = c.get("axes") or {}
            print("  %-8s %d  (%s, %s)  %s  [%s/%s/%s]" % (e["card"], c["cut"], c.get("orient"), c.get("frame"),
                  ",".join(c.get("garments") or []) or "-", ax.get("action_level"), ax.get("source_influence"), ax.get("separates_preference")))
    n = group_counts(es[-GROUP_WINDOW:], sp)
    low = low_groups(es[-GROUP_WINDOW:], sp)
    print("\n[최근 %d명 장소 묶음 사용 횟수 — * 는 덜 쓴 묶음]" % GROUP_WINDOW)
    print("  " + " · ".join("%s%s=%d" % ("*" if k in low else "", k, v) for k, v in sorted(n.items(), key=lambda x: x[1])))
    print("\n[길이 %d개 이하인 묶음 — 이번 바퀴에 아직 안 쓴 길]" % SMALL_GROUP)
    for k, lst in sp["group_paths"].items():
        if 0 < len(lst) <= SMALL_GROUP:
            print("  %s: %s" % (k, ", ".join(small_group_open(es, k, lst))))
    print("\n[필수 갈래 자리 — 최근 %d명]" % TWO_REQUIRED_EVERY)
    for e in es[-TWO_REQUIRED_EVERY:]:
        print("  %-8s %s" % (e["card"], [c["cut"] for c in e["cuts"] if is_required(c, sp)]))


def small_group_open(entries, group, lst):
    """한 바퀴 — 이 묶음 길 가운데 가장 적게 쓴 것들(장부의 살아 있는 칸 전부 — 계획기와 같다)"""
    n = {x: 0 for x in lst}
    for e in entries:
        for c in e["cuts"]:
            k = path_key(with_path(c))
            if k in n:
                n[k] += 1
    m = min(n.values())
    return [x for x in lst if n[x] == m]


def tree_problems_v2(c, sp):
    """버전2 컷 — 꼭 있어야 하는 칸, 안 쓰는 값(몸 방향 · 프레이밍), 얼굴 클로즈업 조건. 칸끼리는 계획기 · 지시문 묶음이 본다"""
    tree, tree2, out = sp["tree"], sp.get("tree2") or {}, []
    for k in ("era", "place", "ofam", "posture", "support", "frame", "body", "head", "camera"):
        if not c.get(k):
            out.append("버전2 칸 %s 가 비었다" % k)
    if c.get("place") and c.get("place") not in sp["places"]:
        out.append("장소 %s 가 없다" % c.get("place"))
    if c.get("frame") in (tree.get("banned") or {}).get("frames", []) + (tree2.get("banned") or {}).get("frames", []) or \
            c.get("body") in (tree2.get("banned") or {}).get("body", []):
        out.append("일상컷에 쓰지 않는 몸 방향·프레이밍")
    rule = (tree.get("frame_rules") or {}).get(c.get("frame")) or {}
    if rule.get("not_required") and is_required(c, sp):
        out.append("%s 는 필수 갈래 컷에 쓰지 않는다(옷이 안 남는다)" % c.get("frame"))
    return out


def tree_problems(c, sp):
    """그 컷이 트리 위의 길·구도인가 — 시대·장소·하는 일·의상 계열·옷, 안 쓰는 값, 얼굴 클로즈업 조건(트리 표)"""
    if is_v2(c):
        return tree_problems_v2(c, sp)
    tree, C, out = sp["tree"], ct(), []
    errs = C.path_errors(tree, {"era": c.get("era"), "place": c.get("place"), "act": c.get("act"), "outfit": c.get("ofam"), "item": c.get("item") or ""})
    out += errs
    ban = tree.get("banned") or {}
    if c.get("frame") in ban.get("frames", []) or c.get("orient") in ban.get("orients", []):
        out.append("일상컷에 쓰지 않는 방향·프레이밍")
    rule = (tree.get("frame_rules") or {}).get(c.get("frame")) or {}
    if rule.get("not_required") and is_required(c, sp):
        out.append("%s 는 필수 갈래 컷에 쓰지 않는다(옷이 안 남는다)" % c.get("frame"))
    if c.get("orient") in (rule.get("no_orients") or []):
        out.append("%s 에는 방향 %s 를 안 쓴다(얼굴이 카메라 쪽인 방향만)" % (c.get("frame"), c.get("orient")))
    return out


def check_plan(doc, plan, sp, ledger=None):
    errs = []
    es = live(doc, ledger)
    batch = [{**ch, "cuts": [with_path(c, sp) for c in ch.get("cuts") or []]} for ch in plan.get("characters") or []]
    names = {ch.get("card") for ch in batch}
    base = [e for e in es if e.get("card") not in names]
    req_of = lambda c: is_required(c, sp, True)
    prev_req = [c["cut"] for c in base[-1]["cuts"] if req_of(c)] if base else None
    hist = base[:]
    for ch in batch:
        who, cuts = ch.get("card"), ch.get("cuts") or []
        others = [{"card": o.get("card"), "cuts": o.get("cuts") or []} for o in batch if o is not ch]
        res = [e for e in es if e["status"] == "reserved" and e.get("card") not in names]
        cmp_ = base[-CMP_WINDOW:] + [e for e in res[-CMP_RESERVED:] if e not in base[-CMP_WINDOW:]] + others
        exw = base[-EX_WINDOW:] + [e for e in es if e["status"] == "reserved" and e.get("card") not in names] + others
        bad = lambda m: errs.append("%s: %s" % (who, m))
        refill = bool(ch.get("refill"))
        # 2026-11-11 열 장(그 전 11-09 아홉 장) — 세 장 · 일곱 장 · 아홉 장으로 등록된 캐릭터를 다시 채우는 계획만 그때 규칙
        under = lambda m: refill and all((c.get("cut") or 0) <= m for c in cuts) and len(cuts) <= m
        n_cuts = LEGACY_CUTS if under(LEGACY_CUTS) else MID_CUTS if under(MID_CUTS) else NINE_CUTS if under(NINE_CUTS) else TEN_CUTS if under(TEN_CUTS) else CUTS
        # 2026-11-30 열한 장 — 계획기가 적은 묶음 장 수(count)를 따른다. count 가 없는 옛 계획 파일(열 장 때 짠 것 — 다시 짜기 --recosplay 가 예약을 다시 적는다)은 열 장 이하면 열 장
        if ch.get("count") in (LEGACY_CUTS, MID_CUTS, NINE_CUTS, TEN_CUTS, CUTS):
            n_cuts = ch["count"]
        elif ch.get("count") is not None:
            bad("묶음 장 수 count %r — %s 가운데 하나" % (ch.get("count"), "·".join(map(str, (LEGACY_CUTS, MID_CUTS, NINE_CUTS, TEN_CUTS, CUTS)))))
        elif not refill and all((c.get("cut") or 0) <= TEN_CUTS for c in cuts) and len(cuts) <= TEN_CUTS:
            n_cuts = TEN_CUTS
        legacy = n_cuts == LEGACY_CUTS
        if len(cuts) != n_cuts:
            bad("일상컷은 %d장" % n_cuts)
        # 표정·자세는 비어 있어도 된다(하는 일이 정한다) — 고른 것끼리만 다르게. 일곱 장은 방향 · 프레이밍 같은 값 두 장까지, 같은 짝은 한 장
        for k in ("expr", "pose", "orient", "frame"):
            vals = [c.get(k) for c in cuts if c.get(k) or k in ("orient", "frame")]
            lim = frame_limit(n_cuts) if k == "frame" else repeat_limit(n_cuts) if k == "orient" else 1
            over = sorted(v for v in set(vals) if vals.count(v) > lim)
            if over:
                bad("%s %s 가 %d장 — 같은 값은 %d장까지" % (k, over[0], vals.count(over[0]), lim) if lim > 1 else "%d장의 %s 가 서로 달라야 한다" % (n_cuts, k))
        if not legacy:
            prs = [(c.get("orient"), c.get("frame")) for c in cuts]
            if len(set(prs)) != len(prs):
                bad("같은 (방향, 프레이밍) 짝을 두 컷에")
            # 드러내는 방식 짝 — 한 캐릭터에 같은 짝은 한 번(2026-11-07, lib/casual-plan.js charPairs). 다시 채운 컷(kept)끼리는 그대로 둔다
            exs = ["+".join(sorted(c.get("expose") or [])) for c in cuts if not c.get("kept") and len(c.get("expose") or []) == 2]
            if len(set(exs)) != len(exs):
                bad("같은 드러내는 방식 짝(%s)을 두 컷에" % next(e for e in exs if exs.count(e) > 1))
            # 자유 컷(필수 · 코스튬이 아닌 컷)의 의상 계열은 서로 다르게(2026-11-07 — 뮤츠 시험 자유 셋이 다 일상복)
            fams = [c.get("ofam") for c in cuts if c.get("ofam") and not c.get("kept") and not is_required(c, sp) and c.get("ofam") not in (sp.get("costume"), sp.get("cosplay"))]
            if len(set(fams)) != len(fams):
                bad("자유 컷의 의상 계열 %s 이 겹친다" % next(f for f in fams if fams.count(f) > 1))
            # 옷 색(2026-11-07, lib/casual-plan.js chooseColors) — 같은 색은 두 컷까지(옷 문장이 색을 정한 컷이 겹칠 수 있다)
            cols = [c.get("ocolor") for c in cuts if c.get("ocolor") and not c.get("kept")]
            over = sorted({x for x in cols if cols.count(x) > 2})
            if over:
                bad("옷 색 %s 이 세 컷 이상" % over[0])
            # 구체 색(2026-11-16, lib/casual-plan.js chooseShades) — 한 계획 안에서 같은 shade 는 한 컷
            shs = [c.get("shade") for c in cuts if c.get("shade")]
            if len(set(shs)) != len(shs):
                bad("같은 구체 색 %s 을 두 컷에" % next(x for x in shs if shs.count(x) > 1))
        req = [c["cut"] for c in cuts if (req_of(c) if legacy else is_required(c, sp))]
        if legacy and not req:
            bad("필수 갈래(의상 계열 %s — 옛 칸 adult_roleplay·swimwear·lingerie·retro_glamour)가 없다" % "·".join(sorted(sp["required_legacy"])))
        if not legacy:
            for f in sorted(sp["required"]):
                k = sum(1 for c in cuts if c.get("ofam") == f)
                if k != 1:
                    bad("필수 갈래 %s 가 %d장 — %d장에 한 장씩(%s)" % (f, k, n_cuts, "·".join(sorted(sp["required"]))))
        # 게임 코스프레(2026-11-15 — 필수에서 상황 노출 대신) — 열 장 새 계획이면 한 장. 그 구성이면 상황 노출 컷은 없어도 된다(필수에서만 빠졌다).
        # 게임 코스프레 컷이 없는 계획(그 전에 짠 묶음 · 목록 없이 짠 계획 · 다시 채우기)은 예전 구성 그대로 — 상황 노출 한 장
        gc = [c for c in cuts if sp.get("cosplay") and c.get("ofam") == sp["cosplay"]]
        if len(gc) > 1:
            bad("게임 코스프레 컷이 %d장 — 한 장" % len(gc))
        for c in gc:
            if c.get("kept"):
                continue
            x = c.get("cosplay") or {}
            if not x.get("game") or not x.get("cut"):
                bad("컷 %s: 게임 코스프레 컷에 게임 · 재단(cosplay)이 없다" % c.get("cut"))
                continue
            want = ("gc_modest_" if cos_modest(c, sp) and x.get("cut") in sp.get("cosplay_covered", set()) else "gc_") + x.get("cut")
            if x.get("outfit"):
                outfit = x["outfit"]
                valid = isinstance(outfit, dict) and sp.get("cosplay_outfits", {}).get(outfit.get("key")) == (x.get("cut"), outfit.get("design")) and isinstance(outfit.get("en"), str) and bool(outfit["en"]) and isinstance(outfit.get("ko"), str) and isinstance(outfit.get("features"), list)
                if not valid:
                    bad("컷 %s: 코스튬 의상 후보가 재단과 다르거나 잘못된 스냅샷" % c.get("cut"))
                else:
                    want = outfit["key"]
            if cos_modest(c, sp) and x.get("cut") not in sp.get("cosplay_covered", set()):
                bad("컷 %s: 수위 낮춤 캐릭터 %s 의 재단 %s — 덮는 재단(modest_ok)만" % (c.get("cut"), x.get("character"), x.get("cut")))
            if cos_modest(c, sp) and (c.get("situ") or c.get("expose")):
                bad("컷 %s: 수위 낮춤 캐릭터의 코스프레 컷에 상황 노출 · 드러내기" % c.get("cut"))
            if c.get("item") and c.get("item") != want:
                bad("컷 %s: 게임 코스프레의 옷 %s 이 재단 %s 와 다르다" % (c.get("cut"), c.get("item"), x.get("cut")))
            ok_places = (set() if x.get("cut") in sp.get("cosplay_water_only", set()) else sp.get("cosplay_places", set())) | (sp.get("cosplay_water", set()) if x.get("cut") in sp.get("cosplay_water_cuts", set()) else set())
            if c.get("place") not in ok_places:
                bad("컷 %s: 게임 코스프레 컷의 장소 %s — 표 cosplay_required 의 장소(%s 재단)가 아니다" % (c.get("cut"), c.get("place"), x.get("cut")))
            if c.get("frame") in sp.get("cosplay_not_frames", []):
                bad("컷 %s: 게임 코스프레 컷의 프레이밍 %s — 코스튬이 안 보인다" % (c.get("cut"), c.get("frame")))
        # 상황 노출(2026-11-09) — 아홉 장이면 한 장, 필수 셋 · 코스튬이 아닌 컷, 얼굴 클로즈업 아닌 컷. 일곱 장 · 세 장은 상황 없이
        si = [c for c in cuts if c.get("situ")]
        if n_cuts >= NINE_CUTS and sp.get("situ_keys") and not refill and (len(si) > 1 if gc else len(si) != 1):
            bad("상황 노출 컷이 %d장 — %d장에 한 장(%s)%s" % (len(si), n_cuts, "·".join(sorted(sp["situ_keys"])), " — 게임 코스프레 구성은 한 장까지" if gc else ""))
        for c in si:
            if c.get("situ") not in sp.get("situ_keys", set()):
                bad("컷 %s: 상황 %s 은 표에 없다" % (c.get("cut"), c.get("situ")))
            # 어른 캐릭터의 게임 · 애니 코스프레 컷은 상황 노출을 받는다(2026-12-01 「성인케릭터는 더 풀어줘」) — 수위 낮춤 캐릭터 · 포켓몬 코스튬 · 필수 갈래는 안 받는다
            adult_gc = sp.get("cosplay") and c.get("ofam") == sp["cosplay"] and (c.get("cosplay") or {}).get("game") and not cos_modest(c, sp)
            if is_required(c, sp) or (c.get("ofam") in (sp.get("costume"), sp.get("cosplay")) and not adult_gc):
                bad("컷 %s: 상황 노출은 필수 갈래 · 코스튬 컷이 아닌 컷에(어른 캐릭터 코스프레 컷은 된다 — 수위 낮춤은 안 된다)" % c.get("cut"))
            if c.get("frame") in sp.get("situ_not_frames", []):
                bad("컷 %s: 상황 노출 컷의 프레이밍 %s — 얼굴 클로즈업엔 안 쓴다" % (c.get("cut"), c.get("frame")))
        # 옷 자유 컷(2026-11-09 「포켓몬은 지금 일상9장이니까 2장정도 분배」) — 아홉 장이면 두 장, 필수 · 코스튬 · 상황 컷이 아니고 얼굴 클로즈업 아님
        fr = [c for c in cuts if c.get("ofree")]
        if n_cuts >= NINE_CUTS and not refill and len(fr) != OFREE_N:
            bad("옷 자유 컷이 %d장 — %d장에 %d장" % (len(fr), n_cuts, OFREE_N))
        for c in fr:
            if is_required(c, sp) or c.get("ofam") in (sp.get("costume"), sp.get("cosplay")) or c.get("situ") or c.get("frame") in sp.get("situ_not_frames", []):
                bad("컷 %s: 옷 자유는 필수 갈래 · 코스튬 · 상황 · 얼굴 클로즈업이 아닌 컷에" % c.get("cut"))
        # 장면 자유(2026-11-11 「지금 맡겨놓은 일상컷 1장만 같이 이런식으로」) — 열 장이면 옷 자유 둘 가운데 한 장
        sf = [c for c in cuts if c.get("sfree")]
        if n_cuts >= TEN_CUTS and not refill and len(sf) != 1:
            bad("장면 자유 컷이 %d장 — %d장에 한 장(옷 자유 둘 가운데)" % (len(sf), n_cuts))
        for c in sf:
            if not c.get("ofree"):
                bad("컷 %s: 장면 자유는 옷 자유 컷에" % c.get("cut"))
        # 갈래 · 상황 자유 컷(2026-11-11 「gpt 담당 자유컷 1장더 추가해서 필수갈래랑 상황노출을 묶어서 우리쪽에 없는 목록으로」) — 열 장이면 한 장, 필수 · 코스튬 · 상황 · 옷 자유 컷이 아니고 얼굴 클로즈업 아님
        xf = [c for c in cuts if c.get("xfree")]
        if n_cuts >= TEN_CUTS and not refill and len(xf) != 1:
            bad("갈래 · 상황 자유 컷이 %d장 — %d장에 한 장" % (len(xf), n_cuts))
        if n_cuts < TEN_CUTS and xf:
            bad("갈래 · 상황 자유 컷은 열 장 · 열한 장 캐릭터에만")
        # 인물 사건 필수(2026-11-30) — 새 열한 장 묶음(버전2 컷)엔 캐릭터 사건 한 장 이상 · 두 장까지 · 특징 사건 한 장까지. 열 장 묶음 · 다시 채우기 · 옛 기록은 그대로 둔다
        if n_cuts == CUTS and not refill and any(is_v2(c) for c in cuts) and sp.get("char_events"):
            ce = [c for c in cuts if c.get("event") in sp["char_events"]]
            te = [c for c in ce if c.get("event") in sp["trait_events"]]
            if not ce:
                bad("캐릭터 사건(타입 · 종 특징 사건 — 표 events 의 types · traits)이 없다 — %d장 묶음에 한 장은" % n_cuts)
            if len(ce) > CHAR_EVENT_MAX:
                bad("캐릭터 사건이 %d장 — %d장까지" % (len(ce), CHAR_EVENT_MAX))
            if len(te) > TRAIT_EVENT_MAX:
                bad("종 특징 사건이 %d장 — %d장까지" % (len(te), TRAIT_EVENT_MAX))
            ne = [c for c in cuts if c.get("event") and c.get("frame") in CLOSE_EVENT_FRAMES]
            if len(ne) > CLOSE_EVENT_MAX:
                bad("가까운 프레이밍(얼굴 클로즈업 · 가슴 위 · 허리 위)의 사건이 %d장 — %d장까지" % (len(ne), CLOSE_EVENT_MAX))
        # 자유 장면 사건은 한 칸(2026-12-03 사용자 「응 1장은 일상순간으로 해주고, 1장은 사건인데…」) — 계획기가 freeEvents 를 적은 새 계획만. 옛 계획(둘 다 사건)은 그대로 통과
        if ch.get("freeEvents"):
            fe = [c for c in cuts if (c.get("sfree") or c.get("xfree")) and c.get("evkind")]
            if len(fe) > 1:
                bad("사건 종류가 있는 자유 장면이 %d장 — 한 장까지(다른 칸은 일상의 한 순간)" % len(fe))
        for c in xf:
            if is_required(c, sp) or c.get("ofam") in (sp.get("costume"), sp.get("cosplay")) or c.get("situ") or c.get("ofree") or c.get("frame") in sp.get("situ_not_frames", []):
                bad("컷 %s: 갈래 · 상황 자유는 필수 갈래 · 코스튬 · 상황 · 옷 자유 · 얼굴 클로즈업이 아닌 컷에" % c.get("cut"))
        # 옛 칸(갈래/예시)만으로 된 계획은 코스튬 계열이 없던 때의 꼴이라 보지 않는다 — 계획기는 늘 트리 칸으로 낸다
        if sp.get("costume") and not refill and not all(c.get("legacy") for c in cuts) and not any(c.get("ofam") == sp["costume"] for c in cuts):
            bad("포켓몬 코스튬 컷(의상 계열 %s)이 없다 — 한 장" % sp["costume"])
        # 코스튬 컷엔 얼굴 클로즈업을 안 쓴다(트리 표 costume_required.not_frames — 2026-11-02 사용자 「필수코스튬 컷은 얼굴 클로즈업 장면은 빼도록」)
        for c in cuts:
            if sp.get("costume") and c.get("ofam") == sp["costume"] and c.get("frame") in sp.get("costume_not_frames", []):
                bad("컷 %s: 코스튬 컷의 프레이밍 %s — 코스튬 컷엔 안 쓴다(%s)" % (c.get("cut"), c.get("frame"), "·".join(sp["costume_not_frames"])))
        if legacy and not refill and prev_req is not None and req and sorted(req) == sorted(prev_req):
            bad("필수 갈래 자리 %s 가 바로 앞 캐릭터와 같다 — 컷 번호를 돌린다" % req)
        last = hist[-(TWO_REQUIRED_EVERY - 1):]
        if legacy and not refill and len(last) == TWO_REQUIRED_EVERY - 1 and all(sum(req_of(c) for c in e["cuts"]) < 2 for e in last) and len(req) < 2:
            bad("앞 %d명이 모두 필수 갈래 한 장 — 이번에는 두 장" % (TWO_REQUIRED_EVERY - 1))
        used_path = {path_key(c) for e in exw for c in e["cuts"]}
        pairs = cut_pairs(cmp_)
        # 새 값(방향 · 프레이밍 · 옷 종류) — 일곱 장이면 바로 앞 캐릭터(+ 배치)와만(lib/casual-plan.js freshWindow)
        fw = cmp_ if legacy else hist[-1:]   # 배치 안이면 배치에서 바로 앞 캐릭터(hist 가 차례로 쌓는다)
        orients = {c.get("orient") for e in fw for c in e["cuts"]}
        frames = {c.get("frame") for e in fw for c in e["cuts"]}
        gar = {g for e in fw for c in e["cuts"] for g in (c.get("garments") or [])}
        for c in cuts:
            n = c.get("cut")
            if c.get("kept"):
                continue
            if not c.get("place") or not c.get("act"):
                bad("%s번: 장소·하는 일이 비었다" % n)
                continue
            if path_key(c) in used_path:
                bad("%s번: 장소·하는 일 %s 를 최근 %d명·예약·배치 안에서 이미 썼다" % (n, path_key(c), EX_WINDOW))
            g = group_of(c, sp)
            lst = sp["group_paths"].get(g) or []
            if not is_v2(c) and 0 < len(lst) <= SMALL_GROUP and path_key(c) not in small_group_open(es, g, lst):
                bad("%s번: 묶음 %s 는 길이 %d개뿐 — 이번 바퀴에 아직 안 쓴 길부터 쓴다" % (n, g, len(lst)))
            for m in tree_problems(c, sp):
                bad("%s번: %s" % (n, m))
            if (c.get("orient"), c.get("frame")) in pairs:
                bad("%s번: (방향, 프레이밍) 짝 (%s, %s) 이 비교 대상과 겹친다" % (n, c.get("orient"), c.get("frame")))
            if not [g for g in (c.get("garments") or []) if g in GARMENTS]:
                bad("%s번: garments 가 비었거나 정해 둔 옷 종류가 아니다(%s)" % (n, ", ".join(GARMENTS)))
            for p, why in FILLER:
                if re.search(p, ((c.get("outfit") or "") + " " + (c.get("scene") or "")).lower()):
                    bad("%s번: %s" % (n, why))
        # 세 장은 서로 다른 장소 묶음(옛 「세 장 모두 다른 갈래」) — 이미 등록된 컷(kept)끼리 겹친 것은 그대로 둔다
        groups = [group_of(c, sp) for c in cuts]
        for c in cuts:
            if not c.get("kept") and groups.count(group_of(c, sp)) > 1:
                bad("%s번: 장소 묶음 %s 를 다른 컷도 쓴다 — 컷마다 서로 다른 묶음" % (c.get("cut"), group_of(c, sp)))
        if sum(bool(re.search(r"\b(empty|deserted|quiet)\b", (c.get("scene") or "").lower())) for c in cuts) > 1:
            bad("빈·조용한 장소는 한 장까지")
        if refill:
            cover = [c["cut"] for c in cuts if set(c.get("garments") or []) & COVERING]
            if len(cover) > 1:
                bad("몸을 덮는 겉옷(%s)을 %s번 컷에 — 한 장까지" % ("·".join(sorted(COVERING)), cover))
            continue
        if not any(c.get("orient") not in orients or c.get("frame") not in frames for c in cuts):
            bad("방향이나 프레이밍을 비교 대상이 안 쓴 값으로 고른 컷이 없다")
        if not any(g not in gar for c in cuts for g in (c.get("garments") or [])):
            bad("비교 대상이 안 쓴 옷 종류가 한 장에도 없다")
        low = low_groups(base[-GROUP_WINDOW:] + others, sp)
        # 덜 쓴 묶음은 자유 컷(필수 갈래 · 코스튬이 아닌 컷)에서 — 필수 갈래 두 장 + 코스튬이면 자유 컷이 없어 보지 않는다(2026-11-01 완화)
        free_cuts = [c for c in cuts if not (req_of(c) if legacy else is_required(c, sp)) and c.get("ofam") not in (sp.get("costume"), sp.get("cosplay"))]
        if free_cuts and not any(group_of(c, sp) in low for c in free_cuts):
            bad("필수 갈래가 아닌 컷 가운데 덜 쓴 장소 묶음(%s)이 없다" % ", ".join(sorted(low)))
        src = [(c.get("axes") or {}).get("source_influence") for c in cuts]
        if len(set(src)) == 1:
            bad("SOURCE 영향도가 모든 컷에 같다")
        for e in cmp_:
            if sorted(src) == sorted((c.get("axes") or {}).get("source_influence") for c in e["cuts"]) and len(e["cuts"]) == len(cuts):
                bad("SOURCE 영향도 구성이 %s 와 같다" % e.get("card"))
            same = sum(1 for c in cuts if any((c.get("axes") or {}) == (d.get("axes") or {}) for d in e["cuts"]))
            if same >= same_axes_limit(n_cuts):
                bad("세 축 값이 %s 의 컷과 같은 컷이 %d장 이상" % (e.get("card"), same_axes_limit(n_cuts)))
        cover = [c["cut"] for c in cuts if set(c.get("garments") or []) & COVERING]
        if len(cover) > 1:
            bad("몸을 덮는 겉옷(%s)을 %s번 컷에 — 한 장까지" % ("·".join(sorted(COVERING)), cover))
        motif = sum(bool(re.search(r"\b(tiny|small|one) [a-z -]*(charm|pendant|ring|earring|clasp|pin|brooch|bracelet|badge|clip|stud)", (c.get("outfit") or "").lower())) for c in cuts)
        if cuts and motif == len(cuts):
            bad("모든 컷에 작은 원작 장신구 — 필요한 컷에만 넣는다")
        hist.append({"card": who, "cuts": cuts})
        prev_req = req
    return errs


def snapshot(args):
    """One source for planning and validation; never rewrite the shared ledger."""
    old = load(args.ledger)
    if not getattr(args, "fresh", False):
        return old
    return {"entries": read_records(args.repos) +
            [e for e in old.get("entries", []) if e.get("status") == "reserved"]}


def check(args, write=False):
    doc, sp = snapshot(args), spec()
    with open(args.plan, encoding="utf-8") as f:
        plan = json.load(f)
    # 캐릭터만의 컷(90번)은 보지 않는다 — 계획에서 걸러 내고, 그 한 장뿐인 캐릭터(계획기 --own)는 검사 · 예약할 것이 없다
    chars = plan.get("characters") or []
    kept = [{**ch, "cuts": [c for c in ch.get("cuts") or [] if c.get("cut") != OWN_CUT]} for ch in chars]
    plan["characters"] = [k for k, ch in zip(kept, chars) if k["cuts"] or not ch.get("cuts")]
    errs = check_plan(doc, plan, sp, args.ledger)
    for e in errs:
        print("  ✗ " + e)
    if errs:
        print("계획 미통과 %d건 — 고친 뒤 다시 check" % len(errs))
        sys.exit(1)
    print("계획 통과 — %d명" % len(plan.get("characters") or []))
    if write:
        session = re.sub(r"[^A-Za-z0-9._-]+", "-", str(plan.get("session") or "")).strip("-.")
        if not session:
            raise SystemExit("계획에 session 이름이 없다 — 예약 파일 이름이 된다")
        d = os.path.join(os.path.dirname(args.ledger), RESERVATIONS)
        os.makedirs(d, exist_ok=True)
        path = os.path.join(d, session + ".json")
        old = {}
        if os.path.exists(path):
            with open(path, encoding="utf-8") as f:
                old = {e["card"]: e for e in (json.load(f).get("characters") or []) if fresh({**e, "status": "reserved"})}
        at = now()
        for ch in plan["characters"]:
            e = {"species": ch.get("species"), "card": ch["card"], "at": at,
                 "cuts": [{k: c.get(k) for k in reserve_keys(c) if c.get(k) is not None and (k != "kept" or c.get(k))}
                          for c in ch["cuts"]]}
            if ch.get("refill"):
                e["refill"] = True
            if ch.get("style"):   # 그 계획의 화풍(2026-11-29 — 계획기가 적는다, 다시 그리기 예약이 옛 판 등록분으로 지워지지 않게)
                e["style"] = ch["style"]
            e["stamp"] = stamp_of(plan.get("session"), e)
            old[ch["card"]] = e
        with open(path, "w", encoding="utf-8") as f:
            json.dump({"note": "일상컷 예약 — tools/casual-ledger.py reserve 가 쓴다. 손으로 쓰거나 고치지 않는다(캐릭터마다 도장 stamp — 고치면 verify·관리기가 막는다). 세션 하나 = 파일 하나라 push 가 엇갈려도 남의 예약을 지우지 않는다. 24시간 지나면 읽지 않는다.",
                       "session": plan.get("session"), "at": at, "characters": list(old.values())}, f, ensure_ascii=False, indent=1)
            f.write("\n")
        print("예약 %s — 이 파일만 commit·push 한 뒤 생성한다" % os.path.relpath(path, os.path.dirname(os.path.dirname(args.ledger))))


def view(args):
    """계획기(tools/casual-plan.cjs)가 읽는 살아 있는 칸 — 장부 + 세션별 예약, 시각 차례. --fresh 면 기록에서 다시 읽는다(장부 파일은 안 쓴다)"""
    doc = snapshot(args)
    es = live(doc, args.ledger)
    json.dump({"entries": es}, sys.stdout, ensure_ascii=False)


SKIP_STEPS = ("retry", "low", "replan", "group")   # IMAGE_RULES 3절 7 — 같은 지시문 한 번 → low 까지 → 다른 장면 → 다른 장소 묶음
SKIP_STEP_KO = {"retry": "같은 지시문 한 번 더", "low": "노출 low 까지 낮추기", "replan": "다른 장면으로 다시 계획", "group": "다른 장소 묶음"}
SKIP_EXCUSE = re.compile(r"user instruction|per user|no retry|not retried|neither was retried|사용자 지시|재시도 안|재생성하지", re.I)


def skip_problems(entry):
    """막혀 비운 컷 하나(qa.json skipped 의 한 칸)가 3절 7 순서를 끝까지 밟았는가 — 모자란 단계를 돌려준다.
    꼴: {"slot": "casual8", "tries": [{"step": "retry|moderate|low|situ|replan|group", "request_id": "…", "scene": "…", "group": "…"}]}.
    막힌 시도마다 request_id 가 있어야 한다. 「사용자 지시로 재시도 안 함」 은 사유가 아니다 — 재생성 금지는 이미 받은 그림에만 걸린다(2026-11-18)"""
    tries = entry.get("tries") if isinstance(entry, dict) else None
    out = []
    if SKIP_EXCUSE.search(json.dumps(entry, ensure_ascii=False)):
        out.append("「재시도 안 함 · 사용자 지시」 를 사유로 멈췄다 — 재생성 금지는 이미 받은 그림에만 걸린다")
    if not isinstance(tries, list) or not tries:
        return out + ["tries(시도 순서) 가 없다 — 어떤 단계를 밟았는지 알 수 없다"]
    steps = [t.get("step") for t in tries if isinstance(t, dict)]
    out += ["%s 이 없다" % SKIP_STEP_KO[s] for s in SKIP_STEPS if s not in steps]
    if any(isinstance(t, dict) and not t.get("request_id") for t in tries):
        out.append("request_id 없는 시도가 있다 — 막힌 근거가 남아야 한다")
    groups = {t.get("group") for t in tries if isinstance(t, dict) and t.get("step") in ("replan", "group") and t.get("group")}
    if "group" in steps and len(groups) < 2:
        out.append("다른 장소 묶음 시도의 group 이 앞 장면과 같거나 비었다")
    return out


def skips(args):
    """qa.json 의 skipped(막혀 비운 컷)가 3절 7 순서를 끝까지 밟았는가. 경로를 주면 그 기록 폴더(또는 그림 저장소)만, 없으면 --repos 전부.
    모자란 묶음이 있으면 1 로 끝난다 — 그 묶음은 덜 끝난 것이다(올리기 전에 세션이 돌린다)"""
    roots = [args.plan] if args.plan else args.repos
    files = []
    for r in roots:
        if os.path.isfile(os.path.join(r, "qa.json")):
            files.append(os.path.join(r, "qa.json"))
        files += sorted(glob.glob(os.path.join(r, "records", "*", "qa.json")))
    bad = 0
    for f in files:
        try:
            doc = load(f)
        except Exception:
            continue
        sk = doc.get("skipped") if isinstance(doc, dict) else None
        if isinstance(sk, dict):   # {"casual8": [...]} 꼴 — 옛 기록
            sk = [{"slot": k, "tries": None, "old": v} for k, v in sk.items()]
        for e in sk or []:
            ps = skip_problems(e)
            if ps:
                bad += 1
                print("%s %s — %s" % (os.path.basename(os.path.dirname(f)), (e or {}).get("slot", "?"), " · ".join(ps)))
    print("막혀 비운 컷 중 순서를 다 안 밟은 것 %d" % bad)
    sys.exit(1 if bad else 0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["build", "report", "check", "reserve", "view", "verify", "skips"])
    ap.add_argument("plan", nargs="?")
    ap.add_argument("--ledger", default=LEDGER)
    ap.add_argument("--repos", nargs="+", default=REPOS)
    ap.add_argument("--fresh", action="store_true", help="view/check/reserve: 장부 파일 대신 기록에서 다시 읽는다")
    ap.add_argument("--session", help="verify: 이 세션의 예약만")
    ap.add_argument("--card", help="verify: 이 캐릭터의 예약만")
    a = ap.parse_args()
    if a.cmd in ("check", "reserve") and not a.plan:
        ap.error("PLAN.json 이 필요하다")
    {"build": build, "report": report, "check": check, "reserve": lambda x: check(x, True), "view": view, "verify": verify, "skips": skips}[a.cmd](a)


if __name__ == "__main__":
    main()
