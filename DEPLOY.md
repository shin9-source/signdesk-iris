# SignDesk deploy — judge link through 5 Jan 2027 (free, no card)

Two ready paths. **Primary: Vercel Hobby** (no sleep, judge opens instantly).
Fallback: Render free (same code, ~1 min wake after 15 min idle).
Either path runs in one of two modes — same deploy, one env var differs:

| Mode | Env | Judge experience |
|---|---|---|
| **A. Live (recommended)** | `SIGN_SPEAK_API_KEY` = a SECOND Sign-Speak key guru creates + pastes into the host dashboard | Real IRIS 5 translation + avatar generation |
| **B. Mock** | `SIGNDESK_MOCK=1`, no key | Full flow works offline; sample clip returns a canned sentence, avatar plays the recorded demo clip. UI pill honestly says "Demo mode (mock API)" |

Mode A is stronger for the rubric (Technical 25% + Demo 10% verify real API
use; account usage already proves integration, but a live judge link proves
it again in their hands). Mode B is the zero-risk fallback if key creation
fails — never submit with a dead link.

## Steps (Vercel, ~10 min, guru account actions only)
1. Push this folder to a public GitHub repo under shin9-source
   (e.g. `signdesk-iris`). No key in repo — `.env` never committed.
2. vercel.com → sign in with GitHub → Add New Project → import the repo.
   Framework preset: Other. Root directory: repo root. No build settings
   needed (`vercel.json` + `public/` + `api/` are already shaped).
3. Project → Settings → Environment Variables:
   - Mode A: add `SIGN_SPEAK_API_KEY` = second key (create it in the
     Sign-Speak portal first; paste only into Vercel, never chat/repo).
   - Mode B: add `SIGNDESK_MOCK` = `1`.
4. Deploy. Open the production URL, check the pill:
   "Live IRIS 5 connected." (A) or "Demo mode (mock API)…" (B).
5. Judge-path test on the live URL: **Try the sample ASL clip** →
   translation text appears; staff reply → large text + avatar video.
   (Sample clip is served from the same host, so live mode really sends
   it through IRIS 5.)
6. Paste the production URL into the submission as the prototype link.
7. After judging (6 Jan): revoke the second key in the Sign-Speak portal,
   or flip the deploy to `SIGNDESK_MOCK=1` and redeploy.

## Render fallback
render.com → New → Blueprint → same repo (`render.yaml` is ready) →
paste the second key when prompted (or edit env to `SIGNDESK_MOCK=1`).
Free tier: 750 hrs/month, spins down after 15 min idle, first judge
request waits ~1 min on Render's loading page — acceptable, worse than
Vercel. Keep-alive pings would burn the 750 hrs; skip them.

## Risks, honestly
- **Credit burn (Mode A):** the judge link is public; anyone can call the
  API through it. Built-in brakes: 20 POST/min/IP (best-effort in-memory),
  avatar text ≤280 chars, model fixed server-side. Still, worst case the
  $100 credit drains before 5 Jan → link degrades to API errors. Mitigate:
  second key only (vault key untouched), revoke after judging, flip to
  mock if usage spikes.
- **Mock detection (Mode B):** any video returns the same prescription
  sentence. A judge testing their own clip sees through it instantly;
  technical-verification credit then rests on repo + video + account
  usage. Fine as fallback, weak as plan A.
- **Vercel Hobby** is personal/non-commercial; a hackathon prototype is
  the normal use, but it is not a production guarantee. Limits (1M
  invocations, 300 s functions) are far above judge traffic; every
  SignDesk request is a short async-job call, so no timeout risk.
- **Camera path** still ends in download + paste-URL (API takes a URL,
  not an upload). The sample-clip button covers the judge's first minute;
  quick cards cover no-camera. Do not promise live camera translation
  in the submission text.
