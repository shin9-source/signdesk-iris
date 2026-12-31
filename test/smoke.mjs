process.env.SIGNDESK_MOCK = '1';
const { server } = await import('../server.mjs');
await new Promise(r => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } console.log('ok', m); };
let r = await fetch(base + '/api/health'); let j = await r.json();
assert(j.ok && j.mock, 'health mock');
r = await fetch(base + '/'); assert((await r.text()).includes('SignDesk'), 'index served');
r = await fetch(base + '/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ videoUrl: 'https://example.com/hello-in-asl.mp4' }) });
j = await r.json(); assert(r.status === 202 && j.id, 'translate 202 job');
await new Promise(s => setTimeout(s, 700));
r = await fetch(base + '/api/job/' + j.id); j = await r.json();
assert(j.status === 'completed' && j.text.includes('prescription'), 'poll completed text: ' + j.text);
r = await fetch(base + '/api/translate', { method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ videoUrl: 'http://insecure/x.mp4' }) });
assert(r.status === 400, 'rejects non-https');
r = await fetch(base + '/api/avatar', { method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: 'Ready in 15 minutes.' }) });
j = await r.json(); assert(r.status === 202 && j.id, 'avatar job');
r = await fetch(base + '/api/genjob/' + j.id); j = await r.json();
assert(j.status === 'completed' && j.output.url === '/demo-avatar.mp4', 'avatar poll completed + video url');
r = await fetch(base + '/demo-avatar.mp4');
assert(r.status === 200 && r.headers.get('content-type') === 'video/mp4', 'demo avatar served');
r = await fetch(base + '/sample-asl.mp4');
assert(r.status === 200 && r.headers.get('content-type') === 'video/mp4', 'sample clip served');
r = await fetch(base + '/api/avatar', { method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: 'x'.repeat(281) }) });
assert(r.status === 400, 'rejects avatar text >280');
r = await fetch(base + '/api/nope'); assert(r.status === 404, 'unknown api 404');
server.close(); console.log('ALL PASS');
