'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {open,storeKey}=require('./prompt-dom-harness.cjs');
const ctx={};vm.createContext(ctx);for(const f of ['casual-tree.js','casual-tree-v2.js'])vm.runInContext(fs.readFileSync(require.resolve('../lib/'+f),'utf8'),ctx);
const C=ctx.AtelierCasualTreeV2,t=C.make(require('../data/casual-tree-v2.json'),require('../data/casual-tree.json'));
(async()=>{
 const scene=C.repair(t,{treeV:2,era:'now',place:'arcade_hall',ofam:'everyday',item:'knit_skirt',frame:'full_body'},{gen:1});
 C.spreadStyles(t,[scene],()=>0,[]);assert(scene.ostyle,'fixture has a finish');
 const phrase=scene.ostyle.options[0].en;
 const saved=JSON.stringify({last:'피카츄',cards:{'피카츄':{mode:'casual',identityMode:'reference',scenes:{casual:scene}}}});
 let persisted;
 const a=await open(saved,{treeV2:true});
 try{
  assert(a.output().includes(phrase),'saved finishing reaches prompt');
  persisted=a.w.localStorage.getItem(storeKey);
  const next=Array.from(a.get('item').options).find(o=>o.value&&o.value!=='knit_skirt');assert(next);
  await a.set('item',next.value);
  assert(!a.output().includes(phrase),'changing garment removes previous finish');
  const sc=JSON.parse(a.w.localStorage.getItem(storeKey)).cards['피카츄'].scenes.casual;
  assert(!sc.ostyle,'stale snapshot cleared from storage');assert.deepEqual(a.errors,[]);
 }finally{a.dom.window.close();}
 const b=await open(persisted,{treeV2:true});
 try{assert(b.output().includes(phrase),'reload reproduces finishing');assert.deepEqual(b.errors,[]);}finally{b.dom.window.close();}
 const co=require('../data/game-cosplay.json').cuts.find(c=>c.key==='mini_dress').outfits[0];
 const cos={treeV:2,era:'now',place:'arcade_hall',frame:'full_body',ofam:'game_cosplay',item:co.key,cosplay:{game:'overwatch',character:'Mercy',cut:'mini_dress',round:1,outfit:co}};
 C.spreadStyles(t,[cos],()=>0,[]);assert(cos.ostyle,'cosplay finishing fixture');
 const cs=JSON.stringify({last:'피카츄',cards:{'피카츄':{mode:'casual',identityMode:'reference',scenes:{casual:cos}}}});
 const c=await open(cs,{treeV2:true});
 try {assert(c.output().includes(cos.ostyle.options[0].en),'cosplay branch also renders finishing');assert.deepEqual(c.errors,[]);}finally{c.dom.window.close();}
 console.log('PASS wardrobe UI: ordinary and cosplay prompt, save, reload and manual garment change');
})().catch(e=>{console.error(e);process.exitCode=1;});
