// SignDesk local / Render server. Core logic: lib/handler.mjs
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createHandler } from './lib/handler.mjs';

export const server = http.createServer(createHandler({ serveStatic: true }));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const PORT = Number(process.env.PORT || 8787);
  server.listen(PORT, () => console.log(
    `SignDesk http://localhost:${PORT} mock=${process.env.SIGNDESK_MOCK === '1'} key=${process.env.SIGN_SPEAK_API_KEY ? 'set' : 'missing'}`));
}
