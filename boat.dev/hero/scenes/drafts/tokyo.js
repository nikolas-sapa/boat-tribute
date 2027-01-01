// Tokyo torii — itsukushima-style great gate, redrawn from knowledge of its
// geometry. Round 2: dark rim silhouette behind every mass, stepped kasagi
// that visibly curves up at both ends under a deep roof cap, shimaki beam
// hugging it, 3-cell weighty pillars on deep stone footings with dark gap
// shadows, oversized gakuzuka plaque, low-hanging sun lanterns with halos.
// Gaps between masses stay true sky. Lit from the left.
window.MONUMENT = function (cx, base) {
  // ============ 1. DARK RIM SILHOUETTE (behind everything) ============
  // Stepped rim around the whole roof assembly, expanded 1 cell.
  rect(cx - 19, base - 33, cx + 19, base - 25, PAL.dark); // flat center span
  rect(cx - 23, base - 34, cx - 20, base - 26, PAL.dark); // step 1
  rect(cx + 20, base - 34, cx + 23, base - 26, PAL.dark);
  rect(cx - 27, base - 35, cx - 24, base - 29, PAL.dark); // step 2
  rect(cx + 24, base - 35, cx + 27, base - 29, PAL.dark);
  rect(cx - 30, base - 36, cx - 28, base - 30, PAL.dark); // step 3
  rect(cx + 28, base - 36, cx + 30, base - 30, PAL.dark);
  rect(cx - 33, base - 37, cx - 31, base - 31, PAL.dark); // upturned tip
  rect(cx + 31, base - 37, cx + 33, base - 31, PAL.dark);
  // pillar rim bars (outer edge)
  rect(cx - 16, base - 26, cx - 16, base - 4, PAL.dark);
  rect(cx + 16, base - 26, cx + 16, base - 4, PAL.dark);
  // nuki tip rims
  rect(cx - 20, base - 17, cx - 17, base - 13, PAL.dark);
  rect(cx + 17, base - 17, cx + 20, base - 13, PAL.dark);
  // footing rims + dark gap shadows on the platform
  rect(cx - 20, base - 4, cx - 9, base, PAL.dark);
  rect(cx + 9, base - 4, cx + 20, base, PAL.dark);

  // ============ 2. KASAGI: stepped beams curving UP at both ends ============
  // blocks: [colOffset0, colOffset1, rise]; each step climbs one row.
  const steps = [
    [-19, 19, 0], [-23, -20, 1], [20, 23, 1],
    [-27, -24, 2], [24, 27, 2], [-30, -28, 3], [28, 30, 3],
    [-33, -31, 4], [31, 33, 4],
  ];
  for (const [c0, c1, r] of steps) {
    // deep roof cap riding above the kasagi, following the curve
    rect(cx + c0, base - 32 - r, cx + c1, base - 31 - r, PAL.deep);
    // kasagi body: lit top edge, shaded bottom edge
    rect(cx + c0, base - 30 - r, cx + c1, base - 28 - r, PAL.mid);
    rect(cx + c0, base - 30 - r, cx + c1, base - 30 - r, PAL.light);
    rect(cx + c0, base - 28 - r, cx + c1, base - 28 - r, PAL.blue6);
  }

  // ============ 3. SHIMAKI: second beam hugging under the kasagi ============
  rect(cx - 20, base - 27, cx + 20, base - 27, PAL.light);
  rect(cx - 20, base - 26, cx + 20, base - 26, PAL.mid2);
  rect(cx - 24, base - 28, cx - 21, base - 28, PAL.light);
  rect(cx + 21, base - 28, cx + 24, base - 28, PAL.light);
  rect(cx - 24, base - 27, cx - 21, base - 27, PAL.mid2);
  rect(cx + 21, base - 27, cx + 24, base - 27, PAL.mid2);

  // ============ 4. NUKI: lower beam piercing through the pillars ============
  rect(cx - 19, base - 16, cx + 19, base - 16, PAL.light);
  rect(cx - 19, base - 15, cx + 19, base - 15, PAL.mid);
  rect(cx - 19, base - 14, cx + 19, base - 14, PAL.blue6);

  // ============ 5. STONE FOOTINGS (deep) on dark gap shadows ============
  rect(cx - 19, base - 3, cx - 10, base - 1, PAL.deep);
  rect(cx + 10, base - 3, cx + 19, base - 1, PAL.deep);

  // ============ 6. PILLARS: 3 cells wide, weighty, lit left ============
  for (const s of [-1, 1]) {
    const c0 = s < 0 ? cx - 15 : cx + 13;
    rect(c0, base - 26, c0 + 2, base - 2, PAL.mid);
    rect(c0, base - 26, c0, base - 2, PAL.light);
    rect(c0 + 2, base - 26, c0 + 2, base - 2, PAL.blue6);
  }

  // ============ 7. GAKUZUKA: oversized centered plaque ============
  rect(cx - 4, base - 24, cx + 4, base - 18, PAL.light);  // frame
  rect(cx - 3, base - 23, cx + 3, base - 19, PAL.deep);   // field
  rect(cx - 1, base - 22, cx + 1, base - 20, PAL.sun);    // glyph
  rect(cx - 2, base - 22, cx - 2, base - 20, PAL.halo, 0.35); // glow ring
  rect(cx + 2, base - 22, cx + 2, base - 20, PAL.halo, 0.35);

  // ============ 8. LANTERNS: sun bodies, dark caps, hanging low ============
  for (const s of [-1, 1]) {
    const c = s * 8;
    rect(cx + c - 1, base - 13, cx + c + 1, base - 13, PAL.dark); // cap
    rect(cx + c - 1, base - 12, cx + c + 1, base - 10, PAL.sun);  // body
    rect(cx + c - 1, base - 9, cx + c + 1, base - 9, PAL.dark);   // base
    rect(cx + c - s * 3, base - 12, cx + c - s * 3, base - 10, PAL.halo, 0.4);
    rect(cx + c - 1, base - 8, cx + c + 1, base - 8, PAL.halo, 0.25);
  }
};
