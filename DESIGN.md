# SignDesk DESIGN.md — tokens (Google design principles)

One source of truth for frontend + demo video. Atmospheric Glass:
deep ink field, slow aurora light, frosted panels, one idea per scene,
large type, generous space, purposeful motion (ease-out, staggered,
nothing loops for decoration except ambient aurora at low speed).

## Color
- --ink-950:#070D1A (field)  --ink-900:#0B1220
- --glass:rgba(255,255,255,.08)  --glass-strong:rgba(255,255,255,.13)
- --stroke:rgba(255,255,255,.16)
- --text:#F4F7FF  --muted:#A9B8D8
- --teal:#5EEAD4 (sign → text)  --amber:#FFD166 (staff reply / CTA)
- --violet:#8B9DFF (aurora only, never text)

## Type (system sans, Noto Sans in video)
- Display 76/1.05 700 · H1 44/1.1 700 · H2 24/1.25 700
- Body 18/1.55 · Result (counter text) 34/1.35 600 · Caption 15/1.4
- Eyebrow 13/1 700 letterspaced .14em uppercase

## Space / shape
- 8pt grid; page pad 32; card pad 28; gap 24
- Radius: panel 28, control 16, chip 999
- Shadow: 0 24px 60px rgba(0,0,0,.45); glass blur 18px saturate 140%

## Motion
- Enter: translateY(18px)+fade, 600ms cubic-bezier(.2,.8,.2,1), stagger 90ms
- Result text: word-by-word reveal (mirrors streaming segments)
- Confidence: meter fills once to value, 900ms ease-out
- Aurora: 26s alternate drift, blur 90px, opacity ≤.5 (calm, no spin)
- prefers-reduced-motion: all animation off

## Demo video storyboard (36s, one idea per scene)
1. 0–4s   Title over aurora, pill "Built on Sign-Speak IRIS 5"
2. 4–17s  You sign → IRIS 5 text appears word by word, confidence 98.5%
3. 17–27s Staff types → large text + signing avatar replies
4. 27–32s No camera? Quick cards stagger in
5. 32–36s Close: "Two-way. No account. Nothing stored."
