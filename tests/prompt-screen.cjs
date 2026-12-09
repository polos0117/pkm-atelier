/* Browser contracts for the three image modes and approved-reference workflow.
   메카 지시문(새 인물 · 이어가기 · 개방)은 칸 꼴(2026-11-11 — 머리말 + 다섯 칸, 줄 머리 Input · Face — · Hair · Form note …, 2칸 끝 core 해부 줄)이다. 일상컷은 줄 꼴 그대로.
   ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/prompt-screen.cjs */
const fs=require('node:fs'),assert=require('node:assert/strict');
const {start,FOLD}=require('./browser-harness.cjs');
const groups=JSON.parse(fs.readFileSync('data/group.json','utf8'));
(async()=>{
 const harness=await start();
 try{
  const a=await harness.open('prompt.html?mech='+encodeURIComponent('피카츄'),{viewport:FOLD.inner,mobile:true});
  const p=a.page;
  await p.waitForFunction(()=>document.querySelector('#prompt-output')?.value.includes('\n'+window.AtelierSpec.CORE_FRAME.anatomy));
  const text=()=>p.locator('#prompt-output').inputValue();
  const settled=()=>p.waitForTimeout(90);
  assert.equal(await p.locator('#source').inputValue(),'피카츄','dex deep link');
  assert.deepEqual(await p.locator('#group option').evaluateAll(es=>es.slice(1).map(e=>e.textContent)),
   groups.order.map(k=>groups.name[k]));
  /* 고르개엔 지금 쓰는 화풍만(2026-11-11 그림 없는 열하나를 내렸다 — S.RETIRED_STYLES). 18 → 7 */
  const live=await p.evaluate(()=>window.AtelierSpec.LIVE_STYLES.map(r=>r[0])),retired=await p.evaluate(()=>Object.keys(window.AtelierSpec.RETIRED_STYLES));
  assert.deepEqual(live,['cinematic_semi_real','glossy_promo','mecha_cinematic_keyart','anime_gloss','gloss_daylight','anime_25d','anime_25d_gloss','anime_25d_gloss_r2']);
  assert.deepEqual(await p.locator('#style option').evaluateAll(es=>es.map(e=>e.value)),live,'화풍 고르개 = 지금 쓰는 일곱');
  assert.equal(retired.length,11);
  for(const k of retired) assert.equal(await p.locator('#style option[value="'+k+'"]').count(),0,'내린 화풍이 고르개에: '+k);
  assert.equal(await p.locator('#mode-portrait').count(),0,'the sheet mode is gone');
  assert((await text()).startsWith('Input: text only')&&(await text()).includes('\n\n1. STYLE\n'),'칸 꼴');
  assert((await text()).includes('lightning-shaped tail becomes'),'source data is worn as costume');
  /* 종별 얼굴 설계 — 새 인물에만 FACE 줄, 끄면 빠지고, 무작위 변경은 얼굴 항목을 건드리지 않는다 */
  await p.waitForSelector('#face-design-list');
  assert.equal(await p.locator('#face-design-list li').count(),await p.evaluate(()=>window.AtelierSpec.FACE_KEYS.length),'얼굴 항목 열셋(2026-11-29 v9 광대 · 눈매 디테일 — 전엔 열하나)');
  assert((await text()).includes("\nFace — her own structure"),'새 인물 프롬프트에 FACE 줄');
  /* 피카츄는 확정 그림을 보고 읽은 머리(2026-11-26 hair_record image)가 있다 — HAIR 줄 · 머리 목록(전엔 기록이 없어 없었다) */
  assert((await text()).includes('\nHair: ')&&await p.locator('#hair-design-list').count()===1,'그림에서 읽은 머리가 HAIR 줄로');
  await p.locator('#face-design-on').click();await settled();
  assert(!(await text()).includes('\nFace — ')&&(await text()).includes('drawn to her own face'),'끄면 FACE 줄이 빠진다');
  assert.equal(await p.locator('#face-design-list').count(),0);
  await p.locator('#face-design-on').click();await settled();
  assert((await text()).includes('\nFace — '),'다시 켜면 돌아온다');
  await p.locator('#randomize').click();await settled();
  assert((await text()).includes('\nFace — ')&&!/\n(face shape|jaw & chin|eyebrows|lips): /.test(await text()),'무작위 변경이 얼굴 항목을 채우지 않았다');
  assert.equal(await p.locator('#face-design-variant').count(),1,'옛 판 그림만 있는 피카츄도 2안이 있어 1안 · 2안 고르기가 있다(2026-11-29 다시 그리기 — 전엔 그림 있는 종이라 없었다)');
  await p.locator('#appearance-settings button:has-text("'+await p.evaluate(()=>window.W('prompt.reset'))+'")').click();await settled();
  // The normal copy action includes the creation call instructions without a manual prefix.
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
   writeText:async t=>{window.__copied=t}}}));
  await p.locator('#copy-prompt').click();
  const creationCopy=await p.evaluate(()=>window.__copied);
  assert.equal(creationCopy,await text());
  assert(creationCopy.split('\n\n')[0].includes('omit referenced_image_paths and num_last_images_to_include'));
  assert((await p.locator('#identity-note').innerText()).includes('첨부 없이'));
  assert((await p.locator('#output-mode-note').innerText()).includes('2:3'));
  assert((await p.locator('#source-wear').innerText()).includes('Bulbapedia'),'source and license are shown');
  await p.locator('#appearance-settings details').nth(1).locator('summary').click();
  await p.locator('#param-body-type').selectOption('athletic');
  await p.locator('#param-apparent-age').selectOption('30s');
  await settled();
  assert((await text()).includes('body type: athletic'));
  assert.equal(await p.locator('[data-figure-picker="body type"] [data-value="athletic"][aria-pressed="true"]').count(),1);
  // 손가락 자리 — 장면 칸의 무작위·잠금, 외형 잠금, 그림 고르기 머리 단추는 44px 이상
  await p.locator('#appearance-settings details').evaluateAll(es=>es.forEach(e=>e.open=true));
  const small=await p.locator('.scene-choice-actions button, .param-lock, .figure-picker-head button').evaluateAll(es=>
   es.filter(e=>e.offsetParent).map(e=>[e.className||e.textContent,Math.round(e.getBoundingClientRect().height),Math.round(e.getBoundingClientRect().width)]).filter(([,hh,ww])=>hh<44||ww<44));
  assert(await p.locator('.param-lock').count()>0,'외형 잠금 단추가 있다');
  assert.deepEqual(small,[],'44px 보다 작은 단추');
  // A locked field must survive randomization.
  await p.getByRole('button',{name:'무작위 변경 잠금 · 체형',exact:true}).click();
  await p.locator('#randomize').click();await settled();
  assert.equal(await p.locator('#param-body-type').inputValue(),'athletic');
  await p.locator('#identity-mode').selectOption('reference');await settled();
  assert.equal(await p.locator('#appearance-settings').count(),0);
  assert.equal(await p.locator('#source-wear').count(),0);
  assert(!(await text()).includes('\nFace — ')&&!(await text()).includes('FACE ('),'이어가기에는 FACE 줄이 없다');
  assert(!(await text()).includes('body type: athletic'),'reference must not emit creation parameters');
  assert((await text()).startsWith('Input: the attached image is the approved character'));
  assert(!(await text()).includes('omit referenced_image_paths'));
  await p.locator('#form').selectOption('heavy');await settled();
  assert((await text()).includes('the HEAVY form of the woman in the attached image'));
  await p.locator('#camera').fill('LOW_CAMERA_MARKER');
  await p.locator('#scene').fill('ACTION_SCENE_MARKER');await settled();
  assert((await text()).includes('LOW_CAMERA_MARKER'));
  await p.locator('#form').selectOption('overdrive');await settled();
  assert.equal(await p.locator('#identity-mode').count(),0,'overdrive always attaches the form image');
  assert.equal(await p.locator('#camera').count(),0);
  assert.equal(await p.locator('#base-form').inputValue(),'light');
  await p.locator('#base-form').selectOption('heavy');await settled();
  assert((await text()).includes('stacked outer plates swing away'));
  assert(!(await text()).includes('LOW_CAMERA_MARKER')&&!(await text()).includes('ACTION_SCENE_MARKER'),'overdrive keeps the attached camera');
  await p.locator('#form-override').fill('ONLY_LEFT_PANEL');await settled();
  assert((await text()).includes('\nForm note: ONLY_LEFT_PANEL'));
  await p.locator('#form').selectOption('heavy');await settled();
  assert.equal(await p.locator('#camera').inputValue(),'LOW_CAMERA_MARKER');
  await p.locator('#mode-casual').click();await settled();
  assert.equal(await p.locator('#form').count(),0);
  assert.equal(await p.locator('#identity-mode').count(),0);
  assert(!(await text()).includes('FORM —')&&!(await text()).includes('3. ARMOR')&&(await text()).startsWith('CHARACTER: '),'일상컷은 줄 꼴 그대로 · 장갑 칸 없음');
  assert(!(await text()).includes('ONLY_LEFT_PANEL'));
  assert(!(await text()).includes('LOW_CAMERA_MARKER'));
  /* 새 일상 장면은 버전2(2026-10-30) — 하는 일 칸 없이 몸 자세 · 구도 · 손 둘. 자세 추천은 지금 장소에서 쓸 수 있는 것만 */
  assert.equal(await p.locator('#casual-tree-v2').count(),1,'새 장면은 버전2');
  assert.equal(await p.locator('#act').count(),0,'버전2 엔 하는 일 칸이 없다');
  await p.locator('#preset').selectOption({index:1});await settled();
  assert((await text()).includes('POSTURE: ')&&(await text()).includes('COMPOSITION: ')&&!(await text()).includes('Activity: '),'버전2 줄');
  /* 직업 현장 — 포켓몬 세계 · 연구소 · 두 손 소품이면 역할 동작, Role 줄 */
  await p.locator('#era').selectOption('in_pokemon');await settled();
  await p.locator('#place').selectOption('work_lab');await settled();
  await p.locator('#preset').selectOption('counter_work');await settled();   // 작업대에 기대 두 손으로
  const jobs=await p.locator('#use option').evaluateAll(es=>es.map(e=>e.value));
  assert(jobs.includes('job_lab_maps'),'연구소 역할 동작 '+jobs);
  await p.locator('#use').selectOption('job_lab_maps');await settled();
  assert((await text()).includes('Role: she is at work here as a Pokémon research coordinator.'),'Role 줄');
  /* 동료 묶음 — 동료 줄, 가슴 위 · 클로즈업 없음 */
  await p.locator('#place').selectOption('partner_yard');await settled();
  assert.equal(await p.locator('#companion-note').count(),1);
  const frames=await p.locator('#frame option').evaluateAll(es=>es.map(e=>e.value));
  assert(!frames.includes('chest_up')&&!frames.includes('face_close')&&!frames.includes('detail'),'동료 묶음 프레이밍 '+frames);
  assert((await text()).includes('exactly one Pokémon companion'),'동료 한 마리 줄');
  /* 몸 뒤는 pkm 일상컷에 없다 — 해방을 켜야 까닭과 함께 보인다 */
  assert(!(await p.locator('#body option').evaluateAll(es=>es.map(e=>e.value))).includes('back'),'몸 뒤');
  await p.locator('#unlock-v2').check();await settled();
  assert((await p.locator('#body option[value="back"]').textContent()).includes('🔓'),'해방하면 까닭과 함께');
  await p.locator('#unlock-v2').uncheck();await settled();
  await p.locator('#scene').fill('CASUAL_SCENE_MARKER');await settled();
  const styleKeys=await p.locator('#style option').evaluateAll(es=>es.map(e=>e.value));
  for(const key of styleKeys){
   await p.locator('#style').selectOption(key);await settled();
   /* 일상컷 화풍은 그 화풍 문장(2026-11-08 — 그 전엔 「첨부 그림 그대로」) */
   assert((await text()).includes('STYLE: '+await p.evaluate(k=>window.AtelierSpec.CASUAL_STYLE_CORES[k],key))&&!(await text()).includes("keep the attached image's rendering"),key);
   assert(!(await text()).includes('undefined'),key);
  }
  await p.locator('#style').selectOption('gloss_daylight');await settled();
  const want=await text();
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
   writeText:async t=>{window.__copied=t}}}));
  await p.locator('#copy-prompt').click();
  assert.equal(await p.evaluate(()=>window.__copied),want);
  // Denied clipboard access selects the output for manual copying.
  await p.evaluate(()=>navigator.clipboard.writeText=async()=>{throw Error('denied')});
  await p.locator('#copy-prompt').click();
  assert(await p.locator('#prompt-output').evaluate(e=>e.selectionEnd-e.selectionStart===e.value.length));
  await p.locator('#source').selectOption('이상해씨');await settled();
  assert((await text()).includes('dorsal plant bulb becomes'));
  assert(!(await text()).includes('CASUAL_SCENE_MARKER'));
  await p.locator('#source').selectOption('피카츄');await settled();
  assert((await text()).includes('CASUAL_SCENE_MARKER'));
  assert.equal(await p.locator('#style').inputValue(),'gloss_daylight');
  await p.reload();
  await p.waitForFunction(()=>document.querySelector('#prompt-output')?.value.includes('CASUAL_SCENE_MARKER'));
  assert.equal(await p.locator('#style').inputValue(),'gloss_daylight');
  await p.locator('#mode-action').click();await settled();
  assert((await text()).includes('LOW_CAMERA_MARKER'));
  // The wrap owns scrolling on small and large viewports.
  for(const viewport of [FOLD.cover,FOLD.inner,{width:1280,height:900}]){
   await p.setViewportSize(viewport);
   const dims=await p.evaluate(()=>{
    const w=document.querySelector('.wrap');
    w.scrollTop=w.scrollHeight;
    return {width:innerWidth,body:document.body.scrollWidth,wrap:w.clientHeight,
     scroll:w.scrollTop,bodyScroll:document.scrollingElement.scrollTop};
   });
   assert(dims.body<=dims.width+1,JSON.stringify(dims));
   assert(dims.wrap>100&&dims.scroll>100,JSON.stringify(dims));
   assert.equal(dims.bodyScroll,0);
  }
  assert.deepEqual(a.errors,[]);
  assert.deepEqual(await p.evaluate(()=>window.AtelierWords.missing()),[]);
  await a.close();
  /* 종별 머리 설계 — 새로 고른 종(꼬링크)은 FACE 뒤에 HAIR 줄. 무작위 변경은 설계된 머리를 채우지 않고,
     헤어스타일을 직접 고르면 HAIR 줄이 빠지며, 이어가기에는 싣지 않는다 */
  const shinx=JSON.parse(fs.readFileSync('data/face-design.json','utf8')).faces[403];
  const hairText='Hair: '+shinx.hair['hair length']+' '+shinx.hair.hairstyle+', '+shinx.hair.bangs+'.';
  /* 우리 2안(2026-11-29 세계컷 여섯 장) — 2안이 있는 종은 1안 · 2안 고르기. 2안을 고르면 얼굴 · 머리 · 머리색 줄이 2안, 다시 1안이면 그대로 */
  {
   const alt=await harness.open('prompt.html?mech='+encodeURIComponent('모으령'),{viewport:FOLD.inner,mobile:true}),q=alt.page;
   await q.waitForSelector('#face-design-variant');
   const t=()=>q.locator('#prompt-output').inputValue(),one=await t();
   assert(await q.locator('#face-design-variant input[value="1"]').isChecked()&&!one.includes('her hair is '),'처음은 고른 안(1안)');
   await q.locator('#face-design-variant input[value="2"]').check();await q.waitForTimeout(90);
   const two=await t();
   assert(two!==one&&/\nHair color: her hair is [^\n]+, one of the creature's own colours\./.test(two),'2안 — 머리색 줄');
   assert.notEqual(two.match(/\nFace — [^\n]*/)[0],one.match(/\nFace — [^\n]*/)[0],'2안 — 얼굴 줄이 다르다');
   await q.locator('#face-design-variant input[value="1"]').check();await q.waitForTimeout(90);
   assert.equal(await t(),one,'1안으로 돌아오면 그대로');
   await alt.context?.close?.();
  }
  /* 가슴 재단(2026-12-09) — 2안에 chest 가 있는 종은 2안을 고르면 설계 칸에 「가슴 재단 · 언더붑/사이드붑」, 노출 줄이 CHEST 글. 1안(비어 있음)엔 줄이 없다 */
  {
   const FD=JSON.parse(fs.readFileSync('data/face-design.json','utf8')).faces,cn=Object.values(FD).find(f=>f.alt&&f.alt.chest&&!f.chest&&!f.pick);
   const c=await harness.open('prompt.html?mech='+encodeURIComponent(cn.name),{viewport:FOLD.inner,mobile:true}),q=c.page;
   await q.waitForSelector('#face-design-variant');
   assert.equal(await q.locator('#chest-design-list').count(),0,'1안 — 가슴 재단 줄 없음');
   await q.locator('#face-design-variant input[value="2"]').check();await q.waitForSelector('#chest-design-list');
   const ch=await q.evaluate(k=>window.AtelierSpec.CHEST[k],cn.alt.chest);
   assert.equal(await q.locator('#chest-design-list li').innerText(),'가슴 재단 · '+ch.ko,'2안 — 가슴 재단 한 줄');
   {const out=await q.locator('#prompt-output').inputValue();assert(out.includes(ch.en)||out.includes(ch.window),'2안 — 노출 줄이 가슴 재단 글');}
   await c.context?.close?.();
  }
  const b=await harness.open('prompt.html?mech='+encodeURIComponent('꼬링크'),{viewport:FOLD.inner,mobile:true});
  const q=b.page,qtext=()=>q.locator('#prompt-output').inputValue();
  await q.waitForFunction(()=>document.querySelector('#prompt-output')?.value.includes('\n'+window.AtelierSpec.CORE_FRAME.anatomy));
  await q.waitForSelector('#hair-design-list');
  assert.equal(await q.locator('#hair-design-list li').count(),3,'머리 항목 셋');
  assert((await qtext()).includes('\n'+hairText+'\n'),'새 인물 프롬프트에 HAIR 줄');
  assert((await qtext()).indexOf('\nFace — ')>0&&(await qtext()).indexOf('\nFace — ')<(await qtext()).indexOf(hairText),'HAIR 는 FACE 뒤');
  await q.locator('#randomize').click();await q.waitForTimeout(90);
  assert((await qtext()).includes(hairText)&&!/\n(hairstyle|hair length|bangs): /.test(await qtext()),'무작위 변경이 설계된 머리를 채웠다');
  await q.locator('#appearance-settings details').evaluateAll(es=>es.forEach(e=>e.open=true));
  await q.locator('#param-hairstyle').selectOption('locs');await q.waitForTimeout(90);
  assert(!(await qtext()).includes('\nHair: ')&&(await qtext()).includes('hairstyle: locs'),'고른 헤어스타일이 이긴다');
  assert.equal(await q.locator('#hair-design-list li.overridden').count(),3,'설계 머리가 다 직접 고른 값에 밀린다');
  await q.locator('#identity-mode').selectOption('reference');await q.waitForTimeout(90);
  assert(!(await qtext()).includes('\nHair: ')&&!(await qtext()).includes('HAIR: '),'이어가기에 HAIR 줄');
  assert.deepEqual(b.errors,[]);
  await b.close();
  /* 버전1 기록 — 하는 일로 고른 예전 장면은 버전1 그대로 열고 지시문도 버전1, 「버전2로 다시 고르기」 로 옮긴다 */
  const oldSave=JSON.stringify({last:'피카츄',cards:{'피카츄':{mode:'casual',scenes:{casual:{era:'now',place:'home_living',act:'read_book',ofam:'everyday',frame:'waist_up'}}}}});
  const c1=await harness.open('prompt.html',{store:['pkm_prompt_v2',oldSave]});
  const cp=c1.page,ctext=()=>cp.locator('#prompt-output').inputValue();
  await cp.waitForFunction(()=>document.querySelector('#prompt-output')?.value.includes('SCENE (chosen)'));
  assert.equal(await cp.locator('#v1-record').count(),1,'버전1 기록 표');
  assert((await ctext()).includes('Activity: ')&&!(await ctext()).includes('POSTURE: '),'버전1 지시문');
  await cp.locator('#to-v2').click();await cp.waitForTimeout(90);
  assert.equal(await cp.locator('#casual-tree-v2').count(),1);
  assert((await ctext()).includes('POSTURE: ')&&!(await ctext()).includes('Activity: '),'버전2 로');
  assert.equal(await cp.locator('#place').inputValue(),'home_living','장소는 지킨다');
  assert.deepEqual(c1.errors,[]);
  await c1.close();
  const corrupt=await harness.open('prompt.html',{store:['pkm_prompt_v2','not json']});
  await corrupt.page.waitForSelector('#prompt-output');
  assert.deepEqual(corrupt.errors,[]);
  await corrupt.close();
  console.log('PASS prompt screen: action/casual, wear from data, reference identity, overdrive, forms, 8 live styles (11 retired hidden), copy, saved settings, figures, 44px controls and 3 viewport sizes');
 }finally{await harness.stop()}
})().catch(e=>{console.error(e);process.exitCode=1});
