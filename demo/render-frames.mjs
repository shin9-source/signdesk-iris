// Render stage.html frames via headless Chromium CDP (deterministic clock).
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const CHROME = process.env.CHROME ||
  `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`;
const FPS = 30, DUR = 36, OUT = new URL('./frames/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const chrome = spawn(CHROME, ['--disable-gpu','--no-sandbox','--hide-scrollbars',
  '--window-size=1280,720','--remote-debugging-port=9333','about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let wsUrl;
for (let i = 0; i < 50 && !wsUrl; i++) {
  try { const j = await (await fetch('http://127.0.0.1:9333/json')).json();
    wsUrl = j.find(t => t.type === 'page')?.webSocketDebuggerUrl; } catch {}
  if (!wsUrl) await sleep(200);
}
if (!wsUrl) { chrome.kill(); throw new Error('no CDP target'); }
const ws = new WebSocket(wsUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data);
  if (pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => {
  const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride',
  { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: new URL('./stage.html', import.meta.url).href });
await sleep(900);
for (let f = +(process.env.FROM||0); f < +(process.env.TO||FPS*DUR); f++) {
  await send('Runtime.evaluate', { expression: `render(${(f / FPS).toFixed(4)})` });
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${OUT}f${String(f).padStart(4, '0')}.png`, Buffer.from(data, 'base64'));
  if (f % 180 === 0) console.log('frame', f);
}
console.log('done', FPS * DUR, 'frames');
ws.close(); chrome.kill();
