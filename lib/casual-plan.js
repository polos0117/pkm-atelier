/* 일상컷 계획기 — 생성 전에 일상컷의 생성기 선택값을 도구가 정한다(2026-10-22).
   2026-11-07 일곱 장(사용자 「일상컷 규칙은 기존에 필수갈래 택1에서 전체포함으로 7장으로」 · 「레트로는 필수에서 빼고, 필수3 코스튬1 자유3 으로」):
     필수 갈래 셋(역할극 · 수영복 · 란제리풍)이 한 장씩 + 포켓몬 코스튬 한 장 + 자유 세 장. 필수 자리 돌리기 · 다섯 명에 두 장은 세 장 시절 규칙이라 안 본다.
     방향 · 프레이밍은 같은 값 두 장까지(프레이밍이 여섯뿐), 같은 (방향, 프레이밍) 짝은 한 장. 세 축 겹침은 비교 대상 한 명과 다섯 장 이상이면.
     세 장으로 등록된 캐릭터를 다시 채울 때는 세 장 규칙 그대로(count 3 — 레트로도 필수로 읽는다).
   GPT 가 계획을 짜고 tools/casual-ledger.py check 가 거르던 것을, 이 모듈이 처음부터 장부 조건 안에서 고른다.
   IMAGE_RULES.md 3절 "일상컷 장면 설정 순서" 의 장부 조건(장소·하는 일 10명·한 바퀴, 필수 갈래 자리·다섯 명에 두 장, 덜 쓴 장소 묶음,
   (방향, 프레이밍) 짝·새 값, 옷 종류 새로·덮는 겉옷 한 장, 세 축)을 지키고, 남은 후보 가운데서는
   최근에 덜 쓴 값 · 생김새가 몰린 적이 적은 값(Rust casual-look 색인이 주는 crowd)을 고른다. 같은 입력·씨앗이면 같은 답.

   2026-10-29 일상컷 트리(B안 — 사용자 「B로 가자. 필수 갈래는 pkm 규칙 유지하고 나머지는 말한 대로」):
     장면은 갈래·예시 대신 트리 길(시대 → 장소 → 하는 일 → 의상 계열 → 옷, lib/casual-tree.js · data/casual-tree.json)로 고른다.
     장부의 옛 칸(갈래 cat · 예시 ex)은 트리 변환표(legacy)로 같은 길로 읽는다 — 두 열쇠를 같이 본다.
       같은 예시 금지 → 같은 장소·하는 일(place/act) 금지 · 덜 쓴 갈래 → 덜 쓴 장소 묶음(group) · 안 쓴 예시가 남은 갈래 → 안 쓴 길이 남은 묶음
       필수 갈래 → 의상 계열이 역할극·수영복·란제리풍·레트로(트리 required.outfits, 옛 칸은 갈래 이름으로도)
     자세·방향·프레이밍·렌즈·표정은 트리의 칸끼리 규칙(자세 계열·앉는 자리·손·보이는 부위·안 쓰는 값·얼굴 클로즈업 조건) 안에서,
     그 위에 예전처럼 하는 일 문장과 맞는 자세만(poseFits — 예시 문장 대신 하는 일 문장). 옷 종류(garments)·드러내는 방식(expose)·장면 칸 첫머리(lead)는 그대로 정한다.

   브라우저(window.AtelierCasualPlan)와 node(module.exports)가 같이 쓴다 — 명령줄은 tools/casual-plan.cjs.
   plan({ S, tree, subject, entries, card, batch, seed, look, refill, kept, avoid })
     S        lib/prompt-spec.js 의 AtelierSpec
     tree     data/casual-tree.json
     subject  { gen } — 카드의 세대(첫 등장 무렵 시대의 장소를 그 해로 거른다)
     entries  장부의 살아 있는 칸(done + 다른 세션의 reserved), 시각 차례 — casual-ledger.py view 가 준다
     batch    이번 배치에서 먼저 정한 다른 캐릭터 [{card, cuts}]
     look     { crowd: { 'path:<place>/<act>': n, 'group:<group>': n, 'pair:<orient>|<frame>': n(버전2 컷은 act = 짓, orient = 몸+머리), 'garment:<g>': n } } — 없으면 0
     refill   빈 컷 다시 채우기 — kept 에 이미 등록된 컷을 주면 그 번호는 그대로 두고 나머지만 정한다
     avoid    [{cut, field, value}] — 이미지 도구가 막았거나 장면과 맞지 않아 다시 정할 때 피할 값(field: era·place·act·ofam·item·group·pose·orient·frame·lens·expr)
   돌려주는 것 { card, cuts:[{cut, era, place, act, ofam, item, expr, pose, orient, frame, lens, aspect, axes, garments, expose, lead}], why, claims }

   2026-10-30 일상컷 트리 버전2(docs/CASUAL_TREE_V2.md 4단계) — planV2(같은 입력 + tree2) 는 버전2 칸으로 세 장을 정한다(명령줄 --v2).
     버전2 엔 하는 일이 없다 — 장부 비교의 열쇠를 바꿔 센다(pathOf 가 버전2 컷에 붙인다, casual-ledger.py with_path 와 같다):
       하는 일(act) → 짓(use — 소품 동작, 없으면 몸 자세:오른손:왼손) · 방향(orient) → 몸 방향+머리 방향 · 자세(pose) → 자세 추천
     그래서 버전1 · 버전2 컷이 섞인 장부도 그대로 견준다(둘 다 가진 칸 — 장소 · 묶음 · 의상 · 프레이밍 · 표정 · 옷 종류 · 세 축 — 이 맞물리고,
     짓 · 몸 방향은 두 버전의 말이 달라 서로 걸리지 않는다). 작은 묶음 한 바퀴는 버전1 길(장소/하는 일)의 규칙이라 버전2 컷엔 안 본다 */
(function (root) {
  'use strict';
  function tree_() {
    if (!root.AtelierCasualTree && typeof require === 'function') require('./casual-tree.js');
    return root.AtelierCasualTree;
  }
  function gcm_() {
    if (!root.AtelierGameCosplay && typeof require === 'function') require('./game-cosplay.js');
    return root.AtelierGameCosplay;
  }
  function tree2_() {
    tree_();
    if (!root.AtelierCasualTreeV2 && typeof require === 'function') require('./casual-tree-v2.js');
    return root.AtelierCasualTreeV2;
  }

  var REQUIRED = ['adult_roleplay', 'swimwear', 'lingerie', 'retro_glamour'];   /* 장부 옛 칸의 필수 갈래 이름(레트로 글래머는 2026-10-26 더했다) */
  var EX_WINDOW = 10, CMP_WINDOW = 3, GROUP_WINDOW = 10, GROUP_LOW = 5, SMALL_GROUP = 8, TWO_REQUIRED_EVERY = 5;
  var FRESH_RATE = 0.9;   /* 새 묶음 몫 — 둘째 자유 칸이 장소가 다 새것인 묶음에서 고를 확률(2026-11-24) */
  /* 2026-11-09 아홉 장(사용자 「일상컷 룰에 '상황으로 만들기'를 필수로 넣어주고, 거기는 일상컷 생성 수를 9장으로」) — 필수 셋 + 코스튬 + 상황 노출 + 자유 넷.
     일곱 장(2026-11-07 ~ 11-08)으로 등록된 캐릭터 다시 채우기는 일곱 장 규칙(상황 없이), 세 장으로 등록된 캐릭터는 세 장 */
  /* 2026-11-11 열 장(사용자 「gpt 담당 자유컷 1장더 추가해서 필수갈래랑 상황노출을 묶어서 우리쪽에 없는 목록으로 그리라고 넣어줘. 그러면 이제 일상컷 10장씩」) — 아홉 장 + 갈래 · 상황 자유 한 장(xfree).
     아홉 장(TEN_SINCE 앞)으로 등록된 캐릭터 다시 채우기는 아홉 장 */
  /* 2026-11-15 필수 구성 — 상황 노출 자리에 게임 코스프레(cosplaySlot · o.cosplay = { list, used, full }, lib/game-cosplay.js). 장 수 · 자리는 그대로, 목록 없이 부르면 예전 구성 */
  /* 2026-11-30 열한 장(사용자 「갈래나 의상 등의 늘은거에 비해 일상컷 수가 적으니 최대 생성 이미지수를 한장씩 더 만드는걸로 할까?」) — 열 장 + 보통 계획 장면 한 장(필수 · 자유 설계 칸 수는 그대로).
     열 장으로 짠 계획 · 예약 · 등록분(ELEVEN_SINCE 앞)은 열 장 그대로 — 다시 채우기 · --keep 도 열 장(늘리려면 --count 카드=11). 버전1 계획기(--v1)는 열 장 그대로 */
  var CUTS = 11, TEN_CUTS = 10, NINE_CUTS = 9, MID_CUTS = 7, LEGACY_CUTS = 3, NINE_SINCE = '2026-11-08T18:45:00+00:00', TEN_SINCE = '2026-11-11T14:10:00+00:00', ELEVEN_SINCE = '2026-11-30T06:00:00+00:00';
  var RESERVE_MS = 24 * 36e5;   /* 예약은 24시간 산다 — ELEVEN_SINCE 앞에 예약한 열 장 묶음이 그 뒤에 등록될 수 있다 */
  /* 몇 장 — 세 장으로 등록된 캐릭터 다시 채우기는 세 장. 일곱 장 캐릭터인지는 등록 때(NINE_SINCE 앞)로 가린다 — 컷 번호만으로는 아홉 장 캐릭터의 빈 8 · 9 번과 못 가른다.
     명령줄(tools/casual-plan.cjs)이 장부의 등록 시각을 보고 count 로 준다. dflt — 버전1 계획기는 열 장(TEN_CUTS) */
  function cutCount(o, dflt) {
    if (o.count) return o.count;
    var k = o.kept || [];
    return o.refill && k.length && k.every(function (c) { return c.cut <= LEGACY_CUTS; }) ? LEGACY_CUTS : dflt || CUTS;
  }
  function refillCount(entry) {
    var cs = (entry && entry.cuts) || [], at = entry && entry.at && Date.parse(entry.at), old = at && at < Date.parse(NINE_SINCE), nine = at && at < Date.parse(TEN_SINCE), ten = at && at < Date.parse(ELEVEN_SINCE) + RESERVE_MS;
    var over = function (m) { return cs.some(function (c) { return c.cut > m && c.cut !== 90; }); };   /* 90 — 캐릭터만의 컷은 장수에 안 센다 */
    return !over(LEGACY_CUTS) ? LEGACY_CUTS : old && !over(MID_CUTS) ? MID_CUTS : nine && !over(NINE_CUTS) ? NINE_CUTS : ten && !over(TEN_CUTS) ? TEN_CUTS : CUTS;
  }
  /* 같은 프레이밍 몇 장까지 — 열한 장이면 셋(쓰는 프레이밍이 여섯 — 얼굴 클로즈업 한 장까지인 게임 코스프레 구성에선 둘씩이면 꼭 맞아 자리가 없었다). 방향(몸+머리)은 그대로 둘 */
  function frameLimit(N) { return N > TEN_CUTS ? 3 : repeatLimit(N); }
  /* 상황 노출 — 그 옷에 맞는 상황 열쇠들(S.SITUATIONS 의 fit · skip). 옷 글은 고른 옷 문장, 없으면 옷 종류 이름 */
  function situsFor(S, text) {
    return (S.SITUATIONS || []).filter(function (x) { return new RegExp(x.fit || '.', 'i').test(text || '') && !(x.skip && new RegExp(x.skip, 'i').test(text || '')); }).map(function (x) { return x.key; });
  }
  /* 상황을 고를 때 보는 옷 글 — 지시문(lib/prompt-anthro.js situLine)과 같게: 옷 글, 없으면 계열 글(2026-11-23 — 옷 없이 계열만인 컷에서 계획기는 옷 종류 글로, 지시문은 계열 글로 맞는지 봐 상황 줄이 빠졌다) */
  function situText(tree, c) { var it = c.item ? tree_().item(tree, c.ofam, c.item) : null, f = tree_().family(tree, c.ofam); return String((it && it.en) || (f && f.en) || ''); }
  function outfitText(tree, c) { var it = c.item ? tree_().item(tree, c.ofam, c.item) : null; return it ? String(it.en || '') : (c.garments || []).join(' ').replace(/_/g, ' '); }
  function nums(N) { var a = [], i; for (i = 1; i <= N; i++) a.push(i); return a; }
  function repeatLimit(N) { return N > LEGACY_CUTS ? 2 : 1; }      /* 방향 · 프레이밍 같은 값 몇 장까지 */
  function sameAxesLimit(N) { return N > LEGACY_CUTS ? N - 2 : 2; } /* 비교 대상 한 명과 세 축이 같은 컷이 몇 장 이상이면 겹침 */
  /* 3b. 옷 색(2026-11-07 사용자 「의상색도 정해줘」) — lib/prompt-spec.js OUTFIT_COLORS 에서 컷마다 하나.
     옷 문장이 이미 색을 정하면 그 색, 아니면 이 캐릭터에 아직 안 쓴 색 가운데 최근에 덜 쓴 것. 그 종의 대표 색(subject.color — card.json color)은 피한다
     (원작 색을 옷에 옮기지 않는다). 코스튬 컷은 원작 색이라 비운다 */
  function chooseColors(S, tree, slots, cuts, kept, hist, subject, avoided, rand, look) {
    var CT = tree_(), COLS = S.OUTFIT_COLORS || [];
    if (!COLS.length) return;
    var use = recency(hist, function (c) { return c.ocolor || null; }), mine = (subject && subject.color) || '';
    var taken = kept.map(function (c) { return c.ocolor; }).filter(Boolean);
    var named = function (text) { return COLS.filter(function (col) { return col.words.some(function (w) { return new RegExp('\\b' + w + '\\b').test(text); }); })[0]; };
    /* 여러 색 반반(2026-12-07 — 「일상컷에 단색 의상이 많은데 이걸 여러 색상을 조합하는 것도 검토해줘」 → 「응 진행해줘」): 한 묶음의 색 붙는 컷을 차례로 보며
       지금까지 여러 색(S.OUTFIT_COLORS[].multi) 컷이 한 색 컷보다 적으면 여러 색 쪽, 많으면 한 색 쪽, 같으면 난수로 반반. 그 쪽 안에서는 아래 규칙 그대로(이 계획에 안 쓴 것 · 최근에 덜 쓴 것),
       그 쪽이 비면 다른 쪽. 여러 색 묶음이 하나도 없으면 지금 규칙 그대로(난수 차례도 같다) */
    var anyMulti = COLS.some(function (col) { return col.multi; }), cnt = { m: 0, s: 0 };
    var tally = function (key) { var g = COLS.filter(function (col) { return col.key === key; })[0]; if (g) cnt[g.multi ? 'm' : 's']++; };
    kept.forEach(function (c) { if (c.ocolor) tally(c.ocolor); });
    slots.forEach(function (n) {
      var c = cuts[n], fam = CT.family(tree, c.ofam);
      if (fam && fam.costume) { c.ocolor = ''; return; }
      var it = c.item ? CT.item(tree, c.ofam, c.item) : null, fixed = it && named(String(it.en || '').toLowerCase());
      if (fixed) { c.ocolor = fixed.key; taken.push(fixed.key); tally(fixed.key); return; }
      var pool = COLS.filter(function (col) { return !(mine && col.card === mine) && !avoided(n, 'ocolor', col.key); });
      if (anyMulti) {
        var wantMulti = cnt.m < cnt.s ? true : cnt.m > cnt.s ? false : rand() < 0.5;
        var side = pool.filter(function (col) { return !!col.multi === wantMulti; });
        if (side.length) pool = side;
      }
      var fresh = pool.filter(function (col) { return !has(taken, col.key); });
      if (fresh.length) pool = fresh;
      var got = pick(pool, function (col) { return (use[col.key] || 0) + 0.3 * crowd(look, 'color:' + col.key); }, rand);
      c.ocolor = got ? got.key : '';
      if (got) { taken.push(got.key); tally(got.key); }
    });
  }
  /* 3b'. 여러 색 반반 다시 맞추기(2026-12-07) — 옷 색은 옷 자유 · 갈래 자유 컷보다 먼저 정해서, 그 컷들이 색을 비우면 한쪽으로 쏠린다(재 보니 한 묶음 17% ~ 83%).
     다른 칸을 다 정한 뒤 · shade 앞에서, 색 붙은 컷의 여러 색 · 한 색 차이가 둘 이상이면 많은 쪽 컷 하나를 적은 쪽 묶음(chooseColors 와 같은 규칙 — 이 계획에 안 쓴 것 · 최근에 덜 쓴 것)으로 바꾼다.
     색 고정 옷 · 코스튬 · 남겨 둔 컷은 그대로. 씨앗은 따로(multi|씨앗) — 다른 칸의 고르기는 그대로다 */
  function balanceMulti(S, tree, slots, cuts, kept, hist, subject, avoided, rand, look) {
    var CT = tree_(), COLS = S.OUTFIT_COLORS || [];
    if (!COLS.some(function (col) { return col.multi; })) return;
    var by = function (k) { return COLS.filter(function (col) { return col.key === k; })[0]; };
    var named = function (c) { var it = c.item ? CT.item(tree, c.ofam, c.item) : null, t = it ? String(it.en || '').toLowerCase() : ''; return !!t && COLS.some(function (col) { return col.words.some(function (w) { return new RegExp('\\b' + w + '\\b').test(t); }); }); };
    var use = recency(hist, function (c) { return c.ocolor || null; }), mine = (subject && subject.color) || '';
    var all = kept.concat(slots.map(function (n) { return cuts[n]; })).filter(function (c) { return c.ocolor && by(c.ocolor); });
    for (var guard = 0; guard < 12; guard++) {
      var m = all.filter(function (c) { return by(c.ocolor).multi; }).length, s = all.length - m;
      if (Math.abs(m - s) < 2) return;
      var big = m > s, taken = all.map(function (c) { return c.ocolor; });
      var from = slots.filter(function (n) { var c = cuts[n], fam = CT.family(tree, c.ofam); return c.ocolor && by(c.ocolor) && !!by(c.ocolor).multi === big && !(fam && (fam.costume || fam.cosplay)) && !named(c); });
      var moved = false;
      while (from.length && !moved) {
        var n = from.splice(Math.floor(rand() * from.length), 1)[0];
        var pool = COLS.filter(function (col) { return !!col.multi !== big && !(mine && col.card === mine) && !avoided(n, 'ocolor', col.key); });
        var fresh = pool.filter(function (col) { return !has(taken, col.key); });
        if (fresh.length) pool = fresh;
        var got = pick(pool, function (col) { return (use[col.key] || 0) + 0.3 * crowd(look, 'color:' + col.key); }, rand);
        if (got) { cuts[n].ocolor = got.key; moved = true; }
      }
      if (!moved) return;
    }
  }
  /* 3c. 구체 색(shade, 2026-11-16 사용자 「수영복 중에 색이 분홍색으로 지정되어 있는게 있어?」 → 「응 너무 많아」 → 분홍을 빼는 안 거절 → 「응 그렇게 진행해줘」).
     묶음 글(「rose pink and blush」)을 주면 GPT 가 맨 앞 색으로 쏠렸다 — 묶음 고르기(3b)는 그대로 두고 그 묶음 안의 구체 색 하나(S.OUTFIT_COLORS[].shades)를 정한다:
       이 공방이 그린 기록 + 아직 안 그린 계획 · 예약(o.shade.used — shadeUsed)과 같은 배치에서 그 shade 를 쓴 수가 적은 것 먼저(같으면 씨앗으로 무작위),
       그 캐릭터 머리색과 같은 색상 갈래(hue)는 피하고(다 피하면 피하지 않는다), 한 계획 안에서 같은 shade 는 두 번 안 쓰고 같은 hue 도 되도록 피한다.
     옷 문장이 색을 정한 옷(색 고정) · 코스튬 · 게임 코스프레 · 옷 자유 · 갈래 · 상황 자유 컷엔 붙이지 않는다(ocolor 규칙과 같다). 장면 칸 shade(ocolor 는 그대로 — 옛 기록 · 화면 호환).
     씨앗은 따로(shade|씨앗) — 다른 칸의 고르기는 shade 를 넣기 전과 같다 */
  function shadesOf(S, key) { var g = (S.OUTFIT_COLORS || []).filter(function (c) { return c.key === key; })[0]; return (g && g.shades) || []; }
  function hueOfText(S, text) {
    var t = String(text || '').toLowerCase(), rows = S.HAIR_HUES || [], i;
    for (i = 0; i < rows.length; i++) if (new RegExp('\\b(' + rows[i][1] + ')\\b').test(t)) return rows[i][0];
    return '';
  }
  /* 머리 hue — subject.hair(머리색 영어 글)가 있으면 그 글에서, 없으면 카드 도감 색(이 공방의 머리색은 종의 메인색 — S.CARD_HUE). 못 읽으면 '' (피하지 않는다) */
  function hairHue(S, subject) {
    if (!subject) return '';
    if (subject.hair) return hueOfText(S, subject.hair);
    return (S.CARD_HUE || {})[subject.color] || '';
  }
  function colorFixed(S, tree, c) {
    var it = c.item ? tree_().item(tree, c.ofam, c.item) : null, t = it ? String(it.en || '').toLowerCase() : '';
    return !!t && (S.OUTFIT_COLORS || []).some(function (col) { return col.words.some(function (w) { return new RegExp('\\b' + w + '\\b').test(t); }); });
  }
  /* 여러 색 shade(2026-12-07)의 hues — 든 색 갈래 전부. 한 색 shade 는 [hue] 그대로라 아래 고르기가 지금과 같다 */
  function huesOf(x) { return (x && x.hues) || (x && x.hue ? [x.hue] : []); }
  function chooseShades(S, tree, slots, cuts, kept, subject, used, batch, avoided, rand) {
    var CT = tree_(), hh = hairHue(S, subject), n0 = {}, keyHue = {}, multi = {};
    (S.OUTFIT_COLORS || []).forEach(function (g) { if (g.multi) multi[g.key] = 1; (g.shades || []).forEach(function (x) { keyHue[x.key] = huesOf(x); }); });
    Object.keys(used || {}).forEach(function (k) { n0[k] = (n0[k] || 0) + used[k]; });
    (batch || []).forEach(function (b) { (b.cuts || []).forEach(function (c) { if (c && c.shade && !c.kept) n0[c.shade] = (n0[c.shade] || 0) + 1; }); });
    var taken = kept.map(function (c) { return c.shade; }).filter(Boolean), hues = [].concat.apply([], taken.map(function (k) { return keyHue[k] || []; }));
    var fresh = function (x) { return !huesOf(x).some(function (h) { return has(hues, h); }); }, noHairOk = function (x) { return !hh || !has(huesOf(x), hh); };
    slots.forEach(function (n) {
      var c = cuts[n], fam = CT.family(tree, c.ofam);
      c.shade = '';
      if (!c.ocolor || (fam && (fam.costume || fam.cosplay)) || c.ofree || c.xfree || c.sfree || colorFixed(S, tree, c)) return;
      var pool = shadesOf(S, c.ocolor).filter(function (x) { return !has(taken, x.key) && !avoided(n, 'shade', x.key); });
      if (!pool.length) return;
      var noHair = pool.filter(noHairOk);
      if (noHair.length) pool = noHair;
      var newHue = pool.filter(fresh);
      if (!newHue.length && !multi[c.ocolor]) {   /* 그 hue 가 이미 이 계획에 있다(색 고정 옷이 몸 쪽 고르기에서 비워져 같은 묶음이 두 번 남은 경우, 2026-11-25) — 새 hue 가 남은 다른 묶음으로.
                                                     여러 색 묶음은 갈래가 여럿이라 잘 막힌다 — 묶음은 그대로 두고 이 단계만 건너뛴다(2026-12-07) */
        var alt = (S.OUTFIT_COLORS || []).filter(function (g) { return g.key !== c.ocolor && !(subject && subject.color && g.card === subject.color) && (g.shades || []).some(function (x) { return fresh(x) && !has(taken, x.key) && noHairOk(x); }); });
        var same = alt.filter(function (g) { return !g.multi; });   /* 한 색 묶음은 한 색 묶음으로(여러 색 반반을 흐리지 않게 — 2026-12-07) */
        if (same.length) alt = same;
        if (alt.length) { c.ocolor = alt[Math.floor(rand() * alt.length)].key; newHue = shadesOf(S, c.ocolor).filter(function (x) { return fresh(x) && !has(taken, x.key) && noHairOk(x); }); }
      }
      if (newHue.length) pool = newHue;
      var lo = Math.min.apply(null, pool.map(function (x) { return n0[x.key] || 0; }));
      pool = pool.filter(function (x) { return (n0[x.key] || 0) === lo; });
      var got = pool[Math.floor(rand() * pool.length)];
      c.shade = got.key; taken.push(got.key); hues.push.apply(hues, huesOf(got));
    });
  }
  /* node — 이 공방 그림 저장소에서 shade 를 쓴 수(게임 코스프레 cosplayUsed 와 같은 길 — lib/game-cosplay.js walkRepos):
     그린 기록(…casualN…-ui.json 안 장면의 shade) + 아직 안 그린 계획 · 예약(계획 파일 · records/casual-reservations · 장부 reserved 칸의 cuts[].shade).
     같은 컷(공방 · 카드 · 세계 · 번호)은 한 번 — 그린 기록이 있으면 기록, 없으면 계획 가운데 늦은 것. opts.skip(계획 칸) 이 참이면 그 계획 칸은 안 센다(지금 다시 짜는 카드).
     돌려주는 것 { used: { shade: 수 }, drawn: { 컷 열쇠: 1 }, rows } */
  function shadeUsed(base, repos, opts) {
    opts = opts || {};
    var G = gcm_(), drawn = {}, rows = [], best = {};
    var famOf = function (at) { return (opts.family && opts.family(at.top)) || G.familyOf(at.repo); };
    var findShade = function (x) {
      var got = '';
      (function walk(y, d) {
        if (got || !y || typeof y !== 'object' || d > 8) return;
        if (Array.isArray(y)) { y.forEach(function (z) { walk(z, d + 1); }); return; }
        if (typeof y.shade === 'string' && y.shade) { got = y.shade; return; }
        Object.keys(y).forEach(function (k) { if (k !== 'generation') walk(y[k], d + 1); });
      })(x, 0);
      return got;
    };
    G.walkRepos(base, repos, function (kind, doc, at) {
      if (kind === 'record') {
        var row = Object.assign({ family: famOf(at), repo: at.repo, file: at.file }, G.recordPlace(doc, at.name, at.folder));
        drawn[G.cutKeyOf(row)] = 1;
        row.shade = findShade(doc);
        if (row.shade) rows.push(row);
        return;
      }
      var fm = /^(?:(.+?)-)?casual(?:(\d+)-)?(?:re)?plan/.exec(at.name) || [], replan = /replan/.test(at.name) ? 1 : 0, family = famOf(at);
      (function walk(x, ctx, depth) {
        if (!x || typeof x !== 'object' || depth > 6) return;
        if (Array.isArray(x)) { x.forEach(function (y) { walk(y, ctx, depth + 1); }); return; }
        if (x.status && x.status !== 'reserved') return;   /* 장부의 done 칸은 그린 기록에서 센다 */
        var me = { card: (typeof x.card === 'string' && x.card) || ctx.card, world: (typeof x.world === 'string' && x.world) || ctx.world, at: (typeof x.at === 'string' && x.at) || ctx.at };
        ['cuts', 'casual_plan'].forEach(function (k) {
          if (!Array.isArray(x[k])) return;
          x[k].forEach(function (c) {
            if (!c || typeof c.shade !== 'string' || !c.shade) return;
            var no = typeof c.cut === 'number' ? c.cut : typeof c.n === 'number' ? c.n : typeof c.no === 'number' ? c.no : fm[2] ? Number(fm[2]) : null;
            var r = { shade: c.shade, family: family, card: me.card || at.folder, world: me.world, no: no, at: me.at, replan: replan, repo: at.repo, file: at.file };
            var k2 = G.cutKeyOf(r), old = best[k2];
            if (!old || old.replan < r.replan || (old.replan === r.replan && old.at <= r.at)) best[k2] = r;
          });
        });
        Object.keys(x).forEach(function (k) { if (k !== 'cuts' && k !== 'casual_plan') walk(x[k], me, depth + 1); });
      })(doc, { card: '', world: fm[1] || '', at: (doc && typeof doc.at === 'string' && doc.at) || '' }, 0);
    });
    Object.keys(best).sort().forEach(function (k) { if (!drawn[k] && !(opts.skip && opts.skip(best[k]))) rows.push(best[k]); });
    var used = {};
    rows.forEach(function (r) { used[r.shade] = (used[r.shade] || 0) + 1; });
    return { used: used, drawn: drawn, rows: rows };
  }
  /* 이 캐릭터가 이미 쓴 의상 계열 — 세 장은 일상복만 겹쳐도 되고(3), 일곱 장은 일상복도 겹치지 않게(10 — 2026-11-07 뮤츠 시험 자유 셋이 다 일상복) */
  function famRepeat(taken, k, N) { return !has(taken, k) ? 0 : N > LEGACY_CUTS ? 10 : k !== 'everyday' ? 3 : 0; }
  /* 일곱 장 — 바로 앞 캐릭터 하나(배치 안이면 배치에서 바로 앞, 아니면 장부의 마지막)와만 견준다. 셋 · 배치 전부와 견주면 스물한 컷이 값을 다 쓴다 */
  function freshWindow(N, base, cmp, others, fixed) { return N > LEGACY_CUTS ? (others.length ? others.slice(-1) : base.slice(-1)) : cmp; }
  function count(a, x) { var n = 0, i; for (i = 0; i < a.length; i++) if (a[i] === x) n++; return n; }
  function combos(list, k) {
    var out = [];
    (function go(i, cur) { if (cur.length === k) { out.push(cur.slice()); return; } for (var j = i; j < list.length; j++) { cur.push(list[j]); go(j + 1, cur); cur.pop(); } })(0, []);
    return out;
  }
  function srcCombosFor(N) {
    var out = [[]], i;
    for (i = 0; i < N; i++) out = [].concat.apply([], out.map(function (s) { return SOURCE.map(function (v) { return s.concat([v]); }); }));
    return out;
  }
  /* 구도·옷·세 축 비교에 넣는 다른 세션 예약은 가장 최근 셋까지(2026-10-27) — 예약 전부를 넣으면 생성 전 예약이 일고여덟만 쌓여도
     SOURCE 영향도 구성(일곱 가지)·옷 종류가 다 막혀 계획이 안 나온다. 장소·하는 일 비교는 예약 전부를 그대로 본다 */
  var CMP_RESERVED = 3;
  var FRESH_BONUS = 1;   /* 한 번도 안 쓴 길이 남은 묶음의 가산점(2026-10-27 — 갈래 때와 같다) */
  var FIXED_AXES = { overall_intensity: 'strong', skin_exposure: 'bold' };
  var SOURCE = ['subtle', 'balanced', 'strong'];
  /* 시대 무게 — 덜 쓴 시대를 고르되 지금 현실이 가장 흔하게(game 계획기와 같은 생각). 옛 장부 칸은 다 「지금」 으로 읽힌다 */
  var ERA_WEIGHT = { now: 5, release: 2, in_pokemon: 3, fantasy: 1 };

  /* 옷 종류 — tools/casual-ledger.py 의 GARMENTS 와 같은 말·같은 식(tests/casual-plan.cjs 가 맞춰 본다) */
  var GARMENTS = {
    dress: '\\b(dress|gown|sundress|kaftan|qipao|cheongsam)\\b',
    jumpsuit: '\\b(jumpsuit|romper|playsuit|boilersuit)\\b',
    overalls: '\\b(overalls?|dungarees|bib (shorts|trousers))\\b',
    coat: '\\b(coat|trench|parka|cape)\\b',
    jacket: '\\b(jacket|blazer|bomber|windbreaker)\\b',
    cardigan: '\\bcardigan\\b',
    vest: '\\b(vest|waistcoat|gilet)\\b',
    sweater: '\\b(sweater|jumper|hoodie|sweatshirt|pullover)\\b',
    shirt: '\\bshirt\\b',
    blouse: '\\bblouse\\b',
    knit_top: '\\bknit(ted)? (top|tee)\\b',
    tank: '\\b(tank|camisole|cami)\\b',
    crop_top: '\\b(crop(ped)? top|bandeau|bralette|sports bra)\\b',
    skirt: '\\bskirt\\b',
    shorts: '\\bshorts\\b',
    trousers: '\\b(trousers|pants|jeans|culottes|slacks)\\b',
    leggings: '\\b(leggings|tights)\\b',
    swimsuit: '\\b(swimsuit|one-piece|monokini|rash ?guard)\\b',
    bikini: '\\bbikini\\b',
    lingerie_set: '\\b(lingerie|bustier|corset|teddy)\\b',
    slip: '\\bslip\\b',
    robe: '\\b(robe|kimono-style robe|wrap robe)\\b',
    apron: '\\bapron\\b',
    uniform: '\\buniform\\b',
    traditional: '\\b(hanbok|kimono|yukata|sari|ao dai|dirndl|hanfu)\\b',
    bodysuit: '\\b(bodysuit|leotard|catsuit)\\b'   /* 할로윈 · 포켓몬 코스튬(2026-11-01) */
  };
  var COVERING = ['coat', 'jacket', 'cardigan', 'sweater'];
  var ONE_PIECE = ['dress', 'jumpsuit', 'overalls', 'swimsuit', 'slip', 'robe', 'traditional', 'lingerie_set', 'bikini', 'bodysuit'];
  var TOPS = ['shirt', 'blouse', 'knit_top', 'tank', 'crop_top', 'vest'];
  var BOTTOMS = ['skirt', 'shorts', 'trousers', 'leggings'];
  /* 옷 문장이 옷 종류를 안 정할 때(자동 — 「장소에 맞는 평상복」 등) 의상 계열마다 고를 수 있는 옷 — 한 벌, 또는 상의 + 하의 */
  var PALETTE = {
    homewear: ['robe', 'slip', 'tank', 'crop_top', 'knit_top', 'shorts'],
    evening: ['dress', 'slip', 'jumpsuit', 'blouse', 'skirt', 'trousers'],
    active: ['crop_top', 'tank', 'leggings', 'shorts', 'jumpsuit'],
    traditional: ['traditional'],
    roleplay: ['uniform', 'vest', 'skirt', 'shorts', 'dress'],
    swimwear: ['bikini', 'swimsuit'],
    lingerie: ['lingerie_set', 'slip'],
    bath: ['robe', 'swimsuit'],
    editorial: ['dress', 'jumpsuit', 'coat', 'crop_top', 'skirt', 'trousers'],
    work: ['overalls', 'shirt', 'vest', 'trousers', 'shorts', 'apron', 'jacket', 'skirt'],
    retro: ['dress', 'swimsuit', 'bikini', 'jumpsuit', 'skirt', 'shorts', 'crop_top', 'slip'],
    subculture: ['jacket', 'skirt', 'shorts', 'trousers', 'dress', 'crop_top', 'tank', 'vest'],
    costume: ['dress', 'skirt', 'crop_top'],
    bridal: ['dress', 'slip'],
    '*': ['dress', 'jumpsuit', 'overalls', 'shirt', 'blouse', 'knit_top', 'tank', 'crop_top', 'skirt', 'shorts', 'trousers', 'jacket', 'cardigan', 'coat', 'vest']
  };
  /* 드러내는 방식 — 의상 칸에 옷의 구조로 쓴다(IMAGE_RULES 3절 "노출"). 컷마다 둘, 컷끼리·최근과 짝이 겹치지 않게 */
  var EXPOSE = ['off-shoulder neckline', 'halter neck', 'open back', 'cropped hem', 'side cutouts', 'high thigh slit',
    'mini length', 'high-cut leg', 'plunging neckline', 'bare midriff', 'strapless top', 'one-shoulder cut',
    'deep V neckline', 'sweetheart neckline', 'backless', 'cutout waist'];
  /* 깊게 파인 목선 — 컷마다 하나는 이것(2026-11-07 사용자 「일상컷 의상들을 더 몸매가 드러나는 파인 의상들로」) */
  var NECKLINE = ['plunging neckline', 'deep V neckline', 'sweetheart neckline'];
  /* 장면 칸 첫머리 — 세 장이 같은 틀("<빈 장소>에서 <시간대>; 그녀가 …")로 시작하지 않게 */
  var LEAD = ['action', 'light', 'place', 'detail'];

  /* 자세 묶음 — 방향과 어울리는지만 본다 */
  var SEATED = ['sitting', 'sitting_floor', 'side_sitting', 'cross_legged', 'perched_seat'];
  var LOW = ['kneeling', 'squatting', 'one_knee_up'];
  var MOVING = ['walking', 'mid_stride', 'dance_step', 'turning_back', 'waving', 'on_tiptoe', 'stretching', 'mid_action'];
  /* 손에 무엇을 든 자세는 하는 일 문장에 그 물건·일이 있을 때만(예전에는 예시 문장) */
  var ACTIVITY = {
    holding_cup: /\b(cup|coffee|tea|drink|latte|mug|juice)\b/, reading_book: /\b(book|read|reading|guide|novel|page)\b/,
    offering_food: /\b(treat|snack|food|berr(y|ies)|offer)/, gentle_pat: /\b(companion|partner|pet|pat|brush)/,
    watering: /\b(watering|waters? (the |her |small |young )?(plants?|flowers?|seedlings?|herbs?|garden|bed))\b/, preparing_food: /\b(cook|cooking|bake|baking|batter|recipe|chop|stir|mix|knead|whisk|slic|ingredient|dough)/,
    taking_photo: /\b(camera|tak(e|es|ing) (a )?(photo|picture)s?|snap(s|ping)?|photographs?)\b/, adjusting_bag: /\b(bag|backpack|tote|luggage)/,
    checking_map: /\b(map|route|trail|guidebook)/, carrying_something: /\b(carry|carrying|basket|box|crate|tray|bundle)/,
    /* 2026-10-26 더한 활동 자세 — 하는 일의 동작을 자세가 같이 민다 */
    clapping: /\b(clap(s|ping)?|applau\w*|cheer(s|ing)?)\b/, looking_through: /\b(binoculars?|telescope|spyglass|stargaz\w*)\b/,
    pouring_drink: /\bpour(s|ing)?\b/, sketching: /\b(sketch(es|ing)?|drawing|sketchbook|notebook)\b/,
    folding_cloth: /\b(fold(s|ing)? (a |the |her )?(\w+ )?(blanket|towel|laundry|linen|sheets?|shirts?|cloth|clothes|garments?|scarf)|laundry)\b/,
    playing_instrument: /\b(instrument|guitar|violin|ukulele|piano|flute|harp|cello|accordion)\b/,
    eating: /\b(eat(s|ing)?|tast(e|es|ing)|bite|noodles?|curry|dessert|ice cream|snack)\b/,
    holding_umbrella: /\b(an? (open )?umbrella|parasol)\b/,
    dressing_up: /\b(earrings?|shoe straps?|tie(s|ing)? (her )?shoes|putting on|getting ready|bracelets?|necklaces?)\b/
  };
  /* 하는 일의 주 활동과 부딪히는 자세를 뺀다(2026-10-26 예시 문장 규칙 — 박수 예시에 머리 정리, 차 따르기에 그릇 젓기, 쌍안경 전망대에 걷기 …) */
  var HANDS = /\b(hold(s|ing)?|clap(s|ping)?|pour(s|ing)?|fold(s|ing)?|sketch(es|ing)?|draw(s|ing)?|paint(s|ing)?|play(s|ing)?|writ(e|es|ing)|read(s|ing)?|cook(s|ing)?|stir(s|ring)?|carr(y|ies|ying)|check(s|ing)?|adjust(s|ing)?|ty(ing)|tie(s)?|thread(s|ing)?|sew(s|ing)?|knit(s|ting)?|wash(es|ing)?|water(s|ing)?|photograph(s|ing)?|brush(es|ing)?|pick(s|ing)?|arrang(e|es|ing)|serv(e|es|ing)|offer(s|ing)?|feed(s|ing)?|pat(s|ting)?|tun(e|es|ing)|typ(e|es|ing)|clean(s|ing)?|wip(e|es|ing)|wrap(s|ping)?|test(s|ing)?|measur(e|es|ing)|cut(s|ting)?|scan(s|ning)?|binoculars?|telescope|grip(s|ping)?|lift(s|ing)?|tap(s|ping)?|sort(s|ing)?|pack(s|ing)?|choos(e|es|ing)|select(s|ing)?|plac(e|es|ing)|hang(s|ing)?|polish(es|ing)?|stack(s|ing)?|fix(es|ing)?|repair(s|ing)?|sip(s|ping)?|toast(s|ing)?|shap(e|es|ing)|mold(s|ing)?|dust(s|ing)?|rins(e|es|ing)|scrub(s|bing)?|decorat(e|es|ing)|tidy(ing)?|tidies|load(s|ing)?|steady(ing)?|count(s|ing)?|dry(ing)?|drap(e|es|ing)|remov(e|es|ing)|tak(e|es|ing) off|put(s|ting)? on|unzip(s|ping)?|zip(s|ping)?|button(s|ing)?|apply(ing)?|applies|spray(s|ing)?)\b/;
  var MOVE = /\b(walk(s|ing)?|stroll(s|ing)?|strides?|striding|commut(e|es|ing)|hik(e|es|ing)|wander(s|ing)?|crossing|arriv(e|es|ing)|parade|promenade|jog(s|ging)?|run(s|ning)?|sprint(s|ing)?|march(es|ing)?)\b/;
  var SEAT_AT = /\b(seated|sitting|sits|sit|bench|sofa|couch|chair|stool|seat|armchair|barstool|swing)\b/;
  var STAND_AT = /\b(standing|stands|lookout|podium|runway|queue|counter|stall|platform|booth)\b/;
  var FLOOR = ['sitting_floor', 'side_sitting', 'cross_legged', 'one_knee_up', 'kneeling'];
  var UPRIGHT = ['standing_relaxed', 'standing_formal', 'contrapposto', 'hand_on_hip', 'leaning_wall', 'on_tiptoe', 'walking', 'mid_stride', 'dance_step', 'turning_back', 'squatting', 'bending_over'];
  /* 자기 동작을 따로 시키는 자세 — 하는 일에 그 동작이 있을 때만(HANDS_ONLY 는 손으로 하는 일이 없어도 된다) */
  var OWN_ACTION = {
    on_tiptoe: /\b(reach(es|ing)?|shelf|shelves|high|overhead|lanterns?|ceiling|top)\b/,
    bending_over: /\b(low|floor|ground|pick(s|ing)?|gather(s|ing)?|bend(s|ing)?|planters?|tray|table|crates?|baskets?|garden|tide|shells?|harvest(s|ing)?)\b/,
    hands_in_hair: /\b(hair|mirror|vanity|towel|drying|breeze|ponytail|braid|hairpin|ribbon)\b/,
    waving: /\b(wave|waves|waving|greet(s|ing)?|hello|goodbye|farewell|welcom(e|es|ing))\b/,
    stretching: /\b(stretch(es|ing)?|yoga|warm-?up|exercis(e|es|ing)|waking|pilates)\b/,
    squatting: /\b(low|floor|ground|pets?|plants?|garden|shells?|crouch(es|ing)?|squat(s|ting)?|tide|pick(s|ing)?)\b/,
    walking: MOVE, mid_stride: MOVE, turning_back: MOVE,
    dance_step: /\b(danc(e|es|ing|er)|rehears(e|al|ing)|cheer(s|ing|leader)?|perform(s|ing|ance)?|routine|choreograph\w*)\b/
  };
  var HANDS_ONLY = ['arms_crossed', 'stretching', 'squatting', 'turning_back'];
  var JOG = /\bjog(s|ging)?\b/, JOG_POSES = ['mid_stride', 'mid_action', 'turning_back'];
  /* 자세가 하는 일 문장과 맞나 — 자세 계열·앉는 자리·손·보이는 부위는 트리가 먼저 거른다(CT.poses) */
  function poseFits(p, text) {
    if (JOG.test(text) && !has(JOG_POSES, p)) return false;
    if (ACTIVITY[p] && !ACTIVITY[p].test(text)) return false;
    if ((p === 'holding_cup' || p === 'preparing_food') && /\bpour/.test(text)) return false;   /* 따르기는 들고 있기·젓기가 아니다 */
    if (OWN_ACTION[p] && !OWN_ACTION[p].test(text) && !(has(HANDS_ONLY, p) && !HANDS.test(text))) return false;
    if (p === 'arms_crossed' && HANDS.test(text)) return false;
    if (has(UPRIGHT, p) && SEAT_AT.test(text) && !MOVE.test(text)) return false;
    if (has(FLOOR, p) && (SEAT_AT.test(text) || STAND_AT.test(text) || MOVE.test(text))) return false;
    if ((p === 'sitting' || p === 'perched_seat') && (MOVE.test(text) || /\bstanding\b/.test(text))) return false;
    return true;
  }
  /* 방향 — 보기·관람하는 일에 시선 아래, 손 뻗을 것이 없는 일에 위로 손 뻗기 */
  var ORIENT_NEEDS = { reaching_up: /\b(reach(es|ing)?|shelf|shelves|high|overhead|hang(s|ing)?|lanterns?|ceiling|stretch(es|ing)?|banners?|branch(es)?|trees?)\b/ };
  var ORIENT_NOT = { looking_down: /\b(binoculars?|telescope|lookout|look(s|ing)? (out|up|through)|watch(es|ing)?|view(s|ing)?|spectators?|audience|stargaz\w*|fireworks?|sky|clap(s|ping)?|cheer(s|ing)?)\b/ };
  function orientFits(or, text) {
    if (ORIENT_NEEDS[or] && !ORIENT_NEEDS[or].test(text)) return false;
    if (ORIENT_NOT[or] && ORIENT_NOT[or].test(text)) return false;
    return true;
  }
  var ORIENT_FOR = {
    reclining: SEATED.concat(['lying_prone', 'lying_side', '']), crouching: LOW, seated_twist: SEATED,
    turning_midmotion: MOVING.concat(['standing_relaxed', 'contrapposto', 'hand_on_hip', 'hands_in_hair']),
    reaching_up: ['standing_relaxed', 'on_tiptoe', 'stretching', 'hands_in_hair', 'watering', 'carrying_something']
  };
  /* 의상 계열과 어울리는 표정 — 덜 쓴 값만 고르면 소풍에 도발적 표정, 정장 한복에 조깅이 나왔다(2026-10-22 첫 시험, 그때는 갈래마다) */
  /* 눈을 질끈 감은 웃음(laughing)은 일상 · 사건 컷 표정에서 뺀다 — 눈 뜬 웃음(laughing_open)으로 (2026-11-30 사용자 「소리내어 웃는 · 눈 감김 이 표정 다시 들어갔네? 표정 기괴해서 뺐던거 같은데」 — 눈을 질끈 감은 웃음은 사건 컷에서도 뺀다) */
  var WARM = ['calm', 'focused', 'soft_smile', 'half_smile', 'playful', 'candid', 'curious', 'amused', 'gentle', 'determined', 'surprised',
    'nostalgic', 'pensive', 'wistful', 'mischievous', 'proud', 'flustered', 'relieved', 'laughing_open', 'confident', 'serious', 'wink'];
  var ALLURE = ['confident', 'sensual', 'provocative', 'half_smile', 'smug', 'playful', 'calm', 'mischievous', 'pensive', 'wistful', 'soft_smile', 'cold_smile', 'serious', 'flustered', 'sleepy', 'wink'];
  /* 입술 내밀기(눈 뜨고 · 눈 감고, 2026-12-09 사용자 「포즈에 입술내밀기(눈뜨고,감고), 볼에 손가락 하나 귀엽게 찌르기, 손하트 …」) — 그 표정을 적은 추천(입술 내밀기 · 볼 콕 · 꽃받침)에서만(exprPool) */
  var EXPR_PRESET_ONLY = ['pout', 'pout_kiss'];
  /* 운동 컷(2026-12-09 사용자 「도복(태권도,검도 등), 레슬링복, 싸이클복, 헬스복, 체조복 … 해당 운동 하는 장면과 운동중 일어나는 상황씬 넣어줘」) — 묶음마다 SPORT_RATE 확률로 자유 칸 하나를
     운동 자세(자세 outfit 이 act_*)가 열리는 곳 · 운동복으로, 몸은 그 운동 추천 먼저, 사건은 그 운동의 상황 먼저(SPORT_EVENT_LEAN · SPORT_SPEC_RATE) */
  var SPORT_RATE = 0.5, SPORT_EVENT_LEAN = 30, SPORT_SPEC_RATE = 0.75;
  var SEDUCE = ['lip_bite', 'heavy_lidded', 'knowing_smirk'];   /* 입술 깨물기 · 나른한 눈 · 비웃는 미소(2026-11-27 사용자 「도발적이고 뇌쇄적인 포즈나 의상」) — 란제리 · 수영복 · 목욕 · 저녁 · 화보 · 역할극만 */
  var EXPR_FOR = {
    lingerie: ALLURE, evening: ALLURE.concat(['laughing_open', 'amused', 'proud']), homewear: ALLURE.concat(['sleepy', 'candid', 'amused', 'gentle']),
    swimwear: ALLURE.concat(['laughing_open', 'candid', 'amused', 'surprised']), bath: ALLURE.concat(['relieved', 'sleepy', 'gentle']),
    roleplay: ALLURE.concat(['proud', 'amused', 'laughing_open', 'focused']), editorial: ALLURE.concat(['bored', 'unimpressed', 'cold_smile', 'proud', 'serious']),
    active: WARM.concat(['exhausted', 'relieved', 'determined']), retro: ALLURE.concat(['playful', 'laughing_open', 'proud', 'amused']),
    subculture: ALLURE.concat(['bored', 'unimpressed', 'cold_smile', 'proud', 'determined']), costume: ALLURE.concat(['proud', 'amused', 'curious', 'focused']), game_cosplay: ALLURE.concat(['proud', 'amused', 'playful', 'focused']),   /* 어른 캐릭터 코스프레는 SEDUCE 도(2026-12-01 「더 풀어줘」 — 아래) */
    bridal: ALLURE.concat(['gentle', 'laughing_open', 'nostalgic', 'relieved', 'flustered']), work: WARM.concat(['sensual', 'smug'])
  };
  ['lingerie', 'swimwear', 'bath', 'evening', 'editorial', 'roleplay', 'game_cosplay'].forEach(function (k) { EXPR_FOR[k] = EXPR_FOR[k].concat(SEDUCE); });
  var ALLURE_ONLY = SEDUCE.concat(['sensual', 'provocative', 'smug']);   /* 수위 낮춤 코스프레엔 안 쓰는 표정(2026-12-01) */
  var STILL_FAMS = ['lingerie', 'evening', 'homewear', 'traditional', 'bath', 'bridal'];
  var DRINKS = ['cup', 'drink_glass', 'water_bottle', 'teapot'];   /* 마실 것 — 한 캐릭터 세 장에 한 장까지(game 계획기와 같다) */
  var RUNNING = ['mid_action', 'stretching', 'mid_stride'];
  /* 옷 종류에 맞는 드러내는 방식 */
  var EXPOSE_FOR = {
    traditional: ['deep V neckline', 'off-shoulder neckline', 'open back', 'high thigh slit', 'cropped hem', 'side cutouts', 'one-shoulder cut'],
    swim: ['high-cut leg', 'plunging neckline', 'deep V neckline', 'sweetheart neckline', 'open back', 'side cutouts', 'cutout waist', 'strapless top', 'halter neck', 'bare midriff'],
    dress: ['off-shoulder neckline', 'halter neck', 'open back', 'backless', 'high thigh slit', 'mini length', 'plunging neckline', 'deep V neckline', 'sweetheart neckline', 'one-shoulder cut', 'strapless top', 'side cutouts', 'cutout waist'],
    separates: ['cropped hem', 'bare midriff', 'plunging neckline', 'deep V neckline', 'sweetheart neckline', 'off-shoulder neckline', 'halter neck', 'mini length', 'side cutouts', 'cutout waist', 'one-shoulder cut', 'open back', 'strapless top']
  };
  function exposeKind(g) {
    if (has(g, 'traditional')) return 'traditional';
    if (g.some(function (x) { return has(['swimsuit', 'bikini', 'lingerie_set'], x); })) return 'swim';
    if (g.some(function (x) { return has(['dress', 'slip', 'jumpsuit', 'robe'], x); }) && !g.some(function (x) { return has(BOTTOMS, x); })) return 'dress';
    return 'separates';
  }

  function has(a, x) { return a.indexOf(x) >= 0; }
  function uniq(a) { var o = [], i; for (i = 0; i < a.length; i++) if (!has(o, a[i])) o.push(a[i]); return o; }
  /* 씨앗 — FNV-1a 32 → mulberry32 */
  function hash(s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var t = hash(seed); return function () { t = (t + 0x6D2B79F5) | 0; var x = Math.imul(t ^ (t >>> 15), t | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

  function concrete(rows) { return rows.map(function (r) { return r[0]; }).filter(function (v) { return v && v !== 'AUTO' && v !== '__custom__' && v.indexOf('auto_') !== 0; }); }
  function garmentsOf(text) {
    var t = String(text || '').toLowerCase(), out = [], k;
    for (k in GARMENTS) if (new RegExp(GARMENTS[k]).test(t)) out.push(k);
    return out.sort();
  }

  /* ── 두 열쇠 — 새 칸은 트리 길, 옛 칸(갈래·예시)은 변환표로 같은 길, 버전2 칸은 짓 · 몸 방향을 붙인다 ── */
  function jitOf(c) { return c.use || [c.posture || '', c.right || '-', c.left || '-'].join(':'); }
  function pathOf(tree, c) {
    if (c && c.treeV === 2) return Object.assign({}, c, { act: jitOf(c), orient: (c.body || '') + '+' + (c.head || ''), pose: c.preset || '' });
    if (!c || c.place) return c;
    var s = tree_().fromLegacy(tree, { cat: c.cat, ex: c.ex });
    return Object.assign({}, c, { era: s.era, place: s.place, act: s.act, ofam: s.ofam, item: s.item || '', legacy: true });
  }
  function normEntries(tree, list) { return list.map(function (e) { return Object.assign({}, e, { cuts: (e.cuts || []).map(function (c) { return pathOf(tree, c); }) }); }); }
  function pathKey(c) { return c.place + '/' + c.act; }
  /* 버전2 표의 새 장소(extra_places)는 버전1 표에 없다 — 장부 check(spec 이 같은 표를 읽는다)와 같게 그 묶음으로 센다 */
  var EXTRA = {}, EXTRA_ROWS = [];
  function setExtra(tree2) { EXTRA = {}; EXTRA_ROWS = ((tree2 || {}).extra_places || []).slice(); EXTRA_ROWS.forEach(function (p) { EXTRA[p.key] = p.group; }); }
  function groupOf(tree, c) { var p = tree_().place(tree, c.place); return p ? p.group : (EXTRA[c.place] || ''); }
  function reqFams(tree) { return (tree.required || {}).outfits || []; }
  /* 세 장 시절의 필수 갈래(레트로도) — 세 장으로 등록된 캐릭터를 읽을 때만 */
  function reqFamsLegacy(tree) { return reqFams(tree).concat((tree.required || {}).legacy_outfits || []); }
  /* 포켓몬 코스튬(2026-11-01 사용자 「해당 케릭터의 성인 버전 코스튬 의상을 추가해서 필수컷에」) — 필수 갈래와 따로 세 장에 한 장.
     새로 정하는 캐릭터만(다시 채우기 · 이미 등록된 캐릭터는 그대로) */
  function costumeFam(tree) { return (tree.costume_required || {}).outfit || ''; }
  function costumeSlot(tree, kept, slots, reqSlots, refill, rand) {
    var COS = costumeFam(tree);
    if (!COS || refill || kept.some(function (c) { return c.ofam === COS; })) return null;
    var rest = slots.filter(function (n) { return !has(reqSlots, n); });
    return rest.length ? rest[Math.floor(rand() * rest.length)] : null;
  }
  /* 게임 코스프레(2026-11-15 사용자 「pkm,원소,삼국지 공방에 갈래 하나 추가해서 게임공방에 있는 게임 코스프레 의상은 어떨까?」 → 필수에서 상황 노출 대신) —
     열 장에 한 장, 포켓몬 코스튬과 따로(코스튬 필수 컷이 둘). 트리 표 cosplay_required(의상 계열 · 장소 · 물가 재단 · 안 쓰는 프레이밍), 목록과 쓴 기록은 o.cosplay = { list, used, full }.
     o.cosplay 가 없으면(목록 없이 부르는 옛 검사 · 도구) 예전 구성(상황 노출 한 장) 그대로. 새로 정하는 캐릭터만 — 다시 채우기는 그대로 */
  function cosplayFam(tree) { return (tree.cosplay_required || {}).outfit || ''; }
  function cosplaySlot(tree, o, kept, slots, reqSlots, cosSlot, refill, rand) {
    var GC = cosplayFam(tree);
    if (!GC || !(o.cosplay && o.cosplay.list) || refill || kept.some(function (c) { return c.ofam === GC; })) return null;
    var rest = slots.filter(function (n) { return !has(reqSlots, n) && n !== cosSlot; });
    return rest.length ? rest[Math.floor(rand() * rest.length)] : null;
  }
  /* 게임 · 캐릭터 · 재단 — lib/game-cosplay.js pickCosplayAny(2026-12-01 — 게임 / 애니 · 만화 번갈아, 출처는 cosplaySource: 그 카드가 덜 쓴 출처 → 새 칸 전체 → 카드 이름 해시).
     --avoid 의 item=gc_<재단> · cosplay=<게임 · 작품 열쇠> 를 피한다. placeOk(재단) — 그 재단이 설 장소가 남았는가(수영복 버전은 물가에서만) */
  function cosplayChoose(o, n, rand, card, placeOk) {
    var av = [], G = gcm_(), L = o.cosplay.list;
    (o.avoid || []).forEach(function (a) {
      if (a.cut != null && a.cut !== n) return;
      if (a.field === 'item' && /^gc_/.test(a.value)) av.push({ field: 'cut', value: G.cutOfItem(a.value) });
      if (a.field === 'cosplay') av.push({ field: 'game', value: a.value });
    });
    var cs = placeOk ? (L.cuts || []).map(function (c) { return c.key; }).filter(placeOk) : null;
    var got = G.pickCosplayAny(L, o.cosplay.used || [], rand, { full: o.cosplay.full || [], avoid: av, cuts: cs || undefined, card: card });
    if (!got) throw new Error('casual-plan: no game cosplay left to pick (' + card + ')');
    return got;
  }
  /* 수위 낮춤 캐릭터(modest — 2026-12-01)의 코스프레 컷인가 — 유혹하는 자세 · 상황 노출 · 드러내기(expose)가 없다 */
  function cosModest(o, c) { return !!(c && c.cosplay && o && o.cosplay && o.cosplay.list && gcm_().isModest(o.cosplay.list, c.cosplay)); }
  /* 1회차 칸의 2회차 몫(again)을 그 장소에 맞게(물가면 수영복 재단) 다시 — 원소 withAgain 과 같다 */
  function cosplayAgainAt(tree, o, pick, place, rand) {
    if (!pick.again) return pick;
    var a = gcm_().cosplayAgain(o.cosplay.list, o.cosplay.used || [], pick.game, rand, function (k) { return cosplayPlaceOk(tree, k, place); }, pick.cut), out = Object.assign({}, pick);
    if (a) out.again = a; else delete out.again;
    return out;
  }
  /* 그 재단이 설 수 있는 장소 — 표의 places, 물가 재단(비키니 · 원피스 수영복)이면 water_places 도 */
  /* water_only(2026-12-01 — 수영복 버전)는 물가에서만 */
  function cosplayPlaceOk(tree, cutKey, placeKey) { var R = tree.cosplay_required || {}; return (has(R.places, placeKey) && !has(R.water_only || [], cutKey)) || (has(R.water_cuts, cutKey) && has(R.water_places, placeKey)); }
  /* 옛 계획 다시 짜기(2026-11-16 사용자 「오버워치 메르시가 4케릭터안에서 2번이나」 → 「응 그래」) — 계획의 아직 안 그린 옛 pick 칸(등장인물 많은 게임 · character 빈 칸)의
     cosplay 만 새 규칙(lib/game-cosplay.js pickCosplay — 캐릭터를 계획기가 정한다)으로 다시 정한다. 장소는 그대로 — 그 장소가 받는 재단만(물가면 수영복 재단), 되면 원래 재단.
     옷(gc_<재단>) · 옷 종류(garments)만 재단을 따라간다. 다른 칸 · 다른 컷은 그대로.
     o = { tree, cosplay: { list, used, full }, cuts, done(컷) — 참이면 그린 컷(안 바꾼다), seed | rand }. 돌려주는 것 { cuts(새 배열), changed: [{ cut, was, now }] } */
  function isPickCut(list, c) { var x = c && c.cosplay, g = x && gcm_().game(list, x.game); return !!(g && g.many && !String(x.character || '').trim()); }
  function recosplayCuts(o) {
    var G = gcm_(), CT = tree_(), list = o.cosplay.list, used = (o.cosplay.used || []).slice(), rand = o.rand || rng('recosplay|' + (o.seed || '')), changed = [];
    var cuts = o.cuts.map(function (c0) {
      var c = Object.assign({}, c0);
      if (!isPickCut(list, c) || c.kept || (o.done && o.done(c))) return c;
      var ok = (list.cuts || []).map(function (k) { return k.key; }).filter(function (k) { return cosplayPlaceOk(o.tree, k, c.place); });
      var got = ok.length ? G.pickCosplayAny(list, used, rand, { full: o.cosplay.full || [], cuts: ok, prefer: c.cosplay.cut, card: o.card }) : null;
      if (!got) throw new Error('casual-plan recosplay: no game cosplay for cut ' + c.cut + ' at ' + c.place);
      var was = c.cosplay;
      c.cosplay = got; c.item = G.itemOf(list, got);
      c.garments = uniq(garmentsOf((CT.item(o.tree, c.ofam, c.item) || {}).en || '')).sort();
      used.push(got); changed.push({ cut: c.cut, was: was, now: got });
      return c;
    });
    return { cuts: cuts, changed: changed };
  }
  function chooseSitu(S, tree, N, slots, cuts, kept, reqSlots, cosSlot, hist, avoided, rand, card, indoorAt) {
    cosSlot = [].concat(cosSlot);   /* 코스튬 컷 번호들 — 포켓몬 코스튬 · 게임 코스프레(2026-11-15) */
    slots.forEach(function (n) { cuts[n].situ = ''; });
    if (N < NINE_CUTS || kept.some(function (c) { return c.situ; })) return null;
    var NF = S.SITU_NOT_FRAMES || ['face_close'], use = recency(hist, function (c) { return c.situ || null; });
    var opts = [];
    slots.forEach(function (n) {
      var c = cuts[n];
      if (has(reqSlots, n) || has(cosSlot, n) || has(NF, c.frame) || c.ofree || c.xfree) return;   /* 자유 설계 칸엔 안 얹는다(게임 코스프레 구성은 그 칸을 먼저 정한다) */
      situsFor(S, situText(tree, c)).forEach(function (k) {
        /* 새 상황 일곱은 옷 글에 좁게 맞는다 — 옷이 트리의 옷(item)으로 정해진 컷에만 준다. 작업자가 옷 글을 쓰는 컷(garments)은 글이 달라져 Situation 줄이 빠질 수 있다 */
        if (!c.item && !has(['wet', 'wind', 'undone', 'strap'], k)) return;
        if (indoorAt && !indoorAt(c, k)) return;   /* 상황 표의 조건(2026-11-13 — 바람은 실내가 아닌 곳, 땀은 더운 곳, 역광 실루엣은 창 · 하늘, 트임은 걷거나 앉은 전신 컷). 젖은 옷은 실내면 지시문이 물 튐 글(enIn) */
        if (!avoided(n, 'situ', k)) opts.push({ n: n, k: k });
      });
    });
    var got = pick(opts, function (x) { return (use[x.k] || 0) + rand() * 0.5; }, rand);
    if (!got) throw new Error('casual-plan v2: no free cut fits a situation (' + card + ')');
    cuts[got.n].situ = got.k;
    return { cut: got.n, situ: got.k };
  }
  /* 게임 코스프레 구성의 상황 한 장(2026-11-16 사용자 「늘 1장은 나오게 맞춰줘」) — 먼저 상황을 일반 컷 하나에 얹고 자유 설계 칸을 고른다(옛 차례).
     그러면 자유 설계 칸이 모자라면(얼굴 클로즈업이 많을 때) 자유 설계 칸을 먼저 정하고 남은 일반 컷에 상황. 그래도 안 되면 상황 없이(자유 설계 칸은 늘 선다) */
  function situThenFrees(cuts, slots, situ, frees, strict) {
    var clear = function () { slots.forEach(function (n) { cuts[n].situ = ''; delete cuts[n].ofree; delete cuts[n].sfree; delete cuts[n].xfree; }); };
    try { var a = situ(); frees(); return a; } catch (e) { clear(); }
    frees();
    try { return situ(); } catch (e) { if (strict) throw e; slots.forEach(function (n) { cuts[n].situ = ''; }); return null; }   /* strict(기본 v2) — 던져서 계획기가 다른 씨앗으로 다시 짜게(옛 필수 때와 같다) */
  }
  /* 옷 자유 컷(2026-11-09 사용자 「element, pkm 쪽도 넣어주고. 포켓몬은 지금 일상9장이니까 2장정도 분배해줘도 되겠다」) — 아홉 장이면 두 장:
     필수 셋 · 코스튬 · 상황 컷이 아니고 얼굴 클로즈업이 아닌 컷. Outfit 줄이 S.OUTFIT_FREE(노출 의상을 GPT · Claude 가, 우리 옷 계열에 없는 것 위주로), 옷 색은 비운다 */
  var OFREE_N = 2;
  function o_refill(kept) { return (kept || []).length > 0; }   /* 이미 등록된 컷을 받은 계획 = 다시 채우기 */
  function chooseOfree(S, N, slots, cuts, kept, reqSlots, cosSlot, rand, card) {
    cosSlot = [].concat(cosSlot);
    slots.forEach(function (n) { delete cuts[n].ofree; delete cuts[n].sfree; });
    var need = OFREE_N - kept.filter(function (c) { return c.ofree; }).length;   /* 이미 만든 컷(kept)의 옷 자유는 센다 */
    if (N < NINE_CUTS || need <= 0) return null;
    var NF = S.SITU_NOT_FRAMES || ['face_close'];
    var pool = slots.filter(function (n) { var c = cuts[n]; return !has(reqSlots, n) && !has(cosSlot, n) && !c.situ && !has(NF, c.frame); });
    if (o_refill(kept) && pool.length < need) need = pool.length;   /* 다시 채우기(2026-11-18 — 일곱 · 아홉 장 캐릭터를 열 장까지 늘릴 때)는 남은 자리만큼만 */
    if (pool.length < need) throw new Error('casual-plan v2: not enough free cuts for free outfits (' + card + ')');
    var got = [];
    while (got.length < need) { var k = pool.splice(Math.floor(rand() * pool.length), 1)[0]; got.push(k); cuts[k].ofree = true; cuts[k].ocolor = ''; }
    /* 장면 자유(2026-11-11 「지금 맡겨놓은 일상컷 1장만 같이 이런식으로」) — 열 장이면 옷 자유 둘 가운데 한 장은 장소 · 활동 · 자세 · 구도 · 의상을 맡은 쪽이(S.FREE_SCENE) */
    if (N >= TEN_CUTS && !kept.some(function (c) { return c.sfree; })) cuts[got[Math.floor(rand() * got.length)]].sfree = true;
    return got.sort(function (a, b) { return a - b; });
  }
  /* 갈래 · 상황 자유 컷(2026-11-11) — 열 장이면 한 장: 필수 셋 · 코스튬 · 상황 · 옷 자유 컷이 아니고 얼굴 클로즈업이 아닌 컷.
     SCENE 이 S.FREE_SCENE 주문(장소 · 활동 · 자세 · 구도 · 의상을 맡은 쪽이 — 필수 갈래 하나를 골라 outfit-catalog.md 에 없는 노출 의상 + 우리 상황 목록에 없는 노출 상황), 옷 색은 비운다 */
  function chooseXfree(S, N, slots, cuts, kept, reqSlots, cosSlot, rand, card) {
    cosSlot = [].concat(cosSlot);
    slots.forEach(function (n) { delete cuts[n].xfree; });
    if (N < TEN_CUTS || kept.some(function (c) { return c.xfree; })) return null;
    var NF = S.SITU_NOT_FRAMES || ['face_close'];
    var pool = slots.filter(function (n) { var c = cuts[n]; return !has(reqSlots, n) && !has(cosSlot, n) && !c.situ && !c.ofree && !has(NF, c.frame); });
    if (!pool.length && o_refill(kept)) return null;   /* 다시 채우기는 자리가 없으면 건너뛴다 */
    if (!pool.length) throw new Error('casual-plan v2: no free cut for the free category + situation cut (' + card + ')');
    var k = pool[Math.floor(rand() * pool.length)];
    cuts[k].xfree = true; cuts[k].ocolor = '';
    return k;
  }
  function isRequired(tree, c, legacy) { return has(legacy ? reqFamsLegacy(tree) : reqFams(tree), c.ofam) || has(REQUIRED, c.cat); }
  /* 1. 필수 갈래 자리 — 일곱 장: 아직 없는 필수 계열마다 한 자리(최근에 필수가 덜 간 번호). 세 장: 바로 앞 캐릭터와 다른 번호, 앞 넷이 모두 한 장이면 두 장 */
  function requiredSlots(N, tree, o) {
    var kept = o.kept, slots = o.slots, refill = o.refill, hist = o.hist, base = o.base, rand = o.rand, keptNo = kept.map(function (c) { return c.cut; });
    var legacy = N <= LEGACY_CUTS, reqOf = function (c) { return isRequired(tree, c, legacy); };
    var posUse = recency(base.slice(-10), function (c) { return isRequired(tree, c, true) ? 'p' + c.cut : null; });
    if (!legacy) {
      var need = reqFams(tree).filter(function (f) { return !kept.some(function (c) { return c.ofam === f; }); });
      var opts = combos(slots, Math.min(need.length, slots.length));
      var got = pick(opts, function (s) { return s.reduce(function (a, n) { return a + (posUse['p' + n] || 0); }, 0); }, rand) || [];
      return { slots: got, why: { slots: got, all: true } };
    }
    var prev = hist.length ? hist[hist.length - 1].cuts.filter(reqOf).map(function (c) { return c.cut; }).sort() : null;
    var last4 = hist.slice(-(TWO_REQUIRED_EVERY - 1));
    var needTwo = !refill && last4.length === TWO_REQUIRED_EVERY - 1 && last4.every(function (e) { return e.cuts.filter(reqOf).length < 2; });
    var keptReq = kept.filter(reqOf).map(function (c) { return c.cut; }), reqSlots;
    if (refill) reqSlots = keptReq.length ? [] : [slots[Math.floor(rand() * slots.length)]];
    else {
      var options = (needTwo ? [[1, 2], [1, 3], [2, 3]] : [[1], [2], [3]]).filter(function (x) { return !prev || x.join() !== prev.join(); });
      /* 이미 만든 컷(kept)을 두고 다시 정할 때 — 그 컷이 필수 갈래면 그 자리를 품은 짝만, 아니면 그 자리를 뺀 짝만 */
      options = options.filter(function (x) { return kept.every(function (c) { return reqOf(c) === has(x, c.cut); }); });
      if (!options.length) options = [keptReq.length ? keptReq.slice() : [slots[0]]];
      reqSlots = pick(options, function (x) { return x.reduce(function (a, n) { return a + (posUse['p' + n] || 0); }, 0); }, rand).filter(function (n) { return !has(keptNo, n); });
    }
    return { slots: reqSlots, why: { slots: reqSlots, two: needTwo, prev: prev } };
  }
  /* 트리의 모든 길(시대 · 장소 · 하는 일 · 의상 계열) — subject 가 있으면 첫 등장 해로 거른다. 같은 장소·하는 일은 한 열쇠 */
  var PATHS = typeof WeakMap === 'function' ? new WeakMap() : null;
  function paths(tree, subject) {
    var CT = tree_(), memo = PATHS && PATHS.get(tree), mk = subject && subject.gen != null ? 'g' + subject.gen : '-';
    if (memo && memo[mk]) return memo[mk];
    var by = {}, list = [];
    tree.eras.forEach(function (e) {
      CT.places(tree, e.key, subject || null).forEach(function (p) {
        CT.acts(tree, e.key, p.key).forEach(function (a) {
          var fams = CT.outfitFamilies(tree, e.key, p.key, a.key).map(function (f) { return f.key; });
          if (!fams.length) return;
          var k = p.key + '/' + a.key;
          if (!by[k]) { by[k] = { key: k, place: p.key, act: a.key, group: p.group, options: [] }; list.push(by[k]); }
          fams.forEach(function (f) { by[k].options.push({ era: e.key, fam: f }); });
        });
      });
    });
    var out = { list: list, by: by };
    if (PATHS) { if (!memo) { memo = {}; PATHS.set(tree, memo); } memo[mk] = out; }
    return out;
  }
  /* 묶음마다의 모든 길 열쇠(해로 거르지 않는다 — 장부 check 와 같은 바퀴) */
  function groupKeys(tree, g) { return paths(tree, null).list.filter(function (p) { return p.group === g; }).map(function (p) { return p.key; }); }

  /* ── 장부에서 읽는 것 — casual-ledger.py 와 같은 창 ── */
  function groupCounts(tree, entries) {
    var n = {}, i, j, k;
    tree.groups.forEach(function (g) { n[g.key] = 0; });
    for (i = 0; i < entries.length; i++) for (j = 0; j < entries[i].cuts.length; j++) { k = groupOf(tree, entries[i].cuts[j]); if (k in n) n[k]++; }
    return freshFill(n, freshGroups(tree));
  }
  /* 새로 더한 장소(표 start_median — 2026-11-23 놀이공원 · 포켓몬 사파리 · 수족관 · 카페)는 쓴 장소의 가운데 값에서 시작한다.
     장소 · 묶음 점수가 낮은 것부터 고르니 그대로 두면(점수 0) 한동안 새 장소 · 새 묶음만 뽑혔다. 장소가 다 새것인 묶음도 같이 */
  function freshPlaces(tree) { return tree.places.concat(EXTRA_ROWS).filter(function (p) { return p.start_median; }).map(function (p) { return p.key; }); }
  function freshGroups(tree) {
    var all = tree.places.concat(EXTRA_ROWS);
    return tree.groups.map(function (g) { return g.key; }).filter(function (g) { var ps = all.filter(function (p) { return p.group === g; }); return ps.length && ps.every(function (p) { return p.start_median; }); });
  }
  /* 새로 더한 갈래(옷이 다 start_median — 2026-11-29 「1~5 다 해줘」 3. 스트리트 · 오피스 · 아웃도어 · 클럽 · 겨울 아우터 · 고딕)도 쓴 갈래의 가운데 값에서 —
     최근 열 명 점수가 0 이라 그대로 두면 한동안 옷 자유 칸마다 새 갈래만 뽑힌다(원소 · 삼국지 · 도시 계획기의 FAMS 가운데 값과 같다) */
  function freshFams(tree) { return tree.outfits.filter(function (f) { return f.items.length && f.items.every(function (i) { return i.start_median; }); }).map(function (f) { return f.key; }); }
  function freshFill(score, keys) {
    var v = Object.keys(score).map(function (k) { return score[k]; }).filter(function (x) { return x > 0; }).sort(function (a, b) { return a - b; });
    if (!v.length) return score;
    var mid = v[Math.floor(v.length / 2)], out = Object.assign({}, score);
    keys.forEach(function (k) { if (!out[k]) out[k] = mid; });
    return out;
  }
  function lowGroups(tree, entries) {
    var n = groupCounts(tree, entries), v = Object.keys(n).map(function (k) { return n[k]; }).sort(function (a, b) { return a - b; }), cut;
    if (!v.length) return [];
    cut = v[Math.min(GROUP_LOW, v.length) - 1];
    return Object.keys(n).filter(function (k) { return n[k] <= cut; });
  }
  /* 작은 묶음(길이 SMALL_GROUP 개 이하)은 한 바퀴 — 그 묶음 길 가운데 가장 적게 쓴 것들 */
  function smallOpen(tree, entries, g) {
    var list = groupKeys(tree, g), n = {}, i, j, k, m;
    if (!list.length || list.length > SMALL_GROUP) return null;
    list.forEach(function (x) { n[x] = 0; });
    for (i = 0; i < entries.length; i++) for (j = 0; j < entries[i].cuts.length; j++) { k = pathKey(entries[i].cuts[j]); if (k in n) n[k]++; }
    m = Math.min.apply(null, list.map(function (x) { return n[x]; }));
    return list.filter(function (x) { return n[x] === m; });
  }
  /* 최근일수록 무거운 사용 횟수 — 바로 앞 캐릭터 1, 그 앞 0.85, … */
  function recency(entries, get) {
    var score = {}, i, j, w, vals, k;
    for (i = entries.length - 1, w = 1; i >= 0; i--, w *= 0.85) for (j = 0; j < entries[i].cuts.length; j++) {
      vals = get(entries[i].cuts[j]); if (!Array.isArray(vals)) vals = [vals];
      for (k = 0; k < vals.length; k++) if (vals[k] != null) score[vals[k]] = (score[vals[k]] || 0) + w;
    }
    return score;
  }
  function crowd(look, key) { return ((look && look.crowd) || {})[key] || 0; }

  /* 후보 가운데 점수가 가장 낮은 것 — 같으면 씨앗으로 */
  function pick(list, score, rand) {
    var best = null, bs = Infinity, i, s;
    if (!list.length) return null;
    var order = list.slice().map(function (v) { return { v: v, r: rand() }; });
    for (i = 0; i < order.length; i++) { s = score(order[i].v) + order[i].r * 1e-6; if (s < bs) { bs = s; best = order[i].v; } }
    return best;
  }

  function plan(o) {
    var S = o.S, tree = o.tree, CT = tree_(), subject = o.subject || null, card = o.card, refill = !!o.refill, avoid = o.avoid || [];
    if (!tree) throw new Error('casual-plan: tree (data/casual-tree.json) is required');
    setExtra(o.tree2);
    var batch = (o.batch || []).map(function (b) { return Object.assign({}, b, { cuts: normEntries(tree, [b])[0].cuts }); });
    var kept = (o.kept || []).map(function (c) { return pathOf(tree, c); });
    var rand = rng(o.seed != null ? o.seed : card), names = [card].concat(batch.map(function (b) { return b.card; }));
    var all = normEntries(tree, (o.entries || []).filter(function (e) { return e && e.cuts; }));
    var base = all.filter(function (e) { return !has(names, e.card); });
    var reserved = base.filter(function (e) { return e.status === 'reserved'; });
    var others = batch.map(function (b) { return { card: b.card, cuts: b.cuts }; });
    /* 같은 배치에서 아직 안 정한 다시 채우기 캐릭터의 이미 등록된 컷 — 장부 check 는 배치 안 모두를 서로 견주니, 그 컷과 겹쳐도 못 바꾼다(2026-10-24 헌테일 ↔ 분홍장이) */
    var fixed = normEntries(tree, (o.fixed || []).filter(function (f) { return !has(names, f.card) || f.card !== card; }).map(function (f) { return { card: f.card, cuts: f.cuts }; }));
    var cmp = base.slice(-CMP_WINDOW).concat(reserved.slice(-CMP_RESERVED).filter(function (e) { return base.slice(-CMP_WINDOW).indexOf(e) < 0; }), others, fixed);
    var exw = base.slice(-EX_WINDOW).concat(reserved.filter(function (e) { return base.slice(-EX_WINDOW).indexOf(e) < 0; }), others, fixed);
    var hist = base.concat(others);
    var usedPath = {}, pairs = {}, orients = {}, frames = {}, gar = {};
    exw.forEach(function (e) { e.cuts.forEach(function (c) { usedPath[pathKey(c)] = 1; }); });
    cmp.forEach(function (e) { e.cuts.forEach(function (c) { pairs[c.orient + '|' + c.frame] = 1; }); });
    /* 새 값(방향 · 프레이밍 · 옷 종류) — 일곱 장이면 바로 앞 캐릭터(+ 배치)와만 견준다. 셋과 견주면 스물한 컷이 값을 거의 다 써서 못 맞춘다 */
    freshWindow(cutCount(o), base, cmp, others, fixed).forEach(function (e) { e.cuts.forEach(function (c) { orients[c.orient] = 1; frames[c.frame] = 1; (c.garments || []).forEach(function (g) { gar[g] = 1; }); }); });
    /* 배치 안에서 앞 캐릭터가 "새 값" 으로 잡은 옷 종류·방향·프레이밍 — 뒤 캐릭터가 같이 쓰면 앞 캐릭터의 새 값이 사라진다(check 는 배치 전체를 본다) */
    var claimed = { garment: {}, orient: {}, frame: {} };
    batch.forEach(function (b) { var k; for (k in claimed) ((b.claims || {})[k] || []).forEach(function (v) { claimed[k][v] = 1; }); });
    var avoided = function (cut, field, value) { return avoid.some(function (a) { return (a.cut == null || a.cut === cut) && a.field === field && a.value === value; }); };
    var keptNo = kept.map(function (c) { return c.cut; }), N = cutCount(o, TEN_CUTS), LIM = repeatLimit(N);   /* 버전1 — 열 장 그대로(2026-11-30 열한 장은 버전2 만) */
    var slots = nums(N).filter(function (n) { return !has(keptNo, n); });
    var why = { count: N }, P = paths(tree, subject), RF = N <= LEGACY_CUTS ? reqFamsLegacy(tree) : reqFams(tree);

    var rq = requiredSlots(N, tree, { kept: kept, slots: slots, refill: refill, hist: hist, base: base, rand: rand }), reqSlots = rq.slots;
    why.required = rq.why;   /* 말로 옮기기는 tools/casual-plan.cjs */
    var COS = costumeFam(tree), cosSlot = costumeSlot(tree, kept, slots, reqSlots, refill, rand);
    why.costume = cosSlot;
    var GC = cosplayFam(tree), gcSlot = cosplaySlot(tree, o, kept, slots, reqSlots, cosSlot, refill, rand), gcPick = null;   /* 게임 · 캐릭터 · 재단은 장소를 고를 때(그 재단이 설 길이 남은 것만 — 2026-12-01) */
    var gcMode = !!gcSlot || (!!GC && kept.some(function (c) { return c.ofam === GC; })), GC_NF = (tree.cosplay_required || {}).not_frames || [];
    why.cosplay = null;

    /* 2. 장소 묶음과 길 — 필수 자리는 필수 의상 계열(최근에 덜 쓴 것)의 길, 나머지 중 한 장은 덜 쓴 묶음, 세 장 모두 다른 묶음.
          길(장소·하는 일)은 최근 10명·예약·배치에서 안 쓴 것, 작은 묶음은 한 바퀴, 남은 것 가운데 장부 전체에서 덜 쓴·생김새가 덜 몰린 것 */
    var groupUse = recency(base.slice(-GROUP_WINDOW).concat(others), function (c) { return groupOf(tree, c); });
    var famUse = freshFill(recency(base.slice(-EX_WINDOW).concat(others), function (c) { return c.ofam; }), freshFams(tree));   /* 새 갈래(옷이 다 start_median — 2026-11-29 스트리트 · 오피스 …)는 쓴 갈래의 가운데 값에서 */
    /* 시대는 새 칸만 센다 — 옛 칸(갈래·예시)엔 시대가 없어 변환표가 다 「지금」 으로 읽는다. 세면 한동안 지금이 아닌 시대만 나온다 */
    var eraUse = recency(base.slice(-EX_WINDOW).concat(others), function (c) { return c.legacy ? null : c.era; });
    var pathUse = recency(base, pathKey);
    var low = lowGroups(tree, base.slice(-GROUP_WINDOW).concat(others));
    var everUsed = {};
    all.concat(others).forEach(function (e) { e.cuts.forEach(function (c) { everUsed[pathKey(c)] = 1; }); });
    var cuts = {}, takenGroups = kept.map(function (c) { return groupOf(tree, c); }), takenFams = kept.map(function (c) { return c.ofam; }), takenEras = kept.map(function (c) { return c.era; });
    var coveredPick = kept.some(function (c) { return (c.garments || []).some(function (g) { return has(COVERING, g); }); });
    /* 그 자리에서 고를 수 있는 길 — req 면 필수 계열 fam 이 있는 길, 아니면 필수가 아닌 계열이 있는 길 */
    function pathOptions(n, g, fam) {
      var open = g ? smallOpen(tree, all, g) : null;
      return P.list.filter(function (p) {
        if (g && p.group !== g) return false;
        if (has(takenGroups, p.group) || usedPath[p.key] || avoided(n, 'place', p.place) || avoided(n, 'act', p.act) || avoided(n, 'group', p.group)) return false;
        if (open && !has(open, p.key)) return false;
        return p.options.some(function (x) { return (fam ? x.fam === fam : !has(RF, x.fam) && x.fam !== COS && x.fam !== GC) && !avoided(n, 'ofam', x.fam) && !avoided(n, 'era', x.era); });
      });
    }
    var fresh = function (g, n) { return pathOptions(n, g).some(function (p) { return !everUsed[p.key]; }) ? FRESH_BONUS : 0; };
    var eraScore = function (e) { return ((eraUse[e] || 0) + 1 + 2 * takenEras.filter(function (x) { return x === e; }).length) / (ERA_WEIGHT[e] || 1); };
    function choose(n, p, fam) {
      var opts = p.options.filter(function (x) { return (fam ? x.fam === fam : !has(RF, x.fam) && x.fam !== COS && x.fam !== GC) && !avoided(n, 'ofam', x.fam) && !avoided(n, 'era', x.era); });
      var f = fam || pick(uniq(opts.map(function (x) { return x.fam; })), function (k) { return (famUse[k] || 0) + famRepeat(takenFams, k, N); }, rand);
      var era = pick(uniq(opts.filter(function (x) { return x.fam === f; }).map(function (x) { return x.era; })), eraScore, rand);
      return { cut: n, era: era, place: p.place, act: p.act, ofam: f };
    }
    var pathScore = function (p) { return (pathUse[p.key] || 0) + 0.5 * crowd(o.look, 'path:' + p.key) - (everUsed[p.key] ? 0 : 0.3); };
    reqSlots.forEach(function (n) {
      var fam = pick(RF.filter(function (f) { return !has(takenFams, f) && !avoided(n, 'ofam', f) && pathOptions(n, '', f).length; }), function (f) { return famUse[f] || 0; }, rand);
      var p = fam && pick(pathOptions(n, '', fam), pathScore, rand);
      if (!p) throw new Error('casual-plan: no path to a required outfit family (' + card + ' cut ' + n + ')');
      cuts[n] = choose(n, p, fam); takenGroups.push(p.group); takenFams.push(fam); takenEras.push(cuts[n].era);
    });
    if (gcSlot) {   /* 게임 코스프레 — 그 재단이 설 수 있는 장소(표 cosplay_required)의 길 */
      gcPick = cosplayChoose(o, gcSlot, rand, card, function (k) { return pathOptions(gcSlot, '', GC).some(function (p) { return cosplayPlaceOk(tree, k, p.place); }); });
      why.cosplay = Object.assign({ cut: gcSlot }, gcPick, { cutKey: gcPick.cut });
      var gc1 = pathOptions(gcSlot, '', GC).filter(function (p) { return cosplayPlaceOk(tree, gcPick.cut, p.place); });
      /* 포켓몬 코스튬이 설 묶음을 남긴다(두 코스튬 컷의 장소가 겹친다 — 무대 · 오락실 · 집 · 화보) */
      var gl1 = gc1.filter(function (p) { return !cosSlot || pathOptions(cosSlot, '', COS).some(function (q) { return q.group !== p.group; }); });
      var gp1 = pick(gl1.length ? gl1 : gc1, pathScore, rand);
      if (!gp1) throw new Error('casual-plan: no path to the game cosplay outfit family (' + card + ' cut ' + gcSlot + ')');
      cuts[gcSlot] = choose(gcSlot, gp1, GC); cuts[gcSlot].item = gcm_().itemOf(o.cosplay.list, gcPick); cuts[gcSlot].cosplay = cosplayAgainAt(tree, o, gcPick, gp1.place, rand);
      takenGroups.push(gp1.group); takenFams.push(GC); takenEras.push(cuts[gcSlot].era);
    }
    if (cosSlot) {
      var cp = pick(pathOptions(cosSlot, '', COS), pathScore, rand);
      /* 코스튬 컷이 설 장소 묶음(무대 · 오락실 · 집 · 화보)을 필수 · 게임 코스프레 칸이 다 가져가면 그 묶음의 다른 장소로(2026-11-23 — 옷이 늘어 난수 순서가 바뀌자 시험 GC1 · Z0 에서 드러남, 같은 장소는 안 됨) */
      if (!cp) { var keepG = takenGroups, usedPl = Object.keys(cuts).map(function (k) { return cuts[k] && cuts[k].place; }); takenGroups = kept.map(function (c) { return groupOf(tree, c); }); cp = pick(pathOptions(cosSlot, '', COS).filter(function (q) { return usedPl.indexOf(q.place) < 0; }), pathScore, rand); takenGroups = keepG; }
      if (!cp) throw new Error('casual-plan: no path to the costume outfit family (' + card + ' cut ' + cosSlot + ')');
      cuts[cosSlot] = choose(cosSlot, cp, COS); takenGroups.push(cp.group); takenFams.push(COS); takenEras.push(cuts[cosSlot].era);
    }
    var free = slots.filter(function (n) { return !has(reqSlots, n) && n !== cosSlot && n !== gcSlot; });
    /* 일곱 장 — 자유 컷은 이 캐릭터가 아직 안 쓴 의상 계열이 있는 길에서(2026-11-07) */
    var newFam = function (n, p) { return p.options.some(function (x) { return !has(RF, x.fam) && x.fam !== COS && x.fam !== GC && !has(takenFams, x.fam) && !avoided(n, 'ofam', x.fam) && !avoided(n, 'era', x.era); }); };
    free.forEach(function (n, i) {
      var pool = tree.groups.map(function (g) { return g.key; }).filter(function (g) { return !has(takenGroups, g) && !avoided(n, 'group', g) && pathOptions(n, g).length; });
      if (N > LEGACY_CUTS) { var nf = pool.filter(function (g) { return pathOptions(n, g).some(function (p) { return newFam(n, p); }); }); if (nf.length) pool = nf; }
      if (i === 0 && !refill) { var lowPool = pool.filter(function (k) { return has(low, k); }); if (lowPool.length) pool = lowPool; }
      /* 새 묶음 몫(2026-11-24 사용자 「포켓몬만 좀 더 자주 나오게 해줘」) — 장소가 다 새것인 묶음(놀이공원 · 탈 것 · 보드 · 하늘 …)은 가운데 값에서 시작해 240컷에 0번 나왔다.
         둘째 자유 칸은 FRESH_RATE 확률로 새 묶음에서만 고른다 — 한 묶음에 많아야 한 장이라 몰리지 않는다 */
      if (i === 1 && !refill) { var freshPool = pool.filter(function (k) { return has(freshGroups(tree), k); }); if (freshPool.length && rand() < FRESH_RATE) pool = freshPool; }
      var g = pick(pool, function (k) { return (groupUse[k] || 0) - fresh(k, n) + 0.3 * crowd(o.look, 'group:' + k); }, rand);
      var gp = g ? pathOptions(n, g) : [];
      if (N > LEGACY_CUTS) { var np = gp.filter(function (p) { return newFam(n, p); }); if (np.length) gp = np; }
      var p = pick(gp, pathScore, rand);
      if (!p) throw new Error('casual-plan: no path left (' + card + ' cut ' + n + ')');
      cuts[n] = choose(n, p); takenGroups.push(p.group); takenFams.push(cuts[n].ofam); takenEras.push(cuts[n].era);
    });
    why.low = low;

    /* 3. 옷 — 의상 계열 안의 옷 하나(하는 일이 먼저 고르라는 옷이 있으면 그중에서). 옷 문장의 옷 종류가 garments.
          덮는 겉옷은 세 장 중 한 장까지, 한 장은 비교 대상이 안 쓴 옷 종류, 배치 앞 캐릭터가 잡은 새 옷 종류는 안 쓴다 */
    var garUse = recency(cmp.concat(base.slice(-EX_WINDOW)), function (c) { return c.garments || []; });
    var keptGar = [];
    kept.forEach(function (c) { keptGar = keptGar.concat(c.garments || []); });
    var covered = coveredPick || keptGar.some(function (g) { return has(COVERING, g); });
    /* 종목·하는 일 전용 옷(어느 하는 일이 먼저 고르라는 옷 — 펜싱복·양궁복·사이클 복장 …)은 그 하는 일에서만. 공원 놀이에 펜싱복이 붙었다(2026-10-29 시험) */
    var special = {};
    tree.activities.forEach(function (a) { (a.prefer || []).forEach(function (k) { special[k] = 1; }); });
    var newGar = keptGar.some(function (g) { return !gar[g]; });
    /* 이 캐릭터가 이미 입힌 옷 종류 — 일곱 장이면 같은 옷(셔츠 + 반바지 …)이 여러 번 나왔다(2026-11-07 뮤츠 시험) */
    var charGar = keptGar.slice();
    /* 게임 코스프레 컷은 재단이 옷을 정한다 — 먼저(덮는 겉옷 · 새 옷 종류를 다른 컷이 그 위에서 맞춘다) */
    var gOrder = gcSlot ? [gcSlot].concat(slots.filter(function (n) { return n !== gcSlot; })) : slots;
    gOrder.forEach(function (n, i) {
      var c = cuts[n], a = CT.act(tree, c.act), last = i === gOrder.length - 1;
      if (n === gcSlot) { var gs = uniq(garmentsOf((CT.item(tree, c.ofam, c.item) || {}).en || '')).sort(); if (gs.some(function (g) { return has(COVERING, g); })) covered = true; if (gs.some(function (g) { return !gar[g]; })) newGar = true; c.garments = gs; charGar = charGar.concat(gs); return; }
      var score = function (g) { return (garUse[g] || 0) + (gar[g] ? 1.5 : 0) + 3 * count(charGar, g) + 0.3 * crowd(o.look, 'garment:' + g) - (last && !newGar && !gar[g] ? 10 : 0); };
      var items = CT.items(tree, c.ofam, '').filter(function (it) {
        var g = garmentsOf(it.en);
        return !avoided(n, 'item', it.key) && (!special[it.key] || has(a.prefer || [], it.key)) && g.length && !g.some(function (x) { return claimed.garment[x] || (covered && has(COVERING, x)); });
      });
      var prefer = items.filter(function (it) { return has(a.prefer || [], it.key); });
      if (prefer.length) items = prefer;
      var it = pick(items, function (x) { var g = garmentsOf(x.en); return g.reduce(function (t, y) { return t + score(y); }, 0) / g.length; }, rand), set;
      if (it) { c.item = it.key; set = garmentsOf(it.en); }
      else {
        /* 옷 문장이 옷 종류를 안 정하는 계열 — 갈래 옷 표에서 한 벌, 또는 상의 + 하의 */
        c.item = '';
        var pal = (PALETTE[c.ofam] || PALETTE['*']).filter(function (g) { return !(covered && has(COVERING, g)) && !claimed.garment[g]; });
        var one = pick(pal.filter(function (g) { return has(ONE_PIECE, g) || has(['uniform', 'apron'], g); }), score, rand);
        var top = pick(pal.filter(function (g) { return has(TOPS, g); }), score, rand), bot = pick(pal.filter(function (g) { return has(BOTTOMS, g); }), score, rand);
        var A1 = one ? [one] : null, B1 = top && bot ? [top, bot] : null;
        set = !A1 ? B1 : !B1 ? A1 : (score(A1[0]) <= (score(B1[0]) + score(B1[1])) / 2 ? A1 : B1);
        if (!set) set = [pal[0] || 'dress'];
      }
      set = uniq(set).sort();
      if (set.some(function (g) { return has(COVERING, g); })) covered = true;
      if (set.some(function (g) { return !gar[g]; })) newGar = true;
      c.garments = set; charGar = charGar.concat(set);
    });

    chooseColors(S, tree, slots, cuts, kept, base.slice(-EX_WINDOW).concat(others), subject, avoided, rand, o.look);

    /* 4. 표정·자세·방향·프레이밍·화각 — 세 장 서로 다르게, (방향, 프레이밍) 짝은 비교 대상과 겹치지 않게, 한 장은 새 방향이나 새 프레이밍.
          트리 규칙(자세 계열·앉는 자리·손·보이는 부위·안 쓰는 값·얼굴 클로즈업은 얼굴이 카메라 쪽인 방향만·필수 갈래 컷엔 안 씀) 안에서 */
    var exprs = concrete(S.EXPRESSION_OPTIONS), lenses = concrete(S.LENS_OPTIONS), allFrames = concrete(S.FRAME_OPTIONS);
    var use = function (field) { return recency(base.slice(-EX_WINDOW).concat(others), function (c) { return c[field]; }); };
    var U = { expr: use('expr'), pose: use('pose'), orient: use('orient'), frame: use('frame'), lens: use('lens') };
    var pairUse = recency(base, function (c) { return c.orient + '|' + c.frame; });
    var taken = { expr: kept.map(function (c) { return c.expr; }).filter(Boolean), pose: kept.map(function (c) { return c.pose; }).filter(Boolean), orient: kept.map(function (c) { return c.orient; }), frame: kept.map(function (c) { return c.frame; }), lens: [],
      pair: kept.map(function (c) { return c.orient + '|' + c.frame; }) };
    var freshDone = kept.some(function (c) { return !orients[c.orient] || !frames[c.frame]; });
    slots.forEach(function (n, i) {
      var c = cuts[n], a = CT.act(tree, c.act), it = CT.item(tree, c.ofam, c.item), text = (a.en + ' ' + (it ? it.en : '')).toLowerCase();
      var lowItem = !!(it && it.low);
      var mustFresh = !refill && !freshDone && i === slots.length - 1;   /* 다시 채우기는 새 값 조건을 안 본다(장부 check 와 같게) */
      /* 짝 고르기 — 조건을 다 지키는 짝이 없으면 뒤에서부터 하나씩 풀어 다시 본다(새 값 → 배치가 잡은 값 → 비교 대상과 겹치는 짝).
         계획기는 그래도 계획을 낸다 — 장부 check 가 어긋난 것을 말해 주고, 씨앗을 바꿔 다시 정한다(멈추지 않는다).
         마지막 단계는 이 캐릭터의 다른 컷이 쓴 방향·프레이밍도 푼다 — 앞 두 컷이 그 하는 일이 받는 프레이밍을 다 가져가면(목욕 · 물속처럼 받는 것이 적은 길) 짝이 없어 멈췄다 */
      var combos = [], step;
      for (step = 0; step < 5 && !combos.length; step++) {
        allFrames.forEach(function (fr) {
          if ((step < 4 && count(taken.frame, fr) >= LIM) || avoided(n, 'frame', fr) || (step < 2 && claimed.frame[fr])) return;
          if (!CT.frameOk(tree, c.act, fr, c) || (lowItem && CT.frameRule(tree, fr).low === false) || (n === gcSlot && has(GC_NF, fr))) return;
          var poseOK = CT.poses(tree, c.act, fr).filter(function (p) { return !has(taken.pose, p) && !avoided(n, 'pose', p) && poseFits(p, text) && !(has(STILL_FAMS, c.ofam) && has(RUNNING, p)); });
          CT.orients(tree, c.act, fr, S.CLOSE_FRAMES).forEach(function (or) {
            if ((step < 4 && count(taken.orient, or) >= LIM) || avoided(n, 'orient', or) || (step < 2 && claimed.orient[or]) || !orientFits(or, text)) return;
            if (step < 4 && has(taken.pair, or + '|' + fr)) return;
            if (step < 3 && pairs[or + '|' + fr]) return;
            if (step < 1 && mustFresh && orients[or] && frames[fr]) return;
            /* 그 방향과 맞는 자세 — 얼굴을 보여야 하는 자세(쉿·엄지 척)는 등 쪽 방향과 안 맞는다(CT.orients 의 pose) */
            var ps = poseOK.filter(function (p) { return (!ORIENT_FOR[or] || has(ORIENT_FOR[or], p)) && has(CT.orients(tree, c.act, fr, S.CLOSE_FRAMES, p), or); });
            if (!ps.length && ORIENT_FOR[or] && poseOK.length) return;   /* 이 하는 일에 그 방향과 맞는 자세가 없으면 그 방향을 안 쓴다 */
            combos.push({ orient: or, frame: fr, poses: ps });
          });
        });
      }
      if (step > 1) (why.relaxed = why.relaxed || []).push({ cut: n, step: step - 1 });
      var best = pick(combos, function (x) { return (U.orient[x.orient] || 0) + (U.frame[x.frame] || 0) + 2 * (count(taken.orient, x.orient) + count(taken.frame, x.frame)) + 0.5 * (pairUse[x.orient + '|' + x.frame] || 0) + 0.3 * crowd(o.look, 'pair:' + x.orient + '|' + x.frame) - (!orients[x.orient] || !frames[x.frame] ? 0.5 : 0); }, rand);
      if (!best) throw new Error('casual-plan: no orientation/framing pair (' + card + ' cut ' + n + ' ' + pathKey(c) + ')');
      c.orient = best.orient; c.frame = best.frame;
      /* 자세 — 하는 일이 자세를 이미 정하면 비워 둔다(트리에 맞는 자세가 없을 때). 활동 자세는 하는 일과 맞을 때 조금 앞세운다 */
      c.pose = pick(best.poses, function (p) { return (U.pose[p] || 0) - (ACTIVITY[p] ? 0.7 : 0); }, rand) || '';
      var moods = cosModest(o, c) ? WARM : EXPR_FOR[c.ofam] || WARM;
      c.expr = CT.exprOk(tree, c) ? pick(exprs.filter(function (v) { return !has(taken.expr, v) && !avoided(n, 'expr', v) && has(moods, v); }), function (v) { return U.expr[v] || 0; }, rand) || '' : '';
      var lensOk = lenses.filter(function (v) { return !avoided(n, 'lens', v) && CT.lensOk(tree, c.frame, v); });
      c.lens = pick(lensOk.filter(function (v) { return !has(taken.lens, v); }), function (v) { return U.lens[v] || 0; }, rand) || pick(lensOk, function (v) { return count(taken.lens, v) + (U.lens[v] || 0); }, rand) || '';
      c.aspect = '2:3';
      if (c.expr) taken.expr.push(c.expr);
      if (c.pose) taken.pose.push(c.pose);
      taken.orient.push(c.orient); taken.frame.push(c.frame); taken.lens.push(c.lens); taken.pair.push(c.orient + '|' + c.frame);
      if (!orients[c.orient] || !frames[c.frame]) freshDone = true;
    });

    /* 4b. 상황 노출(2026-11-09) — planV2 와 같다. 게임 코스프레 구성(2026-11-15 — 필수에서 내려옴)에서도 일반 컷 하나에 늘 한 장(2026-11-16 사용자 「늘 1장은 나오게 맞춰줘」) —
       필수 · 코스튬(포켓몬 · 게임) 칸은 빼고 고른다 */
    var situ1 = function () { return chooseSitu(S, tree, N, slots, cuts, kept, reqSlots, [cosSlot, gcSlot], base.slice(-EX_WINDOW).concat(others), avoided, rand, card); };
    var frees1 = function () { why.ofree = chooseOfree(S, N, slots, cuts, kept, reqSlots, [cosSlot, gcSlot], rand, card); why.xfree = chooseXfree(S, N, slots, cuts, kept, reqSlots, [cosSlot, gcSlot], rand, card); };
    if (!gcMode) { why.situ = situ1(); frees1(); }
    else why.situ = situThenFrees(cuts, slots, situ1, frees1);   /* 게임 코스프레 구성 — 일반 컷 하나에 늘(2026-11-16), 안 되면 건너뛴다 */

    /* 5. 세부 강도 세 축 — 액션 비중은 자세·자세 계열에서, 분리형 선호는 옷에서, SOURCE 영향도는 세 장이 다르고 비교 대상과 구성이 겹치지 않게 */
    slots.forEach(function (n) {
      var c = cuts[n], fam = (CT.act(tree, c.act) || {}).family, meta = (tree.pose_meta || {})[c.pose] || {};
      c.axes = { action_level: has(MOVING, c.pose) || (!c.pose && has(['walk', 'move'], fam)) ? 'mostly active' : (meta.hands || has(['leaning_wall', 'leaning_furniture', 'bending_over'], c.pose) || (!c.pose && fam === 'low')) ? 'balanced' : 'mostly posed',
        separates_preference: c.garments.some(function (g) { return has(ONE_PIECE, g); }) && !c.garments.some(function (g) { return has(BOTTOMS, g); }) ? 'balanced' : 'prefer separates' };
    });
    var srcCombos = srcCombosFor(N), CN = nums(N), SAME = sameAxesLimit(N);
    var keptSrc = {};
    kept.forEach(function (c) { keptSrc[c.cut] = (c.axes || {}).source_influence; });
    var srcUse = recency(base.slice(-EX_WINDOW), function (c) { return (c.axes || {}).source_influence; });
    var okSrc = srcCombos.filter(function (s) {
      var full = CN.map(function (n, i) { return keptSrc[n] || s[i]; });
      if (kept.some(function (c) { return keptSrc[c.cut] && s[c.cut - 1] !== keptSrc[c.cut]; })) return false;
      if (uniq(full).length === 1) return false;
      if (refill) return true;
      var sorted = full.slice().sort().join();
      return !cmp.some(function (e) {
        if (e.cuts.length === N && e.cuts.map(function (c) { return (c.axes || {}).source_influence; }).sort().join() === sorted) return true;
        var same = CN.filter(function (n, i) {
          var c = cuts[n] || kept.filter(function (k) { return k.cut === n; })[0], ax = c && c.axes ? { action_level: c.axes.action_level, source_influence: full[i], separates_preference: c.axes.separates_preference } : null;
          return ax && e.cuts.some(function (x) { var y = x.axes || {}; return y.action_level === ax.action_level && y.source_influence === ax.source_influence && y.separates_preference === ax.separates_preference; });
        }).length;
        return same >= SAME;
      });
    });
    if (!okSrc.length && (o._tries || 0) >= 20) {
      /* 씨앗을 스무 번 바꿔도 겹치면 — 세 장이 다르기만 한 구성으로 낸다(장부 check 가 겹침을 말하고 다시 정한다). 끝없이 다시 부르면 호출이 넘친다 */
      okSrc = srcCombos.filter(function (s) { return uniq(CN.map(function (n, i) { return keptSrc[n] || s[i]; })).length > 1; });
      why.relaxed = (why.relaxed || []).concat([{ axes: true }]);
    }
    if (!okSrc.length) {
      /* 세 축이 겹치면 분리형 선호를 한 단 올려 다시 본다 */
      return plan(Object.assign({}, o, { seed: String(o.seed != null ? o.seed : card) + '+', _tries: (o._tries || 0) + 1 }));
    }
    var src = pick(okSrc, function (s) { return s.reduce(function (t, v) { return t + (srcUse[v] || 0); }, 0); }, rand);
    slots.forEach(function (n) {
      var c = cuts[n];
      c.axes = { overall_intensity: FIXED_AXES.overall_intensity, skin_exposure: FIXED_AXES.skin_exposure,
        action_level: c.axes.action_level, source_influence: src[n - 1], separates_preference: c.axes.separates_preference };
    });

    /* 6. 드러내는 방식·장면 첫머리 — 의상·장면 칸을 쓸 때의 길잡이(장부의 expose·lead 로 다음 계획이 피한다) */
    var exposeUse = recency(base.slice(-EX_WINDOW).concat(others), function (c) { return c.expose || []; });
    var usedPairs = {};
    base.slice(-EX_WINDOW).concat(others).forEach(function (e) { e.cuts.forEach(function (c) { if (c.expose && c.expose.length === 2) usedPairs[c.expose.slice().sort().join('+')] = 1; }); });
    var takenExpose = [], leads = LEAD.slice(), charPairs = {};
    slots.forEach(function (n) {
      var c = cuts[n], kindList = EXPOSE_FOR[exposeKind(c.garments)], list = kindList.filter(function (x) { return !has(takenExpose, x); }), first, second;
      /* 일곱 장이면 그 옷 종류의 드러내기가 다 돈다 — 다시 처음부터, 이 캐릭터에 덜 쓴 것부터 · 같은 짝은 한 캐릭터에 한 번(2026-11-07 가디 일곱 장 중 넷이 「트인 등 + 원숄더」) */
      if (list.length < 2) list = kindList.slice();
      var exScore = function (x) { return 10 * count(takenExpose, x) + (exposeUse[x] || 0); };
      /* 첫째는 깊게 파인 목선(그 옷 종류에 있으면), 둘째는 목선이 아닌 것 */
      var necks = list.filter(function (x) { return has(NECKLINE, x); });
      if (!necks.length) necks = kindList.filter(function (x) { return has(NECKLINE, x); });
      first = pick(necks.length ? necks : list, exScore, rand);
      var ok2 = list.filter(function (x) { return x !== first && !charPairs[[first, x].sort().join('+')]; });
      var notNeck = ok2.filter(function (x) { return !has(NECKLINE, x); });
      if (notNeck.length) ok2 = notNeck;
      second = pick(ok2.filter(function (x) { return !usedPairs[[first, x].sort().join('+')]; }), exScore, rand) || pick(ok2, exScore, rand) || list.filter(function (x) { return x !== first; })[0];
      c.expose = cosModest(o, c) ? [] : [first, second];   /* 수위 낮춤 코스프레(2026-12-01) — 노출 올리기 없음 */
      charPairs[[first, second].sort().join('+')] = 1;
      takenExpose.push(first, second);
      if (!leads.length) leads = LEAD.slice();
      c.lead = leads.splice(Math.floor(rand() * leads.length), 1)[0];
    });

    /* 3c. 구체 색 — 다른 칸을 다 정한 뒤(옷 자유 · 갈래 자유가 옷 색을 비운 뒤), 따로 씨앗 */
    balanceMulti(S, tree, slots, cuts, kept, base.slice(-EX_WINDOW).concat(others), subject, avoided, rng('multi|' + (o.seed != null ? o.seed : card)), o.look);
    chooseShades(S, tree, slots, cuts, kept, subject, (o.shade || {}).used, o.batch, avoided, rng('shade|' + (o.seed != null ? o.seed : card)));
    var out = nums(N).map(function (n) {
      var k = (o.kept || []).filter(function (c) { return c.cut === n; })[0];
      return k ? Object.assign({ kept: true }, k) : cuts[n];
    });
    var claims = { garment: [], orient: [], frame: [] };
    slots.forEach(function (n) {
      var c = cuts[n];
      c.garments.forEach(function (g) { if (!gar[g] && !has(claims.garment, g)) claims.garment.push(g); });
      if (!orients[c.orient]) claims.orient.push(c.orient);
      if (!frames[c.frame]) claims.frame.push(c.frame);
    });
    return { card: card, cuts: out, why: why, claims: claims, refill: refill || undefined };
  }

  /* ── 버전2 계획(2026-10-30) — 같은 장부 조건, 몸 쪽은 버전2 모듈(lib/casual-tree-v2.js)의 자세 추천 · 칸 안에서 ──
     o 는 plan 과 같고 tree2(data/casual-tree-v2.json)가 더 있다. 돌려주는 컷은 버전2 칸 그대로(treeV 2) + 세 축 · 옷 종류 · 드러내기 · 첫머리 */
  /* 한 장까지 무리(표 once_groups) · 고를 표정(exprs) — 2026-11-25 */
  /* 운동 경기 · 놀이 소품 동작(2026-11-25) — 추천이 운동이 아니어도 이 동작이면 움직이는 컷 */
  var SPORT_USE_KEYS = ['bball_dribble', 'bball_shoot', 'ball_spin', 'bat_stance', 'mitt_catch', 'mitt_windup', 'soccer_throwin', 'soccer_juggle', 'volley_serve', 'volley_set', 'volley_dig', 'badminton_serve', 'pingpong_serve', 'racket_forehand', 'racket_serve', 'racket_ready', 'golf_address', 'golf_finish', 'bowl_throw', 'sand_build'];
  var SPORT_POSTURES = ['swim_crawl', 'float_back', 'slide_splash', 'yoga_tree', 'yoga_warrior', 'yoga_seated', 'jog', 'swing_sit', 'slide_sit', 'seesaw_sit', 'climb_frame'];
  function SPORT_USES(t) { return SPORT_USE_KEYS.filter(function (k) { return !!root.AtelierCasualTreeV2.use(t, k); }); }
  function onceOf(t, c) { var O = (t.v2 && t.v2.once_groups) || {}; if (!c) return []; return Object.keys(O).filter(function (k) { var o = O[k]; return has(o.uses || [], c.use) || has(o.postures || [], c.posture) || (o.hands || []).some(function (h) { return h === c.right || h === c.left; }); }); }
  function exprPool(t, c, all) { var C2 = root.AtelierCasualTreeV2, u = C2.use(t, c.use), p = C2.preset(t, c.preset), l = all.filter(function (e) { return !has(EXPR_PRESET_ONLY, e); }); [u && u.exprs, p && p.exprs].forEach(function (x) { if (x && x.length) { var k = all.filter(function (e) { return has(x, e) && (has(l, e) || has(EXPR_PRESET_ONLY, e)); }); if (k.length) l = k; } }); return l; }
  var V2_FIELDS = ['era', 'place', 'weather', 'time', 'moment', 'event', 'evkind', 'light', 'spot', 'depth', 'view', 'ofam', 'item', 'ocolor', 'shade', 'expose', 'situ', 'ofree', 'sfree', 'xfree', 'posture', 'support', 'frame', 'body', 'head', 'camera', 'right', 'left', 'use', 'legs', 'gaze', 'expr', 'preset', 'cosplay', 'turn', 'ostyle', 'aspect', 'often', 'temper', 'reaction', 'poseBy', 'eventPose'];   /* temper · reaction — 기질(2026-12-03, tools/casual-plan.cjs temperCuts 가 계획 끝에 적는다) · turn(고개 좌우 2026-11-20) · ostyle(옷 꾸밈 2026-11-23) — 빠져 있어 생성기 주소 · 지시문 묶음에서 사라졌다. aspect(화면비 2026-11-23) — 장부 · 생성기 주소 · 지시문 묶음까지 */
  /* 사건 컷(2026-11-29) — 열 장 중 계획 장면 EVENT_N 장에 사건(표 events), 자유 장면(sfree · xfree)엔 사건 종류(event_kinds). 사건은 넓은 컷에서만. 환경 컷은 WIDE_MIN 장 */
  /* 2026-11-29 사용자 「사건 컷 종류랑 비율을 더 늘려도 좋겠는데」 → 「6장 이내인데 … 4-6장 범위로」 · 「필수컷에도 넣으면 좋을거 같은데」 —
     계획 장면 EVENT_MIN ~ EVENT_N 장(씨앗으로) + 자유 장면 두 장의 사건 종류 = 캐릭터당 4 ~ 6장. 필수 갈래 컷엔 REQ_EVENT_MAX 장까지 먼저 */
  var EVENT_N = 4, EVENT_MIN = 2, REQ_EVENT_MAX = 2, TYPE_EVENT_MAX = 2,   /* 캐릭터 사건(타입 types · 종 특징 traits)은 두 장까지 — 첫 장만 먼저(다른 사건을 밀어내지 않게) */
    TRAIT_EVENT_MAX = 1,   /* 종 특징 사건(2026-11-30 인물 · 세계 사건)은 묶음에 한 장까지 */
    EVENT_FRAMES = ['environmental', 'full_body', 'three_quarter'], WIDE = 'environmental', WIDE_MIN = 2,
    /* 사건 컷 거리 섞기(2026-11-30 사용자 「액션이라고 해서 몸 전체가 나오는 구도만 쓰는것도 좀 심심할거 같기한게」 → 「1~3번 추천대로 해줘」) — 사건 줄마다 frames(가까이 읽히는 사건은 가슴 위 · 허리 위도,
       얼굴만으로 읽히면 얼굴 클로즈업도). 좁은 컷은 넓히지 않고 그 프레이밍을 받는 사건을 받는다 — 묶음에 가까운 사건 CLOSE_EVENT_MAX 장까지, 사건 컷이 둘 이상이면 가까운 것 하나 · 넓은 것 하나를 먼저 */
    CLOSE_EVENT_FRAMES = ['face_close', 'chest_up', 'waist_up'], CLOSE_EVENT_MAX = 1;
  /* 옷 활동 특징 사건(2026-12-01 — act_*, 표 outfit_features): 그 컷의 옷에 맞는 특징 사건이 있으면 OUTFIT_EVENT_P 로 그것부터(옷마다 특징), 계열 특징(defaults)만 있으면 FAM_EVENT_P.
     고를 컷의 차례도 맞는 특징 사건이 있는 컷을 조금 먼저(같은 필수 · 넓은 차례 안에서 한 칸). 묶음 규칙(캐릭터 사건 · 가까운 사건 한도 · 종류 안 겹침 · 필수 한도)은 그대로 */
  var OUTFIT_EVENT_P = 0.85, FAM_EVENT_P = 0.6;
  /* 사건 한 줄 · 조건 · 후보 — 공용 모듈(lib/casual-tree-v2.js, style-atelier shared)로 옮겼다(2026-11-29 「다른 공방에도 적용해줘」). 이름은 그대로 내보낸다.
     종 특징 사건(traits, 2026-11-30)은 이 공방 몫 — 공용 모듈 위에서 그 특징이 있는 종에게만(sub.traits) 거른다 */
  function traitOk(r, sub) { return !r.traits || !!(sub && (sub.traits || []).some(function (x) { return has(r.traits, x); })); }
  function isCharEvent(r) { return !!(r && (r.types || r.traits)); }
  /* 그 캐릭터가 받을 수 있는 캐릭터 사건(타입이 맞는 타입 사건 · 특징이 맞는 특징 사건 — 장소는 안 본다). 없으면 인물 사건 필수를 못 지킨다(2026-11-30 — 1,025종 모두 있다, tests/casual-events.cjs) */
  function charRows(v2, sub) {
    var ty = (sub && sub.types) || [];
    return ((v2 && v2.events) || []).filter(function (r) { return isCharEvent(r) && (!r.types || ty.some(function (x) { return has(r.types, x); })) && traitOk(r, sub); });
  }
  function charable(v2, sub) { return charRows(v2, sub).length > 0; }
  var CHAR_TRIES = 8;   /* 캐릭터 사건이 설 컷이 없으면 다른 씨앗으로 다시 짜는 횟수 */
  function eventRowOf(v2, key) { return tree2_().eventRowOf(v2, key); }
  function eventOk(t, c, r, sub) { return !!r && traitOk(r, sub) && tree2_().eventOk(t, c, r, sub); }
  function eventCands(t, c, rand, sub) { return tree2_().eventCands(t, c, rand, sub).filter(function (r) { return traitOk(r, sub); }); }
  /* 그 종의 특징(표 event_traits) — 카드 한 줄(data/card.json: shape · egg · h · w · stats · rare · genus · text · no)에서. 규칙 칸끼리는 「또는」 */
  var STAT_AT = { hp: 0, attack: 1, defense: 2, spatk: 3, spdef: 4, speed: 5 };
  function traitsOf(v2, card) {
    if (!card) return [];
    var words = String(card.genus || '') + ' ' + String(card.text || ''), st = card.stats || [], top = st.length ? Math.max.apply(null, st) : null;
    return ((v2 && v2.event_traits) || []).filter(function (x) {
      return (x.shape && has(x.shape, card.shape)) || (x.egg && (card.egg || []).some(function (e) { return has(x.egg, e); })) ||
        (x.h_max != null && card.h != null && card.h <= x.h_max) || (x.h_min != null && card.h != null && card.h >= x.h_min) ||
        (x.w_min != null && card.w != null && card.w >= x.w_min) || (x.w_max != null && card.w != null && card.w <= x.w_max) ||
        (x.top && top != null && st[STAT_AT[x.top]] === top && st.filter(function (v) { return v === top; }).length === 1) ||
        (x.rare && !!card.rare) || (x.rx && new RegExp(x.rx).test(words)) || (x.nos && has(x.nos, card.no));
    }).map(function (x) { return x.key; });
  }
  /* 필수 갈래 컷처럼 세는 컷 — 필수 셋 + 게임 코스프레(2026-11-30 「코스프레컷도 다른 필수컷처럼」 — REQ_EVENT_MAX 를 같이 쓴다) */
  function reqLikeOf(tree, c) { var GC = cosplayFam(tree); return isRequired(tree, c) || (!!GC && !!c && c.ofam === GC); }
  /* 게임 코스프레 컷의 사건(2026-11-30) — 옷을 덮거나 바꾸거나 벗기거나 망치는 사건(표 not_cosplay)과, 다른 게임 물건으로 읽힐 소품의 틀 사건(표 cosplay_event_prop_skip)은 뺀다 */
  function eventCosplayOk(t, c, r, GC) {
    if (!r || !c || !(c.cosplay || (GC && c.ofam === GC))) return true;
    if (r.not_cosplay) return false;
    var sk = t.v2.cosplay_event_prop_skip, pr = r.prop && sk ? tree2_().prop(t, r.prop) : null;
    return !(pr && new RegExp(sk, 'i').test(pr.en || ''));
  }
  function eventKind(t, c) { if (!c) return null; if (c.evkind) return c.evkind; var r = c.event ? eventRowOf(t.v2, c.event) : null; return r ? r.kind : null; }
  var evFamily = function (k) { var i = String(k || '').indexOf('.'); return i < 0 ? k : String(k).slice(0, i); };   /* 틀 사건은 틀 하나로 센다 */
  /* ══ 일상컷 반복 줄이기(2026-12-19 — 신수 · 원소 공방의 다섯 단계를 옮김. 사용자 「같은 옵션이 배정되더라도 장면이 다르게 구성되도록 생성룰을 개선」 →
     「일전에 신수, 원소공방에 일상컷 반복을 줄이는 5단계 개선안을 도시, 삼국지, 포켓몬에도 적용해줘」). 표 data/casual-variety.json(이 공방 몫 — casual-tree*.json 은
     화풍공방 공통 원본이 열쇠 단위로 합쳐지는 표라 따로 둔다)을 명령줄(tools/casual-plan.cjs)이 o.variety 로 준다 — 없거나 version 0 이면 다 꺼진다(검사 · 화면 · 옛 길은 그대로).
     판(vary — 표 version)이 적힌 새 컷에만 걸린다. 옛 계획 · 옛 기록엔 vary 가 없어 지시문이 글자까지 그대로다.
     2단계 — 비슷한 장소(similar_places — 장소 묶음이 달라도 그려 놓으면 같은 곳)는 한 묶음에 둘 없고 쓴 횟수에 식구 횟수를 더한다 · 같은 자세 꼴(similar_presets)은 한 묶음에 둘 없다 ·
             쏠림 상한(caps)은 점수 벌점(막지 않는다 — 신수에서 막기는 느렸다).
     3단계 — 보조 축(aux — 날씨 · 빛 · 깊이 · 시점 · 화면 자리 · 순간)을 되는 컷엔 늘 덜 쓴 값부터(auxize).
     4단계 — 방향형 컷(staging — 몸 방향 · 머리 · 카메라 · 시선을 묶음 안에서 다시 뽑고, 지시문은 손 · 다리 · 받침 줄 대신 MOMENT · STAGING).
     5단계 — 장소 세부 조각(place_parts — 필수 · 공간 구조 · 선택 요소). 셋 다 따로 된 난수 — 장소 · 옷 · 자세 추천 고르기의 씨앗 흐름은 그대로 */
  function varietyOf(o) { var v = o && o.variety; return v && Number(v.version) > 0 ? v : null; }
  function vSibs(VT, place) {
    var out = [], G = ((VT && VT.similar_places) || {}).groups || {};
    Object.keys(G).forEach(function (k) { var g = G[k]; if (g && has(g.places || [], place)) g.places.forEach(function (x) { if (x !== place && !has(out, x)) out.push(x); }); });
    return out;
  }
  function vSame(VT, a, b) { return !!a && !!b && a !== b && has(vSibs(VT, a), b); }
  /* 자세 꼴 열쇠 — 표 similar_presets(fields 차례, hands 는 두 손의 자리 zone 짝 — 좌우 무관, 나머지는 표의 값 묶기). 컷 칸 그대로 센다(이 공방 후보엔 추천 없는 조합도 있다) */
  function vShape(t, VT, c) {
    var R = VT && VT.similar_presets; if (!R || !c) return '';
    var zone = function (k) { if (k === 'prop') return 'prop'; var h = root.AtelierCasualTreeV2.hand(t, k); return (h && h.zone) || k || ''; };
    return (R.fields || []).map(function (f) {
      if (f === 'hands') return [zone(c.right), zone(c.left)].sort().join('/');
      var v = c[f] || '', m = R[f];
      return m && typeof m === 'object' ? (v in m ? m[v] : '*' in m ? (v ? m['*'] : '') : v) : v;
    }).join('|');
  }
  var V_BIAS = {
    stand: function (t, c) { return ((root.AtelierCasualTreeV2.posture(t, c.posture) || {}).family) === 'stand'; },
    support_none: function (t, c) { return c.support === 'none'; },
    camera_eye: function (t, c) { return c.camera === 'eye'; },
    gaze_camera: function (t, c) { return c.gaze === 'camera'; },
    head_with_body: function (t, c) { return c.head === 'with_body'; }
  };
  /* 쏠림 벌점 — 묶음(done)에서 상한에 찬 꼴마다 caps.penalty(필수 칸은 반) */
  function vCapPen(t, VT, done, x, exempt) {
    var C = (VT && VT.caps) || {}, pen = Number(C.penalty) || 0, s = 0; if (!pen) return 0;
    Object.keys(V_BIAS).forEach(function (k) { if (!Number.isFinite(C[k])) return; if (V_BIAS[k](t, x) && done.filter(function (c) { return c && V_BIAS[k](t, c); }).length >= C[k]) s += exempt ? pen / 2 : pen; });
    return s;
  }
  function vBy(list, k) { for (var i = 0; i < (list || []).length; i++) if (list[i].key === k) return list[i]; return null; }
  function pickW(list, w, ra) {
    var ws = list.map(w), tot = ws.reduce(function (a, b) { return a + b; }, 0), r = ra() * tot, i;
    if (!(tot > 0)) return list[Math.floor(ra() * list.length)];
    for (i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  /* ── 3단계 보조 축 ── 축마다 그 컷에서 되는 값(공용 모듈 aux · 날씨 조건 · moments) 가운데 덜 쓴 것: 묶음 × 4 → 그 장소 · 그 자세 꼴(장부 기록) → 공방 전체 비율 */
  var AUX_NONE = '-';
  function auxClash(VT, c, ax) {
    var L = ((VT && VT.aux) || {}).avoid || [];
    for (var i = 0; i < L.length; i++) {
      var r = L[i], ks = Object.keys(r).filter(function (k) { return k !== 'why' && k !== 'note'; });
      if (ks.length && (!ax || has(ks, ax)) && ks.every(function (k) { var l = [].concat(r[k]); return has(l, c[k] || '') || (has(l, '*') && !!c[k]); })) return r.why || ks.join(' · ');
    }
    return '';
  }
  function auxKept(t, c, ax) { return ((ax === 'weather' || ax === 'moment') && !!c.event) || (ax === 'light' && c.situ === 'sheer_light') || (ax === 'view' && !!((root.AtelierCasualTreeV2.preset(t, c.preset) || {}).view)); }
  function auxCands(t, c, ax) {
    var C2 = root.AtelierCasualTreeV2, hs = C2.placeHas(t, c.place), AMB = t.v2.ambience || {}, NT = AMB.night_times || [];
    if (ax === 'light') { var night = has(hs, 'night') || has(NT, c.time); return C2.aux(t, c, 'light').filter(function (k) { var r = vBy(t.v2.light, k) || {}; return !(night && r.day) && !(!night && c.time && r.night_only); }); }
    if (ax === 'spot' || ax === 'depth' || ax === 'view') return C2.aux(t, c, ax);
    if (ax === 'weather') {
      var wn = AMB.weather_needs_any || [], wt = AMB.weather_times || {}, dark = has(hs, 'night');
      if (has(hs, 'timed') || (wn.length && !wn.some(function (x) { return has(hs, x); }))) return [];
      return (t.v2.weather || []).map(function (r) { return r.key; }).filter(function (k) { return (c.time ? has(wt[k] || [], c.time) : !dark || has(wt[k] || [], 'night')) && !C2.weatherAwkward(t, k, c.ofam, c.item).length; });
    }
    if (ax === 'moment') return (C2.moments ? C2.moments(t, c) : []).filter(function (k) { return !c.situ || !(t.v2.moments || []).some(function (r) { return r.key === k && r.not_situ; }); });
    return [];
  }
  var MOMENT_MAX = 3;   /* 4d 와 같은 한도 — 묶음에 순간 세 장까지 */
  function auxize(t, VT, cuts, kept, base, ra) {
    var AX = ((VT && VT.aux) || {}).axes || {}, axes = Object.keys(AX), here = {}, A = {}, G = {};
    if (!axes.length) return;
    /* 장부 기록(다른 캐릭터) — 축 값 · 장소@ · 자세 꼴# 횟수 */
    base.forEach(function (e) { (e.cuts || []).forEach(function (c) { if (c.treeV !== 2) return; var sh = vShape(t, VT, c);
      axes.forEach(function (ax) { var v = c[ax] || (c.vary && AX[ax].none ? AUX_NONE : ''); if (!v) return; G[ax] = G[ax] || {}; G[ax][v] = (G[ax][v] || 0) + 1;
        A[ax + '@' + c.place + '=' + v] = (A[ax + '@' + c.place + '=' + v] || 0) + 1; if (sh) A[ax + '#' + sh + '=' + v] = (A[ax + '#' + sh + '=' + v] || 0) + 1; }); }); });
    var glob = function (ax, v) { var m = G[ax] || {}, top = Math.max.apply(null, [1].concat(Object.keys(m).map(function (k) { return m[k]; }))); return (m[v] || 0) / top; };
    var note = function (c) { axes.forEach(function (ax) { var v = c[ax] || (c.vary && AX[ax].none ? AUX_NONE : ''); if (v) { here[ax] = here[ax] || {}; here[ax][v] = (here[ax][v] || 0) + 1; } }); };
    var free = function (c) { return c.sfree || c.xfree; };
    kept.filter(function (c) { return c && !free(c); }).forEach(note);
    cuts.filter(function (c) { return !c.vary && !free(c); }).forEach(note);
    var moments = kept.concat(cuts).filter(function (c) { return c && !free(c) && c.moment && (!c.vary || auxKept(t, c, 'moment')); }).length;
    cuts.forEach(function (c) {
      if (!c.vary || free(c)) return;
      var pv = root.AtelierCasualTreeV2.preset(t, c.preset), sh = vShape(t, VT, c);
      axes.forEach(function (ax) { if (!auxKept(t, c, ax)) c[ax] = ''; });   /* 4c · 4d 가 확률로 고른 값은 비우고 다시 — 남은 값이 새 값과 부딪히지 않게 */
      axes.forEach(function (ax) {
        if (auxKept(t, c, ax)) return;
        if (ax === 'moment' && (c.event || c.ofree || c.cosplay || c.ofam === 'pokemon_costume' || moments >= MOMENT_MAX)) return;   /* 4d 와 같은 컷만 */
        if (ax === 'depth' && pv && pv.view_depth === false) return;
        var vals = auxCands(t, c, ax).concat(AX[ax].none ? [''] : []).filter(function (v) { var x = Object.assign({}, c); x[ax] = v; return !auxClash(VT, x, ax); });
        if (!vals.length) return;
        var key = function (v) { return v || AUX_NONE; }, h = here[ax] || {};
        var sc = function (v) { return 4 * (h[key(v)] || 0) + (A[ax + '@' + c.place + '=' + key(v)] || 0) + (sh ? (A[ax + '#' + sh + '=' + key(v)] || 0) : 0) + glob(ax, key(v)); };
        var lo = Math.min.apply(null, vals.map(sc)), pool = vals.filter(function (v) { return sc(v) - lo < 0.5; }), v = pool[Math.floor(ra() * pool.length)];
        c[ax] = v || '';
        if (ax === 'moment' && v) moments++;
      });
      note(c);
    });
  }
  /* ── 4단계 방향형 컷 ── 표 staging. 고정형: 사건 · 자유 설계(sfree · xfree) · 캐릭터만의 컷 · 운동 · 구도를 못박는 추천 · 자세가 상황인 상황 · 두 손 소품 동작 */
  function stageable(t, VT, c) {
    var STG = VT && VT.staging, C2 = root.AtelierCasualTreeV2;
    if (!STG || !c || !(Number(c.vary) >= (Number(STG.from) || 2)) || c.sfree || c.xfree || c.own || c.event) return false;
    var p = C2.preset(t, c.preset) || {};
    if (has(STG.fixed_acts || [], p.act) || c.sport || (STG.fixed_view && p.view)) return false;
    if (c.situ && has(STG.fixed_situ || [], c.situ)) return false;
    var u = C2.use(t, c.use); if (u && u.hands === 'both') return false;
    if (STG.fixed_rear && (t.v2.body || []).some(function (b) { return b.far && b.key === c.body; })) return false;   /* 뒤쪽 몸(뒤 3/4 · 뒷모습)은 고정형 — 손 · 다리를 맡기면 모델이 몸을 앞으로 돌린다(2026-12-19 그려 보고) */
    return true;
  }
  var TO_CAM = /\b(?:toward|towards|at|to) the (?:camera|lens)\b/i, TO_VIEW = /\b(?:toward|towards|at|to) the (?:camera|lens|viewer)\b/i;
  function stageCombos(t, VT, S, c, sub, orig) {
    var C2 = root.AtelierCasualTreeV2, STG = VT.staging, u = C2.use(t, c.use), out = [];
    var si = c.situ ? vBy(S.SITUATIONS || [], c.situ) : null, notB = (STG.not_bodies || {})[c.frame] || [], ban = ((t.v2.banned || {}).body) || [];
    var FAR = (t.v2.body || []).filter(function (b) { return b.far; }).map(function (b) { return b.key; }), LB = (t.v2.head || []).filter(function (h) { return h.look_back; }).map(function (h) { return h.key; });
    var keepDir = STG.keep_rear !== false && (has(FAR, orig.body) || has(LB, orig.head));   /* 뒷모습 · 돌아보기는 그 방향이 뜻 — 몸 · 머리 그대로, 카메라 · 시선만 */
    var p = C2.preset(t, c.preset) || {};
    /* 자세 글이 카메라 쪽으로 기우는 자세(「leaning … toward the camera」 — 다가오기 · 몸 숙이기)는 카메라 · 시선이 그 자세의 뜻 — 그대로, 뒤쪽 몸 없이(2026-12-19 지시문을 읽어 보고) */
    var camLock = TO_VIEW.test(String((C2.posture(t, c.posture) || {}).en || ''));
    (t.v2.body || []).forEach(function (bd) { var b = bd.key;
      if (keepDir && b !== orig.body) return;
      if (STG.fixed_rear && has(FAR, b)) return;   /* 방향형 컷은 뒤쪽 몸을 다시 뽑지 않는다 */
      if (camLock && has(FAR, b)) return;
      if (has(ban, b) || has(notB, b) || C2.why(t, c, 'body', b, sub)) return;
      if (has(FAR, b) && si && si.front && STG.front_situ !== false) return;
      if (b === 'side' && u && TO_CAM.test(String(u.en || ''))) return;
      (t.v2.head || []).forEach(function (hd) { var h = hd.key;
        if (keepDir && h !== orig.head) return;
        var s1 = Object.assign({}, c, { body: b, head: h });
        if (C2.why(t, s1, 'head', h, sub)) return;
        if (['right', 'left'].some(function (sd) { return s1[sd] && C2.why(t, s1, sd, s1[sd], sub); }) || (s1.legs && C2.why(t, s1, 'legs', s1.legs, sub))) return;
        (t.v2.camera || []).forEach(function (cm) { var k = cm.key;
          if ((camLock && k !== orig.camera) || C2.why(t, s1, 'camera', k, sub)) return;
          var gz = (STG.keep_pose_gaze && p.pose) || camLock ? [c.gaze || ''] : (t.v2.gaze || []).map(function (x) { return x.key; });
          gz.forEach(function (z) { var s2 = Object.assign({}, s1, { camera: k, gaze: z }); if (z && C2.why(t, s2, 'gaze', z, sub)) return; out.push({ body: b, head: h, camera: k, gaze: z }); });
        });
      });
    });
    return out;
  }
  /* 묶음 안에서 고르게 — 장부 조건(몸+머리 같은 값 LIM 장까지 · (몸+머리, 프레이밍) 짝 묶음 · 비교 대상과 안 겹침 · 새 값 한 장 이상)을 지키는 후보만, 무게는 덜 쓴 값 × 표 weights.
     표정 — 얼굴이 가려지면 비우고 새로 보이면 고른다(묶음 안 겹침 없이). 좌우(turn)는 다시 나눈다 */
  function stagize(t, VT, S, cuts, kept, ctx, ra) {
    var C2 = root.AtelierCasualTreeV2, STG = VT && VT.staging; if (!STG) return;
    var stage = cuts.filter(function (c) { return stageable(t, VT, c); }); if (!stage.length) return;
    var all = kept.concat(cuts).filter(Boolean), pending = stage.slice(), LB = (t.v2.head || []).filter(function (h) { return h.look_back; }).map(function (h) { return h.key; });
    var orOf = function (c) { return (c.body || '') + '+' + (c.head || ''); }, most = STG.most || {}, W = STG.weights || {};
    var capKeys = (STG.cap_keys || []).filter(function (k) { return V_BIAS[k] && Number.isFinite(((VT.caps || {})[k])); });
    var fresh = function (c) { return !ctx.orients[orOf(c)] || !ctx.frames[c.frame]; };
    stage.forEach(function (c) {
      pending.splice(pending.indexOf(c), 1);
      /* others — 장부 조건(몸+머리 · 짝 · 새 값)은 자유 설계 칸까지 다 센다. fixed — 고르게 뽑기 · 상한 · most 는 지시문에 몸 줄이 나가는 컷만(자유 설계 칸의 몸 칸은 맡은 쪽이 다시 짓고, 사건 컷은 사건이 몸을 정한다 — 시선 칸은 계획 뒤 eventRepose 가 비운다) */
      var others = all.filter(function (o) { return o !== c; }), fixed = others.filter(function (o) { return pending.indexOf(o) < 0 && !o.sfree && !o.xfree && !o.event; });
      var cnt = function (k, v) { return fixed.filter(function (o) { return (o[k] || '') === v; }).length; };
      var orCnt = function (or) { return others.filter(function (o) { return orOf(o) === or; }).length; };
      var pairs = others.map(function (o) { return orOf(o) + '|' + o.frame; }), shapes = others.filter(function (o) { return !o.sfree && !o.xfree; }).map(function (o) { return vShape(t, VT, o); });
      var freshElse = others.some(fresh), lookBack = fixed.some(function (o) { return has(LB, o.head); });
      var orig = { body: c.body, head: c.head, camera: c.camera, gaze: c.gaze || '' };
      var cands = stageCombos(t, VT, S, c, ctx.sub, orig).filter(function (x) {
        var or = x.body + '+' + x.head, y = Object.assign({}, c, x);
        if (orCnt(or) >= ctx.LIM || has(pairs, or + '|' + c.frame) || ctx.pairs[or + '|' + c.frame] || ctx.claimed[or]) return false;
        if (!freshElse && !fresh(y)) return false;
        if (lookBack && has(LB, x.head) && x.head !== orig.head) return false;
        if (has(shapes, vShape(t, VT, y))) return false;
        return !['body', 'camera', 'head', 'gaze'].some(function (k) { return most[k] && most[k][x[k]] != null && cnt(k, x[k]) >= most[k][x[k]]; });
      });
      var capped = capKeys.filter(function (k) { return fixed.filter(function (o) { return V_BIAS[k](t, o); }).length >= VT.caps[k]; });
      var under = cands.filter(function (x) { var y = Object.assign({}, c, x); return !capped.some(function (k) { return V_BIAS[k](t, y); }); });
      if (under.length) cands = under;
      /* 시선은 값마다 몫을 고르게 — 후보 조합 수로 나눈다(카메라 보기는 몸 · 머리 조건이 많아 조합이 적다 — 조합마다 무게를 주면 2026-12-19 첫 재기에서 아홉 값 가운데 11% 로 밀렸다) */
      var perGaze = {}; cands.forEach(function (x) { perGaze[x.gaze || ''] = (perGaze[x.gaze || ''] || 0) + 1; });
      var w = function (x) { return ['body', 'head', 'camera', 'gaze'].reduce(function (a, k) { var m = (W[k] || {})[x[k]]; return a / Math.pow(1 + cnt(k, x[k] || ''), 2) * (m == null ? 1 : m); }, 1)
        / (1 + 0.5 * (ctx.comboUse[[c.posture || '', x.body, x.camera].join('|')] || 0)) / perGaze[x.gaze || '']; };
      var got = null;
      for (var tries = 0; tries < 12 && cands.length && !got; tries++) {
        var x = pickW(cands, w, ra), next = Object.assign({}, c, x), fx = C2.repair(t, Object.assign({}, next), ctx.sub);
        if (fx && C2.ORDER.every(function (k) { return (fx[k] || '') === (next[k] || ''); })) got = x; else cands = cands.filter(function (y) { return y !== x; });
      }
      var pick1 = got || orig;
      c.body = pick1.body; c.head = pick1.head; c.camera = pick1.camera; c.gaze = pick1.gaze || '';
      c.staging = 'free';
      var bd = vBy(t.v2.body, c.body) || {}, hd = vBy(t.v2.head, c.head) || {};
      if (bd.face_hidden && !hd.look_back) c.expr = '';
      else if (!c.expr) c.expr = ctx.expr(c, all.filter(function (o) { return o !== c; }).map(function (o) { return o.expr; }).filter(Boolean)) || '';
      delete c.turn;
    });
    if (C2.spreadTurns) C2.spreadTurns(t, stage, ra, all.filter(function (c) { return stage.indexOf(c) < 0 && !c.sfree && !c.xfree; }));
    /* 시선이 화면 왼쪽 · 오른쪽이면 고개 좌우도 그쪽(다시 뽑은 시선이 추천 글과 달라져 코와 눈이 엇갈리지 않게) */
    stage.forEach(function (c) { var side = c.gaze === 'screen_left' ? 'left' : c.gaze === 'screen_right' ? 'right' : ''; if (side && c.turn && c.turn !== side && has(C2.turns(t, c), side)) c.turn = side; });
  }
  /* ── 5단계 장소 세부 조각 ── 표 place_parts.places.<장소>['*'] — from 이 지금 장소 글과 같을 때만. 필수(core) + 공간 구조 하나(layouts) + 선택 요소(details) 둘이나 셋.
     자세 · 받침 · 손 · 다리 · 소품 동작 · 추천 · 순간 · 깊이 · 시점 · 빛이 기대는 장소 특징(needs)과 컷 글에 이름이 나오는 조각은 꼭 싣는다. 덜 쓴 조각부터(묶음의 같은 곳 · 그려 놓으면 같은 곳 × 4 + 장부 기록) */
  function partWordsOf(PT) {
    var stop = PT.stop_words || [];
    return function (text) { var o = []; (String(text || '').toLowerCase().match(/[a-z][a-z-]{3,}/g) || []).forEach(function (w) { if (has(stop, w)) return; w = w.length > 4 ? w.replace(/(?:es|s)$/, '') : w; if (!has(o, w)) o.push(w); }); return o; };
  }
  function wordCount(s) { return (String(s || '').match(/[A-Za-z0-9'’-]+/g) || []).length; }
  function partsText(pp) { var d = pp.details || [], tail = d.length > 1 ? d.slice(0, -1).join(', ') + ' and ' + d[d.length - 1] : d[0] || ''; return pp.core + (pp.layout ? ', ' + pp.layout : '') + (tail ? ' — ' + tail : ''); }
  function partsOf(t, VT, place) {
    var PT = VT && VT.place_parts, p = root.AtelierCasualTreeV2.place(t, place), ws = p && PT ? (PT.places || {})[place] : null, x = ws && ws['*'];
    return x && String(x.core || '').trim() && (x.details || []).length && x.from === p.en ? x : null;
  }
  function partize(t, VT, S, cuts, kept, base, ra) {
    var PT = VT && VT.place_parts; if (!PT || !(Number(PT.from) > 0)) return;
    var C2 = root.AtelierCasualTreeV2, words = partWordsOf(PT), band = PT.len || [0.75, 1.25], nd = PT.details || [2, 3], slack = Number(PT.slack) || 0;
    var FEAT = {}; Object.keys(PT.feature_words || {}).forEach(function (k) { FEAT[k] = new RegExp('\\b(?:' + PT.feature_words[k] + ')\\b', 'i'); });
    var U = {}; base.forEach(function (e) { (e.cuts || []).forEach(function (c) { var pp = c.placeParts; if (pp) [pp.layout].concat(pp.details || []).filter(Boolean).forEach(function (x) { U[c.place + '|' + x] = (U[c.place + '|' + x] || 0) + 1; }); }); });
    var done = kept.filter(function (c) { return c && c.placeParts; });
    cuts.forEach(function (c) {
      if (!(Number(c.vary) >= Number(PT.from)) || c.sfree || c.xfree || String(c.placeText || '').trim()) return;
      delete c.placeParts;
      var pp = partsOf(t, VT, c.place); if (!pp) return;
      var layouts = (pp.layouts || []).slice(), details = pp.details.slice(), implied = pp.implied || [];
      var near = done.filter(function (o) { return o !== c && (o.place === c.place || vSame(VT, c.place, o.place)); });
      var nearText = [], nearWords = [];
      near.forEach(function (o) { nearText.push(o.placeParts.layout); (o.placeParts.details || []).forEach(function (d) { nearText.push(d); words(d).forEach(function (w) { nearWords.push(w); }); }); });
      var score = function (x) { return 4 * (has(nearText, x) ? 1 : 0) + 2 * (words(x).some(function (w) { return has(nearWords, w); }) ? 1 : 0) + (U[c.place + '|' + x] || 0); };
      var lowest = function (list) { if (!list.length) return null; var lo = Math.min.apply(null, list.map(score)), pool = list.filter(function (x) { return score(x) - lo < 0.5; }); return pool[Math.floor(ra() * pool.length)]; };
      /* 꼭 싣는 것 — 기대는 장소 특징 · 컷 글 낱말 */
      var all = [], any = [], take = function (r) { if (!r) return; (r.needs || []).forEach(function (x) { all.push(x); }); if ((r.needs_any || []).length) any.push(r.needs_any); };
      take(C2.posture(t, c.posture)); take(C2.support(t, c.support)); take(C2.leg(t, c.legs)); take(C2.preset(t, c.preset));
      ['right', 'left'].forEach(function (sd) { if (c[sd] && c[sd] !== 'prop') take(C2.hand(t, c[sd])); });
      take(C2.use(t, c.use)); take(vBy(t.v2.moments, c.moment)); take(vBy(t.v2.depth, c.depth)); take(vBy(t.v2.view, c.view)); take(vBy(t.v2.light, c.light));
      all = uniq(all).filter(function (k) { return FEAT[k]; }); any = any.map(function (a) { return a.filter(function (k) { return FEAT[k]; }); }).filter(function (a) { return a.length; });
      var ev = c.event ? eventRowOf(t.v2, c.event) : null, u = C2.use(t, c.use), pr = u && C2.prop(t, u.prop), si = c.situ ? vBy(S.SITUATIONS || [], c.situ) : null;
      var bag = words([ev && ev.en, (vBy(t.v2.moments, c.moment) || {}).en, u && u.en, pr && pr.en, si && si.en, (C2.posture(t, c.posture) || {}).en, (C2.support(t, c.support) || {}).en,
        (C2.leg(t, c.legs) || {}).en, (vBy(t.v2.gaze, c.gaze) || {}).en, (C2.hand(t, c.right) || {}).en, (C2.hand(t, c.left) || {}).en].filter(Boolean).join(' '));
      var hasF = function (x, k) { return !!x && FEAT[k].test(x); }, coreHas = function (k) { return hasF(pp.core, k) || has(implied, k); };
      var want = all.filter(function (k) { return !coreHas(k); }).map(function (k) { return [k]; }).concat(any.filter(function (a) { return !a.some(coreHas); }));
      var layout = '';
      if (layouts.length) { var fit = layouts.filter(function (x) { return want.some(function (a) { return a.some(function (k) { return hasF(x, k); }); }) || words(x).some(function (w) { return has(bag, w); }); }); layout = lowest(fit.length ? fit : layouts); }
      var echo = function (x) { var lw = words(layout); return words(x).some(function (w) { return has(lw, w); }); };
      var covered = function (a) { return a.some(function (k) { return coreHas(k) || hasF(layout, k); }); };
      var forced = [];
      want.forEach(function (a) { if (covered(a) || forced.some(function (x) { return a.some(function (k) { return hasF(x, k); }); })) return; var d = lowest(details.filter(function (x) { return a.some(function (k) { return hasF(x, k); }) && !has(forced, x) && !echo(x); })); if (d) forced.push(d); });
      details.forEach(function (x) { if (!has(forced, x) && !echo(x) && words(x).some(function (w) { return has(bag, w); })) forced.push(x); });
      var orig = wordCount(C2.place(t, c.place).en), hi = Math.max(orig * band[1], orig + slack), lo = orig * band[0];
      var lenOf = function (ds) { return wordCount(partsText({ core: pp.core, layout: layout, details: ds })); };
      var nWant = nd[Math.floor(ra() * nd.length)], chosen = forced.slice(), d;
      while (chosen.length < nWant && (d = lowest(details.filter(function (x) { return !has(chosen, x) && !echo(x); })))) chosen.push(d);
      var layNeeded = function () { return !!layout && (want.some(function (a) { return !a.some(coreHas) && a.some(function (k) { return hasF(layout, k); }); }) || words(layout).some(function (w) { return has(bag, w); })); };
      var drop = function (floor) { while (chosen.length > Math.max(floor, forced.length) && lenOf(chosen) > hi) { var fr = chosen.filter(function (x) { return !has(forced, x); }), worst = fr.reduce(function (a, x) { return score(x) >= score(a) ? x : a; }); chosen.splice(chosen.lastIndexOf(worst), 1); } };
      drop(Math.min.apply(null, nd));
      if (layout && lenOf(chosen) > hi && !layNeeded() && !(chosen.length > Math.max(1, forced.length) && ra() < 0.5)) layout = '';
      drop(1);
      if (layout && lenOf(chosen) > hi && !layNeeded()) layout = '';
      for (var i = 0; i < chosen.length && lenOf(chosen) > hi; i++) {
        if (has(forced, chosen[i])) continue;
        var alt = details.filter(function (x) { return !has(chosen, x) && !echo(x) && wordCount(x) < wordCount(chosen[i]); }).sort(function (x, y) { return wordCount(x) - wordCount(y) || score(x) - score(y); })[0];
        if (alt) chosen[i] = alt;
      }
      while (lenOf(chosen) < lo && (d = lowest(details.filter(function (x) { return !has(chosen, x) && !echo(x); })))) chosen.push(d);
      c.placeParts = Object.assign({ core: pp.core }, layout ? { layout: layout } : {}, { details: details.filter(function (x) { return has(chosen, x); }) });
      done.push(c);
    });
  }
  /* 장소 조각 글의 메아리 — 같은 이름 낱말을 두 조각이 대면 그 낱말(검사용) */
  function partsEcho(VT, pp) {
    if (!pp || !VT || !VT.place_parts) return '';
    var words = partWordsOf(VT.place_parts), seen = {}, list = [pp.core, pp.layout].concat(pp.details || []).filter(Boolean);
    for (var i = 0; i < list.length; i++) { var ws = words(list[i]); for (var j = 0; j < ws.length; j++) { if (seen[ws[j]] != null && seen[ws[j]] !== i) return ws[j]; seen[ws[j]] = i; } }
    return '';
  }
  function planV2(o) {
    var S = o.S, tree = o.tree, CT = tree_(), C2 = tree2_(), subject = o.subject || null, card = o.card, refill = !!o.refill, avoid = o.avoid || [];
    if (!tree || !o.tree2) throw new Error('casual-plan v2: tree (data/casual-tree.json) and tree2 (data/casual-tree-v2.json) are required');
    setExtra(o.tree2);
    var t = C2.make(o.tree2, tree);
    var batch = (o.batch || []).map(function (b) { return Object.assign({}, b, { cuts: normEntries(tree, [b])[0].cuts }); });
    var kept = (o.kept || []).map(function (c) { return pathOf(tree, c); });
    var rand = rng(o.seed != null ? o.seed : card), names = [card].concat(batch.map(function (b) { return b.card; }));
    var all = normEntries(tree, (o.entries || []).filter(function (e) { return e && e.cuts; }));
    var base = all.filter(function (e) { return !has(names, e.card); });
    var reserved = base.filter(function (e) { return e.status === 'reserved'; });
    var others = batch.map(function (b) { return { card: b.card, cuts: b.cuts }; });
    var fixed = normEntries(tree, (o.fixed || []).filter(function (f) { return f.card !== card; }).map(function (f) { return { card: f.card, cuts: f.cuts }; }));
    var cmp = base.slice(-CMP_WINDOW).concat(reserved.slice(-CMP_RESERVED).filter(function (e) { return base.slice(-CMP_WINDOW).indexOf(e) < 0; }), others, fixed);
    var exw = base.slice(-EX_WINDOW).concat(reserved.filter(function (e) { return base.slice(-EX_WINDOW).indexOf(e) < 0; }), others, fixed);
    var hist = base.concat(others);
    var usedPath = {}, pairs = {}, orients = {}, frames = {}, gar = {};
    exw.forEach(function (e) { e.cuts.forEach(function (c) { usedPath[pathKey(c)] = 1; }); });
    cmp.forEach(function (e) { e.cuts.forEach(function (c) { pairs[c.orient + '|' + c.frame] = 1; }); });
    /* 새 값(방향 · 프레이밍 · 옷 종류) — 일곱 장이면 바로 앞 캐릭터(+ 배치)와만 견준다. 셋과 견주면 스물한 컷이 값을 거의 다 써서 못 맞춘다 */
    freshWindow(cutCount(o), base, cmp, others, fixed).forEach(function (e) { e.cuts.forEach(function (c) { orients[c.orient] = 1; frames[c.frame] = 1; (c.garments || []).forEach(function (g) { gar[g] = 1; }); }); });
    var claimed = { garment: {}, orient: {}, frame: {} };
    batch.forEach(function (b) { var k; for (k in claimed) ((b.claims || {})[k] || []).forEach(function (v) { claimed[k][v] = 1; }); });
    var avoided = function (cut, field, value) { return avoid.some(function (a) { return (a.cut == null || a.cut === cut) && a.field === field && a.value === value; }); };
    var keptNo = kept.map(function (c) { return c.cut; }), N = cutCount(o), LIM = repeatLimit(N), FLIM = frameLimit(N);
    var slots = nums(N).filter(function (n) { return !has(keptNo, n); });
    var why = { tree: 2, count: N }, RF = N <= LEGACY_CUTS ? reqFamsLegacy(tree) : reqFams(tree);
    /* 일상컷 반복 줄이기(2026-12-19) — 표가 있고 다시 채우기가 아닌 새 묶음만(판 VARY). 다시 채우기는 등록된 묶음의 규칙 그대로 */
    var VT = refill ? null : varietyOf(o), VARY = VT ? Number(VT.version) : 0;

    /* 1. 필수 갈래 자리 — plan 과 같다 */
    var rq = requiredSlots(N, tree, { kept: kept, slots: slots, refill: refill, hist: hist, base: base, rand: rand }), reqSlots = rq.slots;
    why.required = rq.why;
    var COS = costumeFam(tree), cosSlot = costumeSlot(tree, kept, slots, reqSlots, refill, rand);
    why.costume = cosSlot;
    var GC = cosplayFam(tree), gcSlot = cosplaySlot(tree, o, kept, slots, reqSlots, cosSlot, refill, rand), gcPick = null;   /* 게임 · 캐릭터 · 재단은 장소를 고를 때(그 재단이 설 장소가 남은 것만 — 2026-12-01) */
    var gcMode = !!gcSlot || (!!GC && kept.some(function (c) { return c.ofam === GC; })), GC_NF = (tree.cosplay_required || {}).not_frames || [];
    why.cosplay = null;

    /* 2. 장소 · 시대 · 의상 계열 — 버전2 는 의상을 장소가 거르지 않는다(시대만). 세 장은 다른 묶음, 한 장은 덜 쓴 묶음, 장소는 최근에 덜 쓴 것 */
    var places = C2.allPlaces(t).filter(function (p) { return t.v2.places[p.key]; }).map(function (p) {
      return { key: p.key, group: p.group, eras: (p.eras || []).filter(function (e) { return !C2.why(t, { era: e }, 'place', p.key, subject); }) };
    }).filter(function (p) { return p.eras.length; });
    var groupUse = freshFill(recency(base.slice(-GROUP_WINDOW).concat(others), function (c) { return groupOf(tree, c); }), freshGroups(tree));
    var famUse = freshFill(recency(base.slice(-EX_WINDOW).concat(others), function (c) { return c.ofam; }), freshFams(tree));   /* 새 갈래(옷이 다 start_median — 2026-11-29 스트리트 · 오피스 …)는 쓴 갈래의 가운데 값에서 */
    var eraUse = recency(base.slice(-EX_WINDOW).concat(others), function (c) { return c.legacy ? null : c.era; });
    var placeUse = freshFill(recency(base, function (c) { return c.place; }), freshPlaces(tree));
    var low = lowGroups(tree, base.slice(-GROUP_WINDOW).concat(others));
    var cuts = {}, takenGroups = kept.map(function (c) { return (C2.place(t, c.place) || {}).group; }), takenFams = kept.map(function (c) { return c.ofam; }), takenEras = kept.map(function (c) { return c.era; });
    var awkUsed = kept.some(function (c) { return C2.awkward(t, c.ofam, c.place).length; });
    var eraScore = function (e) { return ((eraUse[e] || 0) + 1 + 2 * takenEras.filter(function (x) { return x === e; }).length) / (ERA_WEIGHT[e] || 1); };
    var famsAt = function (p, era, req) { var e = CT.era(tree, era); return (e ? e.outfits : []).filter(function (f) { return (req ? f === req : !has(RF, f) && f !== COS && f !== GC) && !avoided(0, 'ofam', f) && !(f === COS && C2.awkward(t, f, p.key).length) && !C2.why(t, { era: era, place: p.key }, 'ofam', f); }); };   /* 의상 계열이 설 수 있는 장소 종류(표 outfit_rules, 2026-11-13) */
    function placeOptions(n, g, req) {
      return places.filter(function (p) {
        if (g && p.group !== g) return false;
        if (has(takenGroups, p.group) || avoided(n, 'place', p.key) || avoided(n, 'group', p.group)) return false;
        if (VT && takenPlaces().some(function (q) { return vSame(VT, p.key, q); })) return false;   /* 그려 놓으면 같은 곳(표 similar_places)은 한 묶음에 하나 — 2026-12-19 */
        return p.eras.some(function (e) { return !avoided(n, 'era', e) && famsAt(p, e, req).some(function (f) { return !avoided(n, 'ofam', f); }); });
      });
    }
    /* 최근 10명이 그 장소에서 이미 쓴 짓 수 — 짓이 몇 개뿐인 곳(회전목마 · 탈것)이 다 차면 그 장소의 후보가 비교 대상과 겹치는 짝 하나만 남아 장부 검사에 걸렸다(2026-11-27) */
    var pathsAt = {}; Object.keys(usedPath).forEach(function (k) { var pl = k.split('/')[0]; pathsAt[pl] = (pathsAt[pl] || 0) + 1; });
    var placeScore = function (p) { return (placeUse[p.key] || 0) + 0.3 * crowd(o.look, 'group:' + p.group) + 1.5 * (pathsAt[p.key] || 0) +
      (VT ? 0.5 * vSibs(VT, p.key).reduce(function (a, q) { return a + (placeUse[q] || 0); }, 0) : 0); };   /* 그려 놓으면 같은 곳의 쓴 횟수도 반만(2026-12-19) */
    function takenPlaces() { return kept.map(function (c) { return c.place; }).concat(Object.keys(cuts).map(function (k) { return cuts[k].place; })).filter(Boolean); }
    /* 일곱 장 — 자유 컷은 이 캐릭터가 아직 안 쓴 의상 계열을 고를 수 있는 장소에서(2026-11-07) */
    var newFamP = function (n, p) { return p.eras.some(function (e) { return !avoided(n, 'era', e) && famsAt(p, e).some(function (f) { return !has(takenFams, f) && !avoided(n, 'ofam', f); }); }); };
    function choose(n, p, req) {
      var eras = p.eras.filter(function (e) { return !avoided(n, 'era', e) && famsAt(p, e, req).length; });
      var era = pick(eras, eraScore, rand);
      var fams = famsAt(p, era, req).filter(function (f) { return !avoided(n, 'ofam', f); });
      var calm = fams.filter(function (f) { return !C2.awkward(t, f, p.key).length; });
      if (awkUsed || calm.length) fams = calm.length ? calm : fams;
      var f = req || pick(fams, function (k) { return (famUse[k] || 0) + famRepeat(takenFams, k, N); }, rand);
      if (C2.awkward(t, f, p.key).length) awkUsed = true;
      return { cut: n, treeV: 2, era: era, place: p.key, ofam: f };
    }
    /* 운동 컷 — 그 운동 옷만 여는 자세(act_*)가 열리는 곳 · 옷(표 outfit_features.venue 는 그런 곳에서만 입는다) */
    var SPORT_FAM = 'active', POSTS = {}; (t.v2.postures || []).forEach(function (q) { POSTS[q.key] = q; });
    var sportAct = function (key) { var pr = C2.preset(t, key); return !!(pr && pr.act === 'sport' && /^act_/.test((POSTS[pr.posture] || {}).outfit || '')); };
    var SPORT_KEYS = (t.v2.presets || []).filter(function (pr) { return sportAct(pr.key); }).map(function (pr) { return pr.key; });
    var VENUE_ITEMS = (t.v2.outfit_features || {}).venue || [], venueMemo = {};
    var venueItems = function (place, era) { var k = place + '|' + era; if (!venueMemo[k]) venueMemo[k] = (CT.items(tree, SPORT_FAM, '') || []).map(function (it) { return it.key; }).filter(function (key) { var sc = { treeV: 2, era: era, place: place, ofam: SPORT_FAM, item: key, prop: '' }; return SPORT_KEYS.some(function (pk) { return C2.presetOk(t, sc, pk, subject); }); }); return venueMemo[k]; };
    var sportR = rng(String(o.seed || '') + '|' + card + '|sport'), wantSport = !refill && !kept.some(function (c) { return c.sport; }) && sportR() < SPORT_RATE;
    reqSlots.forEach(function (n) {
      var fam = pick(RF.filter(function (f) { return !has(takenFams, f) && !avoided(n, 'ofam', f) && placeOptions(n, '', f).length; }), function (f) { return famUse[f] || 0; }, rand);
      var p = fam && pick(placeOptions(n, '', fam), placeScore, rand);
      if (!p) throw new Error('casual-plan v2: no place for a required outfit family (' + card + ' cut ' + n + ')');
      cuts[n] = choose(n, p, fam); takenGroups.push(p.group); takenFams.push(fam); takenEras.push(cuts[n].era);
    });
    if (gcSlot) {   /* 게임 코스프레 — 그 재단이 설 수 있는 장소(표 cosplay_required) */
      gcPick = cosplayChoose(o, gcSlot, rand, card, function (k) { return placeOptions(gcSlot, '', GC).some(function (p) { return cosplayPlaceOk(tree, k, p.key); }); });
      why.cosplay = Object.assign({ cut: gcSlot }, gcPick, { cutKey: gcPick.cut });
      var gc2 = placeOptions(gcSlot, '', GC).filter(function (p) { return cosplayPlaceOk(tree, gcPick.cut, p.key); });
      var gl2 = gc2.filter(function (p) { return !cosSlot || placeOptions(cosSlot, '', COS).some(function (q) { return q.group !== p.group; }); });   /* 포켓몬 코스튬이 설 묶음을 남긴다 */
      var gp2 = pick(gl2.length ? gl2 : gc2, placeScore, rand);
      if (!gp2) throw new Error('casual-plan v2: no place for the game cosplay outfit family (' + card + ' cut ' + gcSlot + ')');
      cuts[gcSlot] = choose(gcSlot, gp2, GC); cuts[gcSlot].item = gcm_().itemOf(o.cosplay.list, gcPick); cuts[gcSlot].cosplay = cosplayAgainAt(tree, o, gcPick, gp2.key, rand);
      takenGroups.push(gp2.group); takenFams.push(GC); takenEras.push(cuts[gcSlot].era);
    }
    if (cosSlot) {
      var cp = pick(placeOptions(cosSlot, '', COS), placeScore, rand);
      if (!cp) throw new Error('casual-plan v2: no place for the costume outfit family (' + card + ' cut ' + cosSlot + ')');
      cuts[cosSlot] = choose(cosSlot, cp, COS); takenGroups.push(cp.group); takenFams.push(COS); takenEras.push(cuts[cosSlot].era);
    }
    var freeSl = slots.filter(function (n) { return !has(reqSlots, n) && n !== cosSlot && n !== gcSlot; }), sportN = wantSport && freeSl.length > 2 ? freeSl[freeSl.length - 1] : null;
    freeSl.forEach(function (n, i) {
      if (n === sportN) {   /* 운동 컷 — 운동 자세가 열리는 곳(도장 · 검도장 · 레슬링장 · 체조장 · 벨로드롬 · 헬스장 …)과 운동복 */
        var spp = pick(placeOptions(n, '', SPORT_FAM).filter(function (p) { return p.eras.some(function (e) { return famsAt(p, e, SPORT_FAM).length && venueItems(p.key, e).length; }); }), placeScore, rand);
        if (spp) { cuts[n] = choose(n, spp, SPORT_FAM); cuts[n].sport = true; takenGroups.push(spp.group); takenFams.push(SPORT_FAM); takenEras.push(cuts[n].era); return; }
      }
      var pool = uniq(places.map(function (p) { return p.group; })).filter(function (g) { return !has(takenGroups, g) && !avoided(n, 'group', g) && placeOptions(n, g).length; });
      if (N > LEGACY_CUTS) { var nf = pool.filter(function (g) { return placeOptions(n, g).some(function (p) { return newFamP(n, p); }); }); if (nf.length) pool = nf; }
      if (i === 0 && !refill) { var lowPool = pool.filter(function (k) { return has(low, k); }); if (lowPool.length) pool = lowPool; }
      /* 새 묶음 몫(2026-11-24 사용자 「포켓몬만 좀 더 자주 나오게 해줘」) — 장소가 다 새것인 묶음(놀이공원 · 탈 것 · 보드 · 하늘 …)은 가운데 값에서 시작해 240컷에 0번 나왔다.
         둘째 자유 칸은 FRESH_RATE 확률로 새 묶음에서만 고른다 — 한 묶음에 많아야 한 장이라 몰리지 않는다 */
      if (i === 1 && !refill) { var freshPool = pool.filter(function (k) { return has(freshGroups(tree), k); }); if (freshPool.length && rand() < FRESH_RATE) pool = freshPool; }
      var g = pick(pool, function (k) { return (groupUse[k] || 0) + 0.3 * crowd(o.look, 'group:' + k); }, rand);
      var gp = g ? placeOptions(n, g) : [];
      if (N > LEGACY_CUTS) { var np = gp.filter(function (p) { return newFamP(n, p); }); if (np.length) gp = np; }
      var p = pick(gp, placeScore, rand);
      if (!p) throw new Error('casual-plan v2: no place left (' + card + ' cut ' + n + ')');
      cuts[n] = choose(n, p); takenGroups.push(p.group); takenFams.push(cuts[n].ofam); takenEras.push(cuts[n].era);
    });
    why.low = low;

    /* 3. 옷 — plan 과 같은 규칙(하는 일 전용 옷은 버전2 에선 안 고른다 — 하는 일이 없다) */
    var garUse = recency(cmp.concat(base.slice(-EX_WINDOW)), function (c) { return c.garments || []; });
    var clsUse = recency(cmp.concat(base.slice(-EX_WINDOW)), function (c) { var it = c.item ? CT.item(tree, c.ofam, c.item) : null; return it && it.cls ? [c.ofam + ':' + it.cls] : []; });   /* 실루엣 갈래(2026-11-23) — 최근 캐릭터들이 쓴 수영복 · 란제리 갈래 */
    var keptGar = [];
    kept.forEach(function (c) { keptGar = keptGar.concat(c.garments || []); });
    var covered = keptGar.some(function (g) { return has(COVERING, g); }), special = {};
    tree.activities.forEach(function (a) { (a.prefer || []).forEach(function (k) { special[k] = 1; }); });
    var newGar = keptGar.some(function (g) { return !gar[g]; });
    /* 이 캐릭터가 이미 입힌 옷 종류 — 일곱 장이면 같은 옷(셔츠 + 반바지 …)이 여러 번 나왔다(2026-11-07 뮤츠 시험) */
    var charGar = keptGar.slice();
    var gOrder = gcSlot ? [gcSlot].concat(slots.filter(function (n) { return n !== gcSlot; })) : slots;   /* 게임 코스프레 컷은 재단이 옷을 정한다 — 먼저 */
    gOrder.forEach(function (n, i) {
      var c = cuts[n], last = i === gOrder.length - 1;
      if (n === gcSlot) { var gs = uniq(garmentsOf((CT.item(tree, c.ofam, c.item) || {}).en || '')).sort(); if (gs.some(function (g) { return has(COVERING, g); })) covered = true; if (gs.some(function (g) { return !gar[g]; })) newGar = true; c.garments = gs; charGar = charGar.concat(gs); return; }
      var score = function (g) { return (garUse[g] || 0) + (gar[g] ? 1.5 : 0) + 3 * count(charGar, g) + 0.3 * crowd(o.look, 'garment:' + g) - (last && !newGar && !gar[g] ? 10 : 0); };
      var items = CT.items(tree, c.ofam, '').filter(function (it) {
        var g = garmentsOf(it.en);
        return !avoided(n, 'item', it.key) && !special[it.key] && !(C2.winterItem(t, c.ofam, it.key) && C2.hotPlace(t, c.place)) && (!has(VENUE_ITEMS, it.key) || has(venueItems(c.place, c.era), it.key)) && g.length && !g.some(function (x) { return claimed.garment[x] || (covered && has(COVERING, x)); });
      });
      if (c.sport) { var si = items.filter(function (x) { return has(venueItems(c.place, c.era), x.key); }); if (si.length) items = si; else c.sport = false; }   /* 운동 컷 — 그 곳의 운동 자세를 여는 옷 */
      var it = pick(items, function (x) { var g = garmentsOf(x.en); return g.reduce(function (tt, y) { return tt + score(y); }, 0) / g.length + (x.cls ? 2 * (clsUse[c.ofam + ':' + x.cls] || 0) : 0); }, rand), set;   /* 덜 쓴 실루엣 갈래 먼저(2026-11-23) */
      if (it) { c.item = it.key; set = garmentsOf(it.en); }
      else {
        c.item = '';
        var pal = (PALETTE[c.ofam] || PALETTE['*']).filter(function (g) { return !(covered && has(COVERING, g)) && !claimed.garment[g]; });
        var one = pick(pal.filter(function (g) { return has(ONE_PIECE, g) || has(['uniform', 'apron'], g); }), score, rand);
        var top = pick(pal.filter(function (g) { return has(TOPS, g); }), score, rand), bot = pick(pal.filter(function (g) { return has(BOTTOMS, g); }), score, rand);
        var A1 = one ? [one] : null, B1 = top && bot ? [top, bot] : null;
        set = !A1 ? B1 : !B1 ? A1 : (score(A1[0]) <= (score(B1[0]) + score(B1[1])) / 2 ? A1 : B1);
        if (!set) set = [pal[0] || 'dress'];
      }
      set = uniq(set).sort();
      if (set.some(function (g) { return has(COVERING, g); })) covered = true;
      if (set.some(function (g) { return !gar[g]; })) newGar = true;
      c.garments = set; charGar = charGar.concat(set);
    });

    chooseColors(S, tree, slots, cuts, kept, base.slice(-EX_WINDOW).concat(others), subject, avoided, rand, o.look);

    /* 4. 몸 쪽 — 그 장소 · 시대 · 의상에서 쓸 수 있는 자세 추천 + 칸마다 뽑은 장면 몇 개 가운데,
          세 장 서로 다른 프레이밍 · 몸 방향+머리 방향 · 추천, (몸+머리, 프레이밍) 짝은 비교 대상과 겹치지 않게, 한 장은 새 값, 장소/짓은 10명 안에서 안 겹치게 */
    var exprs = concrete(S.EXPRESSION_OPTIONS);
    var use = function (f) { return recency(base.slice(-EX_WINDOW).concat(others), function (c) { return c[f]; }); };
    var U = { expr: use('expr'), orient: use('orient'), frame: use('frame'), pose: use('pose'), use: use('use') };
    /* 소품 단위로도 센다 — 동작만 세면 잔 · 컵 동작 넷이 돌아가며 나왔다(사용자 2026-10-30 「기본 소품이 컵 밖에 없다」). 마실 것 넷은 한 무리, 한 캐릭터에 한 장까지 */
    var propOf = function (c) { var u = c && c.use && C2.use(t, c.use); return u ? u.prop : null; };
    var isDrink = function (c) { return has(DRINKS, propOf(c)); };
    var Uprop = recency(base.slice(-EX_WINDOW).concat(others), propOf);
    var drinkUse = DRINKS.reduce(function (a, d) { return a + (Uprop[d] || 0); }, 0);
    var pairUse = recency(base, function (c) { return c.orient + '|' + c.frame; });
    /* 자세 · 몸 방향 · 카메라 높이 짝(2026-11-18 사용자 C) — 셋을 따로 세면 고르게 퍼져도 「서서 · 정면 · 눈높이」 짝이 몰렸다(서기 34% · 정면 쪽 63% · 눈높이 48%).
       짝의 최근 횟수만큼 덜고, 그 짝은 더 — 같은 묶음에 벌써 있으면 크게 */
    var comboOf = function (c) { return [c.posture || '', c.body || '', c.camera || ''].join('|'); };
    var sfe = function (c) { return c.posture === 'stand' && (c.body === 'front' || c.body === 'front_3q') && c.camera === 'eye'; };
    var comboUse = recency(base.slice(-EX_WINDOW).concat(others), function (c) { return c.posture ? comboOf(c) : null; });
    var taken = { expr: kept.map(function (c) { return c.expr; }).filter(Boolean), orient: kept.map(function (c) { return c.orient; }), frame: kept.map(function (c) { return c.frame; }), pose: kept.map(function (c) { return c.pose; }).filter(Boolean),
      pair: kept.map(function (c) { return c.orient + '|' + c.frame; }) };
    var freshDone = kept.some(function (c) { return !orients[c.orient] || !frames[c.frame]; });
    /* 게임 코스프레 구성의 상황 한 장(2026-11-16 「늘 1장은 나오게」) — 일반 컷이 적어 얼굴 클로즈업만 남는 일이 잦았다: 옷이 상황에 맞는 일반 컷 하나를 미리 골라 그 컷엔 클로즈업을 안 준다 */
    var SITU_NF = S.SITU_NOT_FRAMES || ['face_close'], situSlot = null;
    /* 어른 캐릭터의 코스프레 컷도 상황 노출을 받는다(2026-12-01 「성인케릭터는 더 풀어줘」 — 보통 장면 컷처럼, 묶음에 한 장 그대로). 수위 낮춤 캐릭터는 안 받는다 */
    var gcSitu = !!gcSlot && !cosModest(o, cuts[gcSlot]);
    if (gcMode && !kept.some(function (c) { return c.situ; })) {
      var sitPool = slots.filter(function (m) { return !has(reqSlots, m) && m !== cosSlot && (m !== gcSlot || gcSitu) && situsFor(S, situText(tree, cuts[m])).length; });
      if (sitPool.length) situSlot = sitPool[Math.floor(rand() * sitPool.length)];
    }
    slots.forEach(function (n, i) {
      var c = cuts[n], sc0 = { treeV: 2, era: c.era, place: c.place, ofam: c.ofam, item: c.item };
      var mustFresh = !refill && !freshDone && i === slots.length - 1;
      var cands = [];
      C2.presets(t, sc0, subject).forEach(function (p) { cands.push(C2.repair(t, C2.applyPreset(t, sc0, p.key), subject, function (l) { return l[Math.floor(rand() * l.length)]; })); });
      /* 추천이 적은 장소(회전목마 · 탈것 — 짓이 몇 개뿐)는 막 뽑은 장면을 더 — 최근 10명 · 비교 대상과 안 겹치는 (몸+머리, 프레이밍) 짝이 모자라 짝을 풀었다가 장부 검사에 걸렸다(2026-11-27) */
      for (var k = 0, kn = Math.max(8, 24 - cands.length); k < kn; k++) {
        var rc = C2.random(t, sc0, subject, rand, ['era', 'place', 'ofam', 'item'], { preset: false });
        /* 손 칸을 둘 다 비운 후보는 「자연스럽게」 로 채운다(2026-11-13 — 기록 1,891장 중 719장이 손 줄 없이 나갔다. 빈 채면 모델이 고르고 자세 · 소품 글과 부딪혔다) */
        if (!rc.right && !rc.left) rc = C2.repair(t, Object.assign({}, rc, { right: 'natural', left: 'natural' }), subject);
        cands.push(rc);
      }
      /* 넓은 컷 보장(2026-11-29 사용자 「5가지 다 넣어도 좋을 거 같은 아이디어네」 — 장소가 주인공인 컷): 열 장이면 환경 컷(environmental)이 두 장은 되게.
         아직 모자라면 그 프레이밍으로 잠근 후보를 더 넣고(추천 · 임의 조합엔 드물다), 점수에서 앞세우고, 남은 자리 수만큼만 남으면 그 프레이밍만 받는다(막히면 2단계에서 푼다) */
      var wideHave = count(taken.frame, WIDE), wideWant = !refill && N >= TEN_CUTS && wideHave < WIDE_MIN && n !== gcSlot && n !== cosSlot;   /* 코스튬 · 게임 코스프레 컷엔 안 준다 — 환경 컷은 사건 컷(4e) 몫으로 남긴다 */
      if (wideWant) for (var wk = 0; wk < 6; wk++) {
        var wc = C2.random(t, Object.assign({}, sc0, { frame: WIDE }), subject, rand, ['era', 'place', 'ofam', 'item', 'frame'], { preset: false });
        if (wc.frame !== WIDE) continue;
        if (!wc.right && !wc.left) wc = C2.repair(t, Object.assign({}, wc, { right: 'natural', left: 'natural' }), subject);
        if (wc.frame === WIDE) cands.push(wc);
      }
      var wideMust = wideWant && (slots.length - i) <= (WIDE_MIN - wideHave);
      /* 소품을 쓰는 손이면 소품 동작 — 덜 쓴 것(역할 동작 · 동료 동작 포함) */
      cands = cands.map(function (x) {
        if (!C2.propSides(x)) return x;
        var us = C2.choices(t, x, 'use', subject).filter(function (u) { return !avoided(n, 'use', u); });
        var drinkTaken = kept.concat(slots.slice(0, i).map(function (m) { return cuts[m]; })).some(isDrink);
        var u = pick(us, function (k2) { var pp = C2.use(t, k2).prop, dr = has(DRINKS, pp);
          var uu = C2.use(t, k2);
          return (U.use[k2] || 0) + 0.7 * (Uprop[pp] || 0) + (dr ? 0.7 * drinkUse + (drinkTaken ? 5 : 0) : 0) - (uu.role ? 0.6 : 0) -
            (uu.stage ? 0.3 : uu.kind === 'hold' ? -0.3 : 0); }, rand);   /* 행동 단계(2026-11-18) — 준비 · 하는 중 · 마무리 동작은 먼저, 그냥 들고 있기는 뒤로 */
        return u ? C2.set(t, x, 'use', u, subject) : x;
      }).map(function (x) { return pathOf(tree, x); });
      var prevV = VT ? kept.concat(slots.slice(0, i).map(function (m) { return cuts[m]; })) : [], shapesV = prevV.map(function (y) { return vShape(t, VT, y); }).filter(Boolean);
      var ok = function (x, step) {
        if (VT && step < 2 && has(shapesV, vShape(t, VT, x))) return false;   /* 같은 자세 꼴(표 similar_presets)은 한 묶음에 하나 — 2026-12-19, 막히면 셋째 걸음부터 푼다 */
        if (!x.frame || count(taken.frame, x.frame) >= FLIM || avoided(n, 'frame', x.frame) || (step < 2 && claimed.frame[x.frame])) return false;
        if (step < 2 && wideMust && x.frame !== WIDE) return false;
        if (n === gcSlot && has(GC_NF, x.frame)) return false;   /* 게임 코스프레 컷엔 얼굴 클로즈업 안 씀(코스튬이 안 보인다 — 표 cosplay_required.not_frames) */
        if (n === situSlot && has(SITU_NF, x.frame)) return false;   /* 상황을 얹을 일반 컷 — 클로즈업이면 상황이 안 보인다 */
        if (gcMode && has(SITU_NF, x.frame) && SITU_NF.some(function (f) { return count(taken.frame, f) >= 1; })) return false;   /* 게임 코스프레 구성은 일반 컷이 적어(상황 · 옷 자유 둘 · 갈래 자유가 다 클로즈업 아닌 컷) 얼굴 클로즈업은 한 장까지 */
        if (count(taken.orient, x.orient) >= LIM || has(taken.pair, x.orient + '|' + x.frame) || avoided(n, 'body', x.body) || avoided(n, 'posture', x.posture) || (step < 2 && claimed.orient[x.orient])) return false;
        if (x.pose && has(taken.pose, x.pose)) return false;
        if (C2.presetOnce && C2.presetOnce(t, x.preset) && kept.concat(slots.slice(0, i).map(function (m) { return cuts[m]; })).some(function (c) { return c && C2.presetOnce(t, c.preset); })) return false;
        /* 한 캐릭터 한 장까지(표 once_groups, 2026-11-25 — 몸짓 · 가슴 사이 물건 · 빵 물기 · 게임 · 운동 경기 · 수영 · 공기매트 · 워터파크 · 요가 · 조깅 · 놀이터 · 모래성) */
        if (onceOf(t, x).some(function (g) { return kept.concat(slots.slice(0, i).map(function (m) { return cuts[m]; })).some(function (c) { return onceOf(t, c).indexOf(g) >= 0; }); })) return false;
        /* 놀이터(장소 특징 k_kids) — 목선이 열린 옷(cleavage)은 안 쓴다 */
        if (has(C2.placeHas(t, x.place), 'k_kids') && has(C2.features(t, x.ofam, x.item), 'cleavage')) return false;   /* 두 손 모으기 · 무릎 꿇기 · 쉿은 한 캐릭터 한 장까지(표 preset_once, 2026-11-23) */
        if (usedPath[pathKey(x)] || avoided(n, 'use', x.use)) return false;
        if (step < 3 && isDrink(x) && kept.concat(slots.slice(0, i).map(function (m) { return cuts[m]; })).some(isDrink)) return false;
        if (step < 3 && pairs[x.orient + '|' + x.frame]) return false;
        if (step < 1 && mustFresh && orients[x.orient] && frames[x.frame]) return false;
        return true;
      };
      var pool = [], step, spC = c.sport ? cands.filter(function (x) { return sportAct(x.preset); }) : [];
      if (spC.length) for (step = 0; step < 4 && !pool.length; step++) pool = spC.filter(function (x) { return ok(x, step); });   /* 운동 컷 — 그 운동 추천 먼저 */
      if (!pool.length) for (step = 0; step < 4 && !pool.length; step++) pool = cands.filter(function (x) { return ok(x, step); });
      if (step > 1) (why.relaxed = why.relaxed || []).push({ cut: n, step: step - 1 });
      /* 구도 몫(2026-12-15 사용자 구도 제안 — 하반신이 보이는 구도 75%): 공용 frameAlloc 의 몫을 넘는 구도는 크게 뒤로, 모자란 구도는 앞으로 */
      var FQ = C2.frameAlloc ? C2.frameAlloc(t, N, function () { return 0.6; }) : null, fqScore = function (f) { if (!FQ) return 0; var have = count(taken.frame, f), want = FQ[f] || (f === 'face_close' ? (FQ.chest_up || 0) : 0); return have >= want ? 3 * (have - want + 1) : -1; };
      var best = pick(pool, function (x) { return (U.orient[x.orient] || 0) + (U.frame[x.frame] || 0) + 2 * (count(taken.orient, x.orient) + count(taken.frame, x.frame)) + 0.5 * (pairUse[x.orient + '|' + x.frame] || 0) + (U.pose[x.pose] || 0) + (U.use[x.use] || 0) +
        0.5 * crowd(o.look, 'path:' + pathKey(x)) + 0.3 * crowd(o.look, 'pair:' + x.orient + '|' + x.frame) - (!orients[x.orient] || !frames[x.frame] ? 0.5 : 0) +
        ((C2.preset(t, x.preset) || {}).pose ? 0.8 : 0) + 0.8 * (comboUse[comboOf(x)] || 0) - ((C2.use(t, x.use) || {}).role ? 2.5 : 0) +   /* 직업 현장 역할 동작은 앞으로(2026-11-18 — 추천 · 단계 동작이 늘어 밀렸다 · 2026-11-26 추천 스물셋이 더 늘어 1.5 → 2.5) */
        (sfe(x) ? 1.5 + 2.5 * kept.concat(slots.slice(0, i).map(function (m) { return cuts[m]; })).filter(sfe).length : 0) + (x.posture === 'stand' ? 0.6 : 0) + (x.camera === 'eye' ? 0.3 : 0) + (C2.presetBias ? C2.presetBias(t, x.preset) : 0) - (wideWant && x.frame === WIDE ? 1 : 0) + fqScore(x.frame) +
        (VT ? vCapPen(t, VT, prevV, x, has(reqSlots, n) || n === cosSlot || n === gcSlot) : 0); }, rand);   /* 쏠림 상한(표 caps, 2026-12-19) — 막지 않고 벌점 */   /* 자세 추천 넓이(2026-11-23 공용 모듈 presetBias) — 어디서나 되는 추천은 뒤로, 드문 곳에서만 되는 추천은 앞으로 */   /* 카메라용 몸짓 추천(표의 pose — 쉿 · 브이 · 엄지 척 · 손 흔들기 …)은 뒤로(2026-11-13) */
      if (!best) throw new Error('casual-plan v2: no body / framing for ' + card + ' cut ' + n + ' (' + c.place + ')');
      V2_FIELDS.forEach(function (f) { if (f !== 'expr' && f !== 'ocolor' && f !== 'shade' && f !== 'expose' && f !== 'situ' && f !== 'ofree' && f !== 'sfree' && f !== 'xfree' && f !== 'cosplay' && f !== 'aspect' && f !== 'event' && f !== 'evkind' && f !== 'often' && f !== 'temper' && f !== 'reaction') c[f] = best[f] || ''; });   /* 옷 색은 3b 에서(구체 색은 3c — 끝에), 상황은 4b 에서 */
      /* 표정 — 얼굴이 보이면 의상 계열에 어울리는 것, 세 장 서로 다르게 */
      var bd = (t.v2.body.filter(function (b) { return b.key === c.body; })[0]) || {}, hd = (t.v2.head.filter(function (h) { return h.key === c.head; })[0]) || {};
      var moods = cosModest(o, c) ? WARM : EXPR_FOR[c.ofam] || WARM;   /* 수위 낮춤 코스프레(2026-12-01)는 유혹하는 표정 없이 */
      var ex2 = exprPool(t, c, exprs);   /* 소품 동작 · 추천의 exprs(빵 물기 — 입을 벌리지 않는 표정, 몸짓 — 장난 · 당당 · 윙크, 2026-11-25) */
      c.expr = bd.face_hidden && !hd.look_back ? '' : pick(ex2.filter(function (v) { return !has(taken.expr, v) && !avoided(n, 'expr', v) && (has(moods, v) || ex2.length < exprs.filter(function (e) { return !has(EXPR_PRESET_ONLY, e); }).length) && !(moods === WARM && cosModest(o, c) && has(ALLURE_ONLY, v)); }), function (v) { return U.expr[v] || 0; }, rand) || '';
      c.aspect = '2:3';
      if (c.expr) taken.expr.push(c.expr);
      if (best.pose) taken.pose.push(best.pose);
      taken.orient.push(best.orient); taken.frame.push(c.frame); taken.pair.push(best.orient + '|' + c.frame);
      if (!orients[best.orient] || !frames[c.frame]) freshDone = true;
    });

    /* 4b. 상황 노출(2026-11-09) — 아홉 장이면 한 장: 필수 셋 · 코스튬이 아닌 컷, 얼굴 클로즈업 아닌 컷, 그 옷에 맞는 상황. 최근에 덜 쓴 상황부터 */
    /* 2026-11-15 게임 코스프레 구성이면 상황 노출이 필수에서 내려왔다 — 2026-11-16 사용자 「늘 1장은 나오게 맞춰줘」: 자유 설계 칸을 정한 뒤 남은 일반 컷 하나에 늘(옛 구성은 그대로 먼저) */
    var situ2 = function (sl) { return chooseSitu(S, tree, N, sl || slots, cuts, kept, reqSlots, gcSitu ? [cosSlot] : [cosSlot, gcSlot], base.slice(-EX_WINDOW).concat(others), avoided, rand, card, function (c, k) { return C2.situOk(t, c, (S.SITUATIONS || []).filter(function (x) { return x.key === k; })[0]); }); };
    var frees2 = function () { why.ofree = chooseOfree(S, N, slots, cuts, kept, reqSlots, [cosSlot, gcSlot], rand, card); why.xfree = chooseXfree(S, N, slots, cuts, kept, reqSlots, [cosSlot, gcSlot], rand, card); };
    if (!gcMode) { why.situ = situ2(); frees2(); }
    else {
      /* 미리 고른 일반 컷(situSlot — 클로즈업 아님 · 옷이 상황에 맞음)에 먼저 얹고, 자유 설계 칸은 나머지에서 */
      var pre = null; if (situSlot != null) { try { pre = situ2([situSlot]); } catch (e) { pre = null; } }
      if (pre) { cuts[situSlot].situ = pre.situ; frees2(); why.situ = pre; }
      else why.situ = situThenFrees(cuts, slots, situ2, frees2, true);
    }

    /* 4e. 사건(2026-11-29 사용자 「일상컷 구분을 엄청 많이 해놨는데도 겹치는 느낌이 많은 원인」 → 「5가지 다 넣어도 좋을 거 같은 아이디어네」) — 장소 · 옷 · 자세는 잘게 나뉘었는데
       「무슨 일이 일어나고 있나」 가 비어 있었다. 열 장이면 계획 장면 EVENT_N 장에 사건 하나(표 events), 자유 장면(sfree · xfree)엔 사건 종류 하나(맡은 쪽이 캐릭터에게서 나오는 사건을 짓는다).
       한 캐릭터 안에서 종류가 안 겹치고, 다른 캐릭터들이 덜 쓴 사건 · 종류부터. 상황 노출 · 아이들 장소 · 동료 묶음 컷은 뺀다(포켓몬 코스튬 컷은 2026-12-01 부터 코스튬 특징 사건만 — cosRow, 게임 코스프레 컷은 2026-11-30 부터 받는다 — 필수 갈래처럼 REQ_EVENT_MAX 를 같이 쓰고,
       옷을 덮거나 바꾸는 사건 not_cosplay · 다른 게임 물건 소품 cosplay_event_prop_skip 은 빼고).
       사건의 거리(2026-11-30) — 사건마다 frames(가까운 줄은 가슴 위 · 허리 위도). 좁은 컷은 넓히지 않고 그 프레이밍을 받는 사건을 받는다(묶음에 CLOSE_EVENT_MAX 장, 캐릭터 사건 다음에 먼저 하나).
       넓은 사건만 되는 컷은 넓은 컷(EVENT_FRAMES)에서 — 이미 넓은 컷부터, 모자라면 좁은 컷의 프레이밍을 넓힌다(묶음 안 같은 프레이밍 LIM 장 · (방향, 프레이밍) 짝이 안 겹치는 것, 모듈 repair 로 다시 맞춘다).
       사건 컷의 몸 칸(자세 · 손 · 시선)은 그대로 남지만(장부 비교) 지시문엔 안 실린다 — 몸은 사건이 정한다. 표정은 사건의 exprs 에서. 날씨 · 시간대(4c)가 사건과 안 맞으면 4c 뒤에 비운다 */
    (function () {
      var EV = t.v2.events || [], KD = (t.v2.event_kinds || []).map(function (k) { return k.key; }), reqLike = function (c) { return reqLikeOf(tree, c); };
      slots.forEach(function (n) { cuts[n].event = ''; cuts[n].evkind = ''; });
      if (!EV.length || N < TEN_CUTS) return;
      var past = base.slice(-EX_WINDOW).concat(others);
      var evUse = recency(past, function (c) { return c.event ? evFamily(c.event) : null; }), kindUse = recency(past, function (c) { return eventKind(t, c); });
      var hereKinds = kept.map(function (c) { return eventKind(t, c); }).filter(Boolean), hereEv = kept.map(function (c) { return c.event; }).filter(Boolean), picked = [];
      var want = EVENT_MIN + Math.floor(rand() * (EVENT_N - EVENT_MIN + 1));   /* 2 ~ 4 장 — 자유 장면 둘과 합쳐 4 ~ 6 */
      var need = want - kept.filter(function (c) { return c.event; }).length, reqEv = kept.filter(function (c) { return c.event && reqLike(c); }).length;
      var closeEv = kept.filter(function (c) { return c.event && has(CLOSE_EVENT_FRAMES, c.frame); }).length;
      var typeEv = kept.filter(function (c) { return isCharEvent(c.event && eventRowOf(t.v2, c.event)); }).length;   /* 캐릭터 사건(타입 · 종 특징) */
      var traitEv = kept.filter(function (c) { var r = c.event && eventRowOf(t.v2, c.event); return r && r.traits; }).length;
      /* 바로 앞 세 캐릭터(+ 같은 배치)가 쓴 사건 — 다른 후보가 있으면 안 고른다 */
      var recentEv = {}; base.slice(-3).concat(others).forEach(function (e) { (e.cuts || []).forEach(function (c) { if (c.event) recentEv[evFamily(c.event)] = 1; }); });
      var orientOf = function (c) { return (c.body || '') + '+' + (c.head || ''); };
      /* 포켓몬 코스튬 컷(2026-12-01 「세부 의상별 사건」)은 그 계열 기본 특징(act_pokecos — 표 outfit_features.defaults)을 outfit 조건으로 건 사건만 — 코스튬이 주인공인 컷이라 다른 사건은 그대로 안 얹는다 */
      var cosFeat = COS ? ((((t.v2.outfit_features || {}).defaults || {})[COS]) || []).filter(function (x) { return /^act_/.test(x); }) : [];
      var cosRow = function (r) { return [].concat(r.outfit || []).some(function (x) { return has(cosFeat, x); }); };
      var elig = slots.filter(function (n) { var c = cuts[n];
        return !c.sfree && !c.xfree && !c.situ && (c.ofam !== COS || cosFeat.length) && !has(C2.placeHas(t, c.place), 'k_kids') && !C2.companionAt(t, c.place); });   /* 게임 코스프레 컷도 받는다(2026-11-30 「코스프레컷도 다른 필수컷처럼」) */
      /* 이미 넓은 컷부터(환경 컷 · 전신 · 무릎 위), 그다음 좁은 컷. 같은 것끼리는 씨앗으로 */
      var FAM_TAGS = [], OFD = (t.v2.outfit_features || {}).defaults || {};
      Object.keys(OFD).forEach(function (f) { (OFD[f] || []).forEach(function (x) { if (/^act_/.test(x) && !has(FAM_TAGS, x)) FAM_TAGS.push(x); }); });
      var tagOf = function (r) { var o = [].concat((r && r.outfit) || []).filter(function (x) { return /^act_/.test(x); }); return !o.length ? 0 : o.some(function (x) { return !has(FAM_TAGS, x); }) ? 2 : 1; };   /* 2 옷마다 · 1 계열 · 0 없음 */
      var TAGGED = EV.filter(function (r) { return tagOf(r) && !isCharEvent(r); });
      var taggedAt = function (c) { return TAGGED.some(function (r) { return EVENT_FRAMES.concat([c.frame]).some(function (f) { return eventOk(t, Object.assign({}, c, { frame: f, weather: '', time: '' }), r, subject); }); }); };
      var rank = function (c) { var k = EVENT_FRAMES.indexOf(c.frame); return (reqLike(c) ? 0 : 10) + (k < 0 ? EVENT_FRAMES.length : k) - (taggedAt(c) ? 2.5 + (c.sport ? SPORT_EVENT_LEAN : 0) : 0); };   /* 필수 갈래 컷(게임 코스프레 포함) 먼저, 그다음 넓은 컷 — 옷 특징 사건이 되는 컷은 한 칸 반 먼저 */
      elig = elig.map(function (n) { return { n: n, r: rand() }; }).sort(function (a, b) { return (rank(cuts[a.n]) - rank(cuts[b.n])) || (a.r - b.r); }).map(function (x) { return x.n; });
      /* 날씨 · 시간대는 아직 안 정했다(4c) — 장소 · 시대 · 프레이밍만 본다 */
      var rowsAt = function (c) { return eventCands(t, Object.assign({}, c, { weather: '', time: '' }), rand, subject).filter(function (r) { return !has(hereKinds, r.kind) && !has(hereEv, evFamily(r.key)) && eventCosplayOk(t, c, r, GC) && (c.ofam !== COS || cosRow(r)); }); };
      /* 한 컷에 사건 하나 — 되면 참. onlyChar 면 캐릭터 사건(타입 · 종 특징)만 */
      var placeAt = function (n, onlyChar, onlyClose) {
        if (need <= 0 || cuts[n].event) return false;
        var c = cuts[n], or = orientOf(c);
        if (reqLike(c) && reqEv >= REQ_EVENT_MAX) return false;
        /* 프레이밍 후보 — 환경 컷이 먼저: 이미 환경 컷이면 그대로, 자리가 남았으면 넓히고, 다 찼으면 자유 장면 컷(프레이밍을 맡은 쪽이 정한다)의 환경 컷과 맞바꾼다.
           그다음 지금 프레이밍(넓은 컷이면), 남은 넓은 프레이밍 */
        var free = function (f, o2, skip) { return !avoided(n, 'frame', f) && !has(taken.pair.filter(function (x) { return skip.indexOf(x) < 0; }), o2 + '|' + f) && !pairs[o2 + '|' + f]; };
        var tries = [], closeHere = has(CLOSE_EVENT_FRAMES, c.frame);
        if (closeHere && closeEv < CLOSE_EVENT_MAX) tries.push({ f: c.frame });   /* 좁은 컷 — 넓히지 않고 그 프레이밍을 받는 사건(표 frames)부터 */
        if (onlyClose) { if (!tries.length) return false; }
        else EVENT_FRAMES.forEach(function (f) {
          if (c.frame === f) { tries.push({ f: f }); return; }
          if (count(taken.frame, f) < FLIM && free(f, or, [])) { tries.push({ f: f }); return; }
          for (var d = 0; d < slots.length; d++) { var m = slots[d], x = cuts[m]; if (m === n || !(x.sfree || x.xfree) || x.frame !== f) continue;
            var ox = orientOf(x), mine = or + '|' + c.frame, theirs = ox + '|' + f;
            if (free(f, or, [theirs]) && !avoided(m, 'frame', c.frame) && !has(taken.pair.filter(function (z) { return z !== mine && z !== theirs; }), ox + '|' + c.frame) && !pairs[ox + '|' + c.frame]) { tries.push({ f: f, donor: m }); return; } }
        });
        for (var q = 0; q < tries.length; q++) {
          var f = tries[q].f, dn = tries[q].donor, cand = f === c.frame ? c : C2.repair(t, Object.assign({}, c, { frame: f }), subject);
          if (cand.frame !== f || cand.place !== c.place || cand.ofam !== c.ofam || cand.item !== c.item) continue;
          var dcand = dn != null ? C2.repair(t, Object.assign({}, cuts[dn], { frame: c.frame }), subject) : null;
          if (dcand && (dcand.frame !== c.frame || dcand.place !== cuts[dn].place || dcand.ofam !== cuts[dn].ofam || dcand.item !== cuts[dn].item)) continue;
          var list = rowsAt(cand).filter(function (r) { return !avoided(n, 'event', r.key) && !avoided(n, 'event', evFamily(r.key)) && !avoided(n, 'evkind', r.kind) && !(isCharEvent(r) && typeEv >= TYPE_EVENT_MAX) && !(r.traits && traitEv >= TRAIT_EVENT_MAX) && (!onlyChar || isCharEvent(r)); });
          if (!list.length) continue;
          var fresh = list.filter(function (r) { return !recentEv[evFamily(r.key)]; });
          if (!fresh.length && q < tries.length - 1 && tries.slice(q + 1).some(function (y) { return y.f !== f; })) continue;   /* 최근 사건뿐이면 다른 프레이밍부터 */
          if (fresh.length) list = fresh;
          if (!onlyChar) { var it2 = list.filter(function (x) { return tagOf(x) === 2; }), fm1 = list.filter(function (x) { return tagOf(x) === 1; }), u = rand();
            var tyHere = slots.some(function (m) { var e = cuts[m].event && eventRowOf(t.v2, cuts[m].event); return e && e.types; }) || kept.some(function (z) { var e = z && z.event && eventRowOf(t.v2, z.event); return e && e.types; });
            var chr = tyHere ? [] : list.filter(function (x) { return x.types; });   /* 묶음에 타입 사건이 아직 없으면 타입 사건은 같이 남긴다(첫 캐릭터 사건이 종 특징이었을 때) */
            var own = c.sport ? (((t.v2.outfit_features || {}).add || {})[cand.item] || []).filter(function (x) { return /^act_/.test(x) && !has(FAM_TAGS, x); }) : [], spec = it2.filter(function (x) { return [].concat(x.outfit || []).some(function (y) { return has(own, y); }); });
            if (spec.length && u < SPORT_SPEC_RATE) list = spec.concat(chr); else if (it2.length && (c.sport || u < OUTFIT_EVENT_P)) list = it2.concat(chr); else if (!it2.length && fm1.length && u < FAM_EVENT_P) list = fm1.concat(chr); }   /* 옷 활동 특징 사건 먼저(2026-12-01) */
          var r = pick(list, function (x) { return (evUse[evFamily(x.key)] || 0) + 0.5 * (kindUse[x.kind] || 0) - (x.ofams ? 0.5 : 0) - (isCharEvent(x) && !typeEv ? 1 : 0) - (x.traits && typeEv && !traitEv ? 0.5 : 0) - (x.traits && !typeEv ? 0.25 : 0); }, rand);   /* 그 옷 갈래에 맞춘 사건 · 그 캐릭터 사건(첫 장)은 조금 먼저, 둘째 장은 종 특징 사건 쪽으로(타입 둘보다 갈래가 섞이게).
             첫 장도 종 특징 사건을 0.25 먼저(2026-12-07) — 타입 사건 줄이 종 특징 사건의 두 배라 쓰임만으로 고르면 종 특징이 캐릭터 넷에 하나 언저리(36 명 견본 12)였다 → 17 · 타입 26 */
          if (f !== c.frame) {
            var BODYF = function (k) { return k !== 'expr' && k !== 'ocolor' && k !== 'shade' && k !== 'expose' && k !== 'situ' && k !== 'ofree' && k !== 'sfree' && k !== 'xfree' && k !== 'cosplay' && k !== 'aspect' && k !== 'event' && k !== 'evkind' && k !== 'often' && k !== 'temper' && k !== 'reaction'; };
            var move = function (cut, to) { var o0 = orientOf(cut), i1 = taken.frame.indexOf(cut.frame), i2 = taken.pair.indexOf(o0 + '|' + cut.frame);
              if (i1 >= 0) taken.frame.splice(i1, 1); if (i2 >= 0) taken.pair.splice(i2, 1);
              V2_FIELDS.forEach(function (k) { if (BODYF(k)) cut[k] = to[k] || ''; });
              taken.frame.push(cut.frame); taken.pair.push(orientOf(cut) + '|' + cut.frame); };
            if (dcand) move(cuts[dn], dcand);
            move(c, cand);
          }
          c.event = r.key; hereKinds.push(r.kind); hereEv.push(evFamily(r.key)); need--; if (reqLike(c)) reqEv++; if (has(CLOSE_EVENT_FRAMES, c.frame)) closeEv++; if (isCharEvent(r)) typeEv++; if (r.traits) traitEv++; picked.push({ cut: n, event: r.key, kind: r.kind });
          /* 표정 — 사건의 exprs 가운데 이 묶음이 아직 안 쓴 것 */
          var rest = taken.expr.filter(function (v) { return v !== c.expr; });
          var ex = (r.exprs || []).filter(function (v) { return v !== 'laughing' && has(exprs, v) && !has(rest, v) && !avoided(n, 'expr', v); });   /* 눈 감은 웃음은 사건 컷에서도 빼(2026-11-30) */
          var ix = taken.expr.indexOf(c.expr); if (ix >= 0) taken.expr.splice(ix, 1);
          if (ex.length) { c.expr = pick(ex, function (v) { return U.expr[v] || 0; }, rand); taken.expr.push(c.expr); }
          else c.expr = '';   /* 사건에 맞는 표정을 묶음이 다 썼으면 비운다 — 사건 글이 표정을 정한다(안 맞는 표정을 싣지 않는다) */
          return true;
        }
        return false;
      };
      /* 인물 사건 필수(2026-11-30 사용자 「인물 사건은 필수로 나오게 하는게 좋을거 같고」) — 묶음에 캐릭터 사건이 하나도 없으면 먼저 한 장: 같은 차례(필수 갈래 컷 → 넓은 컷)로
         캐릭터 사건이 되는 첫 컷에. 그다음 사건 수(want)의 나머지를 보통 차례로 — 둘째 캐릭터 사건 · 특징 사건 한도는 그대로(TYPE_EVENT_MAX · TRAIT_EVENT_MAX).
         타입 · 특징이 없는 주제(검사의 임시 주제)는 건너뛴다 — 장부 check 가 새 열한 장 묶음의 캐릭터 사건 0 을 막는다 */
      /* 캐릭터 사건은 옷 특징 사건이 안 되는 컷부터(2026-12-01 — 그 컷을 옷 특징 사건에 남긴다) */
      var tagFit = {}; elig.forEach(function (n) { tagFit[n] = taggedAt(cuts[n]); });
      var charOrder = elig.filter(function (n) { return !tagFit[n]; }).concat(elig.filter(function (n) { return tagFit[n]; }));
      if (!typeEv && charable(t.v2, subject)) for (var ci = 0; ci < charOrder.length; ci++) if (placeAt(charOrder[ci], true)) break;
      /* 거리 섞기(2026-11-30) — 가까운 사건이 아직 없으면 좁은 컷 하나에 먼저(넓히지 않고), 그다음 나머지를 넓은 컷에. 되는 좁은 컷이 없으면 넓은 것만 */
      if (closeEv < CLOSE_EVENT_MAX) for (var cj = 0; cj < elig.length && closeEv < CLOSE_EVENT_MAX; cj++) if (has(CLOSE_EVENT_FRAMES, cuts[elig[cj]].frame)) placeAt(elig[cj], false, true);
      elig.forEach(function (n) { placeAt(n, false); });
      why.charEvent = typeEv > 0;
      /* 2026-12-03 사용자 「응 1장은 일상순간으로 해주고, 1장은 사건인데…」 — 자유 장면 둘(장면 자유 · 갈래 · 상황 자유) 가운데 한 칸만 사건 종류(씨앗으로 반반),
         다른 칸은 사건 없이 「뜻밖이지만 자연스러운 일상의 한 순간」 그대로. 남겨 둔 컷(kept)의 자유 장면에 사건 종류가 있으면 새 칸엔 안 준다.
         종류는 전처럼 두 칸 다 뽑고(씨앗 흐름이 그대로라 다른 컷은 안 바뀐다) 고른 한 칸 것만 남긴다. 고르기는 따로 된 씨앗으로 */
      var frees = slots.filter(function (n) { return cuts[n].sfree || cuts[n].xfree; });
      var oneFree = kept.some(function (c) { return (c.sfree || c.xfree) && c.evkind; }) || !frees.length ? null : frees[Math.floor(rng(String(o.seed != null ? o.seed : card) + '|free-event')() * frees.length)];
      frees.forEach(function (n) {
        var ks = KD.filter(function (k) { return !has(hereKinds, k) && !avoided(n, 'evkind', k); });
        if (!ks.length) return;
        var k = pick(ks, function (x) { return kindUse[x] || 0; }, rand);
        hereKinds.push(k);   /* 안 쓴 종류도 넣어 다음 칸 후보가 전과 같게 */
        if (n === oneFree) { cuts[n].evkind = k; picked.push({ cut: n, kind: k, free: true }); }
      });
      why.event = picked;
    })();
    /* 인물 사건 필수(2026-11-30) — 새 열한 장 묶음에 캐릭터 사건이 설 컷이 없었으면 그 묶음을 다른 씨앗으로 다시 짠다(장소 · 프레이밍이 바뀐다). 다시 채우기 · 열 장 묶음은 되는 만큼만 */
    if (why.charEvent === false && !refill && N >= CUTS && charable(t.v2, subject)) {
      if ((o._charTries || 0) >= CHAR_TRIES) throw new Error('casual-plan v2: no cut fits a character event (' + card + ')');
      return planV2(Object.assign({}, o, { seed: String(o.seed != null ? o.seed : card) + '~', _charTries: (o._charTries || 0) + 1 }));
    }
    /* 환경 컷 두 장(WIDE_MIN) — 사건 · 거리 섞기 뒤 모자라면 다른 씨앗으로 다시 짠다(2026-11-30 — 표정 후보가 바뀌자 한 묶음이 환경 컷 한 장으로 나왔다). 다 써도 모자라면 그대로 둔다 */
    if (!refill && N >= TEN_CUTS && slots.filter(function (n) { return cuts[n].frame === WIDE; }).length + kept.filter(function (c) { return c && c.frame === WIDE; }).length < WIDE_MIN && (o._wideTries || 0) < CHAR_TRIES)
      return planV2(Object.assign({}, o, { seed: String(o.seed != null ? o.seed : card) + '^', _wideTries: (o._wideTries || 0) + 1 }));

    /* 4c. 빛 · 날씨 · 빛의 방향 · 화면 안 자리 · 배경 깊이 · 전경 · 카메라 높이(2026-11-13) — 전엔 이 칸들을 한 번도 안 채워 묶음의 빛이 한 가지였다.
       조건은 표 ambience 와 모듈 C2.ambience(시간대는 하늘 · 창이 있는 곳, 등불은 실내, 밤 고정 장소는 밤 시간대만 …). 묶음 안에서 덜 쓴 값부터 */
    (function () {
      var AMB = ['time', 'weather', 'light', 'spot', 'depth', 'view'], used = {};
      /* 전체 기록 비율(2026-11-18 사용자 A) — 다른 캐릭터들 컷에서 센 횟수를 0 ~ 1 로(가장 많이 쓴 값이 1). 묶음 안 횟수 다음으로 본다 */
      var global = {};
      ['time', 'weather', 'light'].forEach(function (k) {
        var m = {}; base.forEach(function (e) { (e.cuts || []).forEach(function (c) { if (c[k]) m[c[k]] = (m[c[k]] || 0) + 1; }); });
        var top = Math.max.apply(null, [1].concat(Object.keys(m).map(function (x) { return m[x]; })));
        global[k] = {}; Object.keys(m).forEach(function (x) { global[k][x] = m[x] / top; });
      });
      var note = function (c) { AMB.concat(['camera']).forEach(function (k) { if (c[k]) { used[k] = used[k] || {}; used[k][c[k]] = (used[k][c[k]] || 0) + 1; } }); };
      kept.forEach(function (c) { if (c && c.treeV === 2) note(c); });
      slots.forEach(function (n) {
        var c = cuts[n], a = C2.ambience(t, c, rand, { used: used, global: global, hairs: [] });
        AMB.forEach(function (k) { c[k] = a[k] || ''; });
        if (a.camera) c.camera = a.camera;
        if (c.situ === 'sheer_light') { c.light = 'back'; if (has(['night', 'neon', 'lamplight'], c.time)) c.time = ''; if (c.weather === 'night_snow') c.weather = ''; }   /* 역광 실루엣 상황은 빛이 뒤에서 */
        note(c);
      });
      /* 고개 · 몸 좌우(2026-11-20 — 공용 모듈 spreadTurns): 한 묶음 안에서 정면 · 왼쪽 · 오른쪽을 덜 쓴 쪽으로. 자유 설계 칸은 맡은 쪽이 짓는다 */
      if (C2.spreadTurns) C2.spreadTurns(t, slots.map(function (n) { return cuts[n]; }).filter(function (c) { return c && !c.sfree && !c.xfree; }), rand, kept);
      /* 옷 꾸밈(2026-11-23 — 공용 모듈 spreadStyles, 사용자 「1,3,4,5,6번까지해서 공통으로 해줘」): 소재 · 입은 모양 · 핏 · 겹쳐 입기 · 장신구를 묶음 안에서 덜 쓴 것부터. 코스프레 · 자유 설계 · 직접 쓴 옷 글은 모듈이 뺀다. 두꺼운 겉옷 · 장갑은 눈 · 겨울일 때만 */
      if (C2.spreadStyles) C2.spreadStyles(t, slots.map(function (n) { return cuts[n]; }).filter(function (c) { return c && !c.sfree && !c.xfree; }), rand, kept, { cold: function (sc) { return /snow|winter|cold|frost|freez/.test([sc.season, sc.weather, sc.cityWeather].join(' ')); } });
    })();

    /* 4e 뒤처리 — 사건 컷의 날씨 · 시간대가 그 사건과 안 맞으면 비운다(사건이 정한다: 소나기 사건에 눈, 불꽃놀이 사건에 한낮) */
    slots.forEach(function (n) {
      var c = cuts[n], r = c.event ? eventRowOf(t.v2, c.event) : null; if (!r) return;
      if (r.weather && !has(r.weather, c.weather || '')) c.weather = '';
      if (r.times && !has(r.times, c.time || '')) c.time = '';
    });

    /* 4d. 순간(2026-11-18 사용자 D — 「목욕거품을 머리위에 올리거나 몸에 붙어있다는 등」) — 노출과 상관없는 작은 사건 하나(표 moments). 일반 컷 몇 장에만
       (자유 설계 · 코스튬 · 게임 코스프레 · 사건 컷은 빼고 — 한 컷에 작은 사건은 하나, 상황 노출 컷은 2026-11-30 부터 받는다), 다른 캐릭터 기록 + 묶음에서 덜 쓴 것. 장면 · 시간대 · 날씨가 정해진 뒤 */
    (function () {
      var MAX = 3, RATE = 0.4, SITU_RATE = 0.5, g = recency(base.slice(-EX_WINDOW).concat(others), function (c) { return c.moment || null; }), here = {};
      kept.forEach(function (c) { if (c && c.moment) here[c.moment] = (here[c.moment] || 0) + 1; });
      var n = slots.filter(function (m) { return cuts[m].moment; }).length;
      slots.forEach(function (m) {
        var c = cuts[m];
        if (n >= MAX || c.moment || c.event || c.ofree || c.sfree || c.xfree || c.cosplay || c.ofam === 'pokemon_costume' || rand() >= (c.situ ? SITU_RATE : RATE)) return;   /* 사건 컷(2026-11-29)엔 순간을 겹치지 않는다 */
        /* 상황 노출 컷도 순간을 받는다(2026-11-30 사용자 「상황 노출 컷에도 작은 사건 넣어줘」 — 조금 더 자주, 한도 MAX 는 같이) — 젖음 · 날씨 · 바람 · 옷에 닿는 순간(표 not_situ)은 상황과 겹치거나 부딪혀 뺀다 */
        var list = (C2.moments ? C2.moments(t, c) : []).filter(function (k) { return !c.situ || !(t.v2.moments || []).some(function (r) { return r.key === k && r.not_situ; }); }); if (!list.length) return;
        var sc = function (k) { return 3 * (here[k] || 0) + (g[k] || 0); }, min = Math.min.apply(null, list.map(sc));
        var pool = list.filter(function (k) { return sc(k) - min < 1; });
        c.moment = pool[Math.floor(rand() * pool.length)]; here[c.moment] = (here[c.moment] || 0) + 1; n++;
      });
    })();

    /* 4f. 일상컷 반복 줄이기(2026-12-19 — 표 data/casual-variety.json, 새 묶음만) — 판을 적고 방향형 컷(4단계) → 보조 축(3단계) → 장소 조각(5단계). 셋 다 따로 된 난수라
       앞에서 고른 장소 · 옷 · 자세 추천 · 사건은 그대로. 장부 조건(몸+머리 같은 값 · (몸+머리, 프레이밍) 짝 · 비교 대상 · 새 값)은 방향형이 다시 뽑을 때도 지킨다 */
    if (VT) {
      var vseed = String(o.seed != null ? o.seed : card);
      slots.forEach(function (n) { cuts[n].vary = VARY; });
      var vcuts = slots.map(function (n) { return cuts[n]; }), vkept = kept.filter(Boolean);
      var claimedOr = {}; Object.keys(claimed.orient).forEach(function (k) { claimedOr[k] = 1; });
      var exprFor = function (c, takenEx, ra) { var moods = cosModest(o, c) ? WARM : EXPR_FOR[c.ofam] || WARM, ex2 = exprPool(t, c, exprs);
        return pick(ex2.filter(function (v) { return !has(takenEx, v) && !avoided(c.cut, 'expr', v) && (has(moods, v) || ex2.length < exprs.filter(function (e) { return !has(EXPR_PRESET_ONLY, e); }).length) && !(moods === WARM && cosModest(o, c) && has(ALLURE_ONLY, v)); }), function (v) { return U.expr[v] || 0; }, ra) || ''; };
      var stR = rng(vseed + '|stage');
      stagize(t, VT, S, vcuts, vkept, { LIM: LIM, pairs: pairs, orients: orients, frames: frames, claimed: claimedOr, sub: subject, comboUse: comboUse, expr: function (c, tx) { return exprFor(c, tx, stR); } }, stR);
      auxize(t, VT, vcuts, vkept, base, rng(vseed + '|aux'));
      partize(t, VT, S, vcuts, vkept, base, rng(vseed + '|parts'));
      why.vary = VARY;
    }

    /* 5. 세부 강도 세 축 — 액션 비중은 몸 자세에서, 분리형은 옷에서, SOURCE 영향도는 plan 과 같은 규칙 */
    slots.forEach(function (n) {
      var c = cuts[n], po = C2.posture(t, c.posture) || {}, u = C2.use(t, c.use);
      var sport = (C2.preset(t, c.preset) || {}).act === 'sport' || has(SPORT_USES(t), c.use) || has(SPORT_POSTURES, c.posture);   /* 운동 · 놀이(2026-11-25 사용자 「이제는 신경안쓰려고」 — 활동 장면의 그림 오류를 받아들인다): 움직이는 컷은 mostly active */
      c.axes = { action_level: c.event || po.family === 'walk' || sport ? 'mostly active' : (po.family === 'low' || has(['lean_counter', 'lean_in', 'sit_lean', 'lean_rail', 'lean_wall'], c.posture) || (u && u.hands === 'both')) ? 'balanced' : 'mostly posed',
        separates_preference: c.garments.some(function (g) { return has(ONE_PIECE, g); }) && !c.garments.some(function (g) { return has(BOTTOMS, g); }) ? 'balanced' : 'prefer separates' };
    });
    var srcCombos = srcCombosFor(N), CN = nums(N), SAME = sameAxesLimit(N);
    var keptSrc = {};
    kept.forEach(function (c) { keptSrc[c.cut] = (c.axes || {}).source_influence; });
    var srcUse = recency(base.slice(-EX_WINDOW), function (c) { return (c.axes || {}).source_influence; });
    var okSrc = srcCombos.filter(function (x) {
      var full = CN.map(function (n, i) { return keptSrc[n] || x[i]; });
      if (kept.some(function (c) { return keptSrc[c.cut] && x[c.cut - 1] !== keptSrc[c.cut]; })) return false;
      if (uniq(full).length === 1) return false;
      if (refill) return true;
      var sorted = full.slice().sort().join();
      return !cmp.some(function (e) {
        if (e.cuts.length === N && e.cuts.map(function (c) { return (c.axes || {}).source_influence; }).sort().join() === sorted) return true;
        var same = CN.filter(function (n, i) {
          var c = cuts[n] || kept.filter(function (k) { return k.cut === n; })[0], ax = c && c.axes ? { action_level: c.axes.action_level, source_influence: full[i], separates_preference: c.axes.separates_preference } : null;
          return ax && e.cuts.some(function (y) { var z = y.axes || {}; return z.action_level === ax.action_level && z.source_influence === ax.source_influence && z.separates_preference === ax.separates_preference; });
        }).length;
        return same >= SAME;
      });
    });
    if (!okSrc.length && (o._tries || 0) >= 20) {
      okSrc = srcCombos.filter(function (x) { return uniq(CN.map(function (n, i) { return keptSrc[n] || x[i]; })).length > 1; });
      why.relaxed = (why.relaxed || []).concat([{ axes: true }]);
    }
    if (!okSrc.length) return planV2(Object.assign({}, o, { seed: String(o.seed != null ? o.seed : card) + '+', _tries: (o._tries || 0) + 1 }));
    var src = pick(okSrc, function (x) { return x.reduce(function (tt, v) { return tt + (srcUse[v] || 0); }, 0); }, rand);
    slots.forEach(function (n) {
      var c = cuts[n];
      c.axes = { overall_intensity: FIXED_AXES.overall_intensity, skin_exposure: FIXED_AXES.skin_exposure,
        action_level: c.axes.action_level, source_influence: src[n - 1], separates_preference: c.axes.separates_preference };
    });

    /* 6. 드러내는 방식 · 장면 첫머리 — plan 과 같다 */
    var exposeUse = recency(base.slice(-EX_WINDOW).concat(others), function (c) { return c.expose || []; });
    var usedPairs = {};
    base.slice(-EX_WINDOW).concat(others).forEach(function (e) { e.cuts.forEach(function (c) { if (c.expose && c.expose.length === 2) usedPairs[c.expose.slice().sort().join('+')] = 1; }); });
    var takenExpose = [], leads = LEAD.slice(), charPairs = {};
    slots.forEach(function (n) {
      var c = cuts[n], kindList = EXPOSE_FOR[exposeKind(c.garments)], list = kindList.filter(function (x) { return !has(takenExpose, x); }), first, second;
      /* 일곱 장이면 그 옷 종류의 드러내기가 다 돈다 — 다시 처음부터, 이 캐릭터에 덜 쓴 것부터 · 같은 짝은 한 캐릭터에 한 번(2026-11-07 가디 일곱 장 중 넷이 「트인 등 + 원숄더」) */
      if (list.length < 2) list = kindList.slice();
      var exScore = function (x) { return 10 * count(takenExpose, x) + (exposeUse[x] || 0); };
      /* 첫째는 깊게 파인 목선(그 옷 종류에 있으면), 둘째는 목선이 아닌 것 */
      var necks = list.filter(function (x) { return has(NECKLINE, x); });
      if (!necks.length) necks = kindList.filter(function (x) { return has(NECKLINE, x); });
      first = pick(necks.length ? necks : list, exScore, rand);
      var ok2 = list.filter(function (x) { return x !== first && !charPairs[[first, x].sort().join('+')]; });
      var notNeck = ok2.filter(function (x) { return !has(NECKLINE, x); });
      if (notNeck.length) ok2 = notNeck;
      second = pick(ok2.filter(function (x) { return !usedPairs[[first, x].sort().join('+')]; }), exScore, rand) || pick(ok2, exScore, rand) || list.filter(function (x) { return x !== first; })[0];
      c.expose = cosModest(o, c) ? [] : [first, second];   /* 수위 낮춤 코스프레(2026-12-01) — 노출 올리기 없음 */
      charPairs[[first, second].sort().join('+')] = 1;
      takenExpose.push(first, second);
      if (!leads.length) leads = LEAD.slice();
      c.lead = leads.splice(Math.floor(rand() * leads.length), 1)[0];
    });
    /* 3c. 구체 색 — 다른 칸을 다 정한 뒤(옷 자유 · 갈래 자유가 옷 색을 비운 뒤), 따로 씨앗 */
    balanceMulti(S, tree, slots, cuts, kept, base.slice(-EX_WINDOW).concat(others), subject, avoided, rng('multi|' + (o.seed != null ? o.seed : card)), o.look);
    chooseShades(S, tree, slots, cuts, kept, subject, (o.shade || {}).used, o.batch, avoided, rng('shade|' + (o.seed != null ? o.seed : card)));
    /* 화면비(2026-11-23 사용자 「배경이 보이니까 더 시원하네」 → 「다른 공방도 조금씩 해보자」) — 자유 설계 칸까지 정한 뒤 공용 모듈 aspectFor(표 aspect_rules):
       눕는 자세 · 환경 컷 3:2, 허리 위 · 3/4 1:1, 나머지 · 자유 설계 칸(ofree · sfree · xfree) · 게임 코스프레 2:3. 남겨 둔 컷(kept — 그린 것)은 그대로 */
    slots.forEach(function (n) { cuts[n].aspect = C2.aspectFor ? C2.aspectFor(t, cuts[n]) : '2:3'; });
    var out = nums(N).map(function (n) {
      var k = (o.kept || []).filter(function (c) { return c.cut === n; })[0];
      return k ? Object.assign({ kept: true }, k) : cuts[n];
    });
    var claims = { garment: [], orient: [], frame: [] };
    slots.forEach(function (n) {
      var c = cuts[n], or = (c.body || '') + '+' + (c.head || '');
      c.garments.forEach(function (g) { if (!gar[g] && !has(claims.garment, g)) claims.garment.push(g); });
      if (!orients[or]) claims.orient.push(or);
      if (!frames[c.frame]) claims.frame.push(c.frame);
    });
    return { card: card, cuts: out, why: why, claims: claims, refill: refill || undefined };
  }

  /* 생성기 주소 — prompt.html?mech=<카드>&casual=<선택값 JSON>. 생성기는 받은 값을 채우고 모두 잠근다 */
  var VARY_FIELDS = ['vary', 'staging', 'placeParts'];
  var SCENE_FIELDS = ['era', 'place', 'act', 'ofam', 'item', 'ocolor', 'shade', 'expose', 'situ', 'ofree', 'sfree', 'xfree', 'expr', 'pose', 'orient', 'frame', 'lens', 'cosplay'];
  function generatorQuery(card, cut) {
    var v = {}, k;
    /* 버전2 컷은 버전2 칸 그대로(treeV 2) — 생성기(lib/prompt-state.js planned)가 버전2 로 채우고 잠근다 */
    if (cut.treeV === 2) {
      v.treeV = 2;
      V2_FIELDS.forEach(function (f) { if (cut[f]) v[f] = cut[f]; });
      VARY_FIELDS.forEach(function (f) { if (cut[f]) v[f] = cut[f]; });   /* 일상컷 반복 줄이기(2026-12-19) — 판 · 방향형 · 장소 조각. V2_FIELDS 에 안 넣는다(몸 칸 옮기기 · 옛 계획 칸이 그대로이게) */
      if (cut.own) v.own = cut.own;
      v.aspect = cut.aspect || '2:3'; v.axes = cut.axes;
      return 'mech=' + encodeURIComponent(card) + '&casual=' + encodeURIComponent(JSON.stringify(v));
    }
    for (k = 0; k < SCENE_FIELDS.length; k++) v[SCENE_FIELDS[k]] = cut[SCENE_FIELDS[k]] || '';
    v.aspect = cut.aspect || '2:3'; v.axes = cut.axes;
    return 'mech=' + encodeURIComponent(card) + '&casual=' + encodeURIComponent(JSON.stringify(v));
  }
  /* 생성기가 주소의 값을 받아들일 때 — 트리 위의 값만, 나머지는 버린다. 예전 주소(갈래·예시)는 변환표로. 돌려주는 것 { scene, locks, bad } */
  function fromQuery(S, raw, tree, subject) {
    var v, scene = {}, locks = {}, bad = [], axes = {}, k, CT = tree_();
    try { v = JSON.parse(raw); } catch (e) { return null; }
    if (!v || typeof v !== 'object' || !tree) return null;
    if (!v.place && v.cat) v = Object.assign({}, v, pathOf(tree, { cat: v.cat, ex: v.ex }));
    var ok = {
      era: function () { return !!CT.era(tree, v.era); },
      place: function () { return CT.places(tree, scene.era, subject || null).some(function (p) { return p.key === v.place; }); },
      act: function () { return CT.acts(tree, scene.era, scene.place).some(function (a) { return a.key === v.act; }); },
      ofam: function () { return CT.outfitFamilies(tree, scene.era, scene.place, scene.act).some(function (f) { return f.key === v.ofam; }); },
      frame: function () { return has(concrete(S.FRAME_OPTIONS), v.frame) && CT.frameOk(tree, scene.act, v.frame, scene); },
      item: function () { return CT.items(tree, scene.ofam, scene.frame).some(function (i) { return i.key === v.item; }); },
      ocolor: function () { return (S.OUTFIT_COLORS || []).some(function (c) { return c.key === v.ocolor; }); },
      shade: function () { return shadesOf(S, scene.ocolor).some(function (c) { return c.key === v.shade; }); },   /* 그 묶음의 구체 색만(2026-11-16) */
      situ: function () { return (S.SITUATIONS || []).some(function (c) { return c.key === v.situ; }); },
      expose: function () { return Array.isArray(v.expose) && v.expose.length <= 2 && v.expose.every(function (x) { return has(EXPOSE, x); }); },
      lens: function () { return has(concrete(S.LENS_OPTIONS), v.lens) && CT.lensOk(tree, scene.frame, v.lens); },
      pose: function () { return has(CT.poses(tree, scene.act, scene.frame), v.pose); },
      orient: function () { return has(CT.orients(tree, scene.act, scene.frame, S.CLOSE_FRAMES, scene.pose), v.orient); },
      expr: function () { return has(concrete(S.EXPRESSION_OPTIONS), v.expr) && CT.exprOk(tree, Object.assign({}, scene, { orient: v.orient })); }
    };
    var opt = { item: 1, pose: 1, expr: 1, ocolor: 1, shade: 1, expose: 1, situ: 1 };   /* 비어 와도 되는 칸(옷 자동 · 하는 일대로 · 표정 없음 · 옷 색 없음) */
    ['era', 'place', 'act', 'ofam', 'frame', 'item', 'ocolor', 'shade', 'expose', 'situ', 'lens', 'pose', 'orient', 'expr'].forEach(function (k) {
      if (opt[k] && !v[k]) { scene[k] = ''; locks[k] = true; return; }
      if (v[k] && ok[k]()) { scene[k] = v[k]; locks[k] = true; } else { scene[k] = ''; bad.push(k); }
    });
    /* 게임 코스프레(2026-11-15) — 게임 · 캐릭터 · 재단. 목록에 맞는지는 생성기 상태(lib/prompt-state.js)가 목록으로 본다 */
    if (v.cosplay && typeof v.cosplay === 'object' && !Array.isArray(v.cosplay)) { scene.cosplay = v.cosplay; locks.cosplay = true; }
    if (has(['2:3', '3:2', '1:1', '9:16', '16:9'], v.aspect)) { scene.aspect = v.aspect; locks.aspect = true; }
    for (k in (v.axes || {})) if (S.ADVANCED_OPTIONS[k] && has(S.LOCAL_AXES, k) && has(S.ADVANCED_OPTIONS[k], v.axes[k]) && v.axes[k] !== 'AUTO') { axes[k] = v.axes[k]; locks['axes.' + k] = true; }
    scene.axes = axes;
    return { scene: scene, locks: locks, bad: bad };
  }

  /* 캐릭터만의 컷(2026-11-13) — 표 data/casual-own.json(o.own). 일상 열 장에 더해 한 장(번호 OWN.number 90 — 장부 · 묶음 규칙에는 안 센다). 내용이 없는 캐릭터는 null.
     장면 글은 하나, 의상 줄만 노출 단계(level — bold · moderate · low)로. 손 · 구도는 표의 자세 추천을 트리로 풀어 쓴다. o = { S, tree, tree2, subject, own, card, level, rand } */
  function ownRow(OWN, card, world) { var w = (((OWN || {}).cards || {})[card] || {}).worlds || {}; return w.all || w[world || ''] || null; }
  /* 표에서 오는 글 칸 — 장소 글 · 장면 글 · 그 단계의 의상 글 · 도구(prop → 「그 물건」 소품 자리 prop '0' + ownProp). 계획기 · 지시문 묶음 · 생성기(lib/prompt-state.js plannedV2)가
     같이 쓴다 — 생성기 주소로는 own 과 단계만 넘기고 글은 여기서 다시 읽는다(주소로 임의 글을 받지 않게). 내용이 없으면 null, 그 단계의 의상 글이 없으면 오류(다른 단계 글로 조용히 바꾸지 않는다) */
  function ownFields(OWN, card, level, world) {
    var row = ownRow(OWN, card, world), levels = (OWN || {}).levels || ['bold', 'moderate', 'low'];
    if (!row) return null;
    level = level || levels[0];
    if (!has(levels, level) || !(row.outfit || {})[level]) throw new Error('casual-plan own: ' + card + ' — no outfit text for exposure level ' + level + ' in the table (' + levels.join(' / ') + ')');
    var f = { own: 'all', placeText: row.place, scene: row.activity, outfit: row.outfit[level], level: level, job_ko: row.job_ko };
    if (row.prop) { f.prop = '0'; f.ownProp = row.prop; }
    return f;
  }
  /* o = { tree, tree2, subject, own(표), card, level, seed 또는 rand } — 같은 seed 면 단계를 내려도 의상 줄만 바뀐다(빛 · 화면 자리는 그대로).
     직업의 도구(row.prop)는 「그 물건」 소품(signature) 자리로 들고 row.use(sig_hold · sig_raise · sig_both · sig_low)가 드는 동작. prop 없이 use 만 있으면 트리 소품 동작.
     자세 추천 · 소품 동작이 바탕 장소에서 안 되면 조용히 바꾸지 않고 오류 — 표를 고친다 */
  function ownCutV2(o) {
    var C2 = tree2_(), OWN = o.own || {}, row = ownRow(OWN, o.card, o.world), f = ownFields(OWN, o.card, o.level, o.world);
    if (!row) return null;
    var fail = function (m) { throw new Error('casual-plan own: ' + o.card + ' — ' + m + ' (fix base / preset / use / prop in data/casual-own.json)'); };
    if (row.prop && !row.use) fail('prop without use — add how she holds the tool (sig_hold / sig_raise / sig_both / sig_low)');
    var t = C2.make(o.tree2, o.tree), rand = o.rand || (o.seed != null ? rng('own|' + o.seed) : Math.random), first = function (l) { return l[0]; };
    var pre = C2.preset(t, row.preset), sc = { treeV: 2, era: row.era || (C2.place(t, row.base) || { eras: [] }).eras[0], place: row.base, ofam: row.ofam || 'everyday' };
    if (!pre) fail('preset ' + row.preset + ' is not in the tree');
    if (f.ownProp) { sc.prop = f.prop; sc.ownProp = f.ownProp; }
    sc = C2.repair(t, C2.applyPreset(t, sc, row.preset), o.subject, first);
    if (sc.place !== row.base) fail('base place ' + row.base + ' is not in the tree or not open to this card');
    if (sc.posture !== pre.posture) fail('preset ' + row.preset + ' does not fit base place ' + row.base);
    if (row.use) { sc = C2.set(t, sc, 'use', row.use, o.subject, first); if (sc.use !== row.use || sc.posture !== pre.posture) fail('use ' + row.use + ' does not fit preset ' + row.preset + ' @ ' + row.base + ' — the preset needs a prop hand (one for a one-hand use, both for sig_both)'); }
    var a = C2.ambience(t, sc, rand, { hairs: [] }); ['time', 'weather', 'light', 'spot', 'depth', 'view'].forEach(function (k) { if (a[k]) sc[k] = a[k]; });
    delete f.level;
    return Object.assign(sc, f, { cut: OWN.number || 90, preset: row.preset, axes: { overall_intensity: 'strong', skin_exposure: o.level || (OWN.levels || ['bold'])[0] }, aspect: C2.aspectFor ? C2.aspectFor(t, sc) : '2:3' });   /* 화면비 — 장면대로(2026-11-23) */
  }
  var api = { varietyOf: varietyOf, VARY_FIELDS: VARY_FIELDS, vShape: vShape, vSibs: vSibs, vSame: vSame, vCapPen: vCapPen, stageable: stageable, stageCombos: stageCombos, auxClash: auxClash, auxKept: auxKept, AUX_NONE: AUX_NONE, partsOf: partsOf, partsText: partsText, partsEcho: partsEcho, partWordsOf: partWordsOf, wordCount: wordCount,
    ownCutV2: ownCutV2, ownRow: ownRow, ownFields: ownFields, plan: plan, planV2: planV2, V2_FIELDS: V2_FIELDS, eventOk: eventOk, eventKind: eventKind, eventRowOf: eventRowOf, eventCands: eventCands, EVENT_MIN: EVENT_MIN, REQ_EVENT_MAX: REQ_EVENT_MAX, TYPE_EVENT_MAX: TYPE_EVENT_MAX, TRAIT_EVENT_MAX: TRAIT_EVENT_MAX, traitsOf: traitsOf, isCharEvent: isCharEvent, charRows: charRows, charable: charable, EVENT_N: EVENT_N, EVENT_FRAMES: EVENT_FRAMES, CLOSE_EVENT_FRAMES: CLOSE_EVENT_FRAMES, CLOSE_EVENT_MAX: CLOSE_EVENT_MAX, reqLikeOf: reqLikeOf, eventCosplayOk: eventCosplayOk, WIDE_MIN: WIDE_MIN, jitOf: jitOf, generatorQuery: generatorQuery, fromQuery: fromQuery, garmentsOf: garmentsOf, poseFits: poseFits, orientFits: orientFits, pathOf: pathOf, pathKey: pathKey,
    isRequired: isRequired, paths: paths, CUTS: CUTS, TEN_CUTS: TEN_CUTS, ELEVEN_SINCE: ELEVEN_SINCE, frameLimit: frameLimit, NINE_CUTS: NINE_CUTS, TEN_SINCE: TEN_SINCE, MID_CUTS: MID_CUTS, OFREE_N: OFREE_N, LEGACY_CUTS: LEGACY_CUTS, NINE_SINCE: NINE_SINCE, refillCount: refillCount, situsFor: situsFor, outfitText: outfitText, cutCount: cutCount, repeatLimit: repeatLimit, sameAxesLimit: sameAxesLimit, GARMENTS: GARMENTS, EXPOSE: EXPOSE, NECKLINE: NECKLINE, LEAD: LEAD,
    shadesOf: shadesOf, hairHue: hairHue, hueOfText: hueOfText, chooseShades: chooseShades, shadeUsed: shadeUsed,
    REQUIRED: REQUIRED, costumeFam: costumeFam, cosplayFam: cosplayFam, cosplayPlaceOk: cosplayPlaceOk, recosplayCuts: recosplayCuts, isPickCut: isPickCut, COVERING: COVERING, EX_WINDOW: EX_WINDOW, CMP_WINDOW: CMP_WINDOW, CMP_RESERVED: CMP_RESERVED, SMALL_GROUP: SMALL_GROUP, GROUP_LOW: GROUP_LOW };
  root.AtelierCasualPlan = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
