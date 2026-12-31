# SignDesk — IRIS 5 Hackathon entry (draft, not submitted)

A two-way service counter for Deaf signers: sign ASL to the camera, IRIS 5
(`iris.5.glance`) returns English text shown large and spoken aloud for staff;
staff replies in large text plus a signing-avatar video. Quick phrase cards
cover the no-camera case. Built for clinics, pharmacies and public counters —
places where "please write it down" fails people daily.

## Run
```bash
SIGN_SPEAK_API_KEY=... node server.mjs   # http://localhost:8787
SIGNDESK_MOCK=1 node server.mjs          # offline demo, documented shapes
node test/smoke.mjs                      # tests (mock)
```
Key stays server-side in env; never shipped to the browser, never logged.

## Deploy (judge link)
Vercel Hobby primary (`api/[...path].mjs` + `public/`), Render free fallback
(`render.yaml`), same `lib/handler.mjs` core. Live mode needs a second
Sign-Speak key pasted into the host env; `SIGNDESK_MOCK=1` runs the full
flow offline. Exact steps + risks: DEPLOY.md.

## Sign-Speak API integration
- `POST /v1/sign/translations` — `{model:"iris.5.glance", input:{url}, sign_language:"ase", language:"en"}`, 202 job
- `GET /v1/sign/translations/{id}` — poll until `completed`, render `text`/`segments`
- `POST /v1/sign/generations` — staff text → signing avatar
- `GET /v1/models` — model list (health/debug)
Auth: `Authorization: Bearer $SIGN_SPEAK_API_KEY` (verified: unauthenticated
call returns `missing_api_key` authentication_error).

## Accessibility
Large type, aria-live results, keyboard focus rings, no account, quick cards,
spoken output for hearing staff, privacy note (nothing stored by SignDesk).
