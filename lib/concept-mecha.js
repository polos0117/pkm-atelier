/* 메카 옵션 조립부 — 생성기 「새 인물 만들기」 의 메카 실루엣 · 부위 부품 · 타입 표현(2026-11-06, docs/CONCEPT_MECHA.md).
   lines 는 고른 칸의 줄(lib/prompt-anthro.js 가 FORM · ARMOR 줄 뒤에 싣는다 — 사용자 「그 신규 생성에 붙여줘. 옵션값으로」),
   make(...).choose 는 지시문 묶음(tools/prompt-pack.cjs)의 ① 자동 실루엣 · 타입 표현. 처음엔 2D MMORPG 메카 컨셉 명령줄 도구의 조립부였다 —
   그 도구(지시문 틀 · 화풍 · 체형)는 2026-11-08 지웠다(사용자 「도구 안쓰면 지워줘」).
   브라우저(window.AtelierConceptMecha)와 node(module.exports) 둘 다. 자료는 make 에 넘긴다:
     C  data/concept-mecha.json · appearance  data/source-appearance.json 의 entries · faces  data/face-design.json 의 faces(머리)
     cards  카드 이름 → 카드(data/card.json) · P  lib/prompt-anthro.js(AtelierPrompt — 자동 초안의 입는 법 · 팔레트 · 머리)
   오류는 열쇠 + 값으로 던진다(err.code · err.args). 코드에 한글을 두지 않는다(tests/words.cjs) */
(function (root) {
  'use strict';
  function fail(code, args) { var e = new Error(code + (args ? ' ' + JSON.stringify(args) : '')); e.code = code; e.args = args || {}; return e; }
  function hash(s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = hash(seed); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pickOf(arr, r) { return arr[Math.floor(r() * arr.length)]; }
  function has(a, x) { return a.indexOf(x) >= 0; }

  /* 의상 디테일 칸(2026-11-29 — 설계표 outfit_detail {부위: 값}, data/concept-mecha.json detail) — 이 실루엣과 맞는가.
     부위는 detail.parts 안 · 값은 그 부위 부품 표에 있고 글이 있으며 skin(노출을 올리는 값)이 아니고 · 실루엣 owns 가 그 부위가 아니고 · 값의 not_with 에 실루엣이 없다 */
  function detailOpt(C, part, key) {
    var D = C.detail || {}; if (!has(D.parts || [], part)) return null;
    var o = (C.parts[part] || []).filter(function (x) { return x.key === key; })[0];
    return o && o.en && !o.skin ? o : null;
  }
  function fits(C, silKey, detail) {
    var sil = silKey ? (C.silhouettes || []).filter(function (s) { return s.key === silKey; })[0] : null;
    return Object.keys(detail || {}).every(function (part) {
      var o = detailOpt(C, part, detail[part]);
      return !!o && !(sil && has(sil.owns || [], part)) && !(sil && has(o.not_with || [], sil.key));
    });
  }
  /* 디테일 줄의 글 — 칸 차례(C.slots), 실루엣과 안 맞는 것 · 생성기에서 그 칸을 직접 고른 것은 뺀다 */
  function detailTexts(C, sel, detail) {
    var set = (sel && sel.set) || {}, silKey = set.silhouette || '';
    return C.slots.map(function (s) { return s.key; }).filter(function (part) {
      if (!detail || !detail[part] || set[part]) return false;
      var one = {}; one[part] = detail[part]; return fits(C, silKey, one);
    }).map(function (part) { return detailOpt(C, part, detail[part]).en; });
  }

  /* 생성기 「새 인물 만들기」 의 선택 옵션(2026-11-06 「그 신규 생성에 붙여줘. 옵션값으로」) — 고른 칸만 줄로. 비면 [] 라 지시문이 그대로다.
     sel = { set: {칸: 값}, fx: [{key, type}] } · types = 카드 타입(영어 열쇠). 큰 실루엣이 정하는 칸(owns)은 싣지 않는다.
     detail = 설계표 outfit_detail(2026-11-29) — 있으면 실루엣 줄 바로 뒤 MECHA DETAILS 줄(없으면 줄도 없다 — 지시문 그대로) */
  function lines(C, types, sel, detail) {
    sel = sel || {}; types = types || [];
    var SLOTS = C.slots.map(function (s) { return s.key; });
    function findOpt(slot, key) { return ((slot === 'silhouette' ? C.silhouettes : C.parts[slot]) || []).filter(function (o) { return o.key === key; })[0]; }
    function fxOf(key) { return C.fx.filter(function (f) { return f.key === key; })[0]; }
    var set = sel.set || {}, sil = set.silhouette ? findOpt('silhouette', set.silhouette) : null, owned = (sil && sil.owns) || [], out = [];
    var parts = SLOTS.filter(function (k) { return k !== 'silhouette' && k !== 'weight' && set[k] && !has(owned, k) && findOpt(k, set[k]); })
      .map(function (k) { return findOpt(k, set[k]).en; }).filter(Boolean);
    var weight = set.weight && !has(owned, 'weight') && findOpt('weight', set.weight);
    var bits = [sil && sil.en, weight && weight.en, parts.length ? parts.join(', ') : ''].filter(Boolean);
    if (bits.length) out.push('MECHA SILHOUETTE: ' + bits.join('; ') + '. Solid hard-surface plates that read as armor, not cloth.');
    var dt = detail ? detailTexts(C, sel, detail) : [];
    if (dt.length) out.push('MECHA DETAILS: ' + dt.join('; ') + '.');
    var order = C.fx.map(function (f) { return f.key; }), seen = {};
    var fx = (sel.fx || []).filter(function (x) { if (!x || !fxOf(x.key) || seen[x.key]) return false; seen[x.key] = 1; return true; })
      .sort(function (a, b) { return order.indexOf(a.key) - order.indexOf(b.key); });
    if (fx.length) out.push('TYPE EFFECTS: ' + fx.map(function (x) {
      var t = has(types, x.type) ? x.type : (types[0] || 'normal'), w = C.type_fx[t] || C.type_fx.normal;
      var s = fxOf(x.key).en.replace(/\{(glow|motes|ground)\}/g, function (m, k) { return w[k]; });
      return s[0].toUpperCase() + s.slice(1) + '.';
    }).join(' '));
    return out;
  }

  function make(C, data) {
    data = data || {};
    var FACES = data.faces || {}, SA = data.appearance || {}, CARDS = data.cards || {}, P = data.P || null, AUTO = {};
    var SLOTS = C.slots.map(function (s) { return s.key; });
    function optionsOf(slot) { return slot === 'silhouette' ? C.silhouettes : C.parts[slot]; }
    function findOpt(slot, key) { return (optionsOf(slot) || []).filter(function (o) { return o.key === key; })[0]; }
    function fxOf(key) { return C.fx.filter(function (f) { return f.key === key; })[0]; }

    /* 자동 초안 — 손글 종(C.species)이 없으면 공방 자료로. 주색은 대표 색, 입는 법의 천은 판으로(auto.cloth). 손글 종이 늘 이긴다 */
    function autoSpecies(card) {
      if (AUTO[card]) return AUTO[card];
      var c = CARDS[card]; if (!c || !C.auto || !P) return null;
      var A = C.auto, no = String(c.no);
      var types = [c.element, c.element2].filter(Boolean).map(function (t) { return String(t).toLowerCase(); }).filter(function (t) { return A.types[t]; });
      if (!types.length) types.push('normal');
      var t0 = A.types[types[0]], st = { sourceAppearance: SA[no], faceDesign: FACES[no] }, r = rng('auto|' + card);
      var base = String((SA[no] || {}).color || '').toLowerCase(), pal = (P.palette(st) || []).filter(Boolean);
      var c1 = (A.color_words || {})[base] || pal[0] || 'silver';
      var rest = pal.filter(function (x) { return !(x === base || (base && x.indexOf(base) >= 0)); }), c2 = rest[0] || (base === 'white' ? 'silver' : 'pearl-white');
      var hair = P.hairItems(st) || [], fb = pickOf(A.hair_fallback, r), C1 = c1[0].toUpperCase() + c1.slice(1);
      var hairText = hair.length ? C1 + ' hair in a ' + hair[0] + (hair[1] ? ' with ' + hair.slice(1).join(' and ') : '')
        : /hair$/.test(fb) ? C1 + ' ' + fb.replace(/ hair$/, '') + ' hair' : C1 + ' hair in ' + fb;
      var wear = (P.wearClauses(st) || []).filter(function (s) { return !/the ’s|the 's/.test(s); }).slice(0, 3)
        .map(function (s) { return A.cloth.reduce(function (acc, ab) { return acc.split(ab[0]).join(ab[1]); }, s); });
      var owns = [];
      if (wear.some(function (s) { return /hair ornament|headpiece|circlet|antenna|crown|crest/.test(s); })) owns.push('head');
      if (wear.some(function (s) { return /back plates|plate tail|from the back of her waist|wing/.test(s); })) owns.push('back');
      var h = Number(c.h) || 1, w = Number(c.w) || 30, bmi = w / (h * h);
      var fig = bmi > 80 ? A.figure.soft : h >= 1.8 ? A.figure.tall : h <= 0.5 && bmi < 40 ? A.figure.small : A.figure.base;
      var fx = C.type_fx[types[0]] || C.type_fx.normal;
      return (AUTO[card] = {
        no: c.no, types: types, owns: owns, auto: true,
        PERSONA: t0.persona, HAIR: hairText, EYES: t0.eyes, FIGURE: fig,
        SIGNATURE: wear.length ? wear.join(', ') : 'small ' + c1 + ' accents echoing its silhouette on her plates',
        COLOURS: c1 + '-and-' + c2, ACCENTS: (rest[1] || 'gold') + ' and silver accents', UNDERSUIT: 'a ' + (c1 === 'black' ? 'deep grey' : 'black') + ' flexible undersuit',
        MOTIF: t0.motif, GLOW: t0.glow, LINE: 'graceful',
        BACKGROUND: t0.background, AMBIENT: 'restrained ' + fx.motes, KEY_COLOUR: c1
      });
    }
    function speciesOf(card) { return C.species[card] || autoSpecies(card); }

    /* 칸마다 고를 수 있는 값 */
    function slotOptions(card, slot, ch) {
      var sp = speciesOf(card) || {}, sil = findOpt('silhouette', (ch || {}).silhouette) || { owns: [] };
      var owned = slot !== 'silhouette' && (has(sil.owns || [], slot) || has(sp.owns || [], slot));
      return { owned: owned, by: owned ? (has(sil.owns || [], slot) ? 'silhouette' : 'source') : '', options: optionsOf(slot) || [] };
    }

    /* 타입 표현 — fx: null(자동) · 'all' · [{key, type?}] · fxType: 한 타입으로 · mix: 섞기 */
    function chooseFx(card, sp, o, r) {
      var types = sp.types || [], spec = o.fx, oneType = o.fxType || null, list;
      if (oneType && !has(types, oneType)) throw fail('type', { card: card, type: oneType, types: types });
      if (spec == null) {   /* 자동 — 손 + 몸 하나 + 주변 하나. manual(머리끝 입자)은 직접 고를 때만 */
        var body = C.fx.filter(function (f) { return f.where === 'body' && !f.manual; }), space = C.fx.filter(function (f) { return f.where === 'space' && !f.manual; });
        list = [{ key: 'hand' }, { key: pickOf(body, r).key }, { key: pickOf(space, r).key }];
      } else if (spec === 'all') list = C.fx.map(function (f) { return { key: f.key }; });
      else list = spec.map(function (x) { return { key: x.key, type: x.type || '' }; });
      var seen = {};
      list.forEach(function (x) {
        if (!fxOf(x.key)) throw fail('fx', { key: x.key });
        if (seen[x.key]) throw fail('fx.twice', { key: x.key }); seen[x.key] = 1;
        if (x.type && !has(types, x.type)) throw fail('type', { card: card, type: x.type, types: types });
      });
      if (!list.length) throw fail('fx.empty', { card: card });
      if (o.mix && !oneType && types.length > 1) {
        var order = types.slice(); if (r() < 0.5) order.reverse();
        list.filter(function (x) { return !x.type; }).forEach(function (x, i) { x.type = order[i % order.length]; });
      }
      list.forEach(function (x) { x.type = x.type || oneType || types[0] || 'normal'; });
      return list.map(function (x) { return { key: x.key, type: x.type }; });
    }

    /* 한 카드의 부품을 정한다 — o.set{칸: 값}(직접) → 실루엣 owns → 칸마다 추천 · 씨앗.
       o.strict 면 실루엣 · 원작이 정하는 칸에 직접 준 값을 막고, 아니면 조용히 비운다(실루엣을 바꾸면 그 칸은 실루엣이 쥔다) */
    function choose(card, o, usedSil) {
      o = o || {}; usedSil = usedSil || [];
      var sp = speciesOf(card); if (!sp) throw fail('card', { card: card });
      var r = rng([card, o.seed || '', o.random ? 'random' : 'auto'].join('|')), given = {};
      Object.keys(o.set || {}).forEach(function (k) {
        var v = o.set[k]; if (!v) return;
        if (!has(SLOTS, k)) throw fail('slot', { slot: k });
        if (!findOpt(k, v)) throw fail('value', { slot: k, value: v });
        given[k] = v;
      });
      /* o.lock(2026-11-29 1안 잠금 — 그림이 있는 종) — 실루엣은 타입 추천 앞 C.lock.types_n 개 · added 없는 실루엣만(넓히기 전 그대로).
         o.detail — 설계표 의상 디테일(outfit_detail): 그 디테일과 맞는 실루엣만(맞는 것이 없으면 거르지 않는다) */
      var lockN = o.lock ? ((C.lock || {}).types_n || 3) : 0, prefs = {};
      (sp.types || []).forEach(function (t) { var p = C.types[t] || {}; Object.keys(p).forEach(function (k) { var v = lockN && k === 'silhouette' ? p[k].slice(0, lockN) : p[k]; prefs[k] = (prefs[k] || []).concat(v.filter(function (x) { return !has(prefs[k] || [], x); })); }); });
      function pick(slot) {
        var all = optionsOf(slot).filter(function (x) { return !(lockN && slot === 'silhouette' && x.added); }).map(function (x) { return x.key; }), pref = o.random ? [] : (prefs[slot] || []).filter(function (k) { return has(all, k); });
        var pool = pref.length ? pref : all;
        if (slot === 'silhouette') {
          var fresh = pool.filter(function (k) { return !has(usedSil, k) && k !== 'none'; }); pool = fresh.length ? fresh : all.filter(function (k) { return !has(usedSil, k); });
          if (o.detail) { var ok = pool.filter(function (k) { return fits(C, k, o.detail); }); if (ok.length) pool = ok; }
        }
        return pickOf(pool, r);
      }
      var ch = { silhouette: given.silhouette || pick('silhouette') };
      var sil = findOpt('silhouette', ch.silhouette), owned = (sil.owns || []).concat((sp.owns || []).filter(function (k) { return !has(sil.owns || [], k); }));
      Object.keys(given).forEach(function (k) {
        if (k !== 'silhouette' && has(owned, k) && o.strict) throw fail('owned', { card: card, slot: k, by: has(sil.owns || [], k) ? 'silhouette' : 'source', silhouette: sil.key });
      });
      SLOTS.forEach(function (k) { if (k !== 'silhouette') ch[k] = has(owned, k) ? null : (given[k] || pick(k)); });
      ch.fx = chooseFx(card, sp, o, r);
      return { card: card, ch: ch, owned: owned };
    }

    return { C: C, SLOTS: SLOTS, optionsOf: optionsOf, findOpt: findOpt, fxOf: fxOf, autoSpecies: autoSpecies, speciesOf: speciesOf,
      slotOptions: slotOptions, choose: choose };
  }

  var api = { make: make, lines: lines, fits: fits };
  root.AtelierConceptMecha = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
