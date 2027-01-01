// Christ the Redeemer on Corcovado, Rio de Janeiro.
// Slim steep dark granite dome as backdrop, LARGE white statue with
// open horizontal arms on top, small dark Sugarloaf siblings far out.
window.MONUMENT = function (cx, base) {
  // ---------- Corcovado: slim, steep, DARK granite dome ----------
  const S = base - 26;               // summit platform row (statue stands here)
  const H = base - S;                // mountain height
  const gullies = [-6, 0, 7];        // vertical gully columns
  for (let r = S; r <= base; r++) {
    const t = (r - S) / H;           // 0 at top, 1 at bottom
    // convex dome: rounds off at the summit, sheer lower slopes
    const hw = Math.round(5 + 8 * (1 - Math.pow(1 - t, 1.8)));
    rect(cx - hw, r, cx + hw, r, PAL.blue6);
    rect(cx + hw - 1, r, cx + hw, r, PAL.deep);   // shaded right face
    if (t > 0.5) rect(cx - hw, r, cx - hw, r, PAL.deep); // dark skirt low left
    // gully lines, clipped to the dome
    for (const g of gullies) {
      if (Math.abs(g) <= hw - 2) rect(cx + g, r, cx + g, r, PAL.deep);
    }
  }
  // summit terrace lip: deep rock edge with two embedded glow lamps
  rect(cx - 5, S, cx - 4, S, PAL.deep);
  rect(cx + 4, S, cx + 5, S, PAL.deep);

  // ---------- Sugarloaf siblings: far left/right, small and dark ----------
  const dome = (hx, hw, h) => {
    for (let i = 0; i < h; i++) {
      const w = Math.round(hw * Math.sqrt(Math.max(0, 1 - Math.pow((i + 0.5) / h, 2))));
      if (w <= 0) continue;
      rect(hx - w, base - i, hx + w, base - i, PAL.deep);
      rect(hx + Math.max(0, w - 2), base - i, hx + w, base - i, PAL.dark);
    }
    rect(hx - 1, base - h, hx + 1, base - h, PAL.blue6); // faint moonlit crown
  };
  dome(cx - 44, 8, 10);   // Sugarloaf proper
  dome(cx + 45, 6, 7);    // smaller sibling

  // ---------- Christ the Redeemer: LARGE, white, dark-rimmed ----------
  // dark backing rim (drawn first, 1 cell proud of the light body)
  rect(cx - 2, S - 14, cx + 2, S - 12, PAL.dark);   // head rim (sides + below)
  rect(cx - 3, S - 12, cx + 3, S - 2, PAL.dark);    // robe rim
  rect(cx - 11, S - 12, cx + 11, S - 10, PAL.dark); // arms rim (below + beyond tips)

  // pedestal on the summit
  rect(cx - 3, S - 2, cx + 3, S - 1, PAL.dark);
  rect(cx - 2, S - 2, cx + 1, S - 2, PAL.deep);

  // robe: broad shoulders narrowing down to the pedestal
  rect(cx - 2, S - 12, cx + 2, S - 10, PAL.light);  // shoulders
  rect(cx - 2, S - 9, cx + 1, S - 3, PAL.light);    // robe, narrows
  rect(cx + 2, S - 12, cx + 2, S - 10, PAL.mid2);   // shaded right side
  rect(cx + 1, S - 9, cx + 1, S - 3, PAL.mid2);

  // arms: fully horizontal, 10 cells each side, 2-3 cells thick
  rect(cx - 10, S - 12, cx + 10, S - 11, PAL.light);         // arm bars
  rect(cx - 7, S - 12, cx - 4, S - 10, PAL.light);           // left sleeve
  rect(cx + 4, S - 12, cx + 7, S - 10, PAL.light);           // right sleeve
  rect(cx + 5, S - 12, cx + 10, S - 11, PAL.mid2, 0.6);      // right arm shade

  // head: small, with dark face slot
  rect(cx - 1, S - 14, cx + 1, S - 13, PAL.light);
  rect(cx, S - 13, cx, S - 13, PAL.dark);

  // ---------- accents ----------
  rect(cx - 5, S, cx - 5, S, PAL.sun);  // terrace edge lamps, in the rock lip
  rect(cx + 5, S, cx + 5, S, PAL.sun);
  rect(cx - 44, base - 11, cx - 44, base - 11, PAL.sun, 0.8); // Sugarloaf beacons
  rect(cx + 45, base - 8, cx + 45, base - 8, PAL.sun, 0.8);
};
