// Statue of Liberty, New York — robed figure with raised torch, spiked
// crown and tablet, on a compact star-fort pedestal. Dark rim backing
// keeps the light body crisp against the sky; gaps are true sky.
window.MONUMENT = function (cx, base) {
  const B = base;

  // ---- torch glow halo (two soft stages, behind everything) ----
  rect(cx + 5, B - 39, cx + 14, B - 34, PAL.sun, 0.14);
  rect(cx + 7, B - 39, cx + 12, B - 35, PAL.sun, 0.22);

  // ================= DARK RIM LAYER (silhouette backing) =================
  // pedestal, row-wise expanded
  const ped = [[B, 16], [B - 1, 14], [B - 2, 14], [B - 3, 11], [B - 4, 11],
    [B - 5, 11], [B - 6, 11], [B - 7, 11], [B - 8, 13], [B - 9, 9],
    [B - 10, 9], [B - 11, 11]];
  for (const [r, hw] of ped) rect(cx - hw - 1, r, cx + hw + 1, r, PAL.dark);

  // statue column, contiguous rows
  const robe = [
    [B - 12, 8], [B - 13, 8], [B - 14, 8], [B - 15, 8],
    [B - 16, 7], [B - 17, 7], [B - 18, 7], [B - 19, 7],
    [B - 20, 6], [B - 21, 6],
    [B - 22, 5], [B - 23, 5], [B - 24, 5], [B - 25, 5],
    [B - 26, 7], [B - 27, 7],
    [B - 28, 2],
    [B - 29, 2], [B - 30, 2], [B - 31, 2],
  ];
  for (const [r, hw] of robe) rect(cx - hw - 1, r, cx + hw + 1, r, PAL.dark);

  // crown band + five spikes
  rect(cx - 4, B - 33, cx + 4, B - 32, PAL.dark);
  rect(cx - 2, B - 36, cx + 2, B - 33, PAL.dark);   // center spike
  rect(cx - 5, B - 35, cx - 3, B - 33, PAL.dark);   // left mid spike
  rect(cx + 3, B - 35, cx + 5, B - 33, PAL.dark);   // right mid spike
  rect(cx - 8, B - 34, cx - 6, B - 33, PAL.dark);   // left outer spike
  rect(cx + 6, B - 34, cx + 8, B - 33, PAL.dark);   // right outer spike

  // torch arm rim
  rect(cx + 8, B - 24, cx + 11, B - 34, PAL.dark);

  // ================= PEDESTAL BODY =================
  for (const [r, hw] of ped) {
    rect(cx - hw, r, cx + hw, r, PAL.mid2);
    rect(cx - hw, r, cx - hw, r, PAL.light);
    rect(cx + hw, r, cx + hw, r, PAL.blue6);
  }
  rect(cx - 1, B - 3, cx + 1, B - 1, PAL.dark);   // doorway
  rect(cx, B - 10, cx, B - 9, PAL.dark);          // window slit
  rect(cx - 13, B - 8, cx - 13, B - 8, PAL.sun);  // cornice lamps
  rect(cx + 13, B - 8, cx + 13, B - 8, PAL.sun);

  // ================= STATUE BODY =================
  for (const [r, hw] of robe) {
    rect(cx - hw, r, cx + hw, r, PAL.light);
    if (hw >= 6) rect(cx + hw - 1, r, cx + hw, r, PAL.blue6);
    else if (hw >= 5) rect(cx + hw, r, cx + hw, r, PAL.blue6);
  }
  rect(cx - 2, B - 28, cx + 2, B - 28, PAL.mid);            // neck
  rect(cx - 4, B - 13, cx + 4, B - 13, PAL.blue6);          // hem drape
  rect(cx - 3, B - 14, cx - 3, B - 17, PAL.blue6);          // fold 1
  rect(cx + 1, B - 19, cx + 1, B - 24, PAL.blue6);          // fold 2
  rect(cx - 2, B - 22, cx - 2, B - 25, PAL.blue6);          // fold 3
  rect(cx + 1, B - 29, cx + 1, B - 29, PAL.blue6);          // face shade
  rect(cx + 2, B - 29, cx + 2, B - 30, PAL.blue6);

  // crown band + spikes (light, crisp, dark-separated)
  rect(cx - 3, B - 32, cx + 3, B - 32, PAL.mid);
  rect(cx - 1, B - 35, cx + 1, B - 33, PAL.light);
  rect(cx - 4, B - 34, cx - 3, B - 33, PAL.light);
  rect(cx + 3, B - 34, cx + 4, B - 33, PAL.light);
  rect(cx - 7, B - 33, cx - 6, B - 33, PAL.light);
  rect(cx + 6, B - 33, cx + 7, B - 33, PAL.light);
  rect(cx, B - 35, cx, B - 35, PAL.sun);                    // sun tip

  // ================= TORCH ARM (raised, viewer right) =================
  rect(cx + 6, B - 26, cx + 10, B - 25, PAL.light);         // solid sleeve
  rect(cx + 7, B - 24, cx + 9, B - 24, PAL.light);          // sleeve top
  rect(cx + 9, B - 24, cx + 9, B - 34, PAL.light);          // arm, lit col
  rect(cx + 10, B - 24, cx + 10, B - 34, PAL.mid);          // arm, shade col
  rect(cx + 8, B - 35, cx + 11, B - 36, PAL.mid);           // torch cup
  rect(cx + 8, B - 36, cx + 11, B - 36, PAL.light);         // cup lip
  rect(cx + 8, B - 37, cx + 11, B - 37, PAL.sun);           // flame base
  rect(cx + 9, B - 39, cx + 10, B - 38, PAL.sun);           // flame tongue

  // ================= TABLET (cradled, viewer left) =================
  rect(cx - 9, B - 18, cx - 8, B - 18, PAL.dark);           // outline top-left
  rect(cx - 9, B - 19, cx - 9, B - 26, PAL.dark);           // outline left
  rect(cx - 8, B - 26, cx - 7, B - 26, PAL.dark);           // outline bottom-left
  rect(cx - 3, B - 19, cx - 3, B - 25, PAL.dark);           // separation
  rect(cx - 8, B - 19, cx - 4, B - 25, PAL.mid);            // tablet face
  rect(cx - 8, B - 19, cx - 6, B - 25, PAL.light);          // lit face
  rect(cx - 7, B - 21, cx - 5, B - 21, PAL.blue6);          // inscription
  rect(cx - 6, B - 18, cx - 4, B - 18, PAL.mid);            // hand on tablet
};
