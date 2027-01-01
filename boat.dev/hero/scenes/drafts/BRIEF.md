# Monument drawing brief

You are drawing ONE landmark for an animated pixel-art harbor scene
(boat.dev tribute). Original artwork only — never trace or copy existing
illustrations/photos of the landmark; draw from your own knowledge of its
geometry.

## Canvas model

- Grid cells: 6 px wide × 12 px tall (chunky horizontal pixels).
- `cx` = center column (int), `base` = row where the monument's platform
  sits. Rows grow DOWNWARD. Nothing you draw may go below `base`.
- Behind the upper parts is sky `#263fa9`; the platform area sits just above
  the water line `#929fd3` on water `#1e3180`.

## Palette (only these, flat fills)

```
PAL.sky0 #263fa9   PAL.sky1 #2c47b5   PAL.sky2 #3a55c3
PAL.sun  #fbf1de   PAL.halo #e0e3f2   PAL.light #f1f3f9
PAL.mid  #c2c9e6   PAL.mid2 #929fd3   PAL.blue5 #6b7cc4
PAL.blue6 #495eb7  PAL.water #1e3180  PAL.deep #162358
PAL.dark #0f1634   PAL.cloud #3d51bb
```

Contrast rule: the monument must POP against `#263fa9` sky. Build bodies
from `mid2`/`mid`/`light`, shade with `blue6`/`deep`, and use `sun`/`light`
only for small glowing accents (windows, lamps, beacons).

## Helpers (already defined in the harness and in scene.js — just call them)

```js
rect(c0, r0, c1, r1, color [, alpha])  // inclusive cell rectangle
tri(cx, baseRow, halfW, topRow, color) // triangle, apex up
shadedTri(cx, baseRow, halfW, topRow, lit, shade) // pyramid, right face shaded
```

Do NOT redefine them. Do not use any other drawing API.

## Size bounds

- Max 70 cells wide, 40 cells tall above `base`.
- The monument renders on the real page at the same cell size — so what you
  see in the harness is what ships. If you squint and can't name the
  landmark, it fails.

## Quality bar

1. Silhouette instantly recognizable (squint test).
2. Detail that reads at this scale: windows, platforms/railings, bands,
   steps, texture rows, shading (lit left, shaded right).
3. A few `sun`/`light` glowing accents for life.
4. Clean edges: no stray single cells, no accidental gaps.
5. Symmetric landmarks must be symmetric (compute offsets from `cx`).

## Deliverable

`<city>.js` in this drafts folder, containing exactly:

```js
window.MONUMENT = function (cx, base) {
  // your drawing
};
```

Test with the harness (see your task message), iterate on the screenshot
until it passes the quality bar, then save your final screenshot as
`<city>.png` in this folder and reply with a short summary.
