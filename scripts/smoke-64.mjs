#!/usr/bin/env node
// Smoke tự động 64 bài Sinh 11/12 × mọi giai đoạn: mở từng bài trên bản
// build (vite preview 4173), tua slider qua mọi mốc, gom lỗi console đỏ +
// màn hình lỗi hiển thị. Dùng: node scripts/smoke-64.mjs [shard/total]
// vd shard 0/4..3/4 chạy song song 4 tiến trình cổng 9230+shard.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [shard, total] = (process.argv[2] || '0/1').split('/').map(Number);
const PORT = 9230 + shard;
const CHROME = process.env.HOME + '/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome';
// Danh sách bài lấy từ src/data (id b11_/b12_)
const ids = new Set();
for (const f of ['src/data/bio11/index.ts', 'src/data/bio12/index.ts']) {
  const src = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  for (const m of src.matchAll(/b1[12]_bai\d+[a-z_]*/g)) ids.add(m[0]);
}
const topics = [...ids].sort().filter((_, i) => i % total === shard);
console.log(`shard ${shard}/${total}: ${topics.length} bài`);
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader',
  `--remote-debugging-port=${PORT}`, '--window-size=560,420', 'about:blank'], { stdio: 'ignore' });
async function getWs() {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const p = (await r.json()).find(t => t.type === 'page'); if (p) return p.webSocketDebuggerUrl; } catch {}
    await sleep(500);
  } throw new Error('no chrome');
}
const ws = new WebSocket(await getWs());
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map(); const consoleErrors = [];
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
    consoleErrors.push(m.params.args?.map(a => a.value || a.description || '').join(' ').slice(0, 300));
  if (m.method === 'Runtime.exceptionThrown')
    consoleErrors.push('EXC: ' + (m.params.exceptionDetails?.exception?.description || '').slice(0, 300));
});
const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r.result?.result?.value; };
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
let pass = 0; const fails = [];
for (const topic of topics) {
  consoleErrors.length = 0;
  await send('Page.navigate', { url: 'about:blank' }); await sleep(300);
  await send('Page.navigate', { url: `http://127.0.0.1:4173/#/topic_detail/${topic}/interactive` });
  let ready = false;
  for (let i = 0; i < 60; i++) {
    ready = await evalJs(`!!document.querySelector('canvas')`);
    if (ready) break; await sleep(1000);
  }
  await sleep(350);
  const max = await evalJs(`(()=>{const el=document.querySelector('input[aria-label="Tua mô phỏng"]');return el?Number(el.max):0;})()`) || 0;
  for (let s = 0; s <= max; s++) {
    await evalJs(`(()=>{const el=document.querySelector('input[aria-label="Tua mô phỏng"]');if(!el)return;
      const set=Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set;
      set.call(el,'${s}');el.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    await sleep(350);
  }
  const bodyText = await evalJs(`document.body.innerText.slice(0,4000)`) || '';
  const errUi = /Cannot read|Something went wrong|Đã xảy ra lỗi|Trang trống/.test(bodyText);
  const errs = consoleErrors.filter(e => !/favicon|404/.test(e));
  if (ready && !errUi && !errs.length) { pass++; console.log(`OK ${topic} (${max + 1} GĐ)`); }
  else { fails.push(topic); console.log(`FAIL ${topic} ready=${ready} errUi=${errUi} console=${JSON.stringify(errs.slice(0, 3))}`); }
}
console.log(`SMOKE shard ${shard}: ${pass}/${topics.length} đạt; lỗi: ${fails.join(', ') || 'không'}`);
chrome.kill();
process.exit(fails.length ? 1 : 0);
