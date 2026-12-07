// 실제 생성기에서 예전 제한 항목도 일반 의상과 상황을 선택한다.
require('./cosplay-catalog.cjs');
const assert = require('node:assert/strict');
const { open } = require('./prompt-dom-harness.cjs');
(async () => {
  const a = await open(JSON.stringify({last:'피카츄',cards:{'피카츄':{mode:'casual',identityMode:'reference',scenes:{casual:{era:'now',place:'arcade_hall',act:'play_cabinet',ofam:'game_cosplay',item:'gc_street'}}}}}));
  try {
    for (const [game, character] of [['fate_grand_order','Tohsaka Rin'], ['evangelion','Rei Ayanami'], ['demon_slayer','Tanjiro Kamado'], ['violet_evergarden','Violet Evergarden']]) {
      await a.set('cosplay-game', game);
      await a.set('cosplay-character', character);
      assert(!Array.from(a.get('cosplay-character').options).some(o => o.textContent.includes('수위 낮춤')), game + ' 제한 표시 없음');
      assert(!a.get('situ').disabled, character + ' 상황 선택 가능');
      assert(a.output().includes('a daring adult cosplay of ' + character), character + ' 일반 프롬프트');
      assert(!a.output().includes('no alluring pose'), character + ' 제한 문구 없음');
    }
    assert.deepEqual(a.errors, []);
    console.log('PASS 코스튬 생성기: 게임·애니 제한 표시 없음 · 일반 프롬프트 · 상황 선택');
  } finally { a.dom.window.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
