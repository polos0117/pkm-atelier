const assert = require('node:assert/strict');
const { open, storeKey } = require('./prompt-dom-harness.cjs');
const G = require('../data/game-cosplay.json');
(async () => {
  const [first, second] = G.cuts.find(c => c.key === 'mini_dress').outfits;
  const saved = JSON.parse(JSON.stringify(first)); saved.en += ', preserved saved detail';
  const scene = { treeV: 2, era: 'now', place: 'arcade_hall', ofam: 'game_cosplay', item: first.key,
    cosplay: { game: 'overwatch', character: 'Mercy', cut: 'mini_dress', round: 1, outfit: saved } };
  const store = JSON.stringify({ last: '피카츄', cards: { '피카츄': { mode: 'casual', identityMode: 'reference', scenes: { casual: scene } } } });
  const a = await open(store, { treeV2: true });
  let persisted;
  try {
    assert(a.output().includes(saved.en), 'loading preserves frozen garment description');
    assert(!Array.from(a.get('item').options).some(o => o.value === 'gc_bikini'), 'legacy bikini template hidden');
    await a.set('item', second.key);
    assert(a.output().includes(second.en) && !a.output().includes('preserved saved detail'), 'manual item selection changes the prompt');
    const sc = () => JSON.parse(a.w.localStorage.getItem(storeKey)).cards['피카츄'].scenes.casual;
    assert.equal(sc().cosplay.outfit.key, second.key);
    persisted = a.w.localStorage.getItem(storeKey);
    await a.set('item', 'gc_faithful');
    assert.equal(sc().cosplay.cut, 'faithful'); assert(!sc().cosplay.outfit, 'original costume clears candidate snapshot');
    assert.deepEqual(a.errors, []);
  } finally { a.dom.window.close(); }
  const b = await open(persisted, { treeV2: true });
  try { assert(b.output().includes(second.en), 'saved selection survives reopening'); assert.equal(b.get('item').value, second.key); assert.deepEqual(b.errors, []); }
  finally { b.dom.window.close(); }
  console.log('PASS cosplay outfit screen: saved snapshot · manual garment switch · faithful · reload');
})().catch(e => { console.error(e); process.exitCode = 1; });
