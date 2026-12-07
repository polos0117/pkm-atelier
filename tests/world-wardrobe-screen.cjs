'use strict';
const assert=require('node:assert/strict'),{open,storeKey}=require('./prompt-dom-harness.cjs');
(async()=>{
 const a=await open(JSON.stringify({last:'피카츄',cards:{'피카츄':{mode:'action',identityMode:'create',form:'light'}}}),{treeV2:true});
 let saved,text;
 try{
  const base=a.output();await a.set('world-wardrobe','auto');text=a.output();assert(text.includes('Construction and finish:'));
  assert.equal(text.replace(/\nConstruction and finish:[^\n]+/,''),base);
  saved=a.w.localStorage.getItem(storeKey);assert.equal(JSON.parse(saved).cards['피카츄'].worldWardrobe.version,1);
  await a.set('world-wardrobe','original');assert.equal(a.output(),base);assert.deepEqual(a.errors,[]);
 }finally{a.dom.window.close();}
 const b=await open(saved,{treeV2:true});
 try{
  assert.equal(b.output(),text,'reload uses frozen selection');await b.set('form','heavy');
  assert(!JSON.parse(b.w.localStorage.getItem(storeKey)).cards['피카츄'].worldWardrobe,'new form clears old costume');assert.deepEqual(b.errors,[]);
 }finally{b.dom.window.close();}
 console.log('PASS world wardrobe select, save, reload, reset and form change');
})().catch(e=>{console.error(e);process.exitCode=1;});
