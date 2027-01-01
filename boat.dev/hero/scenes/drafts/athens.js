// The Parthenon, Athens — octastyle Doric temple on the Acropolis.
// Stepped crepidoma, fluted colonnade with lit edges, triglyph frieze,
// layered pediment and golden akroteria.
window.MONUMENT = function (cx, base) {
  // ---- crepidoma: four stepped levels ----
  rect(cx - 33, base,     cx + 33, base,     PAL.blue5);
  rect(cx - 33, base - 1, cx + 33, base - 1, PAL.mid2);
  rect(cx - 32, base - 2, cx + 32, base - 2, PAL.blue5);
  rect(cx - 32, base - 3, cx + 32, base - 3, PAL.mid2);

  // ---- shadowed pronaos depth behind the outer columns ----
  rect(cx - 23, base - 13, cx + 23, base - 4, PAL.deep);
  for (let k = -18; k <= 18; k += 6) {
    rect(cx + k, base - 13, cx + k, base - 4, PAL.blue6);   // inner columns
  }

  // ---- outer colonnade: seven visible columns, lit left edges ----
  for (let k = -21; k <= 21; k += 7) {
    rect(cx + k - 1, base - 13, cx + k + 1, base - 4, PAL.mid2);
    rect(cx + k - 1, base - 13, cx + k - 1, base - 4, PAL.light);  // lit edge
    rect(cx + k + 1, base - 13, cx + k + 1, base - 4, PAL.blue6);  // shade
    rect(cx + k - 2, base - 14, cx + k + 2, base - 14, PAL.mid2);  // capital
  }

  // ---- entablature: architrave, triglyph frieze, cornice ----
  rect(cx - 27, base - 15, cx + 27, base - 15, PAL.mid2);
  rect(cx - 27, base - 16, cx + 27, base - 16, PAL.blue6);
  for (let k = -25; k <= 25; k += 3) {
    rect(cx + k, base - 16, cx + k, base - 16, PAL.mid);
  }
  rect(cx - 29, base - 17, cx + 29, base - 17, PAL.mid2);

  // ---- pediment: rim + shaded tympanum ----
  tri(cx, base - 18, 31, base - 22, PAL.mid2);
  tri(cx, base - 18, 26, base - 21, PAL.blue6);
  rect(cx - 30, base - 19, cx - 28, base - 19, PAL.mid2);
  rect(cx + 28, base - 19, cx + 30, base - 19, PAL.mid2);
  rect(cx, base - 21, cx, base - 21, PAL.mid2);

  // ---- golden akroteria ----
  rect(cx, base - 22, cx, base - 22, PAL.sun);
  rect(cx - 29, base - 18, cx - 29, base - 18, PAL.sun);
  rect(cx + 29, base - 18, cx + 29, base - 18, PAL.sun);
};
