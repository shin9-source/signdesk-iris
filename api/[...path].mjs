// Vercel serverless entry — every /api/* route. Static files in public/
// are served by Vercel itself. Env: SIGN_SPEAK_API_KEY (live) or
// SIGNDESK_MOCK=1 (offline judge demo). See DEPLOY.md.
import { createHandler } from '../lib/handler.mjs';

export default createHandler({ serveStatic: false });
