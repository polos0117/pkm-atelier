/* BEGIN generated world-wardrobe runtime */
(function(r){r.AtelierWorldWardrobePolicy={"version":1,"preserve":"Keep the original silhouette, coverage, specified materials, colours, motifs and equipment unchanged.","label":"Construction and finish","ui":{"label":"세계 의상 변형","original":"기존 설계 그대로","auto":"구성과 마감 고르기","finish":"마감만 고르기","manual":"직접 입력한 의상을 지우면 변형을 고를 수 있어요."},"options":[{"key":"robe_gore","ko":"세로 폭 연결","en":"the existing robe panels joined with long vertical seams","kind":"construction","slot":"panel","worlds":["lore","samguk","fantasy","game"],"needs":["robe"],"blocks":["panel_fixed"]},{"key":"robe_diagonal","ko":"사선 폭 연결","en":"diagonal seam divisions within the existing robe panels","kind":"construction","slot":"panel","worlds":["lore","samguk","fantasy","game"],"needs":["robe"],"blocks":["panel_fixed"]},{"key":"cloth_contour","ko":"곡선 패널 구성","en":"curved panel seams following the existing garment shape","kind":"construction","slot":"panel","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["cloth"],"blocks":["panel_fixed","seamless"]},{"key":"cloth_vertical","ko":"세로 패널 구성","en":"narrow vertical seam divisions within the existing fabric panels","kind":"construction","slot":"panel","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["cloth"],"blocks":["panel_fixed","seamless"]},{"key":"coat_yoke","ko":"곡선 요크 구성","en":"a curved seam-defined yoke within the existing coat","kind":"construction","slot":"panel","worlds":["steampunk","cyberpunk","solarpunk","game"],"needs":["coat"],"blocks":["panel_fixed","backless"]},{"key":"coat_side","ko":"옆판 구성","en":"long side-panel seams in the existing coat","kind":"construction","slot":"panel","worlds":["steampunk","cyberpunk","solarpunk","game"],"needs":["coat"],"blocks":["panel_fixed"]},{"key":"armour_stagger","ko":"엇갈린 장갑 배열","en":"staggered joints between the existing armour plates","kind":"construction","slot":"panel","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["armour"],"blocks":["panel_fixed"]},{"key":"armour_align","ko":"정렬 장갑 배열","en":"aligned joints between the existing armour plates","kind":"construction","slot":"panel","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["armour"],"blocks":["panel_fixed"]},{"key":"corset_channels","ko":"코르셋 채널 구성","en":"paired vertical reinforcement channels within the existing corset","kind":"construction","slot":"panel","worlds":["steampunk","fantasy","game"],"needs":["corset"],"blocks":["panel_fixed"]},{"key":"tech_curves","ko":"곡선 기술 패널","en":"curved seam divisions within existing technical fabric panels","kind":"construction","slot":"panel","worlds":["cyberpunk","solarpunk","mecha","game"],"needs":["technical","cloth"],"blocks":["panel_fixed","seamless"]},{"key":"tech_angles","ko":"각진 기술 패널","en":"angular seam divisions within existing technical fabric panels","kind":"construction","slot":"panel","worlds":["cyberpunk","solarpunk","mecha","game"],"needs":["technical","cloth"],"blocks":["panel_fixed","seamless"]},{"key":"knit_sections","ko":"니트 구획 짜임","en":"subtle directional knit sections within the existing garment","kind":"construction","slot":"panel","worlds":["solarpunk","cyberpunk","game"],"needs":["knit"],"blocks":["pattern_fixed"]},{"key":"silk_weave","ko":"비단 직조 결","en":"a more distinct weave in the existing silk","kind":"finish","slot":"surface","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["silk"],"blocks":["surface_fixed"]},{"key":"cloth_weave","ko":"직물 결","en":"a finer weave in the existing opaque woven fabric","kind":"finish","slot":"surface","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["woven"],"blocks":["surface_fixed","sheer"]},{"key":"leather_grain","ko":"가죽 결","en":"a finer grain in the existing leather","kind":"finish","slot":"surface","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["leather"],"blocks":["surface_fixed"]},{"key":"metal_brush","ko":"금속 가공 결","en":"fine directional brushing on existing unpolished metal surfaces","kind":"finish","slot":"surface","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["metal"],"blocks":["surface_fixed","gloss"]},{"key":"metal_polish","ko":"금속 광택 정돈","en":"an even polish on already polished metal surfaces","kind":"finish","slot":"surface","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["metal","gloss"],"blocks":[]},{"key":"lacquer_even","ko":"칠 마감 정돈","en":"an even finish on the existing lacquer","kind":"finish","slot":"surface","worlds":["lore","samguk","fantasy","game"],"needs":["lacquer"],"blocks":[]},{"key":"knit_weave","ko":"기술 니트 짜임","en":"more defined stitches at the original knit gauge","kind":"finish","slot":"surface","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["knit"],"blocks":["pattern_fixed"]},{"key":"seam_finish","ko":"기존 솔기 마감","en":"precisely finished existing garment seams","kind":"finish","slot":"edge","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["cloth"],"blocks":["edge_fixed","seamless"]},{"key":"plate_edge","ko":"기존 장갑 테두리","en":"cleanly finished existing armour plate edges","kind":"finish","slot":"edge","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["armour"],"blocks":["edge_fixed"]},{"key":"hardware_finish","ko":"기존 금속 부품","en":"a cleaner finish on the original fittings","kind":"finish","slot":"hardware","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["hardware"],"blocks":["hardware_fixed"]},{"key":"embroider_thread","ko":"기존 자수 결","en":"finer thread definition within the original embroidery","kind":"finish","slot":"ornament","worlds":["lore","samguk","fantasy","steampunk","cyberpunk","mecha","solarpunk","game"],"needs":["embroidery"],"blocks":[]},{"key":"solar_grid","ko":"태양광 직조 정돈","en":"a more precise weave around the existing solar cells","kind":"finish","slot":"surface","worlds":["solarpunk"],"needs":["solar"],"blocks":[]},{"key":"resin_finish","ko":"바이오 수지 마감","en":"an even surface on existing bio-resin parts","kind":"finish","slot":"surface","worlds":["solarpunk"],"needs":["resin"],"blocks":["surface_fixed"]}]};})(typeof window!=="undefined"?window:globalThis);
/* Optional, versioned world-costume variations. The original prompt stays byte
   identical unless a caller explicitly supplies a selection or snapshot. */
(function(root){
 'use strict';
 var P=root.AtelierWorldWardrobePolicy, copy=function(x){return JSON.parse(JSON.stringify(x));};
 function context(c){return [c.atelier,c.card,c.world,c.variant||1].join('|');}
 function section(text){
  var m=/^3[.)] [^\n]*(?:COSTUME|OUTFIT|WARDROBE|ARMOU?R)[^\n]*\n[\s\S]*?(?=^4[.)] |$(?![\s\S]))/m.exec(text);
  if(m)return {text:m[0].replace(/\s+$/,''),start:m.index};
  if (/^3[.)] /m.test(text)) return null;
  var rows=String(text).split('\n'),take=rows.filter(function(l){return /^(?:COSTUME|Costume|Outfit|SILHOUETTE|Silhouette|MECHA DETAILS|ARMOR|Armour|Armor|FORM —)/.test(l);});
  return take.length?{text:take.join('\n'),start:-1}:null;
 }
 function inspect(text,c){
  var s=section(text);if(!s)return {supported:false,tags:[],occupied:[],base:''};
  var lines=s.text.split('\n'),shape=lines.filter(function(l){return /^Silhouette:/i.test(l);}).join(' ')||s.text;
  var garment=lines.filter(function(l){return !/^(?:[345][.)]|Exposure|Colours|Colors|Signature|Weapon|Held)/i.test(l);}).join(' ').replace(/\bno [^;.,]+/gi,'');
  var tags=[],add=function(k,re,source){if(re.test((source||garment).toLowerCase()))tags.push(k);};
  add('cloth',/\b(?:robe|dress|skirt|coat|shirt|vest|jacket|tunic|cape|fabric|cloth|silk|knit|textile|bodysuit|suit|corset)\b/);
  add('robe',/\b(?:robe|kimono|hanfu|jeogori|tunic)\b/,shape);add('coat',/\b(?:coat|jacket)\b/,shape);
  add('armour',/\b(?:armou?r|plates?|pauldrons?|breastplate|lamellar|greaves)\b/,shape);
  add('corset',/\bcorset\b/,shape);add('technical',/\b(?:technical|tech|photovoltaic|solar|sensor|composite|nanofiber|polymer)\b/);
  add('silk',/\bsilk\b/);add('woven',/\b(?:woven|silk|linen|cotton|canvas|twill|denim)\b/);
  add('knit',/\b(?:knit|knitted|knitwear)\b/);add('leather',/\bleather\b/);add('metal',/\b(?:metal|steel|iron|brass|bronze|copper|titanium)\b/);
  add('gloss',/\b(?:polished|glossy|mirror|shiny)\b/);add('lacquer',/\blacquer\w*\b/);add('sheer',/\b(?:sheer|mesh|transparent|lace|tulle)\b/);
  add('hardware',/\b(?:buckles?|clasps?|rivets?|fittings?|fasteners?)\b/);add('embroidery',/\bembroider\w*\b/);
  add('solar',/\b(?:solar cells|photovoltaic)\b/);add('resin',/\bbio[- ]resin\b/);add('seamless',/\b(?:seamless|laser-cut)\b/);add('backless',/\b(?:backless|open-back)\b/);
  var fixed={panel:/\b(?:diagonal|vertical|horizontal|curved|angular|staggered|aligned|segmented|overlapping|ribbed|quilted)\b[^.;]{0,36}\b(?:panels?|plates?|seams?|scales?|joints?)\b/i,
   surface:/\b(?:brushed|engraved|hammered|embossed|matte|mirror|etched|textured)\b/i,edge:/\b(?:piping|binding|trim|edging|embroidered hem|filigree edges)\b/i,
   hardware:/\b(?:engraved|jeweled|carved|sculpted)\b[^.;]{0,24}\b(?:buckles?|clasps?|fasteners?)\b/i,pattern:/\b(?:pattern|grid|brocade|jacquard|stripes?|printed|embroidery)\b/i};
  var occupied=[];Object.keys(fixed).forEach(function(k){if(fixed[k].test(garment)){tags.push(k+'_fixed');occupied.push(k);}});
  return {supported:true,base:s.text,tags:tags,occupied:occupied,world:c.world};
 }
 function candidates(text,c){
  var a=inspect(text,c);if(!a.supported)return [];
  return P.options.filter(function(o){return o.worlds.indexOf(c.world)>=0&&a.occupied.indexOf(o.slot)<0&&(o.needs||[]).every(function(k){return a.tags.indexOf(k)>=0;})&&!(o.blocks||[]).some(function(k){return a.tags.indexOf(k)>=0;});});
 }
 function hash(s){var n=2166136261;for(var i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);return n>>>0;}
 function plan(text,c,choice){
  choice=choice||'original';if(choice==='original')return null;
  var a=inspect(text,c);if(!a.supported)throw new Error('World wardrobe: no costume section');
  var pool=candidates(text,c),picked=[],seed=hash(context(c)+'|'+(c.seed||0));
  var constructions=pool.filter(function(o){return o.kind==='construction';});
  if(choice!=='finish'){
   var row=choice==='auto'?constructions[seed%Math.max(1,constructions.length)]:constructions.filter(function(o){return o.key===choice;})[0];
   if(!row&&choice!=='auto')throw new Error('World wardrobe: incompatible construction '+choice);
   if(row)picked.push(row);
  }
  var finish=pool.filter(function(o){return o.kind==='finish'&&!picked.some(function(x){return x.slot===o.slot;});});
  if(finish.length)picked.push(finish[Math.floor(seed/97)%finish.length]);
  return {version:1,context:context(c),choice:choice,base:a.base,profile:{tags:a.tags,occupied:a.occupied,world:a.world},options:copy(picked),label:P.label,preserve:P.preserve};
 }
 function valid(s,c){return !!(s&&s.version===1&&s.context===context(c)&&typeof s.base==='string'&&typeof s.label==='string'&&typeof s.preserve==='string'&&Array.isArray(s.options)&&s.options.length<=2&&s.options.every(function(o){return o&&typeof o.en==='string'&&typeof o.slot==='string';})&&new Set(s.options.map(function(o){return o.slot;})).size===s.options.length);}
 function render(text,s,c){
  if(!s)return text;if(!valid(s,c))throw new Error('World wardrobe: invalid or different character/world/design snapshot');
  var base=section(text);if(!base)throw new Error('World wardrobe: no costume section');
  var addition=s.options.length?'\n'+s.label+': '+s.options.map(function(o){return o.en;}).join('; ')+'. '+s.preserve:'';
  if(base.start>=0)return text.slice(0,base.start)+s.base+addition+text.slice(base.start+base.text.length);
  // Legacy line formats retain all unrelated lines and insert after the last costume line.
  var original=base.text.split('\n'),saved=s.base.split('\n');
  if(original.length!==saved.length)throw new Error('World wardrobe: legacy format changed');
  var i=0,out=text.split('\n').map(function(l){return original.indexOf(l)>=0?saved[i++]:l;}).join('\n');
  var last=saved[saved.length-1],at=out.lastIndexOf(last)+last.length;return out.slice(0,at)+addition+out.slice(at);
 }
 function resolve(text,c,selection){if(selection==null)return null;if(typeof selection==='string')return plan(text,c,selection);if(typeof selection!=='object')throw new Error('World wardrobe: invalid selection');return selection;}
 root.AtelierWorldWardrobe={policy:P,inspect:inspect,candidates:candidates,plan:plan,render:render,resolve:resolve,valid:valid,context:context};
 if(typeof module==='object'&&module.exports)module.exports=root.AtelierWorldWardrobe;
})(typeof window!=='undefined'?window:globalThis);
/* END generated world-wardrobe runtime */
/* Pure prompt assembly — 표(lib/prompt-spec.js)와 원작 외형 자료를 받아 영어 프롬프트 한 덩이를 만든다.
   화면 없이 node 로도 부른다(tests/prompt-engine.cjs).

   2026-10-02 간결화(myth-atelier 꼴). 기준 시트·확대컷·장착점·가림 문단은 없다.
   - 새 인물(create): 첨부 없이 한 장. 원작 특징은 "어떻게 입나"(WEAR) 로만 적는다 — 어디에 다는지는 안 적는다.
   - 이어가기(reference): 확정한 경장 그림을 첨부하고 폼(장갑 겹)만 바꾼 새 카드.
   - 개방(overdrive): 그 폼 그림을 첨부하고 같은 그림에서 판만 연다.
   - 일상(casual): 확정한 그림을 첨부하고 평상복 장면 — 일상컷 트리(lib/casual-tree.js · data/casual-tree.json)의 시대·장소·하는 일·의상·구도.
   기본은 짧다: 입력 → 원작 → 색 → 화풍 → 무엇 → 입는 법 → 폼 → 출력 → 고른 것 → 금지 두 줄. */
(function(root){
  'use strict';
  var S=root.AtelierSpec, T=S.PROMPT_LINES;
  /* Stored option keys stay stable; only generated descriptions are expanded. */
  function paramValues(raw, opt) {
    opt = opt || {};
    var out = raw.map(function(p){return p.slice()});
    var value = function(k){var p=raw.find(function(p){return p[0]===k});return p?p[1]:''};
    var has = function(k){return !!value(k)};
    var faceKeys=S.FACE_KEYS;
    out=out.map(function(p){
      var guide=S.PARAM_GUIDES[p[0]] && S.PARAM_GUIDES[p[0]][p[1]];
      if(p[0]==='hair length' && guide && S.HAIR_LENGTH_LIMITS[value('hairstyle')])
        return [p[0],S.HAIR_LENGTH_LIMITS[value('hairstyle')][1]];
      if(p[0]==='eye shape' && ((p[1]==='large'&&has('eye size')) || (p[1]!=='large'&&has('eye tilt'))) && S.EYE_CONTOURS[p[1]])
        return [p[0],S.EYE_CONTOURS[p[1]]];
      return [p[0],guide?p[1]+' — '+guide[1]:p[1]];
    });
    if(has('body type')) out.push(['body scope',
      'Body type sets the build; body details adjust within it. These describe anatomy beneath armor, not equipment volume.']);
    if(has('hairstyle')) out.push(['hair scope',
      'Keep the cut and its fixed length; other hair settings adjust within it. Hair choices do not set ethnicity.']);
    if(faceKeys.some(has)) out.push(['facial precedence',
      'Explicit facial geometry controls the actual outline, above style, ethnicity or demeanor; shading and expression must not reshape it.']);
    if(has('facial character')) out.push(['demeanor scope',
      'Facial character affects demeanor only; preserve age and geometry. Explicit scene expression takes priority.']);
    if(has('facial ethnicity')) out.push(['ethnicity scope',
      'Broad ancestry cue with individual variation; preserve explicit geometry, skin tone and hair. No stereotyped features.']);
    var right=value('eye color'),left=value('second eye color');
    // No left override means same color in both eyes, as the UI promises.
    out=out.filter(function(p){return p[0]!=='second eye color'});
    if(left&&left!==right) out.push(['heterochromia',
      'Character-relative right eye is '+(right||'one chosen primary color, different from '+left)+
      '; left eye is '+left+'. Keep the sides; do not blend colors.']);
    else if(right) out.push(['eye color consistency','both eyes are '+right]);
    if(opt.special) out.push(['special characteristics',opt.special]);
    return out;
  }

  function styleRow(key) {
    key=key||S.DEFAULT_STYLE;
    var row=S.ART_STYLES.find(function(r){return r[0]===key});
    if(!row) throw new Error('Unknown style: '+key);
    return row;
  }
  function identityParams(raw) {
    return (raw||[]).filter(function(p){
      var d=S.PARAM_DEFS.find(function(d){return d.key===p[0]});
      return d && S.IDENTITY_GROUPS.indexOf(d.group)>=0 &&
        S.IDENTITY_EXCLUDED.indexOf(d.key)<0 && p[1] && p[1]!=='__custom__' && p[1]!=='AUTO';
    });
  }
  function clean(value) { return typeof value==='string'?value.trim():''; }
  function fill(text, vars) { return text.replace(/\{(\w+)\}/g,function(m,k){return vars[k]!==undefined?vars[k]:m}); }
  function features(st) {
    var record=st&&st.sourceAppearance;
    if(!record||!Array.isArray(record.features)) return [];
    return record.features.filter(function(f){return f&&clean(f.detail)});
  }
  function sourceFeatures(st) {
    return features(st).map(function(f){return clean(f.detail)}).slice(0,6);
  }

  /* 색 — 특징 글에서 색 낱말만(눈은 빼고). 둘이 안 되면 도감 색을 보탠다 */
  var colorRe=new RegExp('\\b(?:('+S.COLOR_TONES.join('|')+')[- ])?('+S.COLOR_WORDS.join('|')+')(?:[- ]('+S.COLOR_WORDS.join('|')+'))?\\b','gi');
  function palette(st) {
    var out=[], first=/^(body|fur|skin|coat|hide|feather|plumage|scale|shell|underside|belly)$/i;
    function push(c){ c=c.toLowerCase().replace(/grey/g,'gray').replace(/golden/g,'gold'); if(out.indexOf(c)<0) out.push(c); }
    /* 몸 색(털·피부·몸통)이 먼저 — 그것이 그 종의 주색이다 */
    var list=features(st).filter(function(f){return first.test(String(f.part||''))})
      .concat(features(st).filter(function(f){return !first.test(String(f.part||''))}));
    list.forEach(function(f){
      if(/^(eye|eyes|pupil|iris|sclera)$/i.test(String(f.part||''))) return;
      var m; colorRe.lastIndex=0;
      while((m=colorRe.exec(f.detail))) push([m[1],m[2]].filter(Boolean).join(' ')+(m[3]?'-'+m[3]:''));
    });
    var record=st&&st.sourceAppearance;
    if(out.length<2&&record&&clean(record.color)) push(clean(record.color));
    return out.slice(0,5);
  }
  /* 그 종의 색(2026-11-29 A2 — 2안 머리색 · GPT 설계 [HAIR COLOUR: …] 목록은 「팔레트 안에서」) — 원작 특징 글의 색 낱말(눈 포함, 몸 색 먼저) · 타입색(S.TYPE_HAIR) · 도감 색의 옅은 · 짙은 결.
     hue 는 hueOfHair(못 읽으면 글 그대로). 1안 머리는 종의 메인색 — 그 hue 는 mainHue(S.CARD_HUE[도감 색], 없으면 첫 팔레트 색) */
  function creatureColours(st) {
    var out=[], seen={}, push=function(c){ c=clean(c).toLowerCase().replace(/grey/g,'gray').replace(/golden/g,'gold'); if(c&&!seen[c]){ seen[c]=1; out.push({en:c,hue:hueOfHair(c)||c}); } };
    var first=/^(body|fur|skin|coat|hide|feather|plumage|scale|shell|underside|belly)$/i;
    features(st).filter(function(f){return first.test(String(f.part||''))}).concat(features(st).filter(function(f){return !first.test(String(f.part||''))})).forEach(function(f){
      var m; colorRe.lastIndex=0;
      while((m=colorRe.exec(f.detail))) push([m[1],m[2]].filter(Boolean).join(' ')+(m[3]?'-'+m[3]:''));
    });
    var rec=st&&st.sourceAppearance; if(rec&&clean(rec.color)) push(clean(rec.color));
    typeOf(st||{}).split(/\s*\/\s*/).map(function(x){return x.toLowerCase();}).forEach(function(t){ if(S.TYPE_HAIR[t]) push(S.TYPE_HAIR[t]); });
    var w=clean(st&&st.cardColor).toLowerCase(); if(w){ push('pale '+w); push('deep '+w); }
    return out;
  }
  function mainHue(st) { var w=clean(st&&st.cardColor).toLowerCase(), p=palette(st||{})[0]; return (S.CARD_HUE||{})[w]||(p&&hueOfHair(p))||w||''; }
  /* GPT 설계 머리색 목록(B7) — 그 종의 색에서 1안(메인색 hue) · 2안(ours2 의 hue) 빼고. 둘이 안 되면 같은 hue 의 다른 결(옅은 · 짙은)을 보탠다 — 우리 글과 같은 것은 늘 뺀다 */
  function hairColourChoices(st, ours2) {
    var pool=creatureColours(st), mh=mainHue(st), o2=clean(ours2).toLowerCase(), h2=o2?(hueOfHair(o2)||o2):'';
    var a=pool.filter(function(x){return x.hue!==mh&&(!h2||x.hue!==h2)&&x.en!==o2;});
    if(a.length<2) pool.forEach(function(x){ if(a.indexOf(x)<0&&x.en!==o2&&(!h2||x.hue!==h2||h2===mh)&&x.en!==mh) a.push(x); });
    return a.map(function(x){return x.en;});
  }
  function wearRow(part) {
    part=String(part||'').toLowerCase();
    return S.WEAR_PARTS.find(function(r){return r[1].indexOf(part)>=0})||null;
  }
  /* 수 — 부위 낱말(claws, leaves)을 찾아 본다. 없으면 마지막 낱말 */
  function plural(detail, part) {
    var list=detail.toLowerCase().split(/[\s,]+/), stem=String(part||'').toLowerCase().replace(/(?:es|s)$/,'').slice(0,4);
    var word=list.find(function(w){return stem&&w.indexOf(stem)===0})||list[list.length-1]||'';
    return /[^s]s$/.test(word)||/(?:ae|ves)$/.test(word);
  }
  /* 입는 법 — 같은 묶음은 한 번, 넷까지. 무늬는 한 구절로. 머리 특징 표현을 골랐으면 머리 묶음은 그 문장이 대신한다 */
  function wearClauses(st) {
    var seen={}, out=[], marks=[], skipHead=!!headFeatureLine(st);
    features(st).forEach(function(f){
      /* "skin patches" 를 그대로 두면 그녀의 피부에 얼룩을 그린다 — 몸 낱말은 빼고 모양만 남긴다 */
      var part=String(f.part||'').toLowerCase(), detail=clean(f.detail).replace(/\s+(?:on|of|across|over|along|covering)\s+(?:its\s+|the\s+)?(?:[\w-]+,?\s+){0,2}(?:skin|fur|body|hide)\b/gi,'').replace(/\b(?:skin|fur|body|hide)\s+/gi,'');
      if(S.MARKING_PARTS.indexOf(part)>=0) { if(marks.length<2) marks.push(detail); return; }
      var row=wearRow(part);
      if(!row||seen[row[0]]||(skipHead&&row[3]==='head')||out.length>=4) return;
      seen[row[0]]=1;
      out.push('the '+detail+' '+(plural(detail,part)?'become':'becomes')+' '+row[2]);
    });
    if(marks.length) out.push('its markings ('+marks.join('; ')+') become painted lines and patterns on her plates and undersuit');
    return out;
  }
  function headFeatureLine(st) {
    var key=clean(st&&st.headFeature);
    if(!key||key==='__custom__') return '';
    var row=S.HEAD_FEATURE_OPTIONS.find(function(r){return r[0]===key});
    return row?row[2]:key;   /* 목록에 없으면 직접 입력한 문장 */
  }

  function actionDirection(raw) {
    if(!raw || typeof raw!=='object' || Array.isArray(raw)) return [];
    var lines=[], category=S.ACTION_CATEGORIES.find(function(r){return r.key===raw.category});
    if(category) {
      lines.push('Action category: '+category.prompt);
      var example=category.examples.find(function(r){return r.key===raw.example});
      if(example) lines.push('Action example: '+example.prompt);
    }
    S.ACTION_CONTROLS.forEach(function(control){
      var option=control.options.find(function(r){return r.key===raw[control.key]});
      if(option) lines.push(control.promptLabel+': '+option.prompt);
    });
    return lines;
  }
  /* 액션의 고른 장면 값만 한 줄씩(일상컷은 casualDetails). 화면 비율은 2:3 이 아닐 때만 */
  function sceneDetails(st, mode) {
    var details=[];
    if(clean(st.expr)) details.push('Expression: '+(S.EXPRESSION_DETAIL[st.expr]||st.expr));
    ['pose','orient','scene','outfit','custom'].forEach(function(k) {
      var value=clean(st[k]);
      if(k==='pose') {
        var actionPose=mode==='action'&&S.ACTION_POSES.find(function(r){return r.key===value});
        value=actionPose?actionPose.prompt:(S.POSE_GUIDES[value]?.[1]||value);
      }
      if(k==='orient') value=S.ORIENTATION_GUIDES[value]?.[1]||value;
      var label={pose:'Pose',orient:'Orientation',scene:'Scene',outfit:'Outfit and props',custom:'Note'}[k];
      if(value) details.push(label+': '+value);
    });
    if(clean(st.frame)) details.push('Framing: '+(S.FRAME_GUIDES[st.frame]?.[1]||clean(st.frame)));
    if(clean(st.lens)) details.push('Lens / perspective: '+(S.LENS_GUIDES[st.lens]?.[1]||clean(st.lens)));
    if(clean(st.camera)) details.push('Camera: '+clean(st.camera));
    var aspect=clean(st.aspect);
    if(aspect&&aspect!=='2:3') details.push('Aspect ratio: '+aspect);
    return details;
  }
  /* 일상컷 트리 길 → 한 줄씩(game-atelier casualDetails 와 같은 꼴). 장소·하는 일·옷은 트리 영어, 자세·방향·프레이밍·렌즈는 표 풀이,
     의상 계열의 guide(전통 의상·직업복)는 Outfit note 로. 표정·세 축은 맨 끝 — 길·구도를 먼저 */
  /* 포켓몬 코스튬(의상 계열 costume: true, 2026-11-01 사용자 「해당 케릭터의 성인 버전 코스튬 의상」) — 옷 문장의 {costume} 을 그 종의 영어 이름 · 색 · 특징으로.
     이 컷만 원작 색 · 모양이 옷에 드러난다(OUTPUT · WARDROBE 줄도 바뀐다) — 피부에 그리지 않고, 그 포켓몬 자체를 그리지 않는다 */
  function isCostume(fam){return !!(fam&&fam.costume)}
  function costumeText(st){
    var nm=clean(st&&st.sourceName)||'her source creature', cols=palette(st||{}).slice(0,3), feats=sourceFeatures(st||{}).slice(0,4);
    return nm+' itself — '+(cols.length?cols.join(', ')+' colours; ':'')+(feats.length?'its '+feats.join(', ')+' rebuilt as costume pieces (ears or headband, hood, tail, gloves, fabric prints)':'its recognisable shapes rebuilt as costume pieces')+', never painted on her own skin';
  }
  /* 옷 색(2026-11-07) — 계획기가 정한 색 계열 한 줄. 코스튬 컷은 원작 색이라 안 싣는다.
     2026-11-16 구체 색(shade) — 묶음 글(「rose pink and blush」) 대신 그 묶음의 구체 색 하나(S.OUTFIT_COLORS[].shades 의 en — 묶음 글을 주면 GPT 가 맨 앞 색으로 쏠렸다).
     장면의 shade 가 그 묶음의 열쇠면 그것, 없으면(옛 계획 · 생성기에서 묶음만 고른 장면) 결정적으로 하나 — 카드 | 세계 | 번호 | 묶음 해시, 머리 hue(S.CARD_HUE[카드 색] — 이 공방의 머리색은 종의 메인색)는 피한다(다 피하면 피하지 않는다).
     옷 문장이 이미 그 묶음 색을 정한 옷(색 고정 — 계획기가 shade 를 안 붙인다)은 지금처럼 묶음 글 */
  function hashStr(x){var h=2166136261,i;x=String(x);for(i=0;i<x.length;i++){h^=x.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
  function hueOfHair(text){var t=String(text||'').toLowerCase(),r=S.HAIR_HUES||[],i;for(i=0;i<r.length;i++)if(new RegExp('\\b('+r[i][1]+')\\b').test(t))return r[i][0];return ''}
  function outfitShade(sc,st,text){
    var g=clean(sc&&sc.ocolor)&&(S.OUTFIT_COLORS||[]).filter(function(r){return r.key===clean(sc.ocolor)})[0], list=(g&&g.shades)||[];
    if(!g) return null;
    var own=list.filter(function(x){return x.key===clean(sc.shade)})[0];
    if(own) return own;
    var t=String(text||'').toLowerCase();
    if(!list.length||(t&&g.words.some(function(w){return new RegExp('\\b'+w+'\\b').test(t)}))) return {key:'',ko:g.ko,en:g.en,hue:''};   /* 색 고정 옷 — 묶음 글 그대로 */
    var hh=(st&&st.faceDesign&&clean(st.faceDesign.hair_color)&&hueOfHair(st.faceDesign.hair_color))||st&&(S.CARD_HUE||{})[clean(st.cardColor)]||'', pool=list.filter(function(x){return !hh||x.hue!==hh});
    if(!pool.length) pool=list;
    return pool[hashStr([clean(st&&st.mech),clean(st&&st.world),sc.cut!=null?sc.cut:'',g.key].join('|'))%pool.length];
  }
  /* pat — 무늬(옷 꾸밈 무늬 축, 2026-11-29 「1~5 다 해줘」 4 — 공용 모듈 patternText): 「<색> with <무늬>」 로 같은 줄에 엮는다(줄 수 그대로) */
  function colorLine(sc,fam,st,text,pat){
    var c=!isCostume(fam)&&outfitShade(sc,st,text);
    return c?'Outfit colours: '+c.en+(pat?(/ with /.test(c.en)?' and ':' with ')+pat:'')+' — her own colour choice for this outfit, not her species\' colours.':'';
  }
  /* 드러내는 곳(2026-11-07 사용자 「더 몸매가 드러나는 파인 의상들로」) — 계획기가 정한 두 방식(첫째는 깊게 파인 목선)을 옷의 구조로 */
  function cutLine(sc,st){
    if(cosModestOf(sc,st)) return '';   /* 수위 낮춤 코스프레(2026-12-01) — 노출 올리기 없음 */
    var ex=Array.isArray(sc.expose)?sc.expose.filter(function(x){return typeof x==='string'&&x;}).slice(0,2):[];
    return ex.length?'Cut: '+ex.join(' and ')+' built into the outfit — a figure-hugging fit that follows her curves; chest and pelvis stay securely covered.':'';
  }
  /* 상황 노출(2026-11-09) — 계획기가 정한 순간 하나. 그 옷에 맞는 것만(fit · skip), 코스튬 컷엔 안 싣는다 */
  function situFits(key,text){var r=(S.SITUATIONS||[]).filter(function(x){return x.key===key})[0];return !!r&&new RegExp(r.fit||'.','i').test(text||'')&&!(r.skip&&new RegExp(r.skip,'i').test(text||''))}
  function situLine(sc,fam,text,indoor,st){
    var k=clean(sc.situ), r=k&&(S.SITUATIONS||[]).filter(function(x){return x.key===k})[0];
    var open=!isCostume(fam)||(isCosplay(fam)&&sc.cosplay&&st&&st.cosplayList&&!cosModestOf(sc,st));   /* 어른 캐릭터의 코스프레 컷은 상황을 받는다(2026-12-01 「성인케릭터는 더 풀어줘」) */
    return r&&open&&situFits(k,text)?'Situation: right now — '+((indoor&&r.enIn)||r.en)+'.':'';
  }
  function costumeOutfit(text,st){return String(text||'').replace('{costume}',costumeText(st))}
  /* 게임 코스프레(의상 계열 cosplay: true, 2026-11-15) — 의상 글은 목록(data/game-cosplay.json, 조립 입력 st.cosplayList)의 글에 게임 · 캐릭터 이름 · 재단(옷 칸 gc_<재단>)을 넣는다
     (lib/game-cosplay.js cosplayText — 실제 작품 이름을 쓰는 유일한 갈래). 게임을 안 고른 장면 · 목록이 없으면 '' — 트리의 옷 글 그대로.
     OUTPUT · WARDROBE 줄도 바뀐다(그 캐릭터의 코스프레를 입은 그녀 — 얼굴 · 머리색 · 몸은 그대로), 옷 색 · 상황 · 원작 영향도 줄은 포켓몬 코스튬처럼 안 싣는다 */
  function isCosplay(fam){return !!(fam&&fam.cosplay)}
  function cosplayOutfit(sc,fam,st){
    var G=root.AtelierGameCosplay;
    if(!isCosplay(fam)||!G||!st||!st.cosplayList||!sc.cosplay) return '';
    var cos=sc.cosplay,it=(st.tree.outfits||[]).filter(function(f){return f.key===sc.ofam})[0];it=it&&(it.items||[]).filter(function(i){return i.key===sc.item})[0];
    if(it&&it.outfit&&(!cos.outfit||cos.outfit.key!==it.key))cos=Object.assign({},cos,{cut:it.cut,outfit:it.outfit});
    return G.cosplayText(st.cosplayList,cos,G.cutOfItem(clean(sc.item)));
  }
  /* 2026-12-01 — 수위 낮춤 캐릭터(목록 modest: true)인가 · 애니 · 만화 작품인가(목록 st.cosplayList 는 게임 + anime 칸 — lib/game-cosplay.js withAnime) */
  function cosModestOf(sc,st){var G=root.AtelierGameCosplay;return !!(G&&sc&&sc.cosplay&&st&&st.cosplayList&&G.isModest(st.cosplayList,sc.cosplay))}
  function cosAnimeOf(sc,st){var G=root.AtelierGameCosplay;return !!(G&&sc&&sc.cosplay&&st&&st.cosplayList&&G.sourceOf(st.cosplayList,sc.cosplay)==='anime')}
  /* 코스프레 OUTPUT · WARDROBE 줄 — 수위 낮춤 · 애니 · 게임 */
  function cosplayFrame(sc,st,which){return T['casual'+which+'Cosplay'+(cosModestOf(sc,st)?'Modest':cosAnimeOf(sc,st)?'Anime':'')]}
  /* 상징 소품 한 줄(2026-12-01) — 코스프레 Outfit 줄 바로 뒤. 캐릭터 빈 칸(옛 pick)이면 「the chosen character」 */
  function signatureLine(sc,st){
    var G=root.AtelierGameCosplay, x=sc.cosplay||{}, g=G&&st&&st.cosplayList&&G.game(st.cosplayList,x.game);
    var nm=clean(x.character)||(g&&!g.many?g.character:'')||'the chosen character';
    return fill(T.casualCosplaySignature,{character:nm});
  }
  function casualDetails(sc, tree, st) {
    var CT=root.AtelierCasualTree, out=[], close=S.CLOSE_FRAMES.indexOf(clean(sc.frame))>=0;
    var p=CT.place(tree,sc.place), a=CT.act(tree,sc.act), f=CT.family(tree,sc.ofam), it=CT.item(tree,sc.ofam,sc.item);
    if(p) out.push('Place: '+p.en);
    if(a) out.push('Activity: '+a.en);
    var ofree1=sc.ofree&&S.OUTFIT_FREE&&!isCostume(f)&&!clean(sc.outfit), gc1=cosplayOutfit(sc,f,st);
    if(ofree1) out.push(S.OUTFIT_FREE+'.');
    else if(clean(sc.outfit)) out.push('Outfit: '+clean(sc.outfit));
    else if(gc1) out.push('Outfit: '+gc1, signatureLine(sc,st));
    else if(it) out.push('Outfit: '+costumeOutfit(it.en,st));
    else if(f) out.push('Outfit: '+costumeOutfit(f.en,st));
    var oc1=!ofree1&&colorLine(sc,f,st,!clean(sc.outfit)&&!gc1&&(it?it.en:'')); if(oc1) out.push(oc1);
    var cu1=!ofree1&&cutLine(sc,st); if(cu1) out.push(cu1);
    var si1=situLine(sc,f,clean(sc.outfit)||(it&&it.en)||(f&&f.en)||'',false,st); if(si1) out.push(si1);
    if(f&&f.guide) out.push('Outfit note: '+f.guide);
    if(clean(sc.pose)) out.push('Pose: '+(S.POSE_GUIDES[sc.pose]?.[1]||clean(sc.pose)));
    if(clean(sc.orient)) out.push('Orientation: '+(S.CASUAL_ORIENT_GUIDES?.[sc.orient]||S.ORIENTATION_GUIDES[sc.orient]?.[1]||clean(sc.orient)));
    if(clean(sc.frame)) out.push('Framing: '+(S.FRAME_GUIDES[sc.frame]?.[1]||clean(sc.frame)));
    if(clean(sc.lens)) out.push('Lens / perspective: '+(S.LENS_GUIDES[sc.lens]?.[1]||clean(sc.lens)));
    if(clean(sc.camera)) out.push('Camera: '+clean(sc.camera));
    if(clean(sc.expr)) out.push('Expression: '+(S.EXPRESSION_DETAIL[sc.expr]||sc.expr));
    if(clean(sc.scene)) out.push('Scene note: '+clean(sc.scene));
    if(clean(sc.custom)) out.push('Note: '+clean(sc.custom));
    (S.LOCAL_AXES||[]).forEach(function(k){
      var v=sc.axes&&sc.axes[k];
      if(!v||v==='AUTO'||(S.ADVANCED_OPTIONS[k]||[]).indexOf(v)<0) return;
      if(k==='source_influence'&&isCostume(f)) return;   /* 코스튬 컷은 원작이 옷에 드러난다 — 「장신구로만」 축 줄을 싣지 않는다 */
      if((k==='skin_exposure'||k==='overall_intensity')&&cosModestOf(sc,st)) return;   /* 수위 낮춤 코스프레(2026-12-01) — 노출 · 강도 줄 없음 */
      var closeGuide=close&&S.CLOSE_AXIS_GUIDES[k]&&S.CLOSE_AXIS_GUIDES[k][v];
      out.push(k+': '+v+' — '+(closeGuide||S.SCENE_AXIS_GUIDES[k][v][1]));
    });
    return out;
  }
  /* 일상컷 버전2(2026-10-30, docs/CASUAL_TREE_V2.md — game-atelier prompt-game 의 casualDetailsV2 를 옮겼다).
     표정 문장 속 시선 말은 뗀다(시선은 GAZE 줄 하나가 정한다). pkm 몫: 역할(Role), 동료 줄, 의상 계열 guide(직업복) */
  var EXPR_GAZE=[[/,?\s*gaze slightly to the side/,''],[/\bdirect (\w+) gaze\b/,'$1 eyes'],[/\bhard forward gaze\b/,'hard eyes'],
    [/\bsoft distant gaze past the camera\b/,'soft distant eyes'],[/\bgaze softened and directed slightly upward or away\b/,'softened eyes'],
    [/\bgaze direct and unwarm\b/,'eyes unwarm'],[/ fixed on one point/,''],[/ looking away/,''],[/,?\s*eyes off camera/,''],[/\bgaze angled down and away,\s*/,'']];
  function exprNoGaze(text){return EXPR_GAZE.reduce(function(t,r){return t.replace(r[0],r[1])},String(text||''))}
  /* 놀이터(장소 특징 k_kids, 2026-11-25 사용자 — 아이들이 배경에 나올 수 있다): 노출은 적게 · 상황 노출 · 드러내기 없음, 장면 줄 Place 뒤에 배경 아이들 · 덮인 옷 두 줄(표 kids_place) */
  /* 2026-12-03(삼국 유선 일상7 — 놀이터에 누운 비치는 레오타드 곁 배경에 아이들): 놀이터엔 배경 사람을 두지 않는다(표 kids_place.people). 아이들 자리인 캐릭터만의 컷 장소 글
     (유치원 · 어린이집 · 보육실 · 장난감 가게 · 어린이 …)도 빈 곳으로. 아이가 나오는 사건(표 events kids)은 놀이터처럼 덮인 옷 · 노출 적게, 배경 사람 줄은 빼고 덮인 옷 줄만 */
  var KIDS_TEXT = /\b(kindergarten|daycare|day-care|nursery room|playground|toy (?:shop|store)|children's|school ?yard|kids'? (?:zone|corner|room|club|area))\b/i;
  function kidsPlace(t, sc) { var C = root.AtelierCasualTreeV2; return !!(sc && C && sc.place && C.placeHas(t, sc.place).indexOf('k_kids') >= 0); }
  function kidsEvent(t, sc) { var C = root.AtelierCasualTreeV2, r = sc && sc.event && !sc.sfree && C && C.eventRowOf ? C.eventRowOf(t, sc.event) : null; return !!(r && r.kids); }
  function kidsAt(t, sc) { return kidsPlace(t, sc) || kidsEvent(t, sc); }
  function kidsScene(t, sc) { return kidsAt(t, sc) ? Object.assign({}, sc, { axes: Object.assign({}, sc.axes || {}, { skin_exposure: 'low' }), situ: '', ofreeSitu: '', expose: '', denier: '' }) : sc; }   /* 비치는 데니어도 뺀다 — Coverage 줄(sheer 없음)과 부딪혔다(2026-12-03) */
  function kidsLines(t, sc) { var K = (t.v2 && t.v2.kids_place) || {}, ev = kidsEvent(t, sc), own = !!(sc && sc.placeText && KIDS_TEXT.test(sc.placeText)); return ev ? [K.cover].filter(Boolean) : kidsPlace(t, sc) ? [K.people, K.cover].filter(Boolean) : own ? [K.people_own || K.people].filter(Boolean) : []; }
  /* 사건(2026-11-29) — 계획 컷의 event 가 표(data/casual-tree-v2.json events)에 있으면 그 줄. 자유 장면 · 코스튬 컷엔 안 쓴다 */
  /* 틀 사건(「<틀>.<소품>」, 2026-11-29)도 — 풀이는 계획기 한 곳(lib/casual-plan.js eventRowOf). 계획기를 안 불러온 곳이면 표의 열쇠만 */
  function eventRow(t, sc) {
    if (!sc || !sc.event || sc.sfree || sc.xfree) return null;
    var C2 = root.AtelierCasualTreeV2;   /* 풀이는 공용 모듈(lib/casual-tree-v2.js eventRowOf) */
    return (C2 && C2.eventRowOf ? C2.eventRowOf(t, sc.event) : ((t.v2 && t.v2.events) || []).filter(function (x) { return x.key === sc.event; })[0]) || null;
  }
  function casualDetailsV2(sc, t, st) {
    var C=root.AtelierCasualTreeV2, out=[], f=C.frame(t,sc.frame);
    var p=C.place(t,sc.place), fam=C.family(t,sc.ofam), it=C.sceneItem?C.sceneItem(t,sc):C.item(t,sc.ofam,sc.item);
    var po=C.posture(t,sc.posture), su=C.support(t,sc.support), u=C.use(t,sc.use), pr=u&&C.prop(t,u.prop);
    var by=function(list,k){return list.find(function(r){return r.key===k})};
    var body=by(t.v2.body,sc.body), head=by(t.v2.head,sc.head), cam=by(t.v2.camera,sc.camera), gaze=by(t.v2.gaze,sc.gaze||(u&&u.gaze)||'');
    var bl = C.backLook(t, sc);   /* 뒷모습 돌아보기 — 돌아보는 어깨 · 손의 화면 쪽 · 얼굴 손의 팔(lib/casual-tree-v2.js) */
    /* 캐릭터만의 컷(own)은 그 컷의 장소 글(placeText) — 받침 · 장소 종류만 트리 장소(base)에서 빌린다(2026-11-13) */
    if(clean(sc.placeText)) out.push('Place: '+clean(sc.placeText)); else if(p) out.push('Place: '+p.en);
    kidsLines(t,sc).forEach(function(l){out.push(l)});
    if(u&&u.role) out.push(fill(T.casualRoleV2,{role:u.role}));
    if(C.companionAt(t,sc.place)) out.push(T.casualCompanionV2);
    var ev=eventRow(t,sc);   /* 사건 컷(2026-11-29 — 표 events): 몸 쪽 줄 대신 EVENT · ACTION */
    /* 기질 반응(2026-12-03, lib/temper.js · data/temper.json — 네 공방 같은 사본) — 계획의 reaction(행 id)을 표에서 다시 지어, 그 행이 대신하는 손 · 시선 · 표정 줄을 빼고 REACTION 한 줄.
       지금 캐릭터 기질(data/temper-cast.json)과 맞을 때만 — 없으면 지시문 그대로. 사건 글의 기질 말(「with a squeak」 · 「in surprise」 …)은 뺀다 */
    var TM=root.AtelierTemper, RX=TM?TM.forScene(sc,clean(st&&(st.mech||(st.source&&st.source.mech))||'')):null, RD=RX?TM.dropSides(RX,sc,!!ev):null, rAt=-1;
    if(ev) out.push(fill(T.casualEventV2,{event:RX?TM.stripEvent(ev.en,RX):ev.en}));
    var wt=(t.v2.weather||[]).find(function(r){return r.key===sc.weather});
    if(wt) out.push('Weather / season: '+wt.en+'.');
    var X=C.extras(t,sc);   /* 시간대 · 빛의 방향 · 화면 안 자리 · 옆모습의 가까운 팔 · 실내 여부(lib/casual-tree-v2.js extras, 2026-11-13) */
    if(X.time) out.push('Time of day: '+X.time+(X.look?'; '+X.look:'')+'.');   /* 빛 모습(2026-11-18 G — 표 ambience.looks) */
    if(X.light) out.push('Light direction: '+X.light+'.');
    if(X.moment&&!ev) out.push('Small moment: '+X.moment+'.');   /* 순간(2026-11-18 D — 표 moments) */
    var specs=(sc.ofeat||[]).indexOf('glasses')>=0?'; she wears thin-framed glasses':'';
    var ofree2=sc.ofree&&S.OUTFIT_FREE&&!isCostume(fam)&&!clean(sc.outfit), gc2=cosplayOutfit(sc,fam,st);   /* 옷 자유 컷(2026-11-09) — 노출 의상을 GPT · Claude 가 짓는다, 색 · 재단 줄 없이 */
    if(ofree2) out.push(S.OUTFIT_FREE+specs+'.');
    else if(clean(sc.outfit)) out.push('Outfit: '+clean(sc.outfit)+specs);
    else if(gc2) out.push('Outfit: '+gc2+(C.styleText&&C.styleText(t,sc)?'; '+C.styleText(t,sc):'')+specs, signatureLine(sc,st));
    else if(it) out.push('Outfit: '+costumeOutfit(it.en,st)+(C.styleText&&C.styleText(t,sc)?'; '+C.styleText(t,sc):'')+specs);   /* 옷 꾸밈(scene.ostyle, 2026-11-23 — 공용 모듈 styleText) */
    else if(fam) out.push('Outfit: '+costumeOutfit(fam.en,st)+(C.styleText&&C.styleText(t,sc)?'; '+C.styleText(t,sc):'')+specs);
    var oc2=!ofree2&&colorLine(sc,fam,st,!clean(sc.outfit)&&!gc2&&(it?it.en:''),C.patternText?C.patternText(t,sc,clean(sc.ocolor)):''); if(oc2) out.push(oc2);
    var cu2=!ofree2&&cutLine(sc,st); if(cu2) out.push(cu2);
    var si2=situLine(sc,fam,clean(sc.outfit)||(it&&it.en)||(fam&&fam.en)||'',X.indoor,st); if(si2) out.push(si2);
    if(fam&&fam.guide) out.push('Outfit note: '+fam.guide);
    if(ev) { var act=['face_close','chest_up','waist_up'].indexOf(sc.frame)>=0&&T.casualEventActionClose?T.casualEventActionClose:T.casualEventAction;   /* 가까운 사건 컷은 몸 전체 말 없는 ACTION(2026-11-30) */
      out.push(RX&&RX.replaces.indexOf('expr')>=0&&TM.stripAction?TM.stripAction(act):act);   /* 반응이 표정을 맡으면 「Her face shows …」 는 뺀다(2판) */
      if(RX) rAt=out.length; else out.push(T.casualEventGaze); }
    if(po&&!ev) out.push('POSTURE: '+po.en+'.');
    if(su&&su.en&&!ev) out.push('SUPPORT: '+su.en+'.');
    /* 머리가 몸을 따르면 머리 말은 싣지 않는다. 옆모습 · 뒤 3/4 몸이면 얼굴도 그쪽(game MGS 일상3 · 4 · 7) */
    /* 바로 위 카메라(camera no_body)엔 몸 방향 글을 뺀다 — 엎드린 몸에 「body facing the camera」 가 붙어 몸이 뒤집혔다(2026-11-26) */
    var bodyText = body && !(cam && cam.no_body && !body.far) && body.en+(body.profile_face&&head&&head.key==='with_body'?(gaze&&gaze.key==='camera'?', her face in profile too — only her eyes turn toward the camera':', her face in profile too, not turned toward the camera'):'')
      +(body.turned_face&&head&&head.key==='with_body'?', '+body.turned_face:'')
      +(X.side?', '+X.side.body:'');
    var TT = C.turnText ? C.turnText(t, sc) : null;   /* 고개 · 몸 좌우(scene.turn, 2026-11-20 — 공용 모듈 turnText) */
    if(ev){ var lockText=C.backLock?C.backLock(t,sc):'';   /* 사건 컷 — 프레이밍 · 카메라 · 화면 자리만(몸 방향 · 고개 · 뒤쪽 몸 줄 없음), 넓은 컷은 인물이 삼분의 일까지 */
      out.push('COMPOSITION: '+[(f&&f.en)||sc.frame,cam&&cam.en].concat(X.comp.filter(function(x){return x!==lockText}),sc.frame==='environmental'?[T.casualEventWide]:[]).filter(Boolean).join('; ')+'.'); }
    else out.push('COMPOSITION: '+[(f&&f.en)||sc.frame,(TT && TT.body) || bodyText,TT ? TT.head : head && head.key !== 'with_body' && (bl ? bl.head : head.en),cam&&cam.en].concat(X.comp, TT ? [TT.lock] : []).filter(Boolean).join('; ')+'.');
    var lens=C.lens(t,sc.frame);
    if(lens) out.push('Lens / perspective: '+(S.LENS_GUIDES[lens]?.[1]||lens));
    var r=C.hand(t,sc.right), both=r&&r.both&&sc.right===sc.left;
    if(ev){}   /* 사건 컷 — 손 · 소품 · 다리 · 시선은 사건이 정한다 */
    else if(both) out.push('BOTH HANDS: '+r.en+'.');
    else ['right','left'].forEach(function(side){
      var k=sc[side], h=C.hand(t,k), text;
      if(k==='prop') text=fill(T.handBusyV2,{side:side});
      else if(h) text=h.en.replace('{side}',side)+(h.elbow?', her elbow '+h.elbow:'');
      if (text && RD && RD.drop.indexOf(side) >= 0) { if (rAt < 0) rAt = out.length; return; }   /* 기질 반응이 이 손을 맡는다 */
      if (text) out.push(side.toUpperCase() + ' HAND: ' + text + X.where(side) + '.');
    });
    if (bl && bl.arm && !both && !ev) out.push(bl.arm);
    if(u&&pr&&!ev){
      var action=u.en.replace('{prop}',(pr.signature&&clean(sc.ownProp))||pr.en), side=sc.right==='prop'?'right':'left';
      out.push('PROP: '+(u.hands==='both'?fill(T.propBothV2,{action:action,right:u.grip.right,left:u.grip.left}):fill(T.propOneV2,{side:side,action:action}))+'.');
    }
    var lgt=C.legText?C.legText(t,sc):((C.leg(t,sc.legs)||{}).en||'');   /* 다리 줄 — 누운 자세는 그 자세의 다리 글 · 몸 방향(공용 모듈 legText, 2026-12-03) */
    if(lgt&&f&&f.legs&&!ev) out.push('LEGS: '+lgt+'.');
    if(gaze&&!ev&&!RX) out.push('GAZE: '+gaze.en+'.');
    var faceHidden=!ev&&body&&body.face_hidden&&!(head&&head.look_back);
    if(clean(sc.expr)&&!faceHidden&&!RX) out.push('EXPRESSION: '+((t.v2.expressions||{})[sc.expr]||exprNoGaze(S.EXPRESSION_DETAIL[sc.expr]||sc.expr))+'.');
    if(RX) out.splice(rAt>=0?rAt:out.length,0,TM.reactionLine(RX,RD));   /* 처음 뺀 줄 자리(브이 손 · 사건 시선), 없으면 표정 자리 */
    if(clean(sc.scene)) out.push('Scene note: '+(RX&&TM.stripScene?TM.stripScene(clean(sc.scene)):clean(sc.scene)));   /* 반응이 있으면 장면 메모의 기분 말(「happily」 · 「a shy smile」 …)은 뺀다(2판) */
    if(clean(sc.custom)) out.push('Note: '+clean(sc.custom));
    (S.LOCAL_AXES||[]).forEach(function(k){
      var v=sc.axes&&sc.axes[k];
      if(!v||v==='AUTO'||(S.ADVANCED_OPTIONS[k]||[]).indexOf(v)<0) return;
      if(k==='source_influence'&&isCostume(fam)) return;
      if((k==='skin_exposure'||k==='overall_intensity')&&cosModestOf(sc,st)) return;   /* 수위 낮춤 코스프레(2026-12-01) */
      var closeGuide=f&&f.close&&S.CLOSE_AXIS_GUIDES[k]&&S.CLOSE_AXIS_GUIDES[k][v];
      out.push(k+': '+v+' — '+(closeGuide||S.SCENE_AXIS_GUIDES[k][v][1]));
    });
    return out;
  }
  /* 버전2 장면 칸만 — 생성기 상태(st)에는 표 · 카드 · 화풍이 같이 들어 있다 */
  var SCENE_V2=['treeV','ostyle','era','place','ofam','item','ocolor','shade','expose','situ','ofree','sfree','xfree','posture','support','frame','body','head','camera','right','left','use','kind','legs','gaze','turn',
    'weather','time','moment','event','evkind','own','placeText','prop','ownProp','light','spot','depth','view','expr','preset','outfit','ofeat','scene','custom','axes','unlocked','unlockedAuto','cosplay','often','temper','reaction','poseBy','eventPose'];   /* temper · reaction — 기질(2026-12-03) */
  function sceneV2(st){var o={};SCENE_V2.forEach(function(k){if(st[k]!==undefined)o[k]=st[k]});return o}
  /* 일상컷 — 얼굴 · 화풍은 첨부 그림에 맡긴다(2026-11-03). 화풍 문장 · 얼굴 문장을 새로 주면 GPT 세션이 첨부 그림의 얼굴을 그 말대로 다시 그렸다
     (헬륨 메카 일상 — 사용자 「일상컷 저거 너무 이상해」 → 이 세 줄로 「이제 좀 낫네」). STYLE 은 「첨부 그림 그대로」, FACE 줄을 넣고, 표정은 얼굴 안에서 살짝만 */
  /* (2026-11-03 ~ 11-08 STYLE 은 「첨부 그림 그대로」(REF_STYLE)였다 — 2026-11-08 부터 그 화풍 문장. 아래 refLock) */
  /* 2026-11-06 사용자 — 카메라 · 자세가 아래 얼굴을 길게 · 턱을 무겁게 만들지 않게(원소공방과 같은 문장). 금지 목록(Do not add …)에도 두 낱말 */
  var REF_FACE = "FACE: exactly the face of the attached image — the same face shape, jawline, eye shape and size, nose, lips and their proportions, and the same skin rendering. From any camera angle or pose — low or high camera, chin resting on a hand, profile, looking back — keep the reference image’s face shape, jaw length and face length-to-width ratio; perspective and pose must never lengthen her lower face or make her jaw look heavier than in the reference. Do not add skin texture, pores, harder nose or lip modelling, a face lengthened by the camera angle, a heavy jaw, or any facial definition the attached image does not have.";
  /* 몸 라인(2026-11-07 꼬부기 초안 4 일상컷 — 사용자 「이대로 고정해줘」) — 첨부 그림의 몸매를 따르되 라인을 살짝 강조 */
  /* 2026-11-08 사용자 「첨부는 하고, 몸매만 따로 적자」 — 첨부 ① 은 갑옷이 몸을 가린다. 몸은 설계표 체형 문구(그 카드의 body type, 없으면 S.CARD_FIGURE)로 적는다.
     예전 BODY LINE(첨부 그림의 몸매를 따르되 살짝 강조)은 이 줄로 바뀌었다 */
  function refBody(st) {
    var p=((st&&st.params)||[]).find(function(q){return q&&q[0]==='body type'&&clean(q[1])&&q[1]!=='AUTO'&&q[1]!=='__custom__'});
    /* 2026-11-12 body type 이 없으면 종별 체형(S.CARD_BODY → S.VOCAB_EN.body), 그것도 없으면 CARD_FIGURE */
    /* 2026-11-16 그 다음은 설계표 종별 체형(data/face-design.json faces[번호].body — 그림 없는 진화 가족, tools/face-design.py spread) */
    /* 2026-11-29 2안을 고른 종(설계표 pick — lib/prompt-state.js designOf, variant 2)은 2안 체형이 CARD_BODY 보다 먼저 */
    var fd=st&&st.faceDesign, k=(fd&&fd.variant===2&&fd.body)||(S.CARD_BODY||{})[clean(st&&(st.mech||(st.source&&st.source.mech))||'')]||(fd&&fd.body), fig=(k&&S.VOCAB_EN&&S.VOCAB_EN.body[k])||S.CARD_FIGURE;
    /* 2026-11-12 사용자 「응 고쳐줘」 — 손으로 고른 체형도 세계 그림(①)과 같은 「값 — 풀이」 글 전체로(전엔 값 이름만) */
    var g=p&&S.PARAM_GUIDES['body type']&&S.PARAM_GUIDES['body type'][clean(p[1])];
    return 'BODY TYPE: '+(p?clean(p[1])+(g?' — '+g[1]:''):fig)+' — it reads clearly through the outfit. The attached image\'s armor hides her figure, so take her body shape from this line, not from the armor\'s outline; her head stays in natural adult proportion to her body.';
  }
  var REF_EXPR = ' Show it mildly, only with her brows, eyelids and mouth corners; her face shape and features stay exactly as in the attached image.';
  /* 사건 컷(EVENT 줄이 있는 SCENE, 2026-11-29 API 시험) — 표정은 분명하게: 약하게만 주면 첨부 그림의 웃는 얼굴로 돌아갔다. 얼굴 구조는 그대로 */
  var REF_EXPR_EVENT = ' Show it clearly — the feeling of the event reads at once in her brows, eyes and mouth; her face shape and features stay exactly as in the attached image.';
  /* 2026-11-08 사용자 「일상컷에 메카컷의 화풍을 따른다는 문구 대신 메카컷에 쓰인 화풍 문구를 붙여서」 — STYLE 줄은 그 화풍의 문장 그대로
     (일상컷 몫 CASUAL_STYLE_CORES — 메카컷 문장에서 장갑 말만 뺀 것). 얼굴은 여전히 FACE 줄이 첨부 그림에 잡는다. REF_STYLE 은 안 쓴다 */
  function refLock(text, st) {
    var out = [], faced = false, REF_BODY = refBody(st);
    String(text).split('\n\n').forEach(function (p) {
      if (/^FINAL CHECK: /.test(p)) return;
      if (/^AGE: the same adult woman as in the attached image/.test(p)) { out.push(REF_FACE, REF_BODY); faced = true; return; }
      var rx = /^EVENT — /m.test(p) ? REF_EXPR_EVENT : REF_EXPR;
      out.push(p.replace(/^EXPRESSION: .*$/m, function (l) { return l.replace(/\s+$/, '') + rx; }));
    });
    if (!faced) { var i = out.findIndex(function (p) { return /^CHARACTER: /.test(p); }); out.splice(i >= 0 ? i + 1 : 1, 0, REF_FACE, REF_BODY); }
    return out.join('\n\n');
  }
  /* 일상컷 자유 장면(2026-11-11 — S.FREE_SCENE) — 갈래 · 상황 자유(xfree) · 장면 자유(sfree) 컷. 코스튬 · 직접 쓴 옷이면 안 쓴다 */
  function isFreeScene(sc, fam) { return !!((sc.xfree || sc.sfree) && S.FREE_SCENE && !isCostume(fam) && !clean(sc.outfit)); }
  /* 자주 쓴 것 줄(2026-12-03) — 열쇠를 표 이름으로(표에 없는 열쇠는 버린다 — 주소로 임의 글이 들어오지 않게), 스물다섯 낱말이 넘으면 뒤 것부터 뺀다. 없으면 빈 글 */
  function oftenLine(F, keys) {
    var M = F.often && F.oftenMotifs || [], names = [].concat(keys || []).map(function (k) { var m = M.filter(function (x) { return x.key === k; })[0]; return m && m.en; }).filter(Boolean);
    while (names.length) { var l = fill(F.often, { often: names.join(', ') }); if (l.split(/\s+/).length <= 25) return l; names.pop(); }
    return '';
  }
  function freeScene(sc, expr, times, kinds, pair) {
    var F = S.FREE_SCENE, often = oftenLine(F, sc.often), out = [F.head, F.avoid].concat(often ? [often] : [], [sc.xfree ? F.xfree : F.sfree]);   /* often — 이 공방에서 요즘 자주 쓴 소품 · 놀이(2026-12-03, 계획의 often · 표 F.oftenMotifs) */
    var kd = sc.evkind && F.event ? (kinds || []).filter(function (r) { return r.key === sc.evkind; })[0] : null;   /* 사건 종류(2026-11-29 — 계획의 evkind, 표 event_kinds) */
    if (kd) out.push(fill(F.event, { kind: kd.en }));
    if (kd && F.eventDistance) out.push(F.eventDistance);   /* 사건의 거리(2026-11-30 — 가까운 사건도 · 묶음의 다른 사건 컷과 섞기) */
    if (pair) out.push(pair);   /* 기질 쌍(2026-12-03, lib/temper.js pairFor) — 얼굴만이 아니라 몸 동작 하나로 */
    var tm = (times || []).filter(function (r) { return r.key === sc.time; })[0];   /* 시간대(2026-11-18 사용자 B) — 자유 설계 칸도 계획기가 고른 시간대를 준다(비면 늘 따뜻한 밤 실내로 그렸다) */
    if (tm) out.push('Time of day (fixed): ' + tm.en + ' — set your scene at this time.');
    if ((sc.ofeat || []).indexOf('glasses') >= 0) out.push('She wears thin-framed glasses.');
    out.push(F.keep);
    if (expr) out.push('EXPRESSION: ' + expr + '.');
    if (clean(sc.custom)) out.push('Note: ' + clean(sc.custom));
    (S.FREE_AXES || []).forEach(function (k) {
      var v = sc.axes && sc.axes[k];
      if (!v || v === 'AUTO' || (S.ADVANCED_OPTIONS[k] || []).indexOf(v) < 0) return;
      out.push(k + ': ' + v + ' — ' + S.SCENE_AXIS_GUIDES[k][v][1]);
    });
    out.push(F.end);
    return out;
  }
  /* 자유 장면 지시문 — 우리 칸(CHARACTER · FACE · BODY TYPE · STYLE · OUTPUT · FRAME · WARDROBE · ANGLE · 한 명 · 인체)은 그대로, SCENE 만 주문. 크롭 · 시대 · 동료 · 돌아보기 줄은 장면 몫이라 없다 */
  function buildFreeCasual(st, name, sc, expr, output, frame, wardrobe, figure) {
    var TM = root.AtelierTemper, pair = TM ? TM.pairFor(sc, clean(st.mech || (st.source && st.source.mech) || '')) : '';
    var lines = [fill(T.casualCharacter, { name: name, type: typeOf(st) }), 'STYLE: ' + S.CASUAL_STYLE_CORES[styleRow(st.style)[0]], output,
      fill(frame, { frame: S.ASPECT_FRAME[clean(st.aspect)] || S.ASPECT_FRAME['2:3'] }), 'SCENE (chosen):\n' + freeScene(sc, expr, st.tree2 && st.tree2.times, st.tree2 && st.tree2.event_kinds, pair).join('\n')];
    if (clean(st.motifs)) lines.push('MOTIFS to echo lightly: ' + clean(st.motifs) + '.');
    lines.push(wardrobe, T.casualPose);
    return refLock(lines.concat(figure).join('\n\n'), st);
  }
  /* 일상컷 복근 줄(T.abs — 주 타입 격투 40마리, 식스팩 · 11자 반반) */
  function absLine(st) { var A=T.abs||{}, k=(A.by||{})[clean(st.mech||(st.source&&st.source.mech)||'')]; return k&&A[k]?[A[k]]:[]; }
  function buildCasualV2(st, name) {
    var C=root.AtelierCasualTreeV2, CT=root.AtelierCasualTree, t=C.make(st.tree2,st.tree), subj={gen:st.gen}, lines=[], motifs=clean(st.motifs);
    var sc=kidsScene(t,C.repair(t,sceneV2(st),subj)), body=t.v2.body.find(function(r){return r.key===sc.body})||{}, head=t.v2.head.find(function(r){return r.key===sc.head})||{};
    var close=S.CLOSE_FRAMES.indexOf(clean(sc.frame))>=0;
    if(isFreeScene(sc,C.family(t,sc.ofam)))
      return buildFreeCasual(st,name,sc,clean(sc.expr)&&((t.v2.expressions||{})[sc.expr]||exprNoGaze(S.EXPRESSION_DETAIL[sc.expr]||sc.expr)),T.casualOutputV2,T.casualFrameV2,T.casualWardrobe,[T.figureCasual,T.anatomy].concat(absLine(st),[T.bodyV2,T.handsV2]));
    lines.push(fill(T.casualCharacter,{name:name,type:typeOf(st)}));
    lines.push('STYLE: '+S.CASUAL_STYLE_CORES[styleRow(st.style)[0]]);
    var cos=isCostume(C.family(t,sc.ofam)), gcos=isCosplay(C.family(t,sc.ofam));
    lines.push(gcos?cosplayFrame(sc,st,'Output'):cos?T.casualOutputCostume:T.casualOutputV2);
    lines.push(fill(T.casualFrameV2,{frame:S.ASPECT_FRAME[clean(st.aspect)]||S.ASPECT_FRAME['2:3']}));
    if(close) lines.push(fill(T.casualCropV2,{edge:S.CROP_EDGE[clean(sc.frame)]}));
    if(sc.era==='release') lines.push(fill(T.casualEra,{year:CT.year(t.v1,subj)||'the year of her debut'}));
    var pkmHere=C.animalsAt&&C.animalsAt(t,sc.place);   /* 포켓몬이 사는 장소 — 배경에만(2026-11-23) */
    if(sc.era==='in_pokemon') lines.push(pkmHere?T.casualWorldPokemon:T.casualWorld);
    if(sc.era==='fantasy') lines.push(T.casualFantasy);
    if(CT.screens(t.v1,sc.place)) lines.push(T.casualScreens);
    lines.push('SCENE (chosen):\n'+casualDetailsV2(sc,t,st).join('\n'));
    if(motifs) lines.push('MOTIFS to echo lightly: '+motifs+'.');
    lines.push(gcos?cosplayFrame(sc,st,'Wardrobe'):cos?T.casualWardrobeCostume:close?T.casualWardrobeClose:T.casualWardrobe);
    lines.push(T.casualPose);
    /* 등이 카메라 쪽이고 고개를 어깨 너머로 돌렸을 때만 — 눈은 GAZE 줄이 정한다 */
    var evR=eventRow(t,sc);   /* 사건 컷(2026-11-29) — 돌아보기 줄 없음, 주변이 사건에 반응(world) */
    if(body.far&&head.look_back&&!evR) lines.push(T.casualLookBackV2);
    lines.push(C.companionAt(t,sc.place)?T.figureCompanion:evR&&evR.world&&!pkmHere?fill(T.figureEvent,{world:evR.world}):pkmHere?T.figurePokemon:T.figureCasual, T.anatomy);
    absLine(st).forEach(function(l){lines.push(l)});   /* 격투 포켓몬 복근(2026-11-12) */
    lines.push(T.bodyV2, T.handsV2);
    return refLock(lines.join('\n\n'), st);
  }
  function sourceName(st, source) {
    return clean(st.sourceName)?clean(st.sourceName)+' ('+source+')':source;
  }
  function typeOf(st) { return clean(st.series)||'unknown'; }
  function mainType(st) { return typeOf(st).split(/\s*\/\s*/)[0].toLowerCase(); }

  /* 종별 얼굴 설계(data/face-design.json 한 종) → FACE 줄의 낱말. 직접 고른 얼굴 항목은 빼고(IDENTITY 가 쥔다), 끈 경우·자료 없음이면 빈 줄 */
  function faceItems(st) {
    var rec=st&&st.faceDesign, t=rec&&rec.face;
    if(!t||st.faceDesignOn===false) return [];
    var chosen={}; paramValues(identityParams(st.params)).forEach(function(p){chosen[p[0]]=1});
    var ok=function(k){var d=S.PARAM_DEFS.find(function(d){return d.key===k});
      return !chosen[k]&&d&&d.options.some(function(o){return o[0]===t[k]&&o[0]&&o[0]!=='__custom__'})};
    var raw=function(k){return ok(k)?t[k]:''};
    var v=function(k){var x=raw(k);return x&&S.FACE_SOFT&&S.FACE_SOFT[k]&&S.FACE_SOFT[k][x]||x};   /* 긴 얼굴은 「살짝」(2026-11-09) */
    var longFace=S.FACE_SOFT&&Object.keys(S.FACE_SOFT).some(function(k){return S.FACE_SOFT[k][raw(k)]});
    var eye={large:'open rounded'}[v('eye shape')]||v('eye shape');
    var space={'close-set eyes':'close-set','average eye spacing':'average spacing','wide-set eyes':'wide-set'}[v('eye spacing')]||'';
    var join=function(a){return a.filter(Boolean).join(', ')};
    /* 보통 값은 싣지 않는다(2026-11-29 사용자 「e넣고 2번만 먼저하자」 — 얼굴 시험 E: 「balanced length · medium width · medium size」 가 거의 모두에게 붙어 얼굴을 한 꼴로 모았다) */
    var mid=function(k,n){return v(k)&&v(k)!==n};
    /* 어두운 피부엔 도톰한 입술 없이(2026-12-07 사용자 「어두운톤 계열 피부일때는 도톰한입술과 붉은 립스틱 느낌은 안하는게 좋을거 같아 … 다른 곳도 마찬가지」) —
       설계표는 tools/face-design.py 검사가 막고, 생성기에서 피부를 직접 deep · bronze 로 고르면 여기서 설계 입술을 보통 입술로 */
    var skinNow=(identityParams(st.params).filter(function(p){return p[0]==='skin tone'})[0]||[])[1]||rec.skin;
    var lips=function(){return /^(deep|bronze)$/.test(skinNow||'')&&/^(full lips|fuller lower lip)$/.test(raw('lips'))?'medium lips':v('lips')};
    var items=[join([v('face shape')&&v('face shape')+' face',mid('face length','balanced')&&v('face length')+' length',mid('face width','medium')&&v('face width')+' width']),
      v('jaw & chin'),v('cheeks'),join([eye&&eye+' eyes',mid('eye size','medium')&&v('eye size')+' size',v('eye tilt'),space]),v('eye detail'),   /* 광대 · 눈매 디테일 — 빈 값이면 없다(2026-11-29 외형 문구 늘리기) */
      v('eyebrows'),v('nose character')&&(/nose/.test(v('nose character'))?v('nose character'):v('nose character')+' nose'),lips()].filter(Boolean);
    if(longFace&&items.length) items[0]+=' — '+S.FACE_LONG_NOTE;   /* 늘어나지 않게 — 첫 묶음(얼굴형 · 길이 · 폭) 뒤 */
    return items;
  }
  function faceLine(st) { var items=faceItems(st); return items.length?fill(T.face,{items:items.join('; ')}):''; }
  /* 같은 설계의 머리 → HAIR 줄. 헤어스타일을 직접 고르면 줄 전체가 빠지고(머리 모양은 사람 것), 길이만 고르면 컷과 길이가,
     앞머리만 고르면 앞머리가 빠진다 — 고른 값과 설계가 서로 반대로 실리지 않게. 길이가 고정된 컷(픽시·보브)은 길이를 안 적는다.
     가르마(2026-11-29 — 설계에 있을 때만, 앞머리 뒤 「a … part」)는 가르마나 앞머리를 직접 고르면 빠진다(앞머리가 바뀌면 가르마가 보일지 모른다) */
  function hairItems(st) {
    var rec=st&&st.faceDesign, t=rec&&rec.hair;
    if(!t||st.faceDesignOn===false) return [];
    var chosen={}; identityParams(st.params).forEach(function(p){chosen[p[0]]=1});
    if(chosen.hairstyle) return [];
    var ok=function(k){var d=S.PARAM_DEFS.find(function(d){return d.key===k});
      return d&&d.options.some(function(o){return o[0]===t[k]&&o[0]&&o[0]!=='__custom__'})};
    var cut=!chosen['hair length']&&ok('hairstyle')?t.hairstyle:'', len=!chosen['hair length']&&ok('hair length')?t['hair length']:'';
    var bangs=!chosen.bangs&&ok('bangs')?t.bangs:'', part=!chosen.bangs&&!chosen.parting&&ok('parting')?t.parting:'', out=[];
    if(cut) out.push((len&&!S.HAIR_LENGTH_LIMITS[cut]?len+' ':'')+cut+(S.HAIR_BOLD&&S.HAIR_BOLD[cut]?' ('+S.HAIR_BOLD[cut]+')':''));   /* 과장된 2D 머리는 모양 풀이를 괄호로(2026-11-12) */
    else if(len) out.push(len+' hair');
    if(bangs) out.push(bangs==='none'?'no bangs':bangs);
    if(part) out.push(/^no /.test(part)?part:'a '+part);
    return out;
  }
  function hairLine(st) { var items=hairItems(st); return items.length?fill(T.hair,{items:items.join(', ')}):''; }
  /* 두 타입 종은 종의 메인색 머리에 둘째 타입색(S.TYPE_HAIR)을 보조로 섞는다(2026-11-10). 새 인물 만들기에서만, 머리색을 직접 고르면 빠진다 */
  function hairMixLine(st) {
    /* 2안(2026-11-29 A2 — 포켓몬은 그 종의 색 안에서) — 설계표 alt.hair_color 가 머리색을 글로 정한다. 1안은 지금 글 그대로(종의 메인색 · 두 타입 섞기) */
    var hc=st&&st.faceDesignOn!==false&&st.faceDesign&&clean(st.faceDesign.hair_color);
    if(hc&&!identityParams(st.params).some(function(p){return p[0]==='hair color';})) return fill(T.hairColor,{color:hc});
    var ty=typeOf(st).split(/\s*\/\s*/).map(function(x){return x.toLowerCase();}).filter(function(x){return x&&x!=='unknown';});
    if(ty.length<2||ty[0]===ty[1]) return '';
    if(identityParams(st.params).some(function(p){return p[0]==='hair color';})) return '';
    var c2=S.TYPE_HAIR[ty[1]];   /* 바탕은 종의 메인색, 보조색만 둘째 타입색 */
    if(!c2) return '';
    return fill(T.hairMix,{t2:ty[1],c2:c2});
  }
  /* 같은 설계의 인상(2026-11-09) → IMPRESSION 줄. 눈 색을 직접 고르면 눈 색만 빠진다(IDENTITY 가 쥔다) */
  function impressionLine(st) {
    var rec=st&&st.faceDesign, m=rec&&rec.impression;
    if(!m||st.faceDesignOn===false) return '';
    var v=S.IMPRESSION_VIBES[m.vibe];
    if(!v) return '';
    var chosen={}; identityParams(st.params).forEach(function(p){chosen[p[0]]=1});
    /* 나이는 AGE 줄(ageLine)이 쥔다(2026-12-06). 옛 값(impression.age early · mid)만 든 설계는 예전처럼 「 in her early twenties」 */
    var old=!rec.age&&S.IMPRESSION_AGES[m.age], a=old?' in her '+old[1]:'';
    var eyes=!chosen['eye color']&&clean(m.eyes)?clean(m.eyes)+' eyes; ':'';
    /* 종별 피부(2026-11-16 사용자 「1,2,3,4 로 해줘」) — 설계표 skin, 피부를 직접 고르면 빠진다 */
    var sk=!chosen['skin tone']&&rec.skin&&S.SKIN_WORDS&&S.SKIN_WORDS[rec.skin], skin=sk?' with '+sk:'';
    return fill(T.impression,{vibe:(/^[aeiou]/i.test(v[1])?'an ':'a ')+v[1],age:a,skin:skin,gaze:v[2],eyes:eyes,liner:v[3]});
  }
  /* 나이(2026-12-06 사용자 「공방마다 나이저장방식도 통일해줘. 삼국,원소,도시 쪽에 맞추면 돼.」) — 설계표 age(FACE_DESIGN.age 열쇠) → IMPRESSION 줄 바로 앞 AGE 줄, 표의 글 그대로.
     인상 줄과 같이 새 인물에만, 설계를 끄거나 나이를 직접 고르면(apparent age — IDENTITY 가 쥔다) 빠진다 */
  function ageLine(st) {
    var rec=st&&st.faceDesign, FD=S.FACE_DESIGN&&S.FACE_DESIGN.age;
    if(!rec||st.faceDesignOn===false||!rec.age||!FD||!FD[rec.age]) return '';
    if(identityParams(st.params).some(function(p){return p[0]==='apparent age';})) return '';
    return FD[rec.age];
  }

  /* ── 칸 꼴(2026-11-11 3단계 — 사용자 「초안 없이 다 진행해줘」) ──
     메카 지시문(새 인물 · 이어가기 · 개방)의 옛 줄 꼴 문단들을 삼국지 · 원소 공방과 같은 「머리말 + 다섯 칸」 으로 다시 놓는다. 글은 그대로 자리만 옮긴다.
     칸 머리 · 해부 줄 · Avoid 줄은 core 칸 틀(S.CORE_FRAME), 이 공방 몫(스위치 · 3칸 낱말 · 줄 머리 · 옛 줄 이름 가리키던 말)은 S.SECTIONS.
     스위치 S.SECTIONS.on 이 꺼졌거나 CORE_FRAME 이 없으면 옛 줄 꼴. buildPrompt(st, {sections:false}) 는 그 한 번만 옛 꼴(검사 · 견주기용). 일상컷은 여기 안 온다 */
  function sectionsOn(opt) { var SE=S.SECTIONS; return !!(S.CORE_FRAME&&SE&&SE.on)&&!(opt&&opt.sections===false); }
  /* 「No a, b or c.」 · 「…; no a, no b.」 → 금지 낱말 목록, 나머지 글은 그대로(원소 공방 splitNo 와 같은 일).
     조건이 붙은 금지는 제자리에: 「unless …」 가 붙은 낱말, 바로 뒤 마디가 「at most …」 인 금지(「No helmet; at most a slim headband …」 — 떼면 뒤 마디가 뜻을 잃는다).
     앞 마디가 Avoid 로 가서 문장 머리가 된 마디만 첫 글자를 올린다.
     whole — 고른 값의 풀이 글(IDENTITY · 고른 장면 값)에 쓴다: 통째로 「No a, b.」 인 문장만 옮기고, 한 지시에 딸린 마디(「…; no implied …」 · 「No added VFX: omit …」)는 그대로 둔다 */
  function splitNo(text, whole) {
    var keep=[], avoid=[], sens=clean(text).split(/\.\s+(?=[A-Z])/);
    sens.forEach(function(sen,i){
      var dot=i<sens.length-1||/\.$/.test(sen), parts=sen.replace(/\.$/,'').split(/;\s*/), k=[], cut=false;
      if(whole&&!/^No [^:;]+$/.test(sen.replace(/\.$/,''))) { keep.push(sen.replace(/\.$/,'')+(dot?'.':'')); return; }
      parts.forEach(function(p,j){
        if(!/^no\s/i.test(p)||/^at most\b/i.test(parts[j+1]||'')) { k.push(p); return; }
        var left=[];
        p.replace(/^no\s+/i,'').split(/,\s*(?:no\s+)?|\s+or\s+(?:no\s+)?/i).map(clean).filter(Boolean).forEach(function(x){
          if(/\bunless\b/.test(x)) left.push('no '+x); else avoid.push(x);
        });
        if(left.length) k.push(left.join(', ')); else if(!k.length) cut=true;
      });
      if(k.length) keep.push((cut||/^no\s/.test(k[0])?k.join('; ').replace(/^./,function(c){return c.toUpperCase()}):k.join('; '))+(dot?'.':''));
    });
    return {text:keep.join(' '),avoid:avoid};
  }
  /* lines = 옛 줄 꼴의 문단들(차례 그대로) · kind = create | reference | overdrive · genre = 3칸 머리의 갈래(폼 이름).
     문단을 머리로 알아보고 칸에 놓는다 — 모르는 문단은 머리만 고쳐 4칸에 그대로(잃지 않는다) */
  function toSections(lines, kind, genre) {
    var CF=S.CORE_FRAME, SE=S.SECTIONS, avoid=[];
    var head=[], p1=[], keepHer=[], look=[], bodyLines=[], armor=[], worn=[], expose=[], shot=[], fx=[], chosen=[], rules=[];
    var rest=function(p){return p.slice(p.indexOf(':')+1).replace(/^\s+/,'')};
    var low=function(p){return p.replace(/^[A-Z][A-Z ]*[A-Z](?=:| \(| to )/,function(h){return SE.heads[h]||h.charAt(0)+h.slice(1).toLowerCase()})};
    var no=function(t,whole){var r=splitNo(t,whole);if(!r.avoid.length)return t;avoid=avoid.concat(r.avoid);return r.text};   /* 옮길 금지가 없으면 글자 그대로 */
    var each=function(p){return p.split('\n').map(function(l){return no(l,true)}).join('\n')};
    var sentences=function(t){return clean(t).split(/\.\s+(?=[A-Z])/).map(function(x,i,a){return i<a.length-1?x+'.':x})};
    var hasFace=lines.some(function(p){return /^FACE \(/.test(p)});
    var core=CF.anatomy.replace(/^[^:]*:\s*/,'').replace(/\.$/,'').split(/;\s*/);   /* 해부 줄의 마디 — 공방 BODY · HANDS 줄에서 글자 그대로 겹치는 것만 뺀다 */
    lines.forEach(function(p){
      var m, t, i, s;
      if(/^(?:INPUT|SOURCE|SUBJECT): /.test(p)) head.push(low(p));
      else if(/^STYLE: /.test(p)) p1.push(no(rest(p)).replace(SE.faceRef.from,hasFace?SE.faceRef.line:SE.faceRef.none));
      else if((m=p.match(/^FACE \(([^)]*)\): /))) look.push('Face — '+m[1]+': '+p.slice(m[0].length));
      else if(/^(?:HAIR|HAIR COLOR|AGE): |^IMPRESSION /.test(p)) look.push(low(p));   /* AGE — 설계표 나이(2026-12-06) → 2칸 「Age: …」, 인상 줄 바로 앞 */
      else if(p.indexOf(T.identity)===0) look.push(each(low(p)));
      else if(/^FORM — [A-Z]+: /.test(p)) {
        i=p.indexOf('\nFORM NOTE: ');
        armor.push(SE.heads.FORM+': '+no(rest(i<0?p:p.slice(0,i))));
        if(i>=0) armor.push(low(p.slice(i+1)));
      }
      else if(/^(?:FORM NOTE|ARMOR|MECHA SILHOUETTE|MECHA DETAILS): /.test(p)) armor.push(low(p));
      else if(/^PALETTE: |^WEAR(?: \([^)]*\))?: |^HEAD: |^MOTIFS to keep: /.test(p)) worn.push(low(p));
      else if(/^EXPOSURE: /.test(p)) expose.push(low(p));
      else if(/^TYPE EFFECTS: /.test(p)) fx.push(low(p));
      else if(/^OUTPUT: /.test(p)) {
        t=rest(p); i=kind==='overdrive'?-1:t.indexOf(T.card);
        s=sentences(i<0?t:t.slice(0,i));
        head.push('Output: '+s[0]);
        if(i>=0) {   /* 새 인물 · 이어가기 — 카드 구도 글(T.card) 앞은 「첨부 그림의 그 사람」, 뒤는 자세 */
          if(s.length>1) keepHer.push(s.slice(1).join(' ').replace(SE.formRef.from,SE.formRef.to));
          shot.push('Composition: '+T.card);
          if(clean(t.slice(i+T.card.length))) shot.push('Pose: '+clean(t.slice(i+T.card.length)));
        } else if(s.length>3) {   /* 개방 — 그대로 둘 것(2칸 맨 위) · 바꿀 것(3칸) · 금지(Avoid) · 같은 그림(4칸) */
          keepHer.push(s[1]); armor.push(no(s.slice(2,-1).join(' '))); shot.push(s[s.length-1]);
        } else if(s.length>1) shot.push(s.slice(1).join(' '));
      }
      else if(/^ONE FIGURE ONLY\./.test(p)) rules.push(no(p).replace(/^ONE FIGURE ONLY\./,'One figure only.'));   /* 줄 머리 꼴(R4) — 게임 · 책 공방과 같이 */
      else if(/^ANATOMY: /.test(p)) bodyLines.push(SE.heads.ANATOMY+': '+no(rest(p)));
      else if(/^BODY: /.test(p)) bodyLines.push(low(p).replace(core[0]+'; ',''));
      else if(/^HANDS: /.test(p)) {
        t=rest(p); s=rest(T.hands);
        if(/\bhands\b/.test(core.join(' '))&&t.indexOf(s)===0) t=clean(t.slice(s.length));   /* 「natural human hands.」 는 해부 줄의 손 말과 겹친다 */
        if(t) bodyLines.push('Hands: '+t);
      }
      else chosen.push(each(low(p)));   /* 고른 장면 값 묶음(규칙 줄 + 값) · NOTE · 모르는 문단 */
    });
    var uniq=avoid.filter(function(x,i,a){return a.indexOf(x)===i});
    var block=function(a){return a.filter(Boolean).map(function(x){return String(x).replace(/\n{2,}/g,'\n')}).join('\n')};
    return [head, [CF.s1].concat(p1), [CF.s2].concat(keepHer,look,bodyLines,[CF.anatomy]),
      [fill(CF.s3,{costume:SE.costume,genre:genre})].concat(armor,worn,expose), [CF.s4].concat(shot,fx,chosen),
      [CF.s5].concat(rules,uniq.length?[fill(CF.avoid,{list:uniq.join(', ')})]:[])].map(block).join('\n\n');
  }


  function wardrobeContext(st) { return { atelier: 'pkm', card: (st.mech || (st.source || {}).mech || ''), world: 'mecha', variant: [st.form || st.stage || '', st.design || 1, st.outputMode || 'action'].join(':') }; }
  function planWorldWardrobe(st, choice) { if (String(st.outfit || '').trim()) return null; return root.AtelierWorldWardrobe.plan(buildPromptBase(st), wardrobeContext(st), choice); }
  function worldWardrobeOptions(st) { if (String(st.outfit || '').trim()) return []; return root.AtelierWorldWardrobe.candidates(buildPromptBase(st), wardrobeContext(st)); }
  function buildPrompt(st, opt) {
    var text = buildPromptBase(st, opt);
    if (!st || st.worldWardrobe == null || st.outputMode === 'casual' || String(st.outfit || '').trim()) return text;
    var W = root.AtelierWorldWardrobe, ctx = wardrobeContext(st);
    return W.render(text,W.resolve(text,ctx,st.worldWardrobe),ctx);
  }
  function buildPromptBase(st, opt) {
    st = Object.assign({}, st || {}, { worldWardrobe: undefined });
    st=st||{};
    var mode=st.outputMode||'action';
    if(mode==='portrait') mode='action';   /* 옛 저장값 — 폼 초상·기준 시트는 없어졌다 */
    if(['action','casual'].indexOf(mode)<0) throw new Error('Unknown output mode: '+mode);
    var identity=st.identityMode||'create';
    if(['create','reference'].indexOf(identity)<0) throw new Error('Unknown identity mode: '+identity);
    var style=styleRow(st.style)[0];
    var source=clean(st.mech||(st.source&&st.source.mech)||'');
    if(!source) throw new Error('Source creature is required');
    var name=sourceName(st,source), motifs=clean(st.motifs), lines=[];
    /* 버전2 장면(treeV 2)이고 버전2 표가 오면 버전2 줄로. 버전1 기록은 버전1 그대로 조립한다(장부 · 지시문 묶음이 옛 컷을 다시 만들 수 있게) */
    if(mode==='casual'&&st.tree2&&st.treeV===2) {
      if(!root.AtelierCasualTreeV2||!st.tree) throw new Error('Casual tree v2 needs lib/casual-tree-v2.js and data/casual-tree.json');
      return buildCasualV2(st,name);
    }
    if(mode==='casual') {
      /* 일상컷은 트리 길(시대 → 장소 → 하는 일 → 의상 → 구도)로 짓는다(2026-10-29, game-atelier 에서 옮김 — B안). 예전 갈래·예시는 변환표로 옮긴다.
         차례도 game 과 같다 — FRAME 바로 밑에 CROP·시대 줄·SCENE, 그 뒤에 옷·각도 줄(맨 아래 SCENE 은 고른 프레이밍이 첨부 그림의 구도에 졌다).
         pkm 몫: 첫 등장 무렵(세대의 해), 포켓몬 세계, 동료 묶음이면 동료 줄. ANGLE·손·고정값은 그대로 */
      var CT=root.AtelierCasualTree, tree=st.tree, subj={gen:st.gen};
      if(!CT||!tree) throw new Error('Casual tree is required (data/casual-tree.json)');
      var sc=CT.repair(tree,CT.fromLegacy(tree,st),subj,S.CLOSE_FRAMES);
      var close=S.CLOSE_FRAMES.indexOf(clean(sc.frame))>=0;
      if(isFreeScene(sc,CT.family(tree,sc.ofam)))   /* 자유 장면(2026-11-11) — 버전1 계획 컷도 같은 주문 */
        return buildFreeCasual(st,name,sc,clean(sc.expr)&&(S.EXPRESSION_DETAIL[sc.expr]||sc.expr),T.casualOutput,T.casualFrame,T.casualWardrobe,[T.figureCasual,T.anatomy,T.body,T.hands,T.handsCasual]);
      lines.push(fill(T.casualCharacter,{name:name,type:typeOf(st)}));
      lines.push('STYLE: '+S.CASUAL_STYLE_CORES[style]);
      var cos1=isCostume(CT.family(tree,sc.ofam)), gcos1=isCosplay(CT.family(tree,sc.ofam));
      lines.push(gcos1?cosplayFrame(sc,st,'Output'):cos1?T.casualOutputCostume:T.casualOutput);
      lines.push(fill(T.casualFrame,{frame:S.ASPECT_FRAME[clean(st.aspect)]||S.ASPECT_FRAME['2:3']}));
      if(close) lines.push(fill(T.casualCrop,{edge:S.CROP_EDGE[clean(sc.frame)]}));
      if(sc.era==='release') lines.push(fill(T.casualEra,{year:CT.year(tree,subj)||'the year of her debut'}));
      var pkmHere1=CT.animals&&CT.animals(tree,sc.place);
      if(sc.era==='in_pokemon') lines.push(pkmHere1?T.casualWorldPokemon:T.casualWorld);
      if(sc.era==='fantasy') lines.push(T.casualFantasy);
      if(CT.screens(tree,sc.place)) lines.push(T.casualScreens);
      lines.push('SCENE (chosen):\n'+casualDetails(sc,tree,st).join('\n'));
      if(motifs) lines.push('MOTIFS to echo lightly: '+motifs+'.');
      lines.push(gcos1?cosplayFrame(sc,st,'Wardrobe'):cos1?T.casualWardrobeCostume:close?T.casualWardrobeClose:T.casualWardrobe);
      lines.push(T.casualPose);
      var lb=S.LOOK_BACK||{};
      if((lb.orient||[]).indexOf(clean(sc.orient))>=0||(lb.pose||[]).indexOf(clean(sc.pose))>=0) lines.push(T.casualLookBack);
      lines.push(CT.companion(tree,sc.place)?T.figureCompanion:pkmHere1?T.figurePokemon:T.figureCasual, T.anatomy, T.body, T.hands, T.handsCasual);
      return refLock(lines.join('\n\n'), st);
    }
    var form=st.form||'light';
    if(form!=='overdrive'&&!S.FORM_LINES[form]) throw new Error('Unknown form: '+form);
    var source_line='SOURCE: '+name+', '+typeOf(st)+' type.';
    if(form==='overdrive') {
      var base=st.baseForm||'reference';
      if(!S.OPEN_LINES[base]) throw new Error('Unknown base form: '+base);
      lines.push(fill(T.overdriveInput,{base:base==='reference'?'normal':base+'-form'}));
      lines.push(source_line);
      lines.push('STYLE: '+S.ACTION_STYLE_CORES[style]);
      lines.push(fill(T.overdriveOutput,{open:S.OPEN_LINES[base],energy:S.TYPE_ENERGY[mainType(st)]||'its source energy'}));
      if(clean(st.formOverride)) lines.push('FORM NOTE: '+clean(st.formOverride));
      if(clean(st.custom)) lines.push('NOTE: '+clean(st.custom));
      lines.push(T.figure, T.body, T.handsKeep);
      return sectionsOn(opt)?toSections(lines,'overdrive',form.toUpperCase()):lines.join('\n\n');
    }
    var reference=identity==='reference';
    lines.push(reference?T.referenceInput:T.createInput);
    lines.push(source_line);
    if(!reference) {
      var colors=palette(st);
      if(colors.length) lines.push('PALETTE: '+colors.join(', ')+'.');
    }
    lines.push('STYLE: '+S.ACTION_STYLE_CORES[style]);
    if(!reference) {
      lines.push(fill(T.subject,{name:clean(st.sourceName)||source}));
      if(motifs) lines.push('WEAR (user choice): '+motifs+'.');
      else {
        var wear=wearClauses(st);
        if(wear.length) lines.push('WEAR: '+wear.join('; ')+'.');
      }
      var head=headFeatureLine(st);
      if(head) lines.push('HEAD: '+head+'.');
      var face=faceLine(st), hair=hairLine(st);
      if(face) lines.push(face);
      if(hair) lines.push(hair);
      var mix=hairMixLine(st); if(mix) lines.push(mix);   /* 두 타입 머리색(2026-11-10) */
      var age=ageLine(st); if(age) lines.push(age);   /* 나이(2026-12-06 — FACE_DESIGN.age 글) */
      var imp=impressionLine(st); if(imp) lines.push(imp);   /* 인상(2026-11-09) */
    } else if(motifs) lines.push('MOTIFS to keep: '+motifs+'.');
    lines.push(S.FORM_LINES[form]+(clean(st.formOverride)?'\nFORM NOTE: '+clean(st.formOverride):''));
    lines.push(T.armor);   /* 단단한 장갑(2026-11-08) — 바디슈트 무늬로 그려지지 않게 */
    /* 메카 실루엣 · 타입 표현 — 새 인물 만들기의 선택 옵션(2026-11-06). 고른 것이 없으면 줄도 없다(지금 지시문 그대로) */
    /* 의상 디테일(2026-11-29 — 설계표 outfit_detail, 설계를 켰을 때) — 실루엣 줄 바로 뒤 MECHA DETAILS 줄. 설계에 없으면 줄도 없다(지시문 그대로) */
    var odet=st.faceDesignOn!==false&&st.faceDesign&&st.faceDesign.outfit_detail||null;
    if(!reference&&(st.mecha||odet)&&st.mechaTable&&root.AtelierConceptMecha)
      root.AtelierConceptMecha.lines(st.mechaTable,typeOf(st).toLowerCase().split(/\s*\/\s*/),st.mecha,odet).forEach(function(l){lines.push(l);});
    var mx=mechaExposure(st,source); if(mx) lines.push(mx);   /* 메카 폼 노출 — 네 곳 가운데 두 곳(2026-11-08) */
    lines.push(reference?fill(T.referenceOutput,{FORM:form.toUpperCase(),card:T.card}):fill(T.createOutput,{card:T.card}));
    var chosen=actionDirection(st.action).concat(sceneDetails(st,'action'));
    if(chosen.length) lines.push(T.sceneRule+'\n'+chosen.join('\n'));
    if(!reference) {
      var values=paramValues(identityParams(st.params));
      if(values.length) lines.push(T.identity+'\n'+values.map(function(p){return p[0]+': '+p[1]}).join('\n')+
        (values.some(function(p){return p[0]==='body measurements (B/W/H)'})?'\n'+T.measurement:''));
    }
    /* 기질(2026-12-03, lib/temper.js worldFor) — 새 인물이고 그 종 기질(data/temper-cast.json)이 있으면 base 의 world.empty 행(손에서 나는 힘 · 빈손)이 기본 자세 · 손 · 턱 줄을 대신한다 */
    var WR=!reference&&root.AtelierTemper?root.AtelierTemper.worldFor(source,'empty'):null;
    var hands=[T.hands];
    if(!chosen.length&&!WR) hands.push(T.handsDefault);
    hands.push(reference?T.handsWear:T.handsArmor);
    lines.push(T.figure, T.anatomy, T.body, hands.join(' '));
    var built=sectionsOn(opt)?toSections(lines,reference?'reference':'create',form.toUpperCase()):lines.join('\n\n');
    return WR?worldTemper(built,WR):built;
  }
  /* 세계컷 기질 — 기본 자세 문장에 쥐는 법 · 엷은 표정을 붙이고(몸 자세 · 구도 줄 턱 말은 기질 전 그대로 — 2026-12-04), 타입 효과의 「one open hand」 에 쥐는 법(grip)을 붙인다.
     옷 · 색 · 구도는 그대로. 줄 꼴 · 칸 꼴 둘 다 같은 글자를 바꾼다 */
  function worldTemper(text, r) {
    var stance=T.createOutput.split('{card} ')[1]||'', t=String(text), hand=/\b([Oo]ne open hand)\b(?!,)/;
    var fx=r.grip&&hand.test(t);
    if(fx) t=t.replace(hand,'$1, '+r.grip+',');
    var base=(stance.split(';')[0]||'').replace(/^Default stance is\s*/,'');   /* 2026-12-04 「기본서기도 이전 자세로 해줘. 정면보는 포즈말고」 — 몸 자세는 기질 전 기본 자세(「a standing, card-ready pose」), 구도 줄 턱 말도 그대로 */
    var pose=root.AtelierTemper.worldPose(r,'empty',fx,null,false,base);
    if(stance) t=t.replace(stance,pose.charAt(0).toUpperCase()+pose.slice(1));
    if(root.AtelierTemper.worldFace) t=root.AtelierTemper.worldFace(t,r);   /* 4판(2026-12-03) — 눈에 기대는 기질(졸린 · 수줍은 · 시크)이면 얼굴 · 인상 줄의 어긋나는 눈 말을 뺀다. 빈손이라 받침 말 빼기(stripProp)는 없다 */
    return t;
  }
  /* 메카 폼 노출(2026-11-08 「pkm쪽도 삼국지처럼 장갑 일부 여는 식으로」) — 네 곳 가운데 종 이름 해시로 두 곳, 폼이 달라도 같은 곳 */
  function fnv(t){var h=2166136261;t=String(t);for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;}
  function mechaOpenings(name,level){
    var O=S.MECHA_OPENINGS||[], n=level==='moderate'?1:(S.MECHA_OPEN_N||2), k=clean(name); if(!O.length||!k||level==='low') return [];
    var order=O.map(function(o){return o.key;});
    return O.slice().sort(function(a,b){return fnv(k+'|'+a.key)-fnv(k+'|'+b.key);}).slice(0,n).sort(function(a,b){return order.indexOf(a.key)-order.indexOf(b.key);});
  }
  function mechaExposure(st,source){
    var op=mechaOpenings(clean(st&&st.sourceName)||source,clean(st&&st.mechaExposure));   /* 막혀서 낮춘 단계 — moderate 한 곳 · low 없음 */
    return op.length&&S.MECHA_EXPOSE?fill(S.MECHA_EXPOSE,{open:op.map(function(o){return o.en;}).join(', and ')}):'';
  }
  function words(text) { return (String(text).match(/\S+/g)||[]).length; }
  /* ① GPT 임의 설계 주문(2026-11-11, S.FREE_DESIGN) — 우리 ① 지시문(칸 꼴 · 줄 꼴 둘 다)에서 우리 것만 뽑아 설계 주문을 쓴다.
     concept 는 data/concept-mecha.json — 그 종 타입 추천 큰 실루엣을 고를 목록으로 준다(추천이 없으면 「없음」 빼고 전부) */
  /* 칸 채우기(2026-11-18 — 세 칸 규칙, 삼국지 · 원소 worldFill* 와 같은 꼴). 우리 경장 ① 지시문(text)을 그대로 두고 칸만 비운다:
     머리 줄 값 → [HAIRSTYLE: …], 우리 실루엣 글 → [ARMOR SILHOUETTE: …](목록 — 그 타입 추천에서 우리 것 빼고), 실루엣 줄 뒤 Design idea 줄, Pose 줄 뒤 Setting detail 줄(채우거나 지운다).
     Face · Impression 줄은 앞머리만 지키면 바꿔도 된다. 자세는 우리 것이라 Stance 줄은 없다.
     타입 효과 줄 값 → [TYPE EFFECTS: …] — 우리 효과 표(C.fx × 그 종 타입, lib/concept-mecha.js lines 와 같은 글)의 손 · 몸 · 주변 문장에서 하나씩, 이 차례로(같은 날 「우리거 안에서 고르는 느낌이 안들던데」) */
  /* 세계컷 여섯 장(2026-11-29 사용자 「세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장」 · 「B6 추천대로 1,2랑 우리설계 다 다르게 · B7 고정 해제 · B8 넣어줘 · B9 체형만 꼭 바꾸게」):
     x = { alt: { text: 우리 2안 지시문(light-prompt2.txt), st: 그 저장값 } | null, colours: { sourceAppearance, cardColor, series } | null(머리색 칸 목록 — 그 종의 색) }.
     GPT 설계는 우리 1안 · 2안 둘 다와 헤어스타일 · 머리색 · 체형 · 실루엣 · 얼굴 칸이 다르다(목록에서 둘 다 뺀다). 눈색만 우리 것을 써도 된다(B9 — 피부는 Impression 줄) */
  var PF_HAIR='[HAIRSTYLE: …]', PF_HCOL='[HAIR COLOUR: …]', PF_SIL='[ARMOR SILHOUETTE: …]', PF_FX='[TYPE EFFECTS: …]', PF_BODY='[BODY TYPE: …]', PF_IDEA='Design idea: …', PF_SET='Setting detail: …';
  /* 의상 디테일 칸(2026-11-29 세계컷 확장) — 우리 디테일 줄(칸 꼴 「Costume details:」 · 줄 꼴 「MECHA DETAILS:」) 값 → [COSTUME DETAILS: …]. 목록은 메카 표 부위 부품(detail.parts, skin 값 빼고) */
  var PF_DET='[COSTUME DETAILS: …]', DET_LINE=/^(Costume details|MECHA DETAILS):\s*/;
  var PF_FREE=/^(Face —[^:]*:|FACE[^:]*:|Impression[^:]*:|IMPRESSION[^:]*:|Expression:|EXPRESSION:)/;
  var noDot=function(x){return clean(x).replace(/\.$/,'');};
  var HCOL_LINE=/^(Hair color|HAIR COLOR):\s*/, HCOL_OURS=/^(?:Hair color|HAIR COLOR):\s*her hair is (.+?), one of the creature's own colours\.?$/m;
  function freeTypes(text, st) {
    var m=String(text||'').match(/^(?:Source|SOURCE):\s*(.*?),\s*([a-z][a-z \/]*?) type\.?\s*$/im);
    return { name:m?clean(m[1]):clean((st||{}).mech||''), ty:(m?m[2]:typeOf(st||{})).toLowerCase().split(/\s*\/\s*/).filter(function(x){return x&&x!=='unknown';}) };
  }
  /* 우리 한 안의 실루엣 · 머리 · 체형 · 머리색(지시문 글에서) */
  function freeOurs(text, st, all) {
    var t=String(text||''), setKey=((((st||{}).mecha||{}).set)||{}).silhouette||'';
    var sil=all.filter(function(x){return x.key===setKey&&t.indexOf(noDot(x.en))>=0;})[0]||all.filter(function(x){return t.indexOf(noDot(x.en))>=0;})[0]||null;
    var hl=t.split('\n').filter(function(l){return /^(Hair|HAIR):\s*\S/.test(l);})[0]||'';
    var dl=t.split('\n').filter(function(l){return DET_LINE.test(l);})[0]||'';
    return { sil:sil, hair:hl?noDot(hl.replace(/^(Hair|HAIR):\s*/,'')):'', body:clean(((t.match(/^body type:\s*(.*)$/m)||[])[1])||''), hcol:clean((HCOL_OURS.exec(t)||[])[1]||''),
      det:dl?noDot(dl.replace(DET_LINE,'')).split(/;\s*/).map(clean).filter(Boolean):[] };
  }
  function freeOpts(text, st, concept, x) {
    x=x||{};
    var t=String(text||''), all=((concept&&concept.silhouettes)||[]).filter(function(s){return clean(s.en);}), ty=freeTypes(t,st).ty, keys=[];
    ty.forEach(function(k){ ((((concept&&concept.types)||{})[k]||{}).silhouette||[]).forEach(function(s){ if(keys.indexOf(s)<0) keys.push(s); }); });
    var o1=freeOurs(t,st,all), o2=x.alt?freeOurs(x.alt.text,x.alt.st,all):null, mine=[o1.sil,o2&&o2.sil].filter(Boolean);
    var pool=keys.length?keys.map(function(k){return all.filter(function(s){return s.key===k;})[0];}).filter(Boolean):all;
    var list=pool.filter(function(s){return mine.indexOf(s)<0;});
    /* 두 GPT 설계가 서로 다른 실루엣을 고를 만큼 남지 않으면(한 타입 셋 — 1안 · 2안이 둘을 썼다) 나머지 실루엣을 뒤에 보탠다 */
    if(list.length<2) all.forEach(function(s){ if(s.key!=='none'&&mine.indexOf(s)<0&&list.indexOf(s)<0) list.push(s); });
    var fxT=ty.length?ty:['normal'], fx={hand:[],body:[],space:[]}, tf=(concept&&concept.type_fx)||{};
    ((concept&&concept.fx)||[]).forEach(function(f){ if(!fx[f.where]) return; fxT.forEach(function(k){ var w=tf[k]||tf.normal; if(!w) return;
      var s=f.en.replace(/\{(glow|motes|ground)\}/g,function(m,n){return w[n];}); s=s[0].toUpperCase()+s.slice(1)+'.'; if(fx[f.where].indexOf(s)<0) fx[f.where].push(s); }); });
    var bodiesAll=[S.CARD_FIGURE].concat(Object.keys((S.VOCAB_EN||{}).body||{}).map(function(k){return S.VOCAB_EN.body[k];})).filter(function(b,i,a){return b&&a.indexOf(b)===i;});
    var oursBody=[o1.body,o2&&o2.body].filter(Boolean);
    return { sil:o1.sil?noDot(o1.sil.en):'', sil2:o2&&o2.sil?noDot(o2.sil.en):'', list:list.map(function(s){return noDot(s.en);}), hair:o1.hair, hair2:o2?o2.hair:'', fx:fx,
      body:o1.body, body2:o2?o2.body:'', bodies:bodiesAll.filter(function(b){return oursBody.indexOf(b)<0;}),   /* 체형 — 우리 둘 다 빼고(B9 「체형만 꼭 바꾸게」) */
      hcol2:o2?o2.hcol:'', hcols:x.colours?hairColourChoices(x.colours,o2?o2.hcol:''):null,   /* 머리색 — 그 종의 색에서 1안 메인색 · 2안 빼고(B7) */
      det:o1.det, det2:o2?o2.det:[], dets:freeDetails(concept), silAll:all };   /* 의상 디테일(2026-11-29) — 부위마다 목록 · 우리 1안 · 2안 */
  }
  /* 의상 디테일 목록 — [{part, en}] 부위 차례, skin(노출을 올리는 값)은 뺀다 */
  function freeDetails(concept) {
    var D=(concept&&concept.detail)||null, out=[]; if(!D) return out;
    (D.parts||[]).forEach(function(pt){ ((concept.parts||{})[pt]||[]).forEach(function(o){ if(clean(o.en)&&!o.skin) out.push({part:pt,key:o.key,en:noDot(o.en),not_with:o.not_with||[]}); }); });
    return out;
  }
  /* 얼굴 칸 아홉(2026-11-19 일곱 + 2026-11-29 B8 광대 · 눈매 디테일) — 칸마다 얼굴 설계표 선택지(PARAM_DEFS)에서 우리 1안 · 2안 것을 뺀 글, 두 GPT 설계도 칸마다 다르게.
     눈색은 우리 것을 써도 된다(B9 — 목록 앞에 우리 눈색) · 목록이 하나뿐인 칸(광대 · 눈매 디테일 셋 가운데 우리가 둘을 썼다)은 두 설계가 같아도 된다 */
  var PF_FACE=[['face shape','FACE SHAPE',' face'],['jaw & chin','JAW',''],['cheeks','CHEEKS',''],['eye shape','EYE SHAPE',' eyes'],['eye color','EYE COLOUR',' eyes'],['eye detail','EYE DETAIL',''],['eyebrows','BROWS',''],['nose character','NOSE',''],['lips','LIPS','']];
  var PF_FACE_LINE=/^(Face —[^:]*:|FACE[^:]*:)/, pfTok=function(l){return '['+l+': …]';};
  function faceLow(text) { var L=String(text||'').split('\n'); return ((L.filter(function(l){return PF_FACE_LINE.test(l);})[0]||'')+' '+(L.filter(function(l){return /^(Impression|IMPRESSION)/.test(l);})[0]||'')).toLowerCase(); }
  function oursEyes(text) { var m=(String(text||'').split('\n').filter(function(l){return /^(Impression|IMPRESSION)/.test(l);})[0]||'').match(/;\s*([^;]*\beyes)\s*;/); return m?clean(m[1]):''; }
  function freeFace(text, x) {
    var lows=[faceLow(text)].concat(x&&x.alt?[faceLow(x.alt.text)]:[]), out={};
    PF_FACE.forEach(function(f){
      var d=(S.PARAM_DEFS||[]).filter(function(y){return y.key===f[0];})[0], soft=((S.FACE_SOFT||{})[f[0]])||{};
      var ph=function(v){ return f[0]==='nose character'?(/nose/.test(v)?v:v+' nose'):v+f[2]; };
      var opts=(d?d.options:[]).map(function(o){return o[0];}).filter(function(v){return v&&v!=='__custom__'&&v!=='AUTO';});
      var said=function(v){ return [ph(v),ph(soft[v]||v)].concat(f[0]==='eye shape'&&v==='large'?['open rounded eyes']:[]); };   /* 큰 눈은 Face 줄에 「open rounded eyes」(faceItems) */
      var hits=lows.map(function(low){ return opts.filter(function(v){return said(v).some(function(y){return low.indexOf(y.toLowerCase())>=0;});}).sort(function(a,b){return ph(b).length-ph(a).length;})[0]||''; });
      var seen={}, keep=f[0]==='eye color'?[oursEyes(text)].concat(x&&x.alt?[oursEyes(x.alt.text)]:[]).filter(Boolean):[];
      var list=keep.concat(opts.filter(function(v){return hits.indexOf(v)<0;}).map(ph)).filter(function(y){ if(seen[y]) return false; seen[y]=1; return true; });
      out[f[0]]={ label:f[1], ours:hits[0]?ph(hits[0]):'', ours2:hits[1]?ph(hits[1]):'', keep:keep, list:list };
    });
    return out;
  }
  function freeTemplate(text, st, concept, x) {
    // A freely redesigned silhouette must not inherit the reference garment's seams.
    // The fill checker calls this same template, so generated and checked text agree.
    var snapshot = st && st.worldWardrobe;
    if (snapshot && snapshot.version === 1 && snapshot.options && snapshot.options.length) {
      var addition = '\n' + snapshot.label + ': ' + snapshot.options.map(function (o) { return o.en; }).join('; ') + '. ' + snapshot.preserve;
      text = String(text).replace(addition, '');
    }
    var o=freeOpts(text,st,concept,x), t=String(text||'');
    if(o.sil) t=t.split(o.sil).join(PF_SIL);
    var L=t.split('\n'), hi=-1;
    L=L.map(function(l,i){ var m=l.match(/^(Hair|HAIR):\s*\S/); if(m&&hi<0){ hi=i; return m[1]+': '+PF_HAIR+'.'; } return l; });
    if(hi<0){ var ii=L.findIndex(function(l){return /^hairstyle:\s*/i.test(l);});
      if(ii>=0) L[ii]=L[ii].match(/^hairstyle:\s*/i)[0]+PF_HAIR+'.';
      else { var fi=L.findIndex(function(l){return PF_FREE.test(l);}); L.splice(fi>=0?fi+1:1,0,'Hair: '+PF_HAIR+'.'); hi=fi>=0?fi+1:1; } }
    if(o.hcols){   /* 머리색 칸(B7 — 고정 해제) — 우리 머리색 줄을 칸으로, 없으면(한 타입 종 1안) 머리 줄 바로 뒤에 */
      var ci=L.findIndex(function(l){return HCOL_LINE.test(l);}), up=/^HAIR/.test(L[hi]||'');
      if(ci>=0) L[ci]=L[ci].match(HCOL_LINE)[1]+': '+PF_HCOL+'.'; else L.splice((hi>=0?hi:L.length-1)+1,0,(up?'HAIR COLOR':'Hair color')+': '+PF_HCOL+'.'); }
    var ffi=L.findIndex(function(l){return PF_FACE_LINE.test(l);}), toks=PF_FACE.map(function(f){return pfTok(f[1]);}).join('; ')+'.';   /* Face 줄 → 얼굴 칸 */
    if(ffi>=0) L[ffi]=L[ffi].match(PF_FACE_LINE)[1]+' '+toks; else L.splice(1,0,'Face: '+toks);
    var imi=L.findIndex(function(l){return /^(Impression|IMPRESSION)/.test(l);}); if(imi>=0) L[imi]=L[imi].replace(/;\s*[^;]*\beyes\s*;/,';');   /* 눈색은 EYE COLOUR 칸이 쥔다 */
    var bi=L.findIndex(function(l){return /^body type:\s*\S/.test(l);}); if(bi>=0) L[bi]='body type: '+PF_BODY;
    var xi=L.findIndex(function(l){return /^(Type effects|TYPE EFFECTS):\s*/.test(l);});
    if(xi>=0) L[xi]=L[xi].match(/^(Type effects|TYPE EFFECTS):\s*/)[1]+': '+PF_FX;
    else { var p0=L.findIndex(function(l){return /^(Pose:|POSE:|OUTPUT:)/.test(l);}); L.splice(p0>=0?p0+1:L.length,0,'Type effects: '+PF_FX); }
    var si=L.findIndex(function(l){return l.indexOf(PF_SIL)>=0;});
    if(si<0){ var ai=L.findIndex(function(l){return /^(Armor|ARMOR):/.test(l);}); si=ai>=0?ai+1:L.length; L.splice(si,0,'Silhouette: '+PF_SIL+'.'); }
    if(o.dets.length){   /* 의상 디테일 칸 — 우리 줄이 있으면 그 값을, 없으면(디테일 없는 1안) 실루엣 줄 바로 뒤에 */
      var di=L.findIndex(function(l){return DET_LINE.test(l);});
      if(di>=0) L[di]=L[di].match(DET_LINE)[1]+': '+PF_DET+'.'; else { di=si+1; L.splice(di,0,(/^MECHA/.test(L[si])?'MECHA DETAILS':'Costume details')+': '+PF_DET+'.'); }
      si=di;
    }
    L.splice(si+1,0,PF_IDEA);
    var pi=L.findIndex(function(l){return /^(Pose:|POSE:|OUTPUT:)/.test(l);});
    L.splice(pi>=0?pi+1:L.length,0,PF_SET);
    return L.join('\n');
  }
  var PF_SLOTS=function(){ var m={}; m[PF_HAIR]='hair'; m[PF_HCOL]='hcol'; m[PF_SIL]='sil'; m[PF_FX]='fx'; m[PF_BODY]='body'; m[PF_DET]='det'; PF_FACE.forEach(function(f){ m[pfTok(f[1])]='face_'+f[0]; }); return m; };
  var pfEsc=function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');};
  var pfSplit=function(){ return new RegExp('('+Object.keys(PF_SLOTS()).map(pfEsc).join('|')+')'); };
  var fillRe=function(tl,keys){ var M=PF_SLOTS(); return new RegExp('^'+tl.split(pfSplit()).map(function(x){ if(M[x]){keys.push(M[x]);return '(.+?)';} return pfEsc(x); }).join('')+'$'); };
  var hasSlot=function(tl){ return pfSplit().test(tl); };
  /* 채운 효과 글 → 표의 문장들(긴 것부터 앞에서 맞춘다). 못 맞춘 글이 남으면 null */
  function fxSplit(o, txt) { var all=[].concat(o.fx.hand,o.fx.body,o.fx.space).sort(function(a,b){return b.length-a.length;}), out=[], r=clean(txt);
    while(r){ var hit=all.filter(function(y){return r.indexOf(y)===0;})[0]; if(!hit) return null; out.push(hit); r=clean(r.slice(hit.length)); } return out; }
  /* 채운 글에서 칸 값 */
  function freeFillPicks(text, st, concept, filled, x) {
    var T0=freeTemplate(text,st,concept,x).split('\n').map(clean), F=String(filled||'').split('\n').map(clean), out={};
    T0.forEach(function(tl){ if(!hasSlot(tl)) return; var keys=[], re=fillRe(tl,keys);
      F.forEach(function(fl){ var m=re.exec(fl); if(m) keys.forEach(function(k,n){ out[k]=clean(m[n+1]); }); }); });
    return out;
  }
  /* 채운 글이 틀을 지켰나 — 틀린 것 목록(빈 목록이면 통과). other — 다른 GPT 설계 글(둘이 헤어스타일 · 머리색 · 실루엣 · 얼굴 칸이 달라야 한다) */
  /* 검사 말은 낱말 표(lib/prompt-spec.js FREE_DESIGN.msg)에서 — 화면 코드에 한글을 두지 않는다(tests/words.cjs) */
  var FM = function (k) { return ((S.FREE_DESIGN || {}).msg || {})[k] || k; };
  /* 의상 디테일 칸 검사 — 목록 글 그대로 둘 · 서로 다른 부위 · 우리 1안 · 2안 둘과 같은 짝 아님 · 고른 실루엣이 쥔 부위 · 맞지 않는 실루엣(not_with) 아님 */
  function detErrors(o, got) {
    var v=clean(got.det), out=[];
    if(!v||/…/.test(v)) return [FM('det_empty')];
    var picks=noDot(v).split(/;\s*/).map(clean).filter(Boolean), rows=picks.map(function(p){ return o.dets.filter(function(d){return d.en===noDot(p);})[0]||null; });
    if(rows.length!==2) return [FM('det_two')+v.slice(0,60)];
    rows.forEach(function(r,i){ if(!r) out.push(FM('det_off')+picks[i].slice(0,60)); });
    if(out.length) return out;
    if(rows[0].part===rows[1].part) out.push(FM('det_part')+rows[0].part);
    var key=function(a){return a.slice().sort().join('|');}, mine=key(rows.map(function(r){return r.en;}));
    [o.det,o.det2].forEach(function(d){ if(d&&d.length&&key(d)===mine) out.push(FM('det_same')+d.join('; ').slice(0,60)); });
    var sil=got.sil!=null?o.silAll.filter(function(s){return noDot(s.en)===noDot(got.sil);})[0]:null;
    if(sil) rows.forEach(function(r){ if((sil.owns||[]).indexOf(r.part)>=0||r.not_with.indexOf(sil.key)>=0) out.push(FM('det_clash')+r.en.slice(0,50)); });
    return out;
  }
  function freeFillErrors(text, st, concept, filled, other, x) {
    var o=freeOpts(text,st,concept,x), errs=[], got={};
    var T0=freeTemplate(text,st,concept,x).split('\n').map(clean).filter(Boolean), F=String(filled||'').split('\n').map(clean).filter(Boolean);
    if(!F.length||!/^SUMMARY:\s*\S/.test(F[0])) errs.push(FM('no_summary')); else F=F.slice(1);
    var j=0;
    for(var i=0;i<T0.length;i++){
      var tl=T0[i], fl=F[j];
      if(tl===PF_SET){ if(fl&&fl.indexOf('Setting detail:')===0){ if(/…/.test(fl)) errs.push(FM('set_empty')); j++; } continue; }
      if(fl==null){ errs.push(FM('line_missing')+tl.slice(0,60)); continue; }
      if(tl===PF_IDEA){ if(!/^Design idea:\s*\S/.test(fl)||/…/.test(fl)) errs.push(FM('idea_empty')); else got.idea=fl; j++; continue; }
      if(hasSlot(tl)){ var keys=[], m=fillRe(tl,keys).exec(fl);
        if(!m) errs.push(FM('outside_changed')+tl.slice(0,60)); else keys.forEach(function(k,n){ got[k]=clean(m[n+1]); }); j++; continue; }
      var fm=PF_FREE.exec(tl);
      if(fm){ if(fl.indexOf(fm[1])!==0) errs.push(FM('line_head')+tl.slice(0,40)); j++; continue; }
      if(fl!==tl) errs.push(FM('line_changed')+tl.slice(0,60)); j++;
    }
    if(j<F.length) errs.push(FM('line_added')+F[j].slice(0,60));
    if(got.hair!=null){ var gh=got.hair.toLowerCase(); if(!gh||/…/.test(gh)) errs.push(FM('hair_empty'));
      else [o.hair,o.hair2].forEach(function(h){ var core=String(h||'').split(/\s*\(|,/)[0].toLowerCase(); if(core&&gh.indexOf(core)>=0) errs.push(FM('hair_same')+h+')'); }); }   /* 우리 1안 · 2안 머리의 첫 마디(괄호 풀이 · 앞머리 앞) */
    if(got.hcol!=null&&o.hcols){ if(!clean(got.hcol)||/…/.test(got.hcol)) errs.push(FM('hcol_empty')); else if(o.hcols.indexOf(noDot(got.hcol).toLowerCase())<0) errs.push(FM('hcol_off')+got.hcol.slice(0,60)); }
    if(got.sil!=null&&o.list.indexOf(noDot(got.sil))<0) errs.push(FM('sil_off')+got.sil.slice(0,60));
    if(got.body!=null&&o.bodies.indexOf(clean(got.body))<0) errs.push(FM('body_off')+got.body.slice(0,60));
    if(got.det!=null) detErrors(o,got).forEach(function(e){errs.push(e);});
    if(got.fx!=null){ var fs=fxSplit(o,got.fx);
      if(!fs) errs.push(FM('fx_off')+got.fx.slice(0,60));
      else if(fs.length!==3||o.fx.hand.indexOf(fs[0])<0||o.fx.body.indexOf(fs[1])<0||o.fx.space.indexOf(fs[2])<0) errs.push(FM('fx_order')); }
    var fo=freeFace(text,x);   /* 얼굴 칸 — 목록 글 그대로(우리 1안 · 2안 것 뺌 — 눈색은 우리 것도 된다) */
    PF_FACE.forEach(function(f){ var v=got['face_'+f[0]]; if(v==null) return;
      if(!clean(v)||/…/.test(v)) errs.push(f[1]+FM('slot_empty')); else if(fo[f[0]].list.indexOf(noDot(v))<0) errs.push(FM('face_off')+f[1]+': '+v.slice(0,50)); });
    if(other){ var e2=freeFillPicks(text,st,concept,other,x);
      if(got.hair&&e2.hair&&got.hair.toLowerCase()===e2.hair.toLowerCase()) errs.push(FM('two_hair'));
      if(got.hcol&&e2.hcol&&o.hcols&&o.hcols.length>1&&noDot(got.hcol).toLowerCase()===noDot(e2.hcol).toLowerCase()) errs.push(FM('two_hcol'));
      if(got.sil&&e2.sil&&noDot(got.sil)===noDot(e2.sil)) errs.push(FM('two_sil'));
      PF_FACE.forEach(function(f){ var a=got['face_'+f[0]], b=e2['face_'+f[0]]; if(f[0]==='eye color'||fo[f[0]].list.length<2) return; if(a&&b&&noDot(a)===noDot(b)) errs.push(FM('two_face')+f[1]); }); }
    return errs;
  }
  /* 머리 갈래 둘(2026-11-26 — FREE_DESIGN.fill.family, 네 공방 같은 꼴) — 포켓몬은 머리 열쇠가 없어 우리 지시문 머리 줄을 갈래의 rx 로 맞춰 그 갈래는 뺀다.
     2026-11-29 — 우리 2안 머리가 든 갈래도 뺀다(GPT 설계가 2안과 같은 갈래로 가지 않게). oursText 는 글 하나 또는 목록 */
  function hairFamilyPair(oursText, seed) {
    var F=(S.FREE_DESIGN||{}).hairFamilies||[], n=F.length; if(n<3) return null;
    var texts=(Array.isArray(oursText)?oursText:[oursText]).filter(Boolean).map(String);
    var h=hashStr(seed)%100003, skip=F.map(function(f){ return texts.some(function(t){ return new RegExp(f.rx,'i').test(t); }); }), out=[];
    if(n-skip.filter(Boolean).length<2) skip=F.map(function(){return false;});
    for(var k=0;k<n&&out.length<2;k++){ var j=(h+k*3)%n; if(!skip[j]&&out.indexOf(j)<0) out.push(j); }
    return out.length===2?[F[out[0]],F[out[1]]]:null;
  }
  function buildFree(text, st, concept, near, x) {   /* near — 비슷한 등록 ① 요약들(tools/design-near.cjs, 2026-11-18) · x — 우리 2안 · 그 종의 색(위) */
    var F=S.FREE_DESIGN, FL=F.fill;
    if(!FL) return buildFreeOld(text, st, concept, near);
    var o=freeOpts(text,st,concept,x), tn=freeTypes(text,st);
    var wear=String(text||'').split('\n').filter(function(l){return /^(Wear|WEAR(?: \(user choice\))?|Head|HEAD):\s*/.test(l);}).map(function(l){return noDot(l.replace(/^[^:]+:\s*/,''));}).join('; ');
    var num=function(a){return a.map(function(y,i){return (i+1)+') '+y;}).join(' ');}, both=function(a,b){return [a,b].filter(Boolean).join(' / ');};
    var c1=x&&x.colours?((S.CARD_HUE||{})[clean(x.colours.cardColor).toLowerCase()]||'')+'':'', ours1hcol=c1?'the creature\'s main colour ('+c1+')':'the creature\'s main colour';
    return [fill(FL.head,{name:tn.name,type:tn.ty.join(' / ')||'unknown'}), o.hair2&&FL.both?FL.both:'', fill(FL.hair,{ours:both(o.hair,o.hair2)||'see the prompt'}), (function(hf){ return hf&&FL.family?fill(FL.family,{f1:hf[0].en,f2:hf[1].en}):''; })(hairFamilyPair([o.hair,o.hair2],tn.name+'|free')),
      o.hcols&&FL.hcol?fill(FL.hcol,{ours:both(ours1hcol,o.hcol2),list:o.hcols.map(function(y,i){return (i+1)+') '+y;}).join('; ')}):'',
      FL.body&&o.body?fill(FL.body,{ours:both(o.body,o.body2),list:o.bodies.map(function(y,i){return (i+1)+') '+y;}).join('; ')}):'',
      fill(FL.sil,{list:o.list.map(function(y,i){return (i+1)+') '+y;}).join('; ')}),
      FL.det&&o.dets.length?fill(FL.det,{ours:[o.det.join('; '),o.det2.join('; ')].filter(Boolean).map(function(y){return '\u201c'+y+'\u201d';}).join(' / ')||'none',
        lists:((concept&&concept.detail&&concept.detail.parts)||[]).map(function(pt){ var r=o.dets.filter(function(d){return d.part===pt;}); return r.length?((F.detailParts||{})[pt]||pt)+' — '+r.map(function(d,i){return (i+1)+') '+d.en;}).join('; '):''; }).filter(Boolean).join(' | '),
        owns:o.list.map(function(y,i){ var s1=o.silAll.filter(function(s){return noDot(s.en)===y;})[0], ow=((s1&&s1.owns)||[]).filter(function(k){return (F.detailParts||{})[k];}); return (i+1)+') '+(ow.length?ow.map(function(k){return F.detailParts[k];}).join(', '):'none'); }).join('; ')}):'', FL.face?fill(FL.face,{lists:(function(fo){ return PF_FACE.map(function(f){ return f[1]+' — '+fo[f[0]].list.map(function(y,i){return (i+1)+') '+y;}).join('; '); }).join(' | '); })(freeFace(text,x))}):'', fill(FL.idea,{wear:wear||'the creature\'s own shape'}), FL.fx?fill(FL.fx,{hand:num(o.fx.hand),body:num(o.fx.body),space:num(o.fx.space)}):'', FL.free, FL.two,
      near&&near.length?fill(FL.near,{near:near.map(function(y,i){return (i+1)+') '+y;}).join('; ')}):'', FL.out, FL.sep,
      freeTemplate(text,st,concept,x)].filter(Boolean).join('\n\n');
  }
  function buildFreeOld(text, st, concept, near) {
    var F=S.FREE_DESIGN, L=String(text||'').split('\n');
    var pick=function(re){ for(var i=0;i<L.length;i++){ var m=L[i].match(re); if(m) return clean(L[i].slice(m[0].length)); } return ''; };
    var styleText=(function(){ var i=L.indexOf('1. STYLE'); if(i>=0) return clean(L[i+1]); return pick(/^STYLE:\s*/); })();
    var src=pick(/^(Source|SOURCE):\s*/).match(/^(.*?),\s*([a-z][a-z \/]*?) type\.?$/i);   /* 「Bulbasaur (이상해씨), grass / poison type.」 — 저장값엔 타입이 없다 */
    var ty=(src?src[2]:typeOf(st||{})).toLowerCase().split(/\s*\/\s*/).filter(function(x){return x&&x!=='unknown';});
    var sil=[], all=(concept&&concept.silhouettes)||[];
    ty.forEach(function(t){ (((concept&&concept.types)||{})[t]||{}).silhouette&&concept.types[t].silhouette.forEach(function(k){ if(sil.indexOf(k)<0) sil.push(k); }); });
    var list=(sil.length?sil.map(function(k){return all.filter(function(x){return x.key===k;})[0];}):all).filter(function(x){return x&&clean(x.en);});
    var hair=pick(/^(Hair color|HAIR COLOR):\s*/i), body=pick(/^body type:\s*/);
    var wear=[pick(/^(Wear|WEAR(?: \(user choice\))?):\s*/), pick(/^(Head|HEAD):\s*/)].filter(Boolean).join(' ');   /* 머리 특징(귀 · 뿔 · 볏)도 우리 것 */
    var form=pick(/^(Costume:|FORM — LIGHT:)\s*/), armor=pick(/^(Armor|ARMOR):\s*/), expo=pick(/^(Exposure|EXPOSURE):\s*/);
    var comp=pick(/^Composition:\s*/)||(function(){ var o=pick(/^OUTPUT:\s*/), i=o.indexOf('Vertical 2:3'); return i>=0?o.slice(i):''; })();
    var eyes=(pick(/^(Impression|IMPRESSION)[^:]*:\s*/).match(/;\s*([^;]*\beyes)\s*;/)||['',''])[1];   /* 우리 눈색 — Impression 줄(같은 날) */
    var pose=pick(/^Pose:\s*/)||((pick(/^OUTPUT:\s*/).match(/Default stance is[^.]*\./)||[''])[0]);   /* 자세는 우리 것(2026-11-11) */
    comp=comp.replace(/\s*Default stance is[^.]*\.?\s*$/,'');
    var name=src?clean(src[1]):clean((st||{}).mech||'');
    /* 우리 설계의 얼굴 · 머리(2026-11-18 세계컷 GPT 설계안) — Face 줄 앞 세 마디 · Hair 줄 첫 마디 */
    var oFace=pick(/^(Face —[^:]*:|FACE:)\s*/).split(';').slice(0,3).map(clean).filter(Boolean).join(', '), oHair=pick(/^(Hair|HAIR):\s*/).split(/[.;]/)[0];
    var ours=[oFace?'face — '+oFace:'', oHair?'hair — '+clean(oHair):''].filter(Boolean).join('; ');
    return [fill(F.head,{name:name,type:ty.join(' / ')||'unknown'}), F.free,
      styleText?fill(F.style,{style:styleText}):'', wear?fill(F.wear,{wear:wear}):'',
      pick(/^(Colours|PALETTE):\s*/)?fill(F.palette,{palette:pick(/^(Colours|PALETTE):\s*/)}):'',
      hair?fill(F.hair,{hair:hair}):F.hairAuto, body?fill(F.body,{body:body}):'',
      form?fill(F.armor,{form:form,armor:armor.charAt(0).toUpperCase()+armor.slice(1)}):'',
      list.length?fill(F.silhouette,{list:list.map(function(x,i){return (i+1)+') '+x.en.replace(/\.$/,'');}).join('; ')}):'',
      fill(F.effects,{type:ty.join(' and ')||'her'}), F.face, expo?fill(F.expose,{exposure:expo}):'',
      comp?fill(F.composition,{composition:comp}):'', pose?fill(F.pose,{pose:pose}):'', eyes?fill(F.eyes,{eyes:eyes}):'', ours&&F.ours?fill(F.ours,{ours:ours}):'', F.summary||'', near&&near.length&&F.near?fill(F.near,{near:near.map(function(x,i){return (i+1)+') '+x;}).join('; ')}):'', F.second, F.check||'', F.end].filter(Boolean).join('\n\n');
  }
  root.AtelierPrompt={planWorldWardrobe:planWorldWardrobe,worldWardrobeOptions:worldWardrobeOptions,
    styleRow:styleRow,paramValues:paramValues,identityParams:identityParams,
    sourceFeatures:sourceFeatures,palette:palette,wearClauses:wearClauses,
    faceItems:faceItems,faceLine:faceLine,hairItems:hairItems,hairLine:hairLine,hairMixLine:hairMixLine,mechaOpenings:mechaOpenings,sectionsOn:sectionsOn,splitNo:splitNo,casualDetails:casualDetails,casualDetailsV2:casualDetailsV2,outfitShade:outfitShade,hueOfHair:hueOfHair,sceneV2:sceneV2,buildPrompt:buildPrompt,buildFree:buildFree,creatureColours:creatureColours,mainHue:mainHue,hairColourChoices:hairColourChoices,hairFamilyPair:hairFamilyPair,freeFace:freeFace,freeTemplate:freeTemplate,freeFillErrors:freeFillErrors,freeFillPicks:freeFillPicks,words:words};
})(window);
