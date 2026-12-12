# Shot Plan: ECHO 01 — Anchoring Bias

This plan records the original pilot treatment. The current source uses the [Canvas 2D boundary](../../boundary.md). Phone and brain props are drawn flat, the camera reframes the 2D picture, and the closing typography carries the payoff. Earlier encodes remain available as historical review evidence.

- **Engine & Format:** `echo` (`echo-editorial`), `1080×1920 @ 30fps`, centered `16:9` active picture `[0, 656.25, 1080, 607.5]`
- **Premise:** First impressions act as a random anchor that distorts how we read an unchanged text message.
- **Payoff:** `"You didn't compare them. You compared a random number."`

| Shot | Range | Setup (`layout`) | Captions | Focal Evidence & Visible Change | `wordCue` Anchor | Camera |
| --- | --- | --- | --- | --- | --- | --- |
| `S01_Hook` | 0.00–2.61s | `editorial` | `motion` | `brutalTypographicHook` + 3D `createPhoneProp` (`unread`, `"Hey, free later?"`); Signal highlight on `"rejection."` | `wordCue('rejection', 0)` | `push` |
| `S02_Bridge` | 2.61–5.14s | `split` | `ordinary` | `oneLineBridge` (Paper `#F1EFE8`) + 3D `createBrainProp` (`conceptualLabel: true`, `enter` → `recur`) | `wordCue('arrived', 1)` | `twoPoint` |
| `S03_Reveal` | 5.14–6.47s | `centered-card` | `motion` | `phenomenonReveal` (`"It's called…"` → `"ANCHORING BIAS."` 3-state mask + Signal offset plate) | `wordCue('Anchoring', 2)` | `static` |
| `S04_DistantAnchor` | 6.47–11.97s | `establishing` | `ordinary` | Phone holds delivered state. Reveal MSG-01 when the message is named, then introduce the first impression and route to the previous read. | `wordCue('message', 3)`, `wordCue('distant', 3)`, `wordCue('brushing', 3)` | `detailInsert` |
| `S05_WarmSwap` | 11.97–15.56s | `asymmetric` | `ordinary` | Shutter to a clear comparison while preserving MSG-01's location and words. Introduce the warm impression, route to the old reading, and replace it at arrival. | `wordCue('warm', 4)`, `wordCue('want', 4)` | `static` |
| `S06_MirrorPayoff` | 15.56–19.49s | `mirror` | `motion` | Story-local 3D `createLocalAnchorDial` + `mirrorCard` (`"So here's the mirror…"` → `"You didn't compare them. You compared a random number."`, ~1.7s hold) | `wordCue('compare', 5)`, `wordCue('number', 5)` | `push` |
