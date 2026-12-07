import {h,render} from 'https://esm.sh/preact@10.24.3';
import {useState,useEffect,useLayoutEffect,useMemo,useRef} from 'https://esm.sh/preact@10.24.3/hooks';
import {WorkspaceHeader} from './workspace-ui.js?v=region8';
const S=window.AtelierSpec,P=window.AtelierPrompt,L=window.AtelierLifestyle,
 A=window.AtelierImg,F=window.AtelierFigures,W=window.W,R=window.AtelierSceneRandom,CP=window.AtelierCasualPlan,CT=window.AtelierCasualTree,C2=window.AtelierCasualTreeV2;
const STORE='pkm_prompt_v2',ST=window.AtelierPromptState,MODES=ST.MODES,FORMS=ST.FORMS,GCM=window.AtelierGameCosplay;
const defs=S.PARAM_DEFS.filter(d=>S.IDENTITY_GROUPS.includes(d.group)&&!S.IDENTITY_EXCLUDED.includes(d.key));
/* 저장값의 꼴·바로잡기·계획기 값 받기·조립부 입력은 lib/prompt-state.js(지시문 파일 도구 tools/prompt-pack.cjs 와 같이 쓴다, 2026-10-29) */
const object=ST.object;
function readStore(){
 try{return object(JSON.parse(localStorage.getItem(STORE)||'{}'))}catch{return {}}
}
let saved=readStore();
const note=(text,props={})=>h('p',{class:'studio-note',...props},text);
function Select({id,label,value,options,onChange,description,disabled=false}){
 return h('label',{class:'studio-field'},h('span',{id:id+'-label'},label),
  h('select',{id,value,disabled,'aria-labelledby':id+'-label',
   'aria-describedby':description?id+'-description':undefined,onChange:e=>onChange(e.target.value)},
   options.map(o=>Array.isArray(o)?h('option',{key:o[0],value:o[0]},o[1]):
    h('optgroup',{key:o.group,label:o.group},o.options.map(([v,t])=>h('option',{key:v,value:v},t))))),
  description&&h('small',{class:'studio-field-help',id:id+'-description'},description));
}
function Text({id,label,value,onChange,multiline=false,placeholder='',description}){
 return h('label',{class:'studio-field'},h('span',{id:id+'-label'},label),
  h(multiline?'textarea':'input',{id,type:multiline?undefined:'text',value:value||'',placeholder,
   'aria-labelledby':id+'-label','aria-describedby':description?id+'-description':undefined,
   onInput:e=>onChange(e.target.value)}),
  description&&h('small',{class:'studio-field-help',id:id+'-description'},description));
}
function Figure({param,value}){
 const ref=useRef(),[failed,setFailed]=useState(false),png=F.pngURL(param,value);
 useEffect(()=>{
  if(png&&!failed)return;
  const draw=()=>{if(ref.current&&F.has(param,value))F.drawForKey(param,value,'female',ref.current)};
  draw();addEventListener('atelier-appearance',draw);
  return()=>removeEventListener('atelier-appearance',draw);
 },[param,value,png,failed]);
 if(png&&!failed)return h('img',{class:'figure-png',src:png,alt:'','aria-hidden':'true',
  loading:'lazy',decoding:'async',draggable:false,onError:()=>setFailed(true)});
 if(!F.has(param,value))return null;
 const [width,height]=F.dimensions(param);
 return h('canvas',{ref,width,height,'aria-hidden':'true'});
}
function FigurePicker({d,value,onValue}){
 const row=useRef(),choices=d.options.filter(([v])=>F.has(d.key,v));
 useEffect(()=>{
  const active=row.current?.querySelector('[aria-pressed="true"]');
  if(active)row.current.scrollTo({left:Math.max(0,active.offsetLeft-(row.current.clientWidth-active.offsetWidth)/2)});
 },[value]);
 if(!choices.length)return null;
 return h('div',{class:'figure-picker','data-figure-picker':d.key},
  h('div',{class:'figure-picker-head'},h('span',null,W('prompt.figure.pick',{label:d.ko})),
   h('button',{type:'button','data-value':'','aria-pressed':!value,onClick:()=>onValue('')},W('prompt.auto'))),
  h('div',{class:'figure-row',ref:row,role:'group','aria-label':W('prompt.figure.pick',{label:d.ko})},
   choices.map(([v,t])=>h('button',{key:v,type:'button',class:'figure-choice','data-value':v,
    'aria-pressed':value===v,'aria-label':t,title:t,onClick:()=>onValue(v)},
    h('span',{class:'figure-image'},h(Figure,{param:d.key,value:v})),h('b',null,t.split(' — ')[0])))));
}
function ColorPicker({d,selected,options,onValue}){
 return h('div',{class:'color-picker','data-color-picker':d.key,role:'group',
  'aria-label':W('prompt.color.pick',{label:d.ko})},options.map(([v,t])=>
  h('button',{key:v,type:'button',class:'color-choice'+(!v?' color-auto':v==='__custom__'?' color-custom':''),
   'data-value':v,'aria-label':t,title:t,'aria-pressed':selected===v,onClick:()=>onValue(v)},
   h('i',{'aria-hidden':'true',style:S.COLOR_HEX[v]?{backgroundColor:S.COLOR_HEX[v]}:undefined}),
   h('span',null,v==='__custom__'?W('prompt.custom'):t.split(' — ').pop()))));
}
function Param({d,value,params,locked,onValue,onLock}){
 const options=d.options.map(([v,t])=>[v,v===''?W(d.key==='second eye color'?'prompt.eye.same':'prompt.auto'):t]);
 const custom=value&&!options.some(([v])=>v===value),selected=custom?'__custom__':value||'';
 const visual=d.key==='body type'||d.key==='hairstyle',color=!!S.COLOR_KEYS[d.key];
 const guide=S.PARAM_GUIDES[d.key]?.[value]?.[0];
 const help=d.key==='facial ethnicity'?S.PARAM_HELP.ethnicity:
  d.key==='body measurements (B/W/H)'?S.PARAM_HELP.measurement:
  ['eye color','second eye color'].includes(d.key)?S.PARAM_HELP.eye:
  color?S.PARAM_HELP.color:S.PARAM_GROUP_HELP[d.group];
 const description=[selected==='__custom__'?S.PARAM_HELP.custom:!selected?S.PARAM_HELP.auto:guide,
  help,d.key==='hair length'&&value?S.HAIR_LENGTH_LIMITS[params.hairstyle]?.[0]:null].filter(Boolean).join(' ');
 return h('div',{class:'studio-param'+(visual||color?' studio-param-visual':'')},
  h('button',{type:'button',class:'param-lock','aria-label':W(locked?'prompt.unlock':'prompt.lock')+' · '+d.ko,
   'aria-pressed':!!locked,onClick:onLock},locked?'●':'○'),
  h(Select,{id:'param-'+d.key.replace(/\W/g,'-'),label:d.ko,value:selected,options,description,onChange:onValue}),
  color&&h(ColorPicker,{d,selected,options,onValue}),
  selected==='__custom__'&&h('div',{class:'custom-value'},h(Text,{label:W('prompt.custom'),
   value:custom?value:'',onChange:v=>onValue(v||'__custom__')})),
  visual&&h(FigurePicker,{d,value,onValue}));
}
function Gallery({entry,style,form,mode}){
 const b=A.styleMap(entry)[style]||{},fb=A.formOf(b,form);
 const files=mode==='casual'?A.cuts(b,'casual','f'):[...(fb&&fb.f?[fb.f]:[]),...A.formActs(b,form,'f')];
 return h('details',{class:'studio-gallery'},
  h('summary',null,W('prompt.gallery')+' · '+W('art.count',{n:files.length})),
  note(W('prompt.gallery.note')),
  files.length?h('div',{class:'studio-preview'},files.map(file=>h('a',{key:file,href:A.imgURL(file),target:'_blank',rel:'noopener'},
   h('img',{src:A.thumbURL(file),alt:W('prompt.gallery'),loading:'lazy',onError:e=>{
    const img=e.currentTarget;
    if(!img.dataset.fallback){img.dataset.fallback='1';img.src=A.imgURL(file)}
    else img.classList.add('failed');
   }})))):h('div',{class:'studio-empty studio-note'},W('art.none')));
}
function StyleSample({style}){
 const [status,setStatus]=useState('loading');
 const title=P.styleRow(style)[1],file='style-pikachu-youthful-20260919-'+style+'.webp';
 const url=A.imgURL(file)+(['anime_illust','ink_wash'].includes(style)?'?v=complete2':'');
 return h('figure',{class:'studio-style-sample',id:'style-sample','aria-labelledby':'style-sample-caption'},
  h('figcaption',{id:'style-sample-caption'},W('prompt.style.sample.title',{style:title})),
  h('a',{href:url,target:'_blank',rel:'noopener','aria-label':W('prompt.style.sample.open',{style:title})},
   h('img',{src:url,alt:W('prompt.style.sample.alt',{style:title}),
    width:1086,height:1448,decoding:'async',hidden:status==='error',
    onLoad:()=>setStatus('loaded'),onError:()=>setStatus('error')})),
  status!=='loaded'&&note(W(status==='error'?'prompt.style.sample.error':'prompt.style.sample.loading'),{role:'status'}),
  note(W('prompt.style.sample.settings')),
  note(W('prompt.style.sample.note')));
}
/* 종별 얼굴 설계 — data/face-design.json 의 이 종. 새 인물에만 FACE·HAIR 줄로 실린다. 직접 고른 얼굴·머리 항목은 그 항목이 이긴다
   (헤어스타일을 고르면 설계 머리는 앞머리까지 다 빠진다 — lib/prompt-anthro.js hairItems) */
/* 우리 2안(2026-11-29 세계컷 여섯 장) — 설계표에 2안(alt)이 있으면 1안 · 2안 고르기. 처음은 고른 안(pick), 고르면 이 카드 저장값 design */
function FaceDesign({face:raw,design,onDesign,on,params,onToggle,concept}){
 const v=design===1||design===2?design:ST.pickOf(raw,'light'),face=ST.designOf(raw,v);
 const label=k=>S.PARAM_DEFS.find(d=>d.key===k),ko=(k,v)=>{const o=label(k)?.options.find(o=>o[0]===v);return o?o[1].split('— ').pop():v};
 const hairMine=k=>!!(params.hairstyle||params[k]||(k==='hairstyle'&&params['hair length'])||(k==='parting'&&params.bangs));   /* 앞머리를 고르면 설계 가르마도 빠진다(2026-11-29) */
 return h('div',{id:'face-design'},
  h('h3',{class:'studio-label'},W('prompt.face.title')),
  h('label',{class:'studio-check'},h('input',{type:'checkbox',id:'face-design-on',checked:on,onChange:onToggle}),' ',W('prompt.face.use')),
  note(W(face.registered?'prompt.face.registered':'prompt.face.note')),
  raw.alt&&h('div',{class:'studio-check',id:'face-design-variant',role:'group','aria-label':W('prompt.face.variant')},W('prompt.face.variant')+' ',
   [1,2].map(n=>h('label',{key:n},h('input',{type:'radio',name:'face-design-variant',value:String(n),checked:v===n,onChange:()=>onDesign(n)}),' ',W(n===1?'prompt.face.variant1':'prompt.face.variant2'),' ')),
   ST.pickOf(raw,'light')===2&&note(W('prompt.face.picked'))),
  on&&h('ul',{class:'studio-note',id:'face-design-list'},S.FACE_KEYS.map(k=>h('li',{key:k,'data-key':k,class:params[k]?'overridden':''},
   label(k).ko+' · '+ko(k,face.face[k])+(params[k]?' — '+W('prompt.face.overridden'):'')))),
  on&&face.hair&&Object.keys(face.hair).length>0&&h('ul',{class:'studio-note',id:'hair-design-list'},S.HAIR_KEYS.filter(k=>face.hair[k]).map(k=>h('li',{key:k,'data-key':k,class:hairMine(k)?'overridden':''},
   label(k).ko+' · '+ko(k,face.hair[k])+(hairMine(k)?' — '+W('prompt.face.overridden'):'')))),
  /* 의상 디테일(2026-11-29 세계컷 확장 — 설계표 outfit_detail, 메카 표 부위 부품 둘) */
  on&&face.outfit_detail&&concept&&h('ul',{class:'studio-note',id:'detail-design-list'},Object.entries(face.outfit_detail).map(([pt,k])=>{
   const slot=concept.slots.find(s=>s.key===pt),opt=(concept.parts[pt]||[]).find(o=>o.key===k);
   return h('li',{key:pt,'data-key':pt},W('prompt.face.detail')+' · '+(slot?slot.ko:pt)+' · '+(opt?opt.ko:k));})),
  on&&face.outfit_detail&&concept&&note(W('prompt.face.detail.note')),
  on&&face.hair_why&&note(W('prompt.face.hair')+' '+face.hair_why,{id:'hair-design-why'}),
  on&&face.why&&note(W('prompt.face.why')+' '+face.why),
  on&&face.cues&&face.cues.length>0&&note(W('prompt.face.cues')+' '+face.cues.join(' · ')),
  on&&face.adjusted&&note(W('prompt.face.adjusted')+' '+face.adjusted));
}
/* 일상컷 트리 — 추천 조합, 시대 → 장소 → 하는 일 → 의상 계열 → 옷, 필수 갈래 표시(lib/casual-tree.js, game 생성기에서 옮김) */
function CasualTree({tree,card,scene,randomSelect,setTree,usePreset}){
 const subj={gen:card.gen};
 const presetOptions=[['',W('prompt.tree.preset.none')],...tree.preset_groups.map(g=>({group:g.ko,
  options:tree.presets.filter(p=>p.group===g.key).map(p=>[p.key,p.ko])})).filter(g=>g.options.length)];
 const eraOptions=CT.eras(tree).map(e=>[e.key,e.key==='release'?W('prompt.era.release',{year:CT.year(tree,subj)||'?',gen:card.gen||'?'}):e.ko]);
 const ps=CT.places(tree,scene.era,subj);
 const placeOptions=tree.groups.map(g=>({group:g.ko,options:ps.filter(p=>p.group===g.key).map(p=>[p.key,p.ko])})).filter(g=>g.options.length);
 const actOptions=CT.acts(tree,scene.era,scene.place).map(a=>[a.key,a.ko+' · '+tree.families[a.family].ko]);
 const req=new Set((tree.required||{}).outfits||[]);
 const famOptions=CT.outfitFamilies(tree,scene.era,scene.place,scene.act).map(o=>[o.key,o.ko+(req.has(o.key)?' ★':'')]);
 const itemOptions=[['',W('prompt.tree.item.auto')],...CT.items(tree,scene.ofam,scene.frame).filter(i=>!i.legacy||i.key===scene.item).map(i=>[i.key,i.ko])];
 const pl=CT.place(tree,scene.place),it=CT.item(tree,scene.ofam,scene.item);
 return h('div',{id:'casual-tree'},
  h('h3',{class:'studio-label'},W('prompt.tree.title')),note(W('prompt.tree.note')),
  h(Select,{id:'preset',label:W('prompt.tree.preset'),value:scene.preset||'',options:presetOptions,description:W('prompt.help.tree.preset'),onChange:usePreset}),
  h('div',{class:'studio-grid-fields'},
   randomSelect({id:'era',label:W('prompt.era'),value:scene.era,options:eraOptions,description:W('prompt.help.tree.era'),onChange:v=>setTree('era',v)},'era'),
   randomSelect({id:'place',label:W('prompt.tree.place'),value:scene.place,options:placeOptions,description:pl?pl.en:W('prompt.help.tree.place'),onChange:v=>setTree('place',v)},'place'),
   randomSelect({id:'act',label:W('prompt.tree.act'),value:scene.act,options:actOptions,description:CT.act(tree,scene.act)?.en||W('prompt.help.tree.act'),onChange:v=>setTree('act',v)},'act'),
   randomSelect({id:'ofam',label:W('prompt.tree.ofam'),value:scene.ofam,options:famOptions,description:W('prompt.help.tree.ofam'),onChange:v=>setTree('ofam',v)},'ofam'),
   randomSelect({id:'item',label:W('prompt.tree.item'),value:scene.item||'',options:itemOptions,description:[it?it.en:W('prompt.help.tree.item'),CT.frameRule(tree,scene.frame).low===false&&W('prompt.tree.item.close')].filter(Boolean).join('\n'),onChange:v=>setTree('item',v)},'item')),
  CT.companion(tree,scene.place)&&note(W('prompt.tree.companion'),{id:'companion-note'}),
  note(W(CT.isRequired(tree,scene)?'prompt.tree.required.yes':'prompt.tree.required.no'),{id:'required-note'}));
}
/* 일상컷 버전2(2026-10-30, docs/CASUAL_TREE_V2.md — game 생성기에서 옮겼다) — 시대 → 장소 → 날씨 → 의상 · 안경 → 자세 추천 → 몸 자세 · 받침 → 구도 → 손 둘 → 소품 동작 → 다리 → 시선 · 표정.
   고를 수 있는 값만 보이고, 앞 칸을 바꾸면 set 이 뒤 칸을 고친다. 해방(🔓)을 켜면 트리 밖 값도 「까닭」 을 달고 보인다.
   pkm 몫: 직업 역할 동작은 그 현장에서만(이름 앞에 역할), 동료 묶음이면 동료 줄, 안 쓰는 값(몸 뒤 · 디테일)은 트리가 뺀다 */
function CasualTreeV2({t,tree,card,scene,randomSelect,setTree2,usePreset2}){
 const subj={gen:card.gen};
 const [showOut,setShowOut]=useState(false);
 const ch=k=>C2.choices(t,scene,k,subj),ko=(list,k)=>(list.find(r=>r.key===k)||{}).ko||k;
 const req=new Set((tree.required||{}).outfits||[]);
 const frameKo=k=>(S.FRAME_OPTIONS.find(r=>r[0]===k)||[k,k])[1];
 const hasKo=k=>(t.v2.has[k]||{}).ko||k;
 const whyText=c=>c?W('prompt.v2.why.'+c.code,{needs:(c.needs||[]).map(hasKo).join(' · '),eras:(c.eras||[]).map(e=>ko(tree.eras,e)).join(' · '),
  since:c.since||'',year:c.year||'',zone:c.zone||'',feature:c.feature?W('prompt.v2.feature.'+c.feature):'',gaze:c.gaze?ko(t.v2.gaze,c.gaze):''}):'';
 const opts=(key,label,lead=[])=>{
  const inTree=ch(key),rows=[...lead,...inTree.map(v=>[v,label(v)])];
  const outs=C2.candidates(t,scene,key).filter(v=>!inTree.includes(v)&&(showOut||v===scene[key]));
  return outs.length?[...rows,{group:W('prompt.v2.outtree'),options:outs.map(v=>[v,'🔓 '+label(v)+' — '+whyText(C2.why(t,scene,key,v,subj))])}]:rows;
 };
 const isOut=(key,v)=>!!v&&!ch(key).includes(v);
 const pick=key=>v=>setTree2(key,v,isOut(key,v));
 const eraLabel=k=>k==='release'?W('prompt.era.release',{year:CT.year(tree,subj)||'?',gen:card.gen||'?'}):ko(tree.eras,k);
 const ps=new Set(ch('place')),allP=C2.allPlaces(t);
 const placeOptions=[...tree.groups.map(g=>({group:g.ko,options:allP.filter(p=>p.group===g.key&&ps.has(p.key)).map(p=>[p.key,p.ko])})).filter(g=>g.options.length),
  ...opts('place',k=>ko(allP,k)).filter(o=>o.group)];
 const wa=C2.weatherAwkward(t,scene.weather,scene.ofam,scene.item);
 const famLabel=k=>ko(tree.outfits,k)+(req.has(k)?' ★':'')+(C2.awkward(t,k,scene.place).length?' ⚠':'');
 const fam=C2.family(t,scene.ofam),itemLabel=k=>ko(fam?fam.items:[],k);
 const presets=C2.presets(t,scene,subj);
 const presetOptions=[['',W('prompt.v2.preset.none')],...Object.keys(t.v2.frames).filter(f=>f!=='note').map(f=>({group:frameKo(f),
  options:presets.filter(p=>p.frame===f).map(p=>[p.key,p.ko])})).filter(g=>g.options.length)];
 const handKo=k=>k==='prop'?W('prompt.v2.hand.prop'):ko(t.v2.hands,k);
 const handOpts=side=>{const mate=scene[side==='right'?'left':'right'],m=C2.hand(t,mate);
  return m&&m.both?opts(side,handKo):opts(side,handKo,[['',W('prompt.v2.hand.auto')]]);};
 const f=C2.frame(t,scene.frame)||{},showUse=C2.propSides(scene)>0;
 /* 역할 동작은 소품 대신 역할 — 「포켓몬 연구 코디네이터 · 서식지 지도를 책상에 펼친다」(동작 이름에 소품이 이미 있다) */
 const useLabel=k=>{const u=C2.use(t,k);return (u.role_ko||ko(t.v2.props,u.prop))+' · '+u.ko};
 const u=C2.use(t,scene.use);
 const pl=C2.place(t,scene.place),it=C2.item(t,scene.ofam,scene.item),aw=C2.awkward(t,scene.ofam,scene.place);
 const faceHidden=!!(t.v2.body.find(b=>b.key===scene.body)||{}).face_hidden&&!(t.v2.head.find(x=>x.key===scene.head)||{}).look_back;
 const lens=C2.lens(t,scene.frame),lensKo=(S.LENS_OPTIONS.find(r=>r[0]===lens)||[lens,lens])[1];
 const sel=(id,key,options,help,extra={})=>randomSelect({id,label:W('prompt.v2.'+key),value:scene[key]||'',options,description:help,onChange:pick(key),...extra},key);
 const unl=(scene.unlocked||[]).filter(k=>scene[k]);
 const fieldKo=k=>W({era:'prompt.era',place:'prompt.tree.place',ofam:'prompt.tree.ofam',item:'prompt.tree.item',weather:'prompt.v2.weather'}[k]||'prompt.v2.'+k);
 return h('div',{id:'casual-tree-v2'},
  h('h3',{class:'studio-label'},W('prompt.v2.title')),note(W('prompt.v2.note')),
  h('label',{class:'studio-check'},h('input',{type:'checkbox',id:'unlock-v2',checked:showOut,onChange:()=>setShowOut(!showOut)}),' ',W('prompt.v2.unlock')),
  unl.length>0&&note(W('prompt.v2.unlocked',{fields:unl.map(fieldKo).join(' · ')}),{id:'unlocked-note'}),
  h('div',{class:'studio-grid-fields'},
   randomSelect({id:'era',label:W('prompt.era'),value:scene.era,options:opts('era',eraLabel),description:W('prompt.help.tree.era'),onChange:pick('era')},'era'),
   randomSelect({id:'place',label:W('prompt.tree.place'),value:scene.place,options:placeOptions,description:pl?pl.en:W('prompt.help.tree.place'),onChange:pick('place')},'place'),
   randomSelect({id:'weather',label:W('prompt.v2.weather'),value:scene.weather||'',options:opts('weather',k=>ko(t.v2.weather||[],k),[['',W('prompt.v2.weather.auto')]]),
    description:[W('prompt.help.v2.weather'),wa.length&&W('prompt.v2.awkward',{what:wa.map(r=>r.ko).join(' · ')})].filter(Boolean).join('\n'),onChange:pick('weather')},'weather'),
   randomSelect({id:'ofam',label:W('prompt.tree.ofam'),value:scene.ofam,options:opts('ofam',famLabel),
    description:[W('prompt.help.v2.ofam'),aw.length&&W('prompt.v2.awkward',{what:aw.map(r=>r.ko).join(' · ')})].filter(Boolean).join('\n'),onChange:pick('ofam')},'ofam'),
   randomSelect({id:'item',label:W('prompt.tree.item'),value:scene.item||'',options:opts('item',itemLabel,[['',W('prompt.tree.item.auto')]]),description:[it?it.en:W('prompt.help.tree.item'),f.close&&W('prompt.tree.item.close')].filter(Boolean).join('\n'),onChange:pick('item')},'item')),
  h('label',{class:'studio-check'},h('input',{type:'checkbox',id:'glasses',checked:(scene.ofeat||[]).includes('glasses'),
   onChange:()=>{const o=scene.ofeat||[];setTree2('ofeat',o.includes('glasses')?o.filter(x=>x!=='glasses'):[...o,'glasses'])}}),' ',W('prompt.v2.glasses')),
  C2.companionAt(t,scene.place)&&note(W('prompt.tree.companion'),{id:'companion-note'}),
  h(Select,{id:'preset',label:W('prompt.v2.preset'),value:scene.preset||'',options:presetOptions,description:W('prompt.help.v2.preset'),onChange:usePreset2}),
  h('div',{class:'studio-grid-fields'},
   sel('posture','posture',opts('posture',k=>ko(t.v2.postures,k)),W('prompt.help.v2.posture')),
   sel('support','support',opts('support',k=>ko(t.v2.supports,k)),W('prompt.help.v2.support')),
   sel('frame','frame',opts('frame',frameKo),[W('prompt.help.v2.frame'),W('prompt.v2.lens',{lens:lensKo}),CT.isRequired(tree,scene)&&W('prompt.tree.frame.required')].filter(Boolean).join('\n')),
   sel('body','body',opts('body',k=>ko(t.v2.body,k)),W('prompt.help.v2.body')),
   sel('head','head',opts('head',k=>ko(t.v2.head,k))),
   sel('camera-height','camera',opts('camera',k=>ko(t.v2.camera,k))),
   sel('hand-right','right',handOpts('right'),W('prompt.help.v2.hand')),
   sel('hand-left','left',handOpts('left'),W('prompt.help.v2.hand')),
   showUse&&sel('use','use',opts('use',useLabel),[W('prompt.help.v2.use'),u&&u.role&&W('prompt.v2.role')+' · '+u.role_ko].filter(Boolean).join('\n')),
   f.legs&&sel('legs','legs',opts('legs',k=>ko(t.v2.legs,k),[['',W('prompt.v2.legs.none')]]),W('prompt.help.v2.legs')),
   sel('gaze','gaze',opts('gaze',k=>ko(t.v2.gaze,k),[['',W('prompt.v2.gaze.auto')]]),W('prompt.help.v2.gaze')),
   faceHidden?randomSelect({id:'expression',label:W('prompt.expression'),value:'',options:S.EXPRESSION_OPTIONS.slice(0,1),disabled:true,description:W('prompt.v2.expr.hidden'),onChange:()=>{}},'expr'):
    randomSelect({id:'expression',label:W('prompt.expression'),value:scene.expr||'',options:S.EXPRESSION_OPTIONS,description:W('prompt.help.expression'),onChange:v=>setTree2('expr',v)},'expr')),
  note(W(CT.isRequired(tree,scene)?'prompt.tree.required.yes':'prompt.tree.required.no'),{id:'required-note'}));
}
/* 게임 코스프레(2026-11-15) — 의상 계열이 게임 코스프레(cosplay: true)일 때만. 게임 고르개 — 목록의 게임(data/game-cosplay.json), 재단은 옷 칸(gc_<재단>).
   등장인물 많은 게임은 캐릭터 고르개(2026-11-16 — 목록 characters, 계획기도 이 안에서 정한다). 비우면 옛 pick 자리(그리는 쪽이 고른다 — 지시문 Outfit 줄 맨 앞 「…」),
   목록 밖 이름(옛 계획 · 저장값)은 그 이름 그대로 한 줄 더. 주인공 하나 게임은 정해진 주인공 */
function CosplayPicker({list,scene,setCosplay}){
 const x=scene.cosplay||null,g=x&&GCM.game(list,x.game),cutKey=GCM.cutOfItem(scene.item)||(x&&x.cut)||list.cuts[0].key;
 const make=(gk,name)=>{const gg=GCM.game(list,gk);if(!gg)return null;const ch=gg.many?String(name||''):gg.character;
  const same=x&&x.game===gk&&ch.trim()&&GCM.nameKey(x.character)===GCM.nameKey(ch);   /* 계획기가 정한 회차는 같은 캐릭터면 그대로 */
  const out={game:gk,character:ch,cut:cutKey,round:same&&x.round===2?2:1,source:GCM.sourceOf(list,{game:gk})};   /* 출처(2026-12-01 — 게임 · 애니 · 만화) */
  if(gg.many&&!ch.trim()&&x&&x.game===gk&&Array.isArray(x.used))out.used=x.used;   /* 옛 계획이 얼려 둔 「이미 쓴 캐릭터」 는 같은 게임이면 그대로 */
  const chosen=GCM.cut(list,cutKey)?.outfits?.find(o=>o.key===scene.item);if(chosen&&ch.trim())out.outfit=x?.outfit?.key===chosen.key?x.outfit:JSON.parse(JSON.stringify(chosen));
  return out;};
 const gameOptions=[['',W('prompt.cosplay.none')],...list.games.map(r=>[r.key,r.ko+' · '+(r.many?W('prompt.cosplay.many'):r.character_ko)]),
  ...((list.anime&&list.anime.games)||[]).map(r=>[r.key,W('prompt.cosplay.anime')+' · '+r.ko])];   /* 애니 · 만화 작품(2026-12-01 — data/anime-cosplay.json) */
 const roster=g&&g.many&&Array.isArray(g.characters)?g.characters:[],cur=x&&x.character||'';
 const charOptions=[['',W('prompt.cosplay.character.pick')],...(cur&&!roster.some(c=>GCM.nameKey(c.name)===GCM.nameKey(cur))?[[cur,cur]]:[]),
  ...roster.map(c=>[c.name,c.name+(c.ko?' · '+c.ko:'')+(c.female?'':' · '+W('prompt.cosplay.character.male'))+(c.modest?' · '+W('prompt.cosplay.character.modest'):'')])];
 const text=x&&g?GCM.cosplayText(list,x,cutKey):'';
 return h('div',{id:'cosplay-picker',key:'cosplay'},
  h(Select,{id:'cosplay-game',label:W('prompt.cosplay'),value:g?g.key:'',options:gameOptions,description:W('prompt.help.cosplay'),onChange:v=>setCosplay(v?make(v,''):undefined)}),
  g&&g.many&&(roster.length?h(Select,{id:'cosplay-character',label:W('prompt.cosplay.character'),value:roster.find(c=>GCM.nameKey(c.name)===GCM.nameKey(cur))?.name||cur,options:charOptions,description:W('prompt.help.cosplay.character'),onChange:v=>setCosplay(make(g.key,v))}):
   h(Text,{id:'cosplay-character',label:W('prompt.cosplay.character'),value:cur,description:W('prompt.help.cosplay.character'),onChange:v=>setCosplay(make(g.key,v))})),
  text&&note(W('prompt.cosplay.text',{text}),{id:'cosplay-text',lang:'en'}));
}
/* 맞지 않는 칸(해방 칸 빼고) — 남아 있으면 경고하고 복사를 막는다. 다시 검사가 고치니 보통은 없다 */
function v2Invalid(t,scene,subj){
 return C2.ORDER.filter(k=>(scene[k]&&!C2.unlocked(scene,k)&&C2.why(t,scene,k,scene[k],subj))||(C2.REQUIRED.includes(k)&&!scene[k]));
}
/* 일상컷 자세·방향 — 하는 일의 자세 계열 안에서만. 안 쓰는 방향(뒤돌림·멀어지기)은 트리가 뺀다 */
function casualPose(tree,scene,randomSelect,setTree){
 const fam=CT.poseFamily(tree,scene.act),famKo=fam?fam.ko:'';
 const allowP=new Set(CT.poses(tree,scene.act,scene.frame)),allowO=new Set(CT.orients(tree,scene.act,scene.frame,S.CLOSE_FRAMES,scene.pose));
 return [randomSelect({key:'pose',id:'pose',label:W('prompt.pose'),value:scene.pose||'',options:S.POSE_OPTIONS.filter(r=>!r[0]||allowP.has(r[0])),
   description:S.POSE_GUIDES[scene.pose]?.[0]||W('prompt.tree.pose.help',{family:famKo}),onChange:v=>setTree('pose',v)},'pose'),
  randomSelect({key:'orient',id:'orientation',label:W('prompt.orientation'),value:scene.orient||'',options:S.ORIENTATION_OPTIONS.filter(r=>!r[0]||allowO.has(r[0])),
   description:S.ORIENTATION_GUIDES[scene.orient]?.[0]||W('prompt.tree.orient.help',{family:famKo}),onChange:v=>setTree('orient',v)},'orient')];
}
/* 일상컷 계획기(tools/casual-plan.cjs)의 주소 — ?mech=<카드>&casual=<선택값>. 값을 채우고 모두 잠근다(lib/prompt-state.js planned).
   장면·의상 칸은 새 컷이라 비운다(작업자가 계획의 옷 종류·드러내는 방식대로 쓴다). 한 번 받으면 주소에서 지운다 — 새로고침이 손본 값을 덮지 않게 */
function planNotice(plan){
 return plan?[W('prompt.plan.applied',{n:plan.n}),plan.bad.length?W('prompt.plan.bad',{keys:plan.bad.join(', ')}):''].filter(Boolean).join(' '):'';
}
/* 새 인물 만들기의 메카 옵션(2026-11-06 「그 신규 생성에 붙여줘. 옵션값으로」, data/concept-mecha.json) — 큰 실루엣 · 부위 부품 · 타입 표현.
   기본은 다 없음(지금 지시문 그대로). 고른 것은 st.mecha, 줄은 lib/concept-mecha.js lines(lib/prompt-anthro.js 가 FORM 줄 뒤에 싣는다) */
function MechaOptions({C,card,mecha,setMecha,typeNames}){
 const m={set:{},fx:[],...(mecha||{})},types=[card.element,card.element2].filter(Boolean);
 const sil=m.set.silhouette?C.silhouettes.find(o=>o.key===m.set.silhouette):null,owned=(sil&&sil.owns)||[];
 const fxOn=k=>m.fx.some(f=>f.key===k),fxRow=k=>m.fx.find(f=>f.key===k)||{key:k,type:''};
 const any=Object.keys(m.set).length>0||m.fx.length>0;
 return h('section',{class:'studio-card',id:'mecha-options'},
  h('div',{class:'studio-actions'},h('h2',{class:'studio-title'},W('prompt.mecha')),
   any&&h('button',{type:'button',id:'mecha-clear',onClick:()=>setMecha(undefined)},W('prompt.mecha.clear'))),
  note(W('prompt.mecha.help')),
  h('div',{class:'studio-grid-fields'},C.slots.map(({key,ko})=>{
   const off=owned.includes(key);
   return h(Select,{key,id:'mecha-'+key,label:ko,value:off?'':(m.set[key]||''),disabled:off,description:off?W('prompt.mecha.owned'):undefined,
    options:[['',W('prompt.mecha.none')],...(key==='silhouette'?C.silhouettes:C.parts[key]||[]).filter(o=>o.key!=='none').map(o=>[o.key,o.ko])],
    onChange:v=>{const set={...m.set};if(v)set[key]=v;else delete set[key];setMecha({...m,set})}});
  })),
  h('h3',{class:'studio-label'},W('prompt.mecha.fx')),note(W('prompt.mecha.fx.help')),
  h('div',{id:'mecha-fx-list'},C.fx.map(f=>h('div',{key:f.key,class:'studio-row'},
   h('label',{class:'studio-check'},h('input',{type:'checkbox',id:'mecha-fx-'+f.key,checked:fxOn(f.key),
    onChange:()=>setMecha({...m,fx:fxOn(f.key)?m.fx.filter(x=>x.key!==f.key):[...m.fx,{key:f.key,type:''}]})}),' ',f.ko),
   fxOn(f.key)&&types.length>1&&h(Select,{id:'mecha-fx-type-'+f.key,label:W('prompt.mecha.fx.type',{fx:f.ko}),value:fxRow(f.key).type||types[0],
    options:types.map(t=>[t,typeNames[t]||t]),onChange:v=>setMecha({...m,fx:m.fx.map(x=>x.key===f.key?{...x,type:v}:x)})})))));
}
function Editor({card,images,appearance,face,tree,tree2,own,cosplay,plan,onPlanUsed,concept,typeNames}){
 const subj={gen:card.gen},rctx={tree,tree2,card:subj},v2ctx=tree2&&C2?{C2,tree2,own,cosplay}:null,t2=v2ctx?C2.make(tree2,tree):null;
 const [first]=useState(()=>ST.initial(S,CT,CP,object(saved.cards)[card.name],tree,card,plan,v2ctx));
 const [st,set]=useState(first.st);
 const [notice,setNotice]=useState(planNotice(first.plan)),[storageError,setStorageError]=useState(false);
 useEffect(()=>{
  if(!plan)return;
  const q=new URLSearchParams(location.search);q.delete('casual');
  try{history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash)}catch{}
  onPlanUsed&&onPlanUsed();   /* 다른 카드로 갔다 돌아와도 다시 채우지 않게 */
 },[]);
 const outputRef=useRef();
 const mode=st.mode,scene=st.scenes[mode]||st.scenes.action,overdrive=mode==='action'&&st.form==='overdrive';
 /* 개방은 늘 그 폼 그림을 첨부한다 — 새 인물 외형을 쓰지 않는다 */
 const reference=mode==='casual'||overdrive||st.identityMode==='reference';
 const wear=P.wearClauses({sourceAppearance:appearance,headFeature:st.headFeature});
 const headOptions=S.HEAD_FEATURE_OPTIONS.map(r=>[r[0],r[1]]),headCustom=!!st.headFeature&&!headOptions.some(([v])=>v===st.headFeature);
 const update=(key,value)=>{set(s=>({...s,worldWardrobe:undefined,[key]:value}));setNotice('')};
 const setScene=(key,value)=>set(s=>({...s,...(['outfit','pose'].includes(key)?{worldWardrobe:undefined}:{}),scenes:{...s.scenes,[mode]:{...s.scenes[mode],[key]:value}}}));
 const setAction=(key,value)=>set(s=>{
  const current=s.scenes.action;
  return {...s,worldWardrobe:undefined,scenes:{...s.scenes,action:{...current,action:{...current.action,[key]:value,
   ...(key==='category'?{example:''}:{})}}}};
 });
 const setParam=(key,value)=>set(s=>({...s,worldWardrobe:undefined,params:{...s.params,[key]:value}}));
 /* 일상컷 트리 — 한 칸을 바꾸면 그 뒤에서 맞지 않게 된 칸을 고친다. 장소·하는 일·옷을 손으로 바꾸면 추천 조합 표시는 지운다 */
 const setTree=(key,value)=>set(s=>{const c={...s.scenes.casual,[key]:value};
  if(key==='item'&&c.cosplay){const it=CT.item(tree,c.ofam,c.item);c.cosplay={...c.cosplay,cut:GCM.cutOfItem(c.item)};if(it?.outfit)c.cosplay.outfit=JSON.parse(JSON.stringify(it.outfit));else delete c.cosplay.outfit;}
  if(R.CASUAL.indexOf(key)>=0&&R.CASUAL.indexOf(key)<R.CASUAL.indexOf('frame'))c.preset='';
  return {...s,scenes:{...s.scenes,casual:CT.repair(tree,c,subj,S.CLOSE_FRAMES)}};});
 const usePreset=k=>set(s=>({...s,scenes:{...s.scenes,casual:CT.repair(tree,k?CT.applyPreset(tree,s.scenes.casual,k):{...s.scenes.casual,preset:''},subj,S.CLOSE_FRAMES)}}));
 /* 버전2 — 칸 바꾸기(해방해 고른 값이면 그 칸을 unlocked 에), 자세 추천, 버전1 기록 → 버전2(시대 · 장소 · 의상 · 프레이밍 · 표정 · 축은 지킨다) */
 const v2=mode==='casual'&&ST.isV2(scene)&&!!t2;
 const setTree2=(key,value,out)=>set(s=>{const c=s.scenes.casual,un=(c.unlocked||[]).filter(k=>k!==key);if(out&&value)un.push(key);
  const next=C2.set(t2,{...c,unlocked:un},key,value,subj),it=C2.item(t2,next.ofam,next.item);
  if(next.cosplay&&key==='item'){next.cosplay={...next.cosplay,cut:GCM.cutOfItem(next.item)};if(it?.outfit)next.cosplay.outfit=it.outfit;else delete next.cosplay.outfit;}
  return {...s,scenes:{...s.scenes,casual:next}};});
 const usePreset2=k=>set(s=>{const c=s.scenes.casual;return {...s,scenes:{...s.scenes,casual:k?C2.repair(t2,C2.applyPreset(t2,c,k),subj):{...c,preset:''}}}});
 const toV2=()=>set(s=>({...s,scenes:{...s.scenes,casual:ST.fixCasual(C2.fromV1(t2,s.scenes.casual,subj))}}));
 const invalid=v2?v2Invalid(t2,scene,subj):[];
 const handText=v2&&S.CASUAL_HAND_WORDS.test([scene.custom,scene.scene].join(' '));
 useLayoutEffect(()=>{
  saved={...saved,last:card.name,cards:{...object(saved.cards),[card.name]:st}};
  try{localStorage.setItem(STORE,JSON.stringify(saved));setStorageError(false)}catch{setStorageError(true)}
 },[st,card.name]);

 const wardrobeInput=ST.input(st,card,appearance,face,tree,tree2,concept,cosplay);
 const wardrobeUI=window.AtelierWorldWardrobe.policy.ui;
 const wardrobeRows=mode==='casual'?[]:P.worldWardrobeOptions(wardrobeInput).filter(o=>o.kind==='construction').map(o=>[o.key,o.ko]);
 const wardrobeSelect=()=>h(Select,{id:'world-wardrobe',label:wardrobeUI.label,disabled:!!String(scene.outfit||'').trim(),description:String(scene.outfit||'').trim()?wardrobeUI.manual:undefined,
  value:typeof st.worldWardrobe==='string'?st.worldWardrobe:st.worldWardrobe?.choice||'original',
  options:[['original',wardrobeUI.original],['auto',wardrobeUI.auto],['finish',wardrobeUI.finish],...wardrobeRows],
  onChange:v=>update('worldWardrobe',P.planWorldWardrobe(wardrobeInput,v))});
 const result=useMemo(()=>{
  try{
   return {text:ST.prompt(P,L,st,card,appearance,face,tree,tree2,concept,cosplay)};
  }catch(e){return {text:'',error:W('prompt.output.error',{message:e.message})}}
 },[st,card,mode,reference,scene,appearance,face]);
 async function copy(){
  try{await navigator.clipboard.writeText(result.text);setNotice(W('prompt.copied'))}
  catch{outputRef.current?.focus();outputRef.current?.select();setNotice(W('prompt.copy.failed'))}
 }
 function randomize(){
  /* 종별 얼굴 설계가 켜져 있으면 얼굴 골격·이목구비와 설계된 머리(헤어스타일·길이·앞머리)는 무작위로 바꾸지 않는다 — 비워 두어 설계가 채운다 */
  const designed=(s,k)=>face&&s.faceDesignOn&&(S.FACE_KEYS.includes(k)||(S.HAIR_KEYS.includes(k)&&!!face.hair?.[k]));
  set(s=>({...s,worldWardrobe:undefined,params:{...s.params,...Object.fromEntries(defs.filter(d=>!s.locks[d.key]&&!designed(s,d.key)).map(d=>{
   const choices=d.options.filter(([v])=>v&&v!=='__custom__');
   return [d.key,choices.length?choices[Math.floor(Math.random()*choices.length)][0]:''];
  }))}}));
 }
 const stage=value=>update('identityMode',value);
 const randomScene=key=>set(s=>({...s,scenes:{...s.scenes,[mode]:R.randomize(s.scenes[mode],mode,key,Math.random,rctx)}}));
 const toggleSceneLock=key=>set(s=>{
  const current=s.scenes[mode];
  return {...s,scenes:{...s.scenes,[mode]:{...current,randomLocks:{...current.randomLocks,[key]:!current.randomLocks[key]}}}};
 });
 const randomSelect=(props,key)=>h('div',{class:'scene-choice',key:props.key||key},
  h(Select,props),h('div',{class:'scene-choice-actions'},
   h('button',{type:'button',id:'random-'+props.id,disabled:!R.canRandomize(scene,mode,key,rctx),
    'aria-label':W('prompt.scene.random.field',{label:props.label}),onClick:()=>randomScene(key)},W('prompt.scene.random.short')),
   h('button',{type:'button',id:'lock-'+props.id,'aria-pressed':!!scene.randomLocks[key],
    'aria-label':W(scene.randomLocks[key]?'prompt.scene.unlock.field':'prompt.scene.lock.field',{label:props.label}),
    onClick:()=>toggleSceneLock(key)},W(scene.randomLocks[key]?'prompt.scene.locked':'prompt.scene.lock'))));
 const sceneSelect=(id,key,options,label,description)=>randomSelect({id,label:W('prompt.'+(label||key)),value:scene[key],
  description:description||W('prompt.help.'+(label||key)),options,onChange:v=>setScene(key,v)},key);
 const sceneText=key=>h(Text,{key,id:key,label:W(key==='custom'?'prompt.extra':'prompt.'+key),
  description:W('prompt.help.'+key),value:scene[key],multiline:true,onChange:v=>setScene(key,v)});
/* 일상컷 옷 색(2026-11-07) — 계획기가 정한 색 계열(지시문 「Outfit colours」 줄). 코스튬 컷은 원작 색이라 막는다 */
 const ocolorSelect=()=>{const cos=mode==='casual'&&!!(CT.family(tree,scene.ofam)||{}).costume;
  return h(Select,{key:'ocolor',id:'ocolor',label:W('prompt.ocolor'),value:cos?'':(scene.ocolor||''),disabled:cos,
   description:W(cos?'prompt.ocolor.costume':'prompt.help.ocolor'),options:[['',W('prompt.ocolor.none')],...(S.OUTFIT_COLORS||[]).map(c=>[c.key,c.ko])],
   onChange:v=>set(s=>{const c=s.scenes[mode];const keep=(((S.OUTFIT_COLORS||[]).find(g=>g.key===v)||{}).shades||[]).some(x=>x.key===c.shade);
    return {...s,scenes:{...s.scenes,[mode]:{...c,ocolor:v,shade:keep?c.shade:''}}};})});};
 /* 구체 색(2026-11-16) — 고른 묶음 안의 색 하나(지시문 「Outfit colours」 줄에 이 색만). 자동은 조립부가 카드 · 묶음으로 정한다(lib/prompt-anthro.js outfitShade). 묶음이 없거나 코스튬 컷이면 안 보인다 */
 const shadeSelect=()=>{const cos=mode==='casual'&&!!(CT.family(tree,scene.ofam)||{}).costume,g=(S.OUTFIT_COLORS||[]).find(x=>x.key===scene.ocolor);
  if(cos||!g||!(g.shades||[]).length)return null;
  return h(Select,{key:'shade',id:'shade',label:W('prompt.shade'),value:g.shades.some(x=>x.key===scene.shade)?scene.shade:'',
   description:W('prompt.help.shade'),options:[['',W('prompt.shade.auto')],...g.shades.map(x=>[x.key,x.ko])],
   onChange:v=>setScene('shade',v)});};
 /* 상황 노출(2026-11-09) — 계획기가 아홉 장 중 한 장에 정한 순간(지시문 「Situation」 줄). 코스튬 컷은 막는다 */
 const situSelect=()=>{const fam0=CT.family(tree,scene.ofam)||{},cos=mode==='casual'&&!!fam0.costume&&!(fam0.cosplay&&scene.cosplay&&cosplay&&GCM&&!GCM.isModest(cosplay,scene.cosplay));   /* 어른 캐릭터 코스프레 컷은 상황을 받는다(2026-12-01) */
  return h(Select,{key:'situ',id:'situ',label:W('prompt.situ'),value:cos?'':(scene.situ||''),disabled:cos,
   description:W(cos?'prompt.situ.costume':'prompt.help.situ'),options:[['',W('prompt.situ.none')],...(S.SITUATIONS||[]).map(c=>[c.key,c.ko])],
   onChange:v=>setScene('situ',v)});};
 /* 드러내는 곳(2026-11-07) — 계획기가 정한 두 방식(지시문 「Cut」 줄). 고르는 칸은 없고 보여만 준다 */
 const exposeNote=()=>Array.isArray(scene.expose)&&scene.expose.length?note(W('prompt.expose.note',{list:scene.expose.join(' · ')}),{id:'expose-note',key:'expose'}):null;
 const action=scene.action,actionCategory=S.ACTION_CATEGORIES.find(r=>r.key===action.category);
 const actionExample=actionCategory?.examples.find(r=>r.key===action.example);
 const actionOptions=rows=>[['',W('prompt.auto')],...rows.map(r=>[r.key,r.label])];
 const poses=mode==='action'?actionOptions(S.ACTION_POSES):S.POSE_OPTIONS;
 if(mode==='action'&&scene.pose&&!poses.some(r=>r[0]===scene.pose)){
  const legacy=S.POSE_OPTIONS.find(r=>r[0]===scene.pose);
  if(legacy)poses.push(legacy);
 }
 const poseDescription=(mode==='action'&&S.ACTION_POSES.find(r=>r.key===scene.pose)?.description)||S.POSE_GUIDES[scene.pose]?.[0]||W(mode==='action'?'prompt.action.pose.help':'prompt.help.pose');
 const tabs=h('div',{class:'studio-tabs',role:'group','aria-label':W('prompt.output')},MODES.map(m=>h('button',{
   id:'mode-'+m,key:m,'aria-pressed':mode===m,onClick:()=>update('mode',m)},W('prompt.'+m))));
 const outputCard=h('section',{class:'studio-card'},
   h('div',{class:'studio-actions'},h('strong',null,W('prompt.output')+' ',h('small',null,W('prompt.count',{n:result.text.length}))),
    h('button',{id:'copy-prompt',class:'studio-copy',disabled:!result.text||invalid.length>0,onClick:copy},W('prompt.copy'))),
   invalid.length>0&&h('p',{role:'alert',id:'v2-invalid',class:'studio-status'},W('prompt.v2.invalid',{fields:invalid.join(', ')})),
   h('p',{role:'status',class:'studio-status'},result.error||notice),
   h('textarea',{id:'prompt-output',class:'studio-output','aria-label':W('prompt.output'),readOnly:true,
    value:result.text,ref:outputRef}),
   note(W(storageError?'prompt.storage.failed':'prompt.local.note')));
 return h('div',{class:'studio-editor'},
  tabs,
  h('section',{class:'studio-card'},
   h(Select,{id:'style',label:W('prompt.style'),value:st.style,options:S.LIVE_STYLES.map(r=>[r[0],r[1]]),
    onChange:v=>update('style',v)}),
   note(P.styleRow(st.style)[2],{id:'style-description'}),
   h(StyleSample,{key:st.style,style:st.style}),
   mode!=='casual'&&!overdrive&&h(Select,{id:'identity-mode',label:W('prompt.stage'),value:st.identityMode,
    options:[['create',W('prompt.create')],['reference',W('prompt.reference')]],onChange:stage}),
   !overdrive&&note(W(reference?'prompt.reference.note':'prompt.create.note'),{id:'identity-note'}),
   reference&&!overdrive&&note(W('prompt.anchor.note')),
   note(W('prompt.'+mode+'.note'),{id:'output-mode-note'}),
   mode!=='casual'&&wardrobeSelect(),
   mode!=='casual'&&h('div',null,
    h('div',{class:'studio-row'},h(Select,{id:'form',label:W('prompt.form'),value:st.form,
     options:FORMS.map(f=>[f,W('form.'+f)]),onChange:v=>update('form',v)}),
     st.form==='overdrive'&&h(Select,{id:'base-form',label:W('prompt.base'),value:st.baseForm,
      options:[...FORMS.filter(f=>f!=='overdrive').map(f=>[f,W('form.'+f)]),['reference',W('prompt.base.reference')]],
      onChange:v=>update('baseForm',v)})),
    note(W('prompt.'+st.form+'.note')),
    h(Text,{id:'form-override',label:W('prompt.override'),value:st.formOverride,
     placeholder:W('prompt.override.ph'),onChange:v=>update('formOverride',v)})),
   h(Text,{id:'motifs',label:W('prompt.motifs'),value:st.motifs,
    description:W(mode==='casual'?'prompt.help.motifs':'prompt.help.motifs.auto'),
    placeholder:W('prompt.motifs.ph'),onChange:v=>update('motifs',v)})),
  mode==='action'&&!reference&&h('section',{class:'studio-card',id:'source-wear'},
   h('h2',{class:'studio-title'},W('prompt.wear.title')),
   appearance&&h('p',{id:'source-appearance-summary',class:'studio-note'},
    P.sourceFeatures({sourceAppearance:appearance}).join(' · '),' ',
    h('a',{href:appearance.source,target:'_blank',rel:'noreferrer'},W('prompt.appearance.source')),' · ',
    h('a',{href:'https://creativecommons.org/licenses/by-nc-sa/2.5/',target:'_blank',rel:'noreferrer'},W('prompt.appearance.license'))),
   !st.motifs.trim()&&wear.length>0&&h('div',{id:'wear-preview'},note(W('prompt.wear.note')),
    h('ul',{class:'studio-note'},wear.map((t,i)=>h('li',{key:i,lang:'en'},t)))),
   h(Select,{id:'head-feature',label:W('prompt.head'),description:W('prompt.head.help'),
    value:headCustom?'__custom__':st.headFeature,options:headOptions,onChange:v=>update('headFeature',v)}),
   headCustom||st.headFeature==='__custom__'?h('div',{class:'custom-value'},h(Text,{id:'head-feature-custom',label:W('prompt.custom'),
    value:headCustom?st.headFeature:'',onChange:v=>update('headFeature',v||'__custom__')})):null,
   face&&h(FaceDesign,{face,design:st.design,onDesign:v=>update('design',v),on:st.faceDesignOn,params:st.params,onToggle:()=>update('faceDesignOn',!st.faceDesignOn),concept})),
  mode==='action'&&!reference&&concept&&h(MechaOptions,{C:concept,card,mecha:st.mecha,setMecha:v=>update('mecha',v),typeNames:typeNames||{}}),
  !reference&&h('section',{class:'studio-card',id:'appearance-settings'},
   h('div',{class:'studio-actions'},h('h2',{class:'studio-title'},W('prompt.appearance')),
    h('div',{class:'studio-row'},h('button',{id:'randomize',onClick:randomize},W('prompt.random')),
     h('button',{onClick:()=>update('params',{})},W('prompt.reset')))),
   note(W('prompt.appearance.note')),
   S.IDENTITY_GROUPS.map(group=>h('details',{class:'grp',key:group,open:group==='base'},
    h('summary',null,h('span',null,W('prompt.group.'+group))),
    h('div',{class:'grp-in'},defs.filter(d=>d.group===group).map(d=>h(Param,{key:d.key,d,
     value:st.params[d.key]||'',params:st.params,locked:st.locks[d.key],onValue:v=>setParam(d.key,v),
     onLock:()=>update('locks',{...st.locks,[d.key]:!st.locks[d.key]})})))))),
  overdrive?h('section',{class:'studio-card'},h('h2',{class:'studio-title'},W('prompt.scene.settings')),sceneText('custom')):
  h('section',{class:'studio-card'},h('h2',{class:'studio-title'},W('prompt.scene.settings')),
   h('div',null,
    h('button',{type:'button',id:'random-scene',disabled:!Object.keys(R.fields(scene,mode,rctx)).some(k=>R.canRandomize(scene,mode,k,rctx)),
     onClick:()=>randomScene(null)},W('prompt.scene.random.all')),note(W('prompt.scene.random.help'))),
   mode!=='casual'&&sceneSelect('expression','expr',S.EXPRESSION_OPTIONS,'expression'),
   h('div',null,
    v2&&h(CasualTreeV2,{t:t2,tree,card,scene,randomSelect,setTree2,usePreset2}),
    mode==='casual'&&!v2&&[t2&&h('div',{key:'v1',id:'v1-record',class:'studio-note'},W('prompt.v1.record'),' ',
      h('button',{type:'button',id:'to-v2',onClick:toV2},W('prompt.v1.toV2'))),
     h(CasualTree,{key:'tree',tree,card,scene,randomSelect,setTree,usePreset})],
    mode==='action'&&h('div',{id:'action-settings'},
     h('h3',{class:'studio-label'},W('prompt.action.settings')),
     h('div',{class:'studio-grid-fields'},
      randomSelect({id:'action-category',label:W('prompt.action.category'),value:action.category,
       options:actionOptions(S.ACTION_CATEGORIES),description:actionCategory?.description||W('prompt.action.category.help'),
       onChange:v=>setAction('category',v)},'action.category'),
      randomSelect({id:'action-example',label:W('prompt.action.example'),value:action.example,
       options:actionOptions(actionCategory?.examples||[]),disabled:!actionCategory,
       description:actionExample?.description||W(actionCategory?'prompt.action.example.help':'prompt.action.example.empty'),
       onChange:v=>setAction('example',v)},'action.example'),
      S.ACTION_CONTROLS.map(control=>randomSelect({key:control.key,id:'action-'+control.key,
       label:control.label,value:action[control.key],options:actionOptions(control.options),
       description:control.options.find(r=>r.key===action[control.key])?.description||control.description,
       onChange:v=>setAction(control.key,v)},'action.'+control.key)))),
    h('div',{class:'studio-grid-fields'},
     v2?null:mode==='casual'?casualPose(tree,scene,randomSelect,setTree):[sceneSelect('pose','pose',poses,'pose',poseDescription),
      sceneSelect('orientation','orient',S.ORIENTATION_OPTIONS,'orientation',S.ORIENTATION_GUIDES[scene.orient]?.[0])],
     !v2&&randomSelect({id:'frame',label:W('prompt.frame'),value:scene.frame,options:mode==='casual'?S.FRAME_OPTIONS.filter(r=>CT.frameOk(tree,scene.act,r[0],scene)):S.FRAME_OPTIONS,
      description:[W('prompt.help.frame'),S.FRAME_GUIDES[scene.frame]?.[0],mode==='casual'&&CT.isRequired(tree,scene)&&W('prompt.tree.frame.required')].filter(Boolean).join('\n'),
      onChange:v=>mode==='casual'?setTree('frame',v):setScene('frame',v)},'frame'),
     !v2&&sceneSelect('lens','lens',mode==='casual'?S.LENS_OPTIONS.filter(r=>CT.lensOk(tree,scene.frame,r[0])):S.LENS_OPTIONS,'lens',
      [W('prompt.help.lens'),S.LENS_GUIDES[scene.lens]?.[0],mode==='casual'&&CT.frameRule(tree,scene.frame).wide===false&&W('prompt.tree.lens.nowide')].filter(Boolean).join('\n')),
     sceneSelect('aspect','aspect',['2:3','3:2','1:1','9:16','16:9'].map(v=>[v,v])),
     !v2&&h(Text,{id:'camera',label:W('prompt.camera'),value:scene.camera,
      description:W('prompt.help.camera'),onChange:v=>setScene('camera',v)})),
    mode==='casual'?[cosplay&&GCM&&(CT.family(tree,scene.ofam)||{}).cosplay&&h(CosplayPicker,{key:'cosplay',list:cosplay,scene,setCosplay:v=>setScene('cosplay',v)}),ocolorSelect(),shadeSelect(),situSelect(),exposeNote(),h(Text,{key:'outfit',id:'outfit',label:W('prompt.tree.outfit'),description:W('prompt.help.tree.outfit'),value:scene.outfit,multiline:true,onChange:v=>v2?setTree2('outfit',v):setScene('outfit',v)}),
     /* 버전2 — 옷 직접 쓰기 글이 있으면 고른 옷의 주머니 · 끈 · 옷깃을 쓰지 않는다. 글의 옷에 있는 것만 표시하면 그 손 자세가 돌아온다 */
     v2&&String(scene.outfit||'').trim()&&h('fieldset',{key:'ofeat',id:'ofeat',class:'studio-field'},h('legend',null,W('prompt.v2.ofeat')),
      C2.FEATURES.filter(x=>x!=='glasses').map(x=>h('label',{key:x,class:'studio-check'},h('input',{type:'checkbox',id:'ofeat-'+x,checked:(scene.ofeat||[]).includes(x),
       onChange:()=>setTree2('ofeat',(scene.ofeat||[]).includes(x)?(scene.ofeat||[]).filter(y=>y!==x):[...(scene.ofeat||[]),x])}),' ',W('prompt.v2.feature.'+x))),
      note(W('prompt.help.v2.ofeat'))),
     sceneText('scene'),sceneText('custom')]:['scene','outfit','custom'].map(sceneText),
    v2&&handText&&note(W('prompt.v2.handtext'),{id:'v2-hand-warn'}),
    /* 일상컷은 표정·세부 축이 맨 끝(분위기) — 길·구도를 먼저 고른다 */
    mode==='casual'&&!v2&&(CT.exprOk(tree,scene)?sceneSelect('expression','expr',S.EXPRESSION_OPTIONS,'expression'):
     randomSelect({id:'expression',label:W('prompt.expression'),value:'',options:S.EXPRESSION_OPTIONS.slice(0,1),disabled:true,description:W('prompt.tree.expr.off'),onChange:()=>{}},'expr')),
    mode==='casual'&&h('details',{class:'grp'},h('summary',null,h('span',null,W('prompt.axes'))),
     h('div',{class:'grp-in'},S.LOCAL_AXES.map(k=>randomSelect({key:k,id:'axis-'+k,
      label:S.ADVANCED_LABELS[k][1],value:scene.axes[k]||'AUTO',
      description:S.SCENE_AXIS_GUIDES[k]?.[scene.axes[k]]?.[0]||S.ADV_AXIS[k],
      options:S.ADVANCED_OPTIONS[k].map(v=>[v,v==='AUTO'?W('prompt.auto'):(S.ADV_VAL[k]?.[v]||v)]),
      onChange:v=>setScene('axes',{...scene.axes,[k]:v})},'axes.'+k)))))),
  outputCard,
  h('section',{class:'studio-card'},h(Gallery,{entry:images[card.name],style:st.style,form:st.form,mode})));
}
function App(){
 const [data,setData]=useState(null),[error,setError]=useState(''),[name,setName]=useState(''),
  [query,setQuery]=useState(''),[group,setGroup]=useState(''),[plan,setPlan]=useState(null);
 useEffect(()=>{
  let live=true;
  Promise.all(['card','group','img','source-appearance','face-design','casual-tree','casual-tree-v2','concept-mecha','casual-own','game-cosplay','anime-cosplay','temper','temper-cast'].map(f=>fetch('data/'+f+'.json',{cache:'no-cache'}).then(r=>{
   if(!r.ok)throw new Error(f+': '+r.status);return r.json();
  }).catch(e=>{if(f==='source-appearance'||f==='face-design'||f==='concept-mecha'||f==='casual-own'||f==='game-cosplay'||f==='anime-cosplay'||f==='temper'||f==='temper-cast')return null;throw e}))).then(([cards,groups,images,appearance,faces,tree,tree2,concept,own,gameCos,animeCos,temper,temperCast])=>{
   if(temper&&window.AtelierTemper)window.AtelierTemper.use({table:temper,cast:temperCast||{}});   /* 기질(2026-12-03, lib/temper.js) — 표가 없으면 지금 그대로 */
   const cosplay=gameCos&&GCM?GCM.withAnime(gameCos,animeCos):gameCos;   /* 게임 + 애니 · 만화(2026-12-01) */
   if(!live)return;
   A.setShards(images);   /* 새 그림이 다음 그림 저장소에 있으면 그쪽 주소로 — img.json 의 where */
   const q=new URLSearchParams(location.search),all=cards.cards.character,requested=q.get('mech')||saved.last;
   setName(all.some(c=>c.name===requested)?requested:all[0].name);
   if(q.get('mech')&&q.get('casual'))setPlan({card:q.get('mech'),raw:q.get('casual')});
   setData({cards:all,groups,images:images.img||{},appearance:appearance?.entries||{},appearanceFailed:!appearance,faces:faces?.faces||{},tree,tree2,own,cosplay,concept:concept&&window.AtelierConceptMecha?concept:null});
  }).catch(e=>{if(live)setError(W('ui.error',{message:e.message}))});
  return()=>{live=false};
 },[]);
 const filtered=data?data.cards.filter(c=>(!group||c.element===group||c.element2===group)&&
  (!query||(c.name+' '+c.en+' '+c.no).toLowerCase().includes(query.trim().toLowerCase()))):[];
 const card=data?.cards.find(c=>c.name===name);
 // Filtering never silently switches the selected character.
 const choices=card&&!filtered.includes(card)?[card,...filtered]:filtered;
 return h('div',null,
  h(WorkspaceHeader,{page:'prompt'}),
  error?h('div',null,h('p',{role:'alert'},error),h('button',{onClick:()=>location.reload()},W('prompt.retry'))):
  !data?h('p',{role:'status'},W('ui.loading')):
  h('div',{class:'studio-grid'},h('aside',{class:'studio-source'},
   h('h2',{class:'studio-title'},W('prompt.source')),
   h('div',{class:'source-fields'},h(Text,{id:'search',label:W('ui.search'),value:query,onChange:setQuery}),
    h(Select,{id:'group',label:W('prompt.type'),value:group,
     options:[['',W('group.all')],...data.groups.order.map(k=>[k,data.groups.name[k]])],onChange:setGroup})),
   h(Select,{id:'source',label:W('prompt.source'),value:name,
    options:choices.map(c=>[c.name,String(c.no).padStart(4,'0')+' · '+c.name]),onChange:setName}),
   note(W('prompt.source.count',{n:filtered.length})),
   card&&note([card.en,[card.element,card.element2].filter(Boolean).map(k=>data.groups.name[k]).join(' / '),card.text].join(' · '))),
   h('main',{class:'studio-main'},data.appearanceFailed&&note(W('prompt.appearance.data.failed')),
    card&&h(Editor,{key:card.name,card,images:data.images,appearance:data.appearance[String(card.no)],face:data.faces[String(card.no)]||null,tree:data.tree,tree2:data.tree2,own:data.own,cosplay:data.cosplay,
     plan:plan&&plan.card===card.name?plan.raw:null,onPlanUsed:()=>setPlan(null),concept:data.concept,typeNames:data.groups.name}))));
}
render(h(App),document.getElementById('app'));
