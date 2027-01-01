// Eiffel Tower, Paris — bold solid A-frame silhouette.
// Two thick lattice legs curving inward, a wide first-platform slab,
// a true-sky arch hole cut between the legs, tapering column, antenna.
// Dark PAL.dark rim around the outer outline so it pops off the sky.
window.MONUMENT = function (cx, base) {
  // ---- geometry ----
  const legRows = 15;                                   // legs: heights 0..14
  const outerAt = function (i) {                        // outer half-width 20 -> 10
    return Math.round(10 + 10 * Math.pow(1 - i / legRows, 1.5));
  };
  const legW = 6;                                       // leg thickness in cells
  const innerAt = function (i) { return outerAt(i) - legW; };
  const shaftHW = function (i) {                        // 18..26: 9 -> 5
    return Math.round(9 - 4 * (i - 18) / 8);
  };

  // ---- pass 1: dark rim silhouette behind everything (outer edge only) ----
  for (let i = 0; i < legRows; i++) {
    const o = outerAt(i) + 1;
    rect(cx - o, base - i, cx + o, base - i, PAL.dark);
  }
  for (let i = 18; i <= 26; i++) {
    const o = shaftHW(i) + 1;
    rect(cx - o, base - i, cx + o, base - i, PAL.dark);
  }
  for (let i = 27; i <= 29; i++) {                      // second platform rim
    rect(cx - 9, base - i, cx + 9, base - i, PAL.dark);
  }
  for (let i = 30; i <= 35; i++) {                      // upper shaft rim
    const o = (i <= 32 ? 4 : i <= 34 ? 3 : 2) + 1;
    rect(cx - o, base - i, cx + o, base - i, PAL.dark);
  }
  rect(cx - 2, base - 37, cx + 2, base - 36, PAL.dark); // top cap rim
  rect(cx - 1, base - 39, cx + 1, base - 38, PAL.dark); // antenna rim

  // ---- pass 2: cut the true-sky arch hole between the legs ----
  for (let i = 0; i < legRows; i++) {
    const g = innerAt(i) - 1;
    rect(cx - g, base - i, cx + g, base - i, PAL.sky0);
  }
  // arch band: springs from the legs at ground, peaks just under the deck
  const AR = 12, AH = 12;
  for (let d = -AR; d <= AR; d++) {
    const lift = Math.round(AH * Math.sqrt(Math.max(0, 1 - (d * d) / (AR * AR))));
    rect(cx + d, base - lift - 1, cx + d, base - lift, PAL.mid2);
    rect(cx + d, base - lift - 1, cx + d, base - lift - 1, PAL.light);
  }

  // ---- pass 3: the light body ----
  // legs: alternating horizontal banding, lit left, shaded right
  for (let i = 0; i < legRows; i++) {
    const o = outerAt(i), n = innerAt(i);
    const band = (i % 3 === 0) ? PAL.light : PAL.mid2;
    const r = base - i;
    rect(cx - o, r, cx - n, r, band);                   // left leg
    rect(cx - o, r, cx - o, r, PAL.light);              // lit left edge
    rect(cx + n, r, cx + o, r, band);                   // right leg
    rect(cx + o, r, cx + o, r, PAL.blue6);              // shaded right edge
  }

  // first platform: wide three-row slab crossing both legs
  rect(cx - 17, base - 15, cx + 17, base - 15, PAL.deep);   // underside shadow
  rect(cx - 17, base - 16, cx + 17, base - 16, PAL.mid2);   // body
  rect(cx - 17, base - 17, cx + 17, base - 17, PAL.light);  // sunlit deck

  // lower shaft: banding every 4th row, right-face shading
  for (let i = 18; i <= 26; i++) {
    const hw = shaftHW(i);
    const band = (i % 4 === 0) ? PAL.light : PAL.mid2;
    const r = base - i;
    rect(cx - hw, r, cx + hw, r, band);
    rect(cx + hw - 1, r, cx + hw, r, PAL.blue6);
  }

  // second platform: oversized slab
  rect(cx - 8, base - 27, cx + 8, base - 27, PAL.deep);
  rect(cx - 8, base - 28, cx + 8, base - 28, PAL.mid2);
  rect(cx - 8, base - 29, cx + 8, base - 29, PAL.light);

  // upper shaft tapering to the top
  for (let i = 30; i <= 35; i++) {
    const hw = i <= 32 ? 4 : i <= 34 ? 3 : 2;
    const band = (i % 4 === 0) ? PAL.light : PAL.mid2;
    const r = base - i;
    rect(cx - hw, r, cx + hw, r, band);
    rect(cx + hw, r, cx + hw, r, PAL.blue6);
  }
  rect(cx - 1, base - 37, cx + 1, base - 36, PAL.light);    // top cap

  // ---- antenna mast + glowing beacon ----
  rect(cx, base - 38, cx, base - 38, PAL.light);
  rect(cx, base - 39, cx, base - 39, PAL.sun);

  // ---- small glowing lamps on the decks ----
  rect(cx - 11, base - 17, cx - 11, base - 17, PAL.sun);
  rect(cx + 11, base - 17, cx + 11, base - 17, PAL.sun);
  rect(cx, base - 29, cx, base - 29, PAL.sun);
};
