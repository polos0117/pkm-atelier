const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), cp = require('node:child_process');
const root = path.resolve(__dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pkm-reference-body-'));
const run = (...args) => cp.spawnSync(process.execPath, [path.join(root, 'tools/prompt-pack.cjs'), ...args], { encoding: 'utf8' });
try {
  const plan = path.join(dir, 'plan.json'), pack = path.join(dir, 'pack');
  fs.writeFileSync(plan, JSON.stringify({ characters: [{ card: '피카츄', cuts: [{ cut: 1, era: 'now', place: 'water_pool', act: 'sunbed', ofam: 'swimwear', item: 'classic_bikini', expr: 'calm', orient: 'front_3q', frame: 'three_quarter', lens: 'natural50', aspect: '2:3' }] }] }));
  assert.equal(run('init', '피카츄', '--dir', pack, '--plan', plan, '--legacy').status, 0);
  const settings = path.join(pack, 'settings.json'), set = JSON.parse(fs.readFileSync(settings));
  const build = () => { fs.writeFileSync(settings, JSON.stringify(set)); return run('build', '--dir', pack, '--slot', 'casual1'); };
  assert.equal(build().status, 0);
  const prompt = path.join(pack, 'casual1-prompt.txt'), before = fs.readFileSync(prompt, 'utf8');
  set.reference_body = { value: 'softly plush and curvy — a full bust, a soft, gently rounded tummy, wide soft hips and full thighs', why: 'User selected a GPT world design with this body type.' };
  let r = build(); assert.equal(r.status, 0, r.stderr);
  const after = fs.readFileSync(prompt, 'utf8');
  assert(after.includes('BODY TYPE: ' + set.reference_body.value));
  assert.equal(after.replace(/^BODY TYPE:.*$/m, ''), before.replace(/^BODY TYPE:.*$/m, ''), 'Only the body line changes');
  const ui = JSON.parse(fs.readFileSync(path.join(pack, 'casual1-ui.json')));
  assert.equal(ui.storage.cards['피카츄'].params['body type'], set.reference_body.value);
  set.reference_body.value = 'unrecognised body'; assert.notEqual(build().status, 0);
  assert.equal(fs.readFileSync(prompt, 'utf8'), after, 'Invalid settings must not replace output');
  set.reference_body.value = ui.storage.cards['피카츄'].params['body type']; set.reference_body.why = '';
  assert.notEqual(build().status, 0, 'Selection evidence is required');
  console.log('Reference body propagation and validation passed');
} finally { fs.rmSync(dir, { recursive: true, force: true }); }
