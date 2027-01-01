// Elizabeth Tower (Big Ben), London — round-3 redesign.
// Silhouette-first: slender 39-cell clock tower, dark rim around every mass,
// light stone body, tall pointed windows, oversized clock dial drawn as a
// screen-circle (cells are 6x12, so the dial is wider than tall), banded
// spire with stocky corner pinnacles and a gold finial.
window.MONUMENT = function (cx, base) {
  const D = PAL.dark, DEEP = PAL.deep, L = PAL.light, M = PAL.mid,
        M2 = PAL.mid2, S = PAL.sun, B6 = PAL.blue6;

  // ---------- dark rim silhouette (drawn first, everything sits inside) ----------
  rect(cx - 6, base - 13, cx + 6, base, D);        // plinth + shaft
  rect(cx - 9, base - 14, cx + 9, base - 14, D);   // lower cornice
  rect(cx - 9, base - 28, cx + 9, base - 15, D);   // clock stage
  rect(cx - 9, base - 29, cx + 9, base - 29, D);   // upper cornice
  rect(cx - 5, base - 31, cx + 5, base - 30, D);   // belfry
  rect(cx - 4, base - 33, cx + 4, base - 32, D);   // spire cone (stepped)
  rect(cx - 3, base - 35, cx + 3, base - 34, D);
  rect(cx - 2, base - 37, cx + 2, base - 36, D);
  rect(cx - 1, base - 38, cx + 1, base - 38, D);

  // ---------- plinth + shaft: light stone, deep pilasters, shaded right ----------
  rect(cx - 4, base - 13, cx + 4, base, L);
  rect(cx + 4, base - 13, cx + 4, base, B6);       // directional shade, right
  rect(cx - 5, base - 13, cx - 5, base, DEEP);     // corner pilasters
  rect(cx + 5, base - 13, cx + 5, base, DEEP);
  rect(cx - 4, base - 3, cx + 4, base - 3, M2);    // plinth string course

  // pointed door
  rect(cx - 1, base, cx + 1, base - 2, D);
  rect(cx, base - 3, cx, base - 3, D);

  // tall pointed-arch windows: two stacks, apex + 6-row slot each
  rect(cx - 3, base - 11, cx - 2, base - 6, D);
  rect(cx - 3, base - 5, cx - 3, base - 5, D);
  rect(cx + 2, base - 11, cx + 3, base - 6, D);
  rect(cx + 3, base - 5, cx + 3, base - 5, D);
  rect(cx - 3, base - 8, cx + 3, base - 8, L);     // transom bar across both stacks

  // ---------- clock stage ----------
  rect(cx - 8, base - 14, cx + 8, base - 14, M);   // lower cornice ledge
  rect(cx - 8, base - 28, cx + 8, base - 15, L);   // light stone face
  rect(cx + 8, base - 28, cx + 8, base - 15, B6);  // directional shade, right

  // THE CLOCK: 15x9-cell screen-circle dial, 1-cell dark rim, sun face
  const c = base - 22, HW = { 4: 3, 3: 5, 2: 6, 1: 7, 0: 7 };
  for (let dy = -4; dy <= 4; dy++) {
    const hw = HW[Math.abs(dy)];
    rect(cx - hw, c + dy, cx + hw, c + dy, D);     // dark rim
  }
  for (let dy = -4; dy <= 4; dy++) {
    const a = Math.abs(dy), ihw = HW[a] - 1;
    if (ihw > 0) rect(cx - ihw, c + dy, cx + ihw, c + dy, S);
  }
  // quarter tick marks at 12 / 3 / 6 / 9, kept clear of the hands
  rect(cx, c - 4, cx, c - 4, D);
  rect(cx, c + 3, cx, c + 3, D);
  rect(cx - 5, c, cx - 5, c, D);
  rect(cx + 5, c, cx + 5, c, D);
  // square hands at 10:10: blocks up-left / up-right + connectors + centre pin
  rect(cx - 3, c - 3, cx - 2, c - 2, D);
  rect(cx - 1, c - 1, cx - 1, c - 1, D);
  rect(cx + 2, c - 3, cx + 3, c - 2, D);
  rect(cx + 1, c - 1, cx + 1, c - 1, D);
  rect(cx, c, cx, c, D);

  // ---------- upper cornice ----------
  rect(cx - 8, base - 29, cx + 8, base - 29, M);

  // ---------- belfry with dark bell opening ----------
  rect(cx - 4, base - 31, cx + 4, base - 30, L);
  rect(cx + 4, base - 31, cx + 4, base - 30, B6);
  rect(cx - 2, base - 31, cx + 2, base - 30, D);

  // ---------- corner pinnacles: stocky, on the belfry corners, sun tips ----------
  rect(cx - 7, base - 33, cx - 6, base - 30, DEEP);
  rect(cx - 7, base - 34, cx - 6, base - 34, S);
  rect(cx + 6, base - 33, cx + 7, base - 30, DEEP);
  rect(cx + 6, base - 34, cx + 7, base - 34, S);

  // ---------- banded spire: alternating light/deep inside dark cone ----------
  rect(cx - 3, base - 33, cx + 3, base - 32, L);
  rect(cx - 2, base - 35, cx + 2, base - 34, DEEP);
  rect(cx - 1, base - 37, cx + 1, base - 36, L);
  rect(cx, base - 38, cx, base - 38, S);            // gold finial tip
};
