/* 프롬프트 계약 (2026-10-02 간결화). 화면 없이 node 로 돈다.
   - 새 인물: 첨부 없이 한 장. 원작 특징은 "어떻게 입나"(WEAR) 로만 — 장착점·가림·FAIL 법조문은 없다.
   - 이어가기: 확정한 그림을 첨부하고 장갑 겹만 바꾼다. 외형 값·색·입는 법을 다시 싣지 않는다.
   - 개방: 그 폼 그림을 첨부하고 같은 그림에서 판만 연다.
   - 일상: 평상복. 장갑·폼 말이 새지 않는다. */
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const ctx={window:{},console}; vm.createContext(ctx);
for(const f of ['prompt-spec','casual-tree','figures','toolkit','prompt-anthro','prompt-lifestyle'])
  vm.runInContext(fs.readFileSync('lib/'+f+'.js','utf8'),ctx);
const {AtelierSpec:S,AtelierPrompt:P,AtelierLifestyle:L}=ctx.window;
const app=JSON.parse(fs.readFileSync('data/source-appearance.json','utf8')).entries;
const cards=JSON.parse(fs.readFileSync('data/card.json','utf8')).cards.character;
const tree=JSON.parse(fs.readFileSync('data/casual-tree.json','utf8'));
const words=t=>(t.match(/\S+/g)||[]).length;
function input(name,extra){
 const c=cards.find(x=>x.name===name||x.en===name);
 return {mech:c.name,sourceName:c.en,series:[c.element,c.element2].filter(Boolean).join(' / '),
  sourceAppearance:app[String(c.no)],style:'glossy_promo',params:[],outputMode:'action',identityMode:'create',form:'light',tree,gen:c.gen,...extra};
}
/* 줄 꼴 계약 — 아래 검사는 줄 이름(INPUT · FORM — · HAIR COLOR …)과 문단 자리를 본다. 2026-11-11 부터 메카 지시문은 칸 꼴(머리말 + 다섯 칸)로 나가고
   줄 꼴은 칸 꼴 스위치를 끈 판(buildPrompt(st,{sections:false}))으로 남았다 — 칸 꼴은 같은 글을 자리만 옮긴 것이고 tests/prompt-sections.cjs 가 마디마다 견준다.
   실제로 나가는 칸 꼴의 화풍 · 예산은 맨 아래 「칸 꼴」 에서 따로 본다. 일상컷은 칸 꼴이 아니라 그대로다 */
const build=(name,extra)=>P.buildPrompt(input(name,extra),{sections:false});
const buildSec=(name,extra)=>P.buildPrompt(input(name,extra));
assert(Object.values(S).every(x=>typeof x!=='function'),'spec stays data');
assert.equal(S.ART_STYLES.length,19);   // 2026-11-08 anime_25d · anime_25d_gloss · 2026-11-29 anime_25d_gloss_r2(기본 화풍 2판)
/* 2026-11-11 그림 없는 열하나를 내렸다 — 정의(18)는 기록으로 남고, 새 작업에서 고르는 것은 일곱 */
assert.deepEqual(Array.from(S.LIVE_STYLES,r=>r[0]),['cinematic_semi_real','glossy_promo','mecha_cinematic_keyart','anime_gloss','gloss_daylight','anime_25d','anime_25d_gloss','anime_25d_gloss_r2']);
assert.deepEqual(Array.from(Object.keys(S.RETIRED_STYLES)).sort(),['anime_illust','bright_catalog','cel_anime','game_cgi','game_keyart','glossy_kr_game','ink_wash','painterly','photoreal','retro_anime','semi_real_paint']);
assert(!S.RETIRED_STYLES[S.DEFAULT_STYLE],'기본 화풍은 내린 화풍이 아니다');
assert(!S.PROMPT_LINES.anatomy.includes('enlargement'),'ANATOMY 에 신체 과장 금지 말 없음(2026-11-07 — 체형 줄과 부딪혔다)');   // 2026-11-06 anime_gloss · 2026-11-07 gloss_daylight
assert.equal(S.DEFAULT_STYLE,'anime_25d_gloss_r2','기본 화풍은 애니 2.5D 광택 · 2판(IMAGE_RULES 와 같이 — 2026-11-29, 그 전 anime_25d_gloss 2026-11-08)');
assert(/glossy sheen/.test(S.ACTION_STYLE_CORES.anime_25d_gloss)&&/glossy sheen/.test(S.CASUAL_STYLE_CORES.anime_25d_gloss)&&!/glossy sheen/.test(S.ACTION_STYLE_CORES.anime_25d)&&!/glossy sheen/.test(S.CASUAL_STYLE_CORES.anime_25d),'피부 광택은 새 키에만 — anime_25d 는 광택 전 그대로');
assert(P.buildPrompt({mech:'꼬부기',sourceName:'Squirtle'},{sections:false}).includes(S.ACTION_STYLE_CORES[S.DEFAULT_STYLE]),'화풍을 안 고르면 애니 2.5D 광택');
/* 칸 꼴 — 1칸이 애니 2.5D 광택 문장(얼굴 줄이 없으니 「FACE line below」 는 「her own face」, 「No …」 나열이 있으면 Avoid 로) */
assert.equal(P.buildPrompt({mech:'꼬부기',sourceName:'Squirtle'}).split('\n\n')[1],S.CORE_FRAME.s1+'\n'+P.splitNo(S.ACTION_STYLE_CORES[S.DEFAULT_STYLE]).text.replace(S.SECTIONS.faceRef.from,S.SECTIONS.faceRef.none),'화풍을 안 고르면 애니 2.5D 광택(칸 꼴)');
/* 2026-11-09 — 애니 2.5D 광택 화풍 문장은 얼굴을 정하지 않는다(큰 눈 · 작은 코 · 좁은 턱이 모든 종의 FACE 줄을 이겼다). 얼굴은 FACE · IMPRESSION 줄 */
for(const C of [S.ACTION_STYLE_CORES.anime_25d_gloss,S.CASUAL_STYLE_CORES.anime_25d_gloss,S.ACTION_STYLE_CORES.anime_25d_gloss_r2,S.CASUAL_STYLE_CORES.anime_25d_gloss_r2]) assert(!/large expressive eyes|compact tapered jaw|small simplified nose/.test(C)&&C.includes('drawn to her own FACE line'),'anime_25d_gloss 얼굴 묘사 없음');
assert(/large expressive eyes/.test(S.ACTION_STYLE_CORES.anime_25d),'anime_25d 는 그대로');
for(const [k] of S.ART_STYLES) assert(S.ACTION_STYLE_CORES[k]&&S.CASUAL_STYLE_CORES[k],'style lines: '+k);

/* 옛 법조문이 돌아오면 실패 — 이 문단들이 "보여 주려고 옮기는" 그림을 만들었다 */
const LAW=['MOUNT','OCCLUSION','FAIL','REFERENCE ROLES','PLATE DISCIPLINE','INSET','reference sheet','sacral','spinal','hardpoint',
 'equipment readable','show every core component','rear view','three-quarter rear','[GENERATION INPUT]','[CHARACTER IDENTITY]'];
const law=t=>LAW.filter(w=>t.includes(w));

/* 꼬부기 — 보고된 실패(등딱지가 어깨에, 꼬리가 엉덩이 옆 원판)의 종 */
/* 두 타입 머리색(2026-11-10) — 두 타입 종만, 새 인물 만들기에서, 머리색을 직접 고르면 빠진다 */
{ const b=build('이상해씨'), m=b.split('\n\n').find(l=>l.startsWith('HAIR COLOR:'));
  assert(m&&/creature's own main color; violet for her poison type/.test(m)&&!/leaf green/.test(m)&&b.indexOf(m)>b.indexOf('FACE:'),'두 타입 종 HAIR COLOR 줄 — 바탕 메인색 · 보조 둘째 타입색: '+m);
  assert(build('갸라도스').includes('white for her flying type'),'비행은 흰색');
  assert(Object.keys(S.TYPE_ENERGY).every(k=>S.TYPE_HAIR[k]),'타입 열여덟 모두 머리색');
  assert(!build('꼬부기').includes('HAIR COLOR:'),'한 타입 종은 머리색 섞기 없음');
  assert(!build('이상해씨',{params:[['hair color','green']]}).includes('HAIR COLOR:'),'머리색을 고르면 섞기 없음'); }
const sq=build('꼬부기');
assert.deepEqual(law(sq),[],'law block came back');
assert(sq.startsWith('INPUT: text only'),'new character needs no image');
assert(sq.includes('omit referenced_image_paths and num_last_images_to_include'));
assert(sq.includes('SOURCE: Squirtle (꼬부기), water type.'));
assert(sq.includes('PALETTE: brown, white, light blue, pale yellow.'),'colors from the data, body color first');
assert(sq.includes('the brown dorsal shell with white rim becomes a dome-backed mantle'),'shell is worn, not mounted');
assert(sq.includes('the pale-yellow belly shell becomes her breastplate'));
assert(sq.includes('the inward-curled long tail becomes a long sash hanging from the back of her belt'));
assert(!sq.includes('light-blue skin'),'a skin color must not reach the prompt as a noun');
assert(sq.includes('Her skin is human skin.'));
assert(sq.includes('nothing is carried, mounted or put on display'));
assert(sq.includes(S.FORM_LINES.light)&&sq.includes(S.ACTION_STYLE_CORES.glossy_promo));
assert(sq.includes('Camera level with her face')&&sq.includes('three-quarters toward the camera')&&sq.includes('never a back view')&&sq.includes('no upward perspective on her face'),'① 카메라 수평 3/4(2026-11-06)');
assert(!sq.includes('IDENTITY'),'no identity block without chosen values');
/* 손 줄 — 개수·모양·자세·장갑·효과. 옛 "drawn correctly as hands" 한 줄로는 손가락이 늘고 뭉쳤다 */
assert(sq.includes(S.PROMPT_LINES.hands)&&sq.includes(S.PROMPT_LINES.handsArmor),'action carries the hand line');
/* 2026-10-27 — 손은 짧은 긍정형만. 손가락 개수·금지 나열이 오히려 손에 주의를 끌어 고친 컷이 늘었다 */
assert(sq.includes('full-finger')&&!/one thumb|four fingers|five fingers|never merged|mirrored|never fingerless|thrust at the camera/.test(sq),'hand lines stay short and positive');
assert(!sq.includes('drawn correctly as hands'),'the weak hand line came back');
/* 몸 개수 줄 BODY(2026-10-27, 약 40낱말 — 손 줄을 줄여 거의 상쇄) — 폼·이어가기·개방·일상컷 모두 */
assert(sq.includes(S.PROMPT_LINES.body),'anchor carries the body line');
assert(sq.includes(S.PROMPT_LINES.armor)&&sq.indexOf(S.PROMPT_LINES.armor)===sq.indexOf(S.FORM_LINES.light)+S.FORM_LINES.light.length+2,'ARMOR 줄은 FORM 줄 바로 뒤(2026-11-08)');
assert(!/bodysuit/.test(S.FORM_LINES.light)&&/segmented abdominal plates/.test(S.FORM_LINES.light),'경장 판이 몸 대부분을 덮는다');
assert(words(sq)<=580,'anchor budget: '+words(sq));   // 2026-11-08 +105 — 경장 판이 몸 대부분 · ARMOR 줄(바디슈트처럼 보이던 것) · 2026-11-08 +30 — 메카 노출 줄(두 곳만 열린 장갑) · 2026-11-07 +14 — ANATOMY 7.5등신 · 2026-11-06 +25 — 카메라 수평 3/4 줄

/* 머리 특징 표현을 고르면 자동 머리 문장(귀·볼주머니)을 대신한다 */
const pk=build('피카츄'), pkHead=build('피카츄',{headFeature:'accessory'});
assert(pk.includes('long black-tipped ears become a headpiece')&&pk.includes('cheek pouches become two small round ornaments'));
assert(pkHead.includes('HEAD: her species head features are echoed by small jewelry'));
assert(!pkHead.includes('ears become')&&!pkHead.includes('pouches become'),'head option replaces automatic head wear');
assert(pkHead.includes('lightning-shaped tail becomes'),'non-head wear stays');
assert(build('피카츄',{headFeature:'MY_HEAD_TEXT'}).includes('HEAD: MY_HEAD_TEXT.'));
/* 직접 쓴 입는 법이 자동을 대신한다 */
const mine=build('꼬부기',{motifs:'MY_WEAR_TEXT'});
assert(mine.includes('WEAR (user choice): MY_WEAR_TEXT.')&&!mine.includes('dome-backed mantle'));

/* 폼 셋은 겹으로 갈린다 */
const forms={light:'one layer of thin, close-fitting hard armor',heavy:'plates over plates',mobility:'split and fan outward and back'};
for(const [form,mark] of Object.entries(forms)) for(const identityMode of ['create','reference']){
 const t=build('꼬부기',{form,identityMode});
 assert(t.includes(mark),form);
 for(const [other,m] of Object.entries(forms)) if(other!==form) assert(!t.includes(m),form+' carries '+other);
 assert.deepEqual(law(t),[],form+' law');
}
/* 이어가기 — 첨부가 인물을 정한다. 외형 값·색·입는 법을 다시 싣지 않는다 */
const params=[['hair color','mint'],['eye color','red'],['jaw & chin','soft rounded jaw']];
const ref=build('꼬부기',{identityMode:'reference',form:'heavy',params});
assert(ref.startsWith('INPUT: the attached image is the approved character'));
assert(ref.includes('the HEAVY form of the woman in the attached image'));
assert(ref.includes('change only her armor'));
assert(ref.includes('the species features she wears as costume'));
for(const s of ['PALETTE','WEAR','IDENTITY','mint','U-shaped','omit referenced_image_paths']) assert(!ref.includes(s),'continuation re-sends '+s);
/* 이어가기는 첨부 그림의 손복장을 그대로 — 맨손이던 인물에 장갑을 새로 씌우지 않는다 */
assert(ref.includes(S.PROMPT_LINES.hands)&&ref.includes(S.PROMPT_LINES.handsWear),'continuation keeps the attached hand wear');
for(const s of [S.PROMPT_LINES.handsArmor,'Gloves are','full-finger']) assert(!ref.includes(s),'continuation forces gloves: '+s);
assert(ref.includes(S.PROMPT_LINES.body),'continuation carries the body line');
assert(words(ref)<=455,'continuation budget: '+words(ref));   // 2026-11-08 +56 — ARMOR 줄(이어가기 폼도 단단한 장갑) · 2026-11-08 +33 — 메카 노출 줄(중장 · 고기동도 ①과 같은 두 곳) · 2026-11-06 +25 — 카메라 수평 3/4 줄
assert(build('꼬부기',{identityMode:'reference',motifs:'KEEP_THIS'}).includes('MOTIFS to keep: KEEP_THIS.'));
/* 새 인물은 고른 외형만 */
const chosen=build('꼬부기',{params});
assert(chosen.includes(S.PROMPT_LINES.identity)&&chosen.includes('hair color: mint')&&chosen.includes('both eyes are red'));
assert(build('꼬부기',{params:[['body measurements (B/W/H)','94 / 61 / 95']]}).includes('circumferences in cm'));

/* 개방 — 첨부한 그 폼 그림에서 판만. 기준 폼마다 여는 법, 타입마다 빛 */
for(const base of ['light','heavy','mobility','reference']){
 const t=build('꼬부기',{form:'overdrive',baseForm:base,params,frame:'waist_up',pose:'low_guard',custom:'OPEN_NOTE'});
 assert(t.includes(S.OPEN_LINES[base]),base);
 assert(t.includes(S.TYPE_ENERGY.water));
 assert(t.includes('same picture before and after')&&t.includes("Keep its camera, pose, framing, subject scale"));
 assert(t.includes('No new armor, no new helmet, no weapon'));
 assert(!t.includes('FORM —')&&!t.includes('IDENTITY')&&!t.includes('WEAR')&&!t.includes('PALETTE'),base+' overdrive re-designs');
 assert(!t.includes(S.FRAME_GUIDES.waist_up[1]),'overdrive keeps the attached camera');
 assert(t.includes('NOTE: OPEN_NOTE'));
 assert.deepEqual(law(t),[]);
 assert(t.includes(S.PROMPT_LINES.handsKeep),base+' overdrive keeps the hands');
 assert(!/hands and expression tighten/.test(t)&&t.includes('eyes keep their color'),base+' overdrive moves hands or eye color');
 assert(!t.includes('full-finger'),'overdrive must not re-glove the attached hands');
 assert(t.includes(S.PROMPT_LINES.body),'overdrive carries the body line');
 assert(words(t)<=260,'overdrive budget: '+words(t));
}
assert(build('꼬부기',{form:'overdrive',baseForm:'heavy'}).includes("attach this character's heavy-form card image"));
assert(build('파이리',{form:'overdrive',baseForm:'light'}).includes(S.TYPE_ENERGY.fire));
for(const type of new Set(cards.map(c=>c.element))) assert(S.TYPE_ENERGY[type],'energy for '+type);

/* 일상 — 평상복. 장갑·폼·입는 법이 새지 않는다 */
const cas=L.buildSingle(input('꼬부기',{cat:'everyday_basic',form:'heavy',params}));
assert(cas.startsWith('CHARACTER: the same woman as the attached image'));
/* 일상컷 얼굴 · 화풍은 첨부 그림에 맡긴다(2026-11-03) — 화풍 문장 대신 「첨부 그림 그대로」, FACE 줄, 표정은 얼굴 안에서만 */
/* 2026-11-08 — 일상컷 STYLE 은 그 화풍 문장(「첨부 그림 그대로」 대신), 몸은 설계표 체형(BODY TYPE — 첨부 ① 은 갑옷이 몸을 가린다), 얼굴은 여전히 첨부 그림 */
assert(cas.includes('STYLE: '+S.CASUAL_STYLE_CORES.glossy_promo)&&!cas.includes("keep the attached image's rendering"),'casual style = the chosen style line');
assert(cas.includes('BODY TYPE: '+S.CARD_FIGURE+' — ')&&!cas.includes('BODY LINE:')&&cas.includes('FACE: exactly the face of the attached image'),'casual body = card figure, face from the attached image');
assert(cas.includes('her figure follows BODY TYPE')&&cas.includes('take only her face and hair')&&!cas.includes('face, hair and body'),'casual takes only face and hair from the attachment');
assert(build('꼬부기',{outputMode:'casual',identityMode:'reference',params:[['body type','MY_FIGURE']]}).includes('BODY TYPE: MY_FIGURE — '),'casual body follows the card body type');
assert(/\n\nFACE: exactly the face of the attached image/.test(cas)&&cas.indexOf('FACE: exactly')<cas.indexOf('STYLE:'),'casual face line right after CHARACTER');
assert(/EXPRESSION: [^\n]*Show it mildly, only with her brows, eyelids and mouth corners/.test(cas)||!cas.includes('EXPRESSION:'),'casual expression stays inside her face');
assert(cas.includes('never armor, never a creature costume'));
for(const s of ['FORM —','WEAR','PALETTE','IDENTITY','mint','plates']) assert(!cas.includes(s),'casual carries '+s);
for(const [k] of S.ART_STYLES) assert(!/armor|mecha|hard-surface|mechanical/i.test(S.CASUAL_STYLE_CORES[k]),'casual style speaks armor: '+k);
assert(cas.includes(S.PROMPT_LINES.hands)&&!cas.includes('Gloves'),'casual: hand line without armor gloves');
/* HANDS 는 해부만 — 고른 손 동작(컵 들기·사진 찍기…)을 끝의 손 줄이 덮어쓰지 않는다 */
const HAND_POSE=/relaxed|loose fist|open palm|resting on something|no hand thrust|clawed/;
assert(!HAND_POSE.test(S.PROMPT_LINES.hands),'HANDS must stay anatomy-only');
/* 손을 쓰는 자세는 하는 일이 손을 비워 둘 때만(트리) — 자세마다 그 자세를 받는 길에서 */
const CT=ctx.window.AtelierCasualTree;
const poseAt=pose=>{for(const e of tree.eras)for(const p of CT.places(tree,e.key,null))for(const a of CT.acts(tree,e.key,p.key))
 if(CT.poses(tree,a.key,'full_body').includes(pose)){const f=CT.outfitFamilies(tree,e.key,p.key,a.key)[0];if(f)return {era:e.key,place:p.key,act:a.key,ofam:f.key,frame:'full_body'};}
 throw new Error('no path for '+pose);};
for(const pose of ['holding_cup','taking_photo','waving','reading_book','hands_in_hair','carrying_something']){
 const t=L.buildSingle(input('꼬부기',{...poseAt(pose),pose}));
 assert(t.includes('Pose: '+S.POSE_GUIDES[pose][1]),pose+' pose is in the prompt');
 /* HAND TASK 는 고른 자세를 따르고 할 일 없는 손만 쉬게 한다 — 그 줄의 relaxed 는 덮어쓰기가 아니다(2026-10-27) */
 const tail=t.slice(t.indexOf('HANDS:')).replace(S.PROMPT_LINES.handsCasual,'');
 assert(t.includes(S.PROMPT_LINES.handsCasual)&&S.PROMPT_LINES.handsCasual.includes('for the pose and scene')&&S.PROMPT_LINES.handsCasual.includes('idle hand'),pose+': hand task follows the pose');
 assert(!HAND_POSE.test(tail),pose+': the hand line overrides the chosen pose');
 assert(!t.includes(S.PROMPT_LINES.handsDefault),pose+': default hand pose leaked into casual');
 const act=build('꼬부기',{pose});
 assert(!act.includes(S.PROMPT_LINES.handsDefault),pose+': default hand pose with a chosen action pose');
 assert(act.includes(S.PROMPT_LINES.hands)&&act.includes(S.PROMPT_LINES.handsArmor),pose+': action keeps anatomy and the new-character glove rule');
}
assert(sq.includes(S.PROMPT_LINES.handsDefault),'no chosen pose: the default hand pose applies');
/* 일상컷 손 규칙 HAND TASK(2026-10-27) — 할 일 없는 손은 보이는 곳에 */
assert(cas.includes(S.PROMPT_LINES.body)&&cas.includes(S.PROMPT_LINES.handsCasual),'casual carries the body and hand-task lines');
/* 일상컷 FRAME 줄(2:3, 2026-10-28)로 21낱말, 옷은 첨부 그림의 색·무늬를 따르지 않는다는 말(2026-10-29)로 16낱말쯤 늘었다 */
assert(words(cas)<=760,'casual budget: '+words(cas));   // 2026-11-26 +60 — 배경 인물을 같은 장면 안에 · 동물 금지 풀기(사용자 「동물,다른 생물 없음은 규칙 이제 없애도…배경속 인물들도…어색해」) · 팔 잇기 · 2026-11-25 +30 — 사용자 「낱말상한 올려줘」(그새 689낱말 · 일상컷 공용 줄이 늘었다) · 2026-11-09 +10 — CROP 어깨 · 위팔 · HAND TASK 손이 팔에 이어짐 · 2026-11-07 +20 — BODY LINE 골반 · 허벅지 · 머리 비율 · ANATOMY 7.5등신 · +50 — BODY LINE 줄 · 2026-11-03 +50 — 화풍 문장 대신 「첨부 그림 그대로」 · FACE 줄 · 표정 끝 한 마디 · 2026-11-06 +60 — FACE 줄 얼굴 고정 문장(카메라 · 자세가 얼굴을 길게 · 턱을 무겁게 만들지 않는다) · 금지 두 낱말
assert(cas.includes('jaw length and face length-to-width ratio')&&cas.includes('a face lengthened by the camera angle, a heavy jaw'),'casual FACE line keeps face length against camera angle');

/* 1025종 전부 — 입는 법은 표에 있는 부위만, 몸 부위 소음 없음, 예산 안 */
/* 몸 부위(코·입·눈·다리·몸통·털·피부…)로 적힌 특징은 입는 법 문장이 되지 않는다 — 색만 PALETTE 로 */
const BODY=/^(nose|mouth|lip|toe|finger|eye|pupil|iris|snout|tooth|beak|neck|leg|arm|paw|foot|hand|head|face|body|fur|skin|limb|muzzle|jaw|belly|chest|torso|abdomen|back|waist|digit|tongue|eyebrow|eyelash|brow|sclera|hoof|hair|underside|coat)$/;
let most=[0,''], none=0;
for(const c of cards){
 const s=input(c.name,{}), w=P.wearClauses(s), t=P.buildPrompt(s,{sections:false});
 assert(w.length<=5,c.en);
 w.forEach(x=>assert(/ becomes? /.test(x),c.en+': '+x));
 for(const f of s.sourceAppearance.features) if(BODY.test(String(f.part).toLowerCase()))
  assert(!w.some(x=>x.startsWith('the '+f.detail+' ')),c.en+' body part as wear: '+f.detail);
 assert(!/undefined|\[object Object\]|\{\w+\}/.test(t),c.en);
 assert.deepEqual(law(t),[],c.en);
 if(!w.length) none++;
 if(words(t)>most[0]) most=[words(t),c.en];
 const pal=P.palette(s); assert(pal.length<=5,c.en);
}
assert(most[0]<=640,'anchor budget over 1025: '+most.join(' '));   // 2026-11-10 +35 — 두 타입 종 HAIR COLOR 줄 · 2026-11-08 +105 — 경장 판 · ARMOR 줄 · 2026-11-08 +35 — 메카 노출 줄 · 2026-11-07 +14 — ANATOMY 7.5등신 · 2026-11-06 +25 — 카메라 수평 3/4 줄
assert(none<120,'too many species get no wear line: '+none);

/* 스타일·모드 행렬 */
let matrix=0;
for(const [style] of S.ART_STYLES) for(const identityMode of ['create','reference'])
 for(const form of ['light','heavy','mobility','overdrive']) for(const baseForm of ['light','reference']){
  const t=build('이상해씨',{style,identityMode,form,baseForm});
  assert(t.includes(S.ACTION_STYLE_CORES[style]),style);
  assert(!/undefined|\{\w+\}/.test(t));
  matrix++;
 }
/* 옛 저장값의 폼 초상은 액션으로 */
assert.equal(build('꼬부기',{outputMode:'portrait'}),sq);
for(const bad of [{style:'nope'},{form:'nope'},{form:'overdrive',baseForm:'nope'},{outputMode:'nope'},{identityMode:'nope'}])
 assert.throws(()=>build('꼬부기',bad),JSON.stringify(bad));
assert.throws(()=>P.buildPrompt({style:'glossy_promo'}),/Source creature/);
for(const bad of [{style:'nope'},{form:'nope'},{form:'overdrive',baseForm:'nope'},{outputMode:'nope'},{identityMode:'nope'}])
 assert.throws(()=>buildSec('꼬부기',bad),'칸 꼴도 '+JSON.stringify(bad));
/* 종별 머리 설계(data/face-design.json 의 hair) — 새 인물에만 FACE 뒤 HAIR 줄. 직접 고른 머리가 이기고, 이어가기·개방·일상엔 없다.
   첨부한 그림이 인물을 쥐는 단계에서 설계 머리를 다시 실으면 확정한 그림과 싸운다 */
const faces=JSON.parse(fs.readFileSync('data/face-design.json','utf8')).faces;
const withHair=(name,extra)=>build(name,{faceDesign:faces[cards.find(x=>x.name===name).no],...extra});
const shinx=faces[403].hair, hairLine='HAIR: '+shinx['hair length']+' '+shinx.hairstyle+', '+shinx.bangs+'.';
const sh=withHair('꼬링크');
assert(sh.includes('\n\n'+hairLine+'\n\n')&&sh.indexOf(hairLine)>sh.indexOf('FACE (')&&sh.indexOf(hairLine)<sh.indexOf('FORM —'),'HAIR after FACE, before FORM');
assert(!build('꼬링크').includes('HAIR: '),'no design data, no HAIR line');
assert(!withHair('꼬링크',{params:[['hairstyle','locs']]}).includes('\n\nHAIR: '),'explicit hairstyle wins');
assert(withHair('꼬링크',{params:[['bangs','none']]}).includes('\n\nHAIR: '+shinx['hair length']+' '+shinx.hairstyle+'.\n\n'),'explicit bangs drop only bangs');
for(const extra of [{identityMode:'reference',form:'heavy'},{form:'overdrive',baseForm:'light'},{faceDesignOn:false}])
 assert(!withHair('꼬링크',extra).includes('HAIR: '),'HAIR leaked: '+JSON.stringify(extra));
assert(!L.buildSingle(input('꼬링크',{faceDesign:faces[403],cat:'everyday_basic'})).includes('HAIR: '),'casual carries no HAIR line');
/* 뒤돌아보기 — 등이 카메라를 보는 각도·돌아보는 자세에만 LOOK-BACK 줄(2026-10-25 도치보구·푸호꼬: 등 위에 정면 얼굴) */
/* back 은 pkm 일상컷에 안 쓴다(트리 표 banned) */
for(const extra of [{orient:'rear_3q'},{orient:'three_quarter_back'},{orient:'over_shoulder'},{...poseAt('turning_back'),pose:'turning_back'}]){
  const t=L.buildSingle(input('꼬부기',{cat:'everyday_basic',...extra}));
  assert(t.includes('LOOK-BACK: ')&&/quarter turn/.test(t),'look-back line for '+JSON.stringify(extra));
}
for(const extra of [{orient:'front_3q'},{orient:'side'},{pose:'walking'},{}]) assert(!L.buildSingle(input('꼬부기',{cat:'everyday_basic',...extra})).includes('LOOK-BACK: '),'no look-back line for '+JSON.stringify(extra));
assert(!build('꼬부기',{orient:'rear_3q'}).includes('LOOK-BACK: '),'action cuts carry no look-back line');
/* 일상컷의 돌기 방향에는 갑옷용 "장비가 부착 부위를 따른다" 를 싣지 않는다(2026-10-26) */
{ const t=L.buildSingle(input('꼬부기',{cat:'everyday_basic',orient:'turning_midmotion'}));
  assert(t.includes('Orientation: mid-turn body motion, with her clothing and hair following the turn')&&!/body mounts/.test(t),'casual turning_midmotion line'); }
/* 칸 꼴(2026-11-11 — 실제로 나가는 메카 지시문) — 예산 · 옛 법조문 · 화풍 행렬을 칸 꼴에서도. 줄 꼴과의 낱말 차이는 칸 머리 다섯 줄(12) · 해부 줄(20)이 더해지고
   「No …」 나열의 No · 해부 줄과 겹치던 BODY · HANDS 마디가 빠진 몫 — 2026-11-11 잰 값 +6~+7(전 범위는 tests/prompt-sections.cjs). 예산은 줄 꼴 예산 + SEC 낱말 */
const SEC=10, CF=S.CORE_FRAME;
{ const sec=buildSec('꼬부기'), secRef=buildSec('꼬부기',{identityMode:'reference',form:'heavy',params});
  assert(sec.startsWith('Input: text only')&&sec.split('\n\n').length===6&&sec.includes('\n\n'+CF.s5+'\n'),'칸 꼴 앵커');
  assert.deepEqual(law(sec),[],'칸 꼴 law'); assert.deepEqual(law(secRef),[],'칸 꼴 이어가기 law');
  assert(words(sec)<=580+SEC,'칸 꼴 anchor budget: '+words(sec));
  assert(words(secRef)<=455+SEC,'칸 꼴 continuation budget: '+words(secRef));
  for(const base of ['light','heavy','mobility','reference']){
    const t=buildSec('꼬부기',{form:'overdrive',baseForm:base,params,frame:'waist_up',pose:'low_guard',custom:'OPEN_NOTE'});
    assert(t.includes(S.OPEN_LINES[base])&&t.includes('\nNote: OPEN_NOTE')&&!t.includes(S.FRAME_GUIDES.waist_up[1])&&words(t)<=260+SEC,'칸 꼴 overdrive '+base+': '+words(t));
  }
  let most2=0; for(const c of cards) most2=Math.max(most2,words(P.buildPrompt(input(c.name,{}))));
  assert(most2<=640+SEC,'칸 꼴 anchor budget over 1025: '+most2);
  for(const [style] of S.ART_STYLES) for(const identityMode of ['create','reference']) for(const form of ['light','overdrive']){
    const t=buildSec('이상해씨',{style,identityMode,form,baseForm:'light'});
    assert(t.split('\n\n')[1].startsWith(CF.s1+'\n'+S.ACTION_STYLE_CORES[style].slice(0,40))&&!/undefined|\{\w+\}/.test(t),'칸 꼴 화풍 '+style);
  }
}
/* 우리 2안(2026-11-29 세계컷 여섯 장 — 「원소랑 포켓몬은 팔렛트 안에서」) — 설계표 alt.hair_color 가 있으면 HAIR COLOR 줄이 그 글(두 타입 섞기 줄 대신), 1안은 그대로.
   머리를 직접 고르면 빠진다 · 칸 꼴엔 2칸 「Hair color:」 · 일상컷 옷 색은 그 머리 hue 를 피한다(outfitShade) */
{
  const fd={face:{},hair:{},impression:{},hair_color:'pale blue',variant:2};
  const two=cards.find(c=>c.element2&&S.TYPE_HAIR[c.element2]&&c.element!==c.element2);
  const one=build(two.name,{faceDesign:{face:{},hair:{}}}), alt=build(two.name,{faceDesign:fd});
  const hc=t=>t.split('\n\n').filter(x=>x.startsWith('HAIR COLOR: '));
  assert(hc(one).length===1&&/creature's own main color/.test(hc(one)[0]),'1안 — 두 타입 섞기 줄 그대로');
  assert.deepEqual(hc(alt),[S.PROMPT_LINES.hairColor.replace('{color}','pale blue')],'2안 — 머리색 줄 하나(섞기 줄 대신)');
  assert.deepEqual(hc(build(two.name,{faceDesign:fd,params:[['hair color','blue']]})),[],'머리색을 직접 고르면 빠진다');
  assert.deepEqual(hc(build(two.name,{faceDesign:fd,faceDesignOn:false})).filter(x=>/her hair is/.test(x)),[],'설계를 끄면 빠진다');
  assert(buildSec(two.name,{faceDesign:fd}).split('\n\n')[2].split('\n').includes('Hair color: her hair is pale blue, one of the creature\'s own colours.'),'칸 꼴 2칸 Hair color');
  const solo=cards.find(c=>!c.element2);
  assert(hc(build(solo.name,{faceDesign:fd})).length===1&&!hc(build(solo.name,{faceDesign:{face:{},hair:{}}})).length,'한 타입 종 — 2안에만 머리색 줄');
  /* 그 종의 색 — 원작 특징 색 · 타입색 · 도감 색의 옅은 · 짙은 결, GPT 머리색 목록은 메인 hue 와 2안을 뺀다 */
  const pk=cards.find(c=>c.name==='피카츄'), cs={sourceAppearance:app[String(pk.no)],cardColor:pk.color,series:pk.element};
  const pool=P.creatureColours(cs).map(x=>x.en), mh=P.mainHue(cs), ch=P.hairColourChoices(cs,pool.find(x=>P.hueOfHair(x)!==mh));
  assert(pool.includes(S.TYPE_HAIR.electric)&&pool.includes('pale '+pk.color)&&mh==='yellow','피카츄 색 '+pool.join(', '));
  assert(ch.length>=2&&!ch.includes(pool.find(x=>P.hueOfHair(x)!==mh))&&ch.every(x=>P.hueOfHair(x)!=='yellow'||ch.length<3),'GPT 머리색 목록 '+ch.join(', '));
  /* 일상컷 옷 색 — 2안 머리색 글이 있어도 구체 색 하나(머리 hue 는 그 글에서 — 계획기 subject.hair 와 같은 뜻) */
  const g=S.OUTFIT_COLORS.find(x=>x.key==='blue'), r2=P.outfitShade({ocolor:'blue',cut:3},{mech:'x',world:'',cardColor:'yellow',faceDesign:{hair_color:'deep blue',variant:2}},'');
  assert(r2&&g.shades.some(x=>x.key===r2.key),'2안 머리색이 있어도 옷 색 하나');
}
/* 기질(2026-12-03, lib/temper.js · data/temper.json — 네 공방 같은 사본) — 세계컷(새 인물)은 그 캐릭터 base 의 world.empty 행이 기본 자세 줄을 대신하고
   「chin neither raised nor tucked」 를 뺐다(2026-12-04부터 턱 줄 · 몸 자세는 기질 전 그대로, 기질은 쥐는 법 · 엷은 표정만). 구도 · 옷 · 색 줄은 그대로, 이어가기 · 개방(첨부)은 그대로, 기질이 없으면 글자 하나 안 바뀐다 */
let tmW=0;
{
 vm.runInContext(fs.readFileSync('lib/temper.js','utf8'),ctx);
 const TM=ctx.window.AtelierTemper, TB=JSON.parse(fs.readFileSync('data/temper.json','utf8')), T=S.PROMPT_LINES;
 const CHIN='her head level with her chin neither raised nor tucked, ', STANCE=T.createOutput.split('{card} ')[1];
 assert(T.card.includes(CHIN)&&STANCE.startsWith('Default stance'),'세계컷 고정 줄(턱 · 기본 자세)');
 TM.use({table:TB,cast:{}});
 const names=['꼬부기','피카츄','팬텀','망나뇽'], before={};
 for(const n of names) before[n]=[buildSec(n),build(n),buildSec(n,{identityMode:'reference'})];
 for(const [i,n] of names.entries()){
  const base=TB.rows.filter(r=>r.sit==='world.empty')[i*3%12].trait;
  TM.use({cast:{[n]:{base,second:'tidy'}}});
  const r=TM.worldFor(n,'empty'), pose=TM.worldPose(r,'empty',false,null,false,STANCE.split(';')[0].replace(/^Default stance is\s*/,'')), Pose=pose.charAt(0).toUpperCase()+pose.slice(1);
  assert.deepEqual(TM.worldFor(n,'empty'),r,n+' 세계컷 반응은 캐릭터마다 늘 같다');
  assert.equal(r.row.trait,base,n+' 세계컷은 base');
  const a=buildSec(n), b=build(n), w=n+' 세계컷 기질';
  assert(a.includes(CHIN)&&b.includes(CHIN)&&!a.includes(STANCE)&&a.includes(Pose)&&Pose.startsWith('A standing, card-ready pose, '),w+' 턱 줄은 그대로 · 기본 자세 줄에 쥐는 법 · 표정(2026-12-04)\n'+a);
  assert(pose.includes(r.row.grip)&&!/\{held\}/.test(a),w+' 쥐는 법');
  assert(!a.includes(T.handsDefault)&&!b.includes(T.handsDefault),w+' 기본 손 줄은 반응이 대신');
  assert.equal(a,before[n][0].replace(STANCE,Pose).replace(' '+T.handsDefault,'').replace(T.handsDefault,''),w+' 나머지는 글자 그대로');
  assert(words(a)<=words(before[n][0])+30,w+' 낱말 '+words(a)+' / '+words(before[n][0]));
  assert.equal(buildSec(n,{identityMode:'reference'}),before[n][2],w+' — 이어가기(첨부)는 그대로');
  TM.use({cast:{'없는카드':{base,second:'tidy'}}});
  assert.equal(buildSec(n),before[n][0],n+' 기질 없는 캐릭터는 그대로');
  tmW++;
 }
 assert(TM.worldPose(TM.worldFor('꼬부기','empty')||{en:'standing, {held}',grip:'x'},'empty',true).includes('casting the type effect below'),'타입 효과 줄이 손을 맡으면 자세 줄은 그 줄을 가리킨다');
 TM.use({table:null,cast:null});
}
console.log(`PASS 프롬프트(기질 세계컷 ${tmW}): 꼬부기 앵커 ${words(sq)}낱말 · 이어가기 ${words(ref)} · 일상 ${words(cas)} · 1025종 최대 ${most[0]}(${most[1]}) · 입는 법 없는 종 ${none} · 행렬 ${matrix} · 뒤돌아보기 줄`);
