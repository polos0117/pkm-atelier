#!/usr/bin/env node
/* 빈 일상컷을 그림 API 로 채운다(2026-11-18 사용자 「실제로 생성안된 이미지 있는 케릭터들 API 호출로 이미지 만들어서 업로드해줘」).
   지시문은 묶음의 <자리>-prompt.txt 글 그대로(IMAGE_RULES 1절 — 고쳐 쓰지 않는다), 첨부는 그 캐릭터의 ① 경장 그림.
   막히면 한 번만 부르고 1 이 아닌 3 으로 끝난다 — 다음 단계(같은 지시문 한 번 더 → 노출 낮추기 → 다시 계획)는 IMAGE_RULES 3절 7 순서대로 부르는 쪽이 정한다.
   키는 환경 변수 OPENAI_API_KEY 로만(값을 찍거나 적지 않는다). 손 하나 — 삼국지 공방 tools/api-draw.cjs 의 부르는 길과 같다.

   node tools/api-fill.cjs draw  --prompt <자리>-prompt.txt --ref <① webp> --out <폴더> --name <이름> [--model gpt-image-2.5-sunburst] [--quality medium] [--ref-size 768] [--step retry|moderate|low|replan|group]
        → <폴더>/<이름>.png · <이름>.gen.json(모델 · 엔드포인트 · 사용량 · png/지시문/첨부 sha256). 막히면 <이름>.blocked.json(request_id · 사유)
   node tools/api-fill.cjs webp  <png> <out.webp> [--size WxH]      WebP 품질 85 · method 6(IMAGE_RULES 4절), 크기 확인(1024×1536 · 일상컷은 1024×1024 · 1536×1024 도 — --size 면 그 크기)
   node tools/api-fill.cjs sheet <out.jpg> <그림>… [--labels a,b,…]  붙여 보기(사용자에게 보여 줄 때) — 여섯 장이고 --labels 가 없으면 세계컷 차례 이름표(1 · 2 1안, 3 · 4 2안, 5 GPT 1, 6 GPT 2)
   node tools/api-fill.cjs world --dir <지시문 묶음> --out <폴더> [--gpt1 <채운 글>] [--gpt2 <채운 글>] [--only ours1,alt2,…]
        세계컷(① 경장) 여섯 장(2026-11-29 사용자 「세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장」) — 첨부 없이 images/generations:
        light-prompt.txt 두 번 → light-ours1 · light-ours2, light-prompt2.txt(우리 2안) 두 번 → light-alt1 · light-alt2, GPT 설계(world-fill-check 를 통과한 채운 글 — SUMMARY 줄은 빼고 보낸다) 한 번씩 → light-gpt1 · light-gpt2.
        2안이 없는 묶음(2026-11-29 다시 그리기 뒤로는 모든 종에 2안이 있다 — 새 판에 그린 종 가운데 2안을 지운 것만)은 alt 를 건너뛴다. 끝나면 sheet 명령을 찍는다 */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');

const BASE = process.env.API_DRAW_BASE || 'https://api.openai.com/v1';
const SIZE = '1024x1536', MODEL = 'gpt-image-2.5-sunburst';
/* 일상컷 화면비(2026-11-23) — 크기는 지시문의 FRAME 줄(계획 scene.aspect — 「FRAME: a horizontal 3:2 (1536×1024) image.」)대로. 줄이 없으면 2:3. 그림 API 가 받는 셋뿐 */
const SIZES = ['1024x1536', '1024x1024', '1536x1024'];
const sizeOf = prompt => { const m = /^FRAME: an? (?:vertical|square|horizontal) \d+:\d+ \((\d+)×(\d+)\)/m.exec(String(prompt || '')), v = m ? m[1] + 'x' + m[2] : SIZE; return SIZES.includes(v) ? v : SIZE; };
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
function py(code, args) { const r = cp.spawnSync('python3', ['-c', code, ...args], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr || 'python 실패'); return r.stdout; }

function args(argv) {
  const o = { _: [], model: MODEL, quality: 'medium', 'ref-size': '768' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) o[a.slice(2)] = argv[++i]; else o._.push(a);
  }
  return o;
}

async function call(url, body) {
  const key = process.env.OPENAI_API_KEY; if (!key) throw new Error('OPENAI_API_KEY 가 없다');
  const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + key }, body });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { /* 글 그대로 */ }
  if (!r.ok) {
    const m = (j && j.error && j.error.message) || t.slice(0, 300), e = new Error(m);
    e.status = r.status; e.safety = /safety|rejected|moderation/i.test(m);
    e.request_id = r.headers.get('x-request-id') || ((/request ID ([0-9a-f-]{8,})/i.exec(m) || [])[1]) || null;
    e.code = (j && j.error && j.error.code) || null;
    throw e;
  }
  return { j, request_id: r.headers.get('x-request-id') || null };
}

function shrinkRef(ref, out, w) {
  if (!w) return ref;
  const h = Math.round(w * 1.5), dst = path.join(out, '.ref-' + w + '-' + sha(ref).slice(0, 10) + '.png');
  /* 여러 장을 한꺼번에 그리면(같은 첨부) 같은 이름에 동시에 써서 반쯤 쓴 파일을 보냈다(2026-12-03 기질 시험) — 저마다 따로 된 임시 이름에 다 쓴 뒤 옮긴다(rename 은 한 번에) */
  if (!fs.existsSync(dst)) {
    const tmp = dst + '.' + process.pid + '-' + crypto.randomBytes(4).toString('hex') + '.tmp';
    py(`import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert('RGB').resize((int(sys.argv[3]),int(sys.argv[4])),Image.LANCZOS).save(sys.argv[2], 'PNG')`, [ref, tmp, String(w), String(h)]);
    fs.renameSync(tmp, dst);
  }
  return dst;
}

async function draw(o) {
  const prompt = fs.readFileSync(o.prompt, 'utf8'), out = o.out, name = o.name;
  if (!prompt.trim() || !o.ref || !out || !name) throw new Error('--prompt · --ref · --out · --name 이 필요하다');
  fs.mkdirSync(out, { recursive: true });
  const w = Number(o['ref-size']) || 0, sent = shrinkRef(o.ref, out, w), buf = fs.readFileSync(sent), t0 = Date.now(), size = sizeOf(prompt);
  const fd = new FormData();
  fd.append('model', o.model); fd.append('prompt', prompt); fd.append('size', size); fd.append('quality', o.quality); fd.append('n', '1');
  fd.append('image[]', new Blob([buf], { type: 'image/png' }), path.basename(sent));
  const base = { tool: 'tools/api-fill.cjs', model: o.model, endpoint: 'images/edits', size: size.split('x').map(Number), quality: o.quality, step: o.step || 'first',
    prompt_file: path.basename(o.prompt), prompt_sha256: sha(Buffer.from(prompt)), ref: path.basename(o.ref), ref_sha256: sha(fs.readFileSync(o.ref)),
    ref_sent: w ? { size: [w, Math.round(w * 1.5)], sha256: sha(buf) } : null, at: new Date().toISOString() };
  try {
    const { j, request_id } = await call(BASE + '/images/edits', fd);
    const png = Buffer.from(j.data[0].b64_json, 'base64');
    fs.writeFileSync(path.join(out, name + '.png'), png);
    const gen = { ...base, request_id, usage: j.usage || null, seconds: (Date.now() - t0) / 1000, png_sha256: sha(png) };
    fs.writeFileSync(path.join(out, name + '.gen.json'), JSON.stringify(gen, null, 1));
    console.log(name + ' 받았다 ' + gen.seconds.toFixed(1) + '초 · 출력 ' + ((j.usage || {}).output_tokens || '?'));
    return 0;
  } catch (e) {
    const bl = { ...base, blocked: !!e.safety, status: e.status || null, code: e.code, request_id: e.request_id, reason: String(e.message).slice(0, 400), image_returned: false };
    fs.writeFileSync(path.join(out, name + '.blocked.json'), JSON.stringify(bl, null, 1));
    console.log(name + (e.safety ? ' 막힘 — ' : ' 실패 — ') + String(e.message).slice(0, 160));
    return e.safety ? 3 : 1;
  }
}

function webp(src, dst, o = {}) {
  /* 받는 크기 — 셋 가운데 하나, --size WxH 를 주면 그 크기(일상컷 화면비 2026-11-23) */
  const want = o.size ? [o.size.split('x').map(Number)] : SIZES.map(v => v.split('x').map(Number));
  /* 같은 비율로 더 크게 온 원본(ChatGPT 화면의 1:1 1254×1254 등)은 표준 크기로 줄인다(2026-11-23) */
  py(`import sys,json\nfrom PIL import Image\nim=Image.open(sys.argv[1])\nok=[s for s in json.loads(sys.argv[3]) if im.size[0]>=s[0] and im.size[1]>=s[1] and abs(im.size[0]*s[1]-im.size[1]*s[0])<=0.01*im.size[0]*s[1]]\nassert ok, im.size\nif list(im.size)!=ok[0]: im=im.convert('RGB').resize(tuple(ok[0]),Image.LANCZOS)\nim.convert('RGB').save(sys.argv[2],'WEBP',quality=85,method=6)\nprint(Image.open(sys.argv[2]).format, Image.open(sys.argv[2]).size)`, [src, dst, JSON.stringify(want)]);
  return 0;
}

const WORLD_LABELS = ['1 · 1안', '2 · 1안', '3 · 2안', '4 · 2안', '5 · GPT 1', '6 · GPT 2'];   /* 세계컷 여섯 장 차례(2026-11-29) */
function sheet(o) {
  const [dst, ...imgs] = o._, labels = o.labels ? o.labels.split(',') : imgs.length === 6 ? WORLD_LABELS : imgs.map((_, i) => String(i + 1));
  py(`import sys,json\nfrom PIL import Image,ImageDraw,ImageFont\nfs=json.loads(sys.argv[2]);ls=json.loads(sys.argv[3])\nW,H=341,512;c=min(6,len(fs));r=(len(fs)+c-1)//c\nS=Image.new('RGB',(W*c,(H+34)*r),'white');d=ImageDraw.Draw(S)\ntry: f=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc',22)\nexcept Exception:\n  try: f=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',22)\n  except Exception: f=ImageFont.load_default()\nfor i,p in enumerate(fs):\n  x,y=(i%c)*W,(i//c)*(H+34)\n  t=Image.open(p).convert('RGB'); t.thumbnail((W,H)); S.paste(t,(x+(W-t.width)//2,y+34+(H-t.height)//2))\n  d.text((x+6,y+4),ls[i] if i<len(ls) else str(i+1),fill='black',font=f)\nS.save(sys.argv[1],quality=88)`, [dst, JSON.stringify(imgs), JSON.stringify(labels)]);
  return 0;
}

/* 세계컷 한 장 — 첨부 없는 그림(images/generations). 지시문은 파일 글 그대로 */
async function gen(prompt, out, name, o, file) {
  fs.mkdirSync(out, { recursive: true });
  const size = SIZE, t0 = Date.now(), base = { tool: 'tools/api-fill.cjs world', model: o.model, endpoint: 'images/generations', size: size.split('x').map(Number), quality: o.quality,
    prompt_file: path.basename(file), prompt_sha256: sha(Buffer.from(prompt)), at: new Date().toISOString() };
  try {
    const key = process.env.OPENAI_API_KEY; if (!key) throw new Error('OPENAI_API_KEY 가 없다');
    const r = await fetch(BASE + '/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: o.model, prompt, size, quality: o.quality, n: 1 }) });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { /* 글 그대로 */ }
    if (!r.ok) { const m = (j && j.error && j.error.message) || t.slice(0, 300), e = new Error(m); e.status = r.status; e.safety = /safety|rejected|moderation/i.test(m); e.request_id = r.headers.get('x-request-id'); e.code = (j && j.error && j.error.code) || null; throw e; }
    const png = Buffer.from(j.data[0].b64_json, 'base64');
    fs.writeFileSync(path.join(out, name + '.png'), png);
    fs.writeFileSync(path.join(out, name + '.gen.json'), JSON.stringify({ ...base, request_id: r.headers.get('x-request-id'), usage: j.usage || null, seconds: (Date.now() - t0) / 1000, png_sha256: sha(png) }, null, 1));
    console.log(name + ' 받았다'); return 0;
  } catch (e) {
    fs.writeFileSync(path.join(out, name + '.blocked.json'), JSON.stringify({ ...base, blocked: !!e.safety, status: e.status || null, code: e.code || null, request_id: e.request_id || null, reason: String(e.message).slice(0, 400), image_returned: false }, null, 1));
    console.log(name + (e.safety ? ' 막힘 — ' : ' 실패 — ') + String(e.message).slice(0, 160)); return e.safety ? 3 : 1;
  }
}
/* 세계컷 여섯 장의 차례(2026-11-29) — [이름, 지시문 파일, SUMMARY 줄 빼기] */
function worldPlan(o) {
  if (!o.dir || !o.out) throw new Error('world --dir <지시문 묶음> --out <폴더> [--gpt1 글] [--gpt2 글]');
  const p1 = path.join(o.dir, 'light-prompt.txt'), p2 = path.join(o.dir, 'light-prompt2.txt');
  const rows = [['light-ours1', p1], ['light-ours2', p1]];
  if (fs.existsSync(p2)) rows.push(['light-alt1', p2], ['light-alt2', p2]);
  if (o.gpt1) rows.push(['light-gpt1', o.gpt1, true]);
  if (o.gpt2) rows.push(['light-gpt2', o.gpt2, true]);
  const only = o.only ? o.only.split(',') : null;
  return rows.filter(r => !only || only.includes(r[0].replace(/^light-/, '')));
}
async function world(o) {
  let worst = 0;
  const rows = worldPlan(o);
  for (const [name, file, gpt] of rows) {
    let text = fs.readFileSync(file, 'utf8');
    if (gpt) text = text.replace(/^SUMMARY:[^\n]*\n+/, '');   /* GPT 설계는 SUMMARY 줄 없이(IMAGE_RULES ① 경장) */
    worst = Math.max(worst, await gen(text.replace(/\n$/, ''), o.out, name, o, file));
  }
  const pngs = rows.map(r => path.join(o.out, r[0] + '.png'));
  console.log('붙여 보기: node tools/api-fill.cjs sheet ' + path.join(o.out, 'light-sheet.jpg') + ' ' + pngs.join(' '));
  return worst;
}
async function main() {
  const [cmd, ...rest] = process.argv.slice(2), o = args(rest);
  if (cmd === 'world') return world(o);
  if (cmd === 'draw') return draw(o);
  if (cmd === 'webp') return webp(o._[0], o._[1], o);
  if (cmd === 'sheet') return sheet(o);
  console.error('draw · webp · sheet · world'); return 2;
}
module.exports = { worldPlan, WORLD_LABELS };
if (require.main === module) main().then(c => process.exit(c), e => { console.error(e.message); process.exit(1); });
