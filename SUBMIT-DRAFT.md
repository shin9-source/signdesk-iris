# IRIS 5 submission draft — DO NOT SUBMIT before guru preview
Deadline: 31 Dec 2026 23:59 ET = 1 Jan 2027 11:59 WIB. Judging 1–5 Jan, winners ~6 Jan CES.
Rubric: Impact Deaf community 30% · Technical 25% · Innovation 20% · Accessibility/UX 15% · Demo 10%.
Prizes $5,000 / $1,500 / $1,000. One entry, final once submitted.

- Project name: SignDesk
- Pitch: A service counter that understands sign — ASL in, large text + voice out; staff reply back as large text + signing avatar.
- Problem/who: Deaf people at clinics/pharmacies/counters forced to type or lip-read; staff with no ASL. SignDesk makes the counter two-way in under a minute, no account.
- New parts: everything (built during submission period on Sign-Speak API).
- Prototype: live link TBD (deploy) + repo shin9-source TBD; run steps in README.
- Demo video ≤3 min: TBD — script: (0:00) counter problem, (0:20) sign prescription request → IRIS 5 text + voice, (1:20) staff reply → large text + avatar, (2:10) quick cards + privacy, (2:40) close.
- API integration: POST /v1/sign/translations iris.5.glance + poll, POST /v1/sign/generations avatar; key server-side.
- Technical verification: public repo + API usage on account sohyunk293@gmail.com ($100 credit active).

## Still needed before submit
1. DONE 23 Dec: live test passed. GET /v1/models 200. Translation slrtx_d87bf56edc694d088540aa9ce57b6415 completed ~29s confidence 0.985, text+2 segments. Avatar slggen_947a5b01df0a4d52b4c8fbd003bb923b completed ~4s, 3.55s 720p mp4 (model slg.3.md required, server+frontend fixed, smoke ALL PASS).
2. Deploy live link free for judges through 5 Jan 2027 — READY to execute
   (DEPLOY.md): Vercel Hobby primary, Render fallback, mock mode fixed +
   smoke ALL PASS 23 Dec. Remaining guru actions only: push repo, import
   to Vercel, create SECOND Sign-Speak key + paste into Vercel env
   (or SIGNDESK_MOCK=1 fallback), deploy, judge-path test, revoke key
   after 6 Jan.
3. Demo video v2 demo/signdesk-demo.mp4 (36s, 1280x720, 2,96 MB) verified
   23 Dec: 5 scenes per DESIGN.md, confidence 98.5% final frame, avatar +
   quick cards + close all render. Preview copy:
   ~/workspace/your_files/signdesk-demo-v2.mp4. Upload unlisted only
   after guru preview + OK.
4. Smoke re-verified 23 Dec: node test/smoke.mjs = 11/11 ALL PASS.
   .gitignore added (.env never committed). No key found in repo files.
5. Guru preview + explicit OK. Tripothon after IRIS.

## Final submission text (paste-ready, fill 3 links)
SignDesk — a service counter that understands sign.
Deaf customers sign in ASL; IRIS 5 (iris.5.glance via Sign-Speak API)
returns English shown large and spoken aloud for staff. Staff replies in
large text plus a signing-avatar video (POST /v1/sign/generations).
Quick phrase cards cover the no-camera case; no account, nothing stored
by SignDesk, API key server-side only. Built for clinics, pharmacies and
public counters where "please write it down" fails people daily.
Prototype: <VERCEL_URL> · Repo: <GITHUB_URL> · Demo (36s): <VIDEO_URL>
Run locally: SIGN_SPEAK_API_KEY=... node server.mjs (or SIGNDESK_MOCK=1
for the offline demo). Honest limit: camera recording downloads, then
the clip URL is pasted (API takes a URL); the built-in sample clip runs
the full live path in one tap.
