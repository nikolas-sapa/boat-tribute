// Giza plateau — Khufu, Khafre and Menkaure with the Great Sphinx.
// Original artwork for the boat.dev hero scene.
// Round 2: silhouette-first. Pyramids carry dark backing rims and clean
// lit-left/shaded-right faces with course lines; the sphinx is a large
// left-facing profile: dark blue-striped nemes hood around a bright
// face, nose overhanging the chest, long paws forward with a true-sky
// notch under the jaw.
window.MONUMENT = function (cx, base) {
  // ---- reusable pyramid: dark backing rim, lit-left/shaded-right faces,
  //      sunlit west edge, horizontal stone courses, gilded cap ----
  const pyramid = function (px, halfW, h, capRows) {
    tri(px, base, halfW + 1, base - h - 1, PAL.deep);          // backing rim
    shadedTri(px, base, halfW, base - h, PAL.mid, PAL.blue6);  // faces
    rect(px, base - h + 1, px, base - 1, PAL.mid);             // close centre seam
    for (let i = 1; i <= h; i++) {                             // sunlit west edge
      const hw = Math.round(halfW * (1 - i / h));
      rect(px - hw, base - i, px - hw, base - i, PAL.light);
    }
    for (let i = 4; i <= h - 4; i += 5) {                      // stone courses
      const hw = Math.round(halfW * (1 - i / h));
      rect(px - hw, base - i, px + hw, base - i, PAL.blue6);
    }
    tri(px, base - h + capRows, Math.max(2, Math.round(halfW / 8)),
        base - h, PAL.sun);                                    // gilded cap
  };

  // ---- the three pyramids: Khufu huge, Khafre and Menkaure offset right ----
  pyramid(cx + 11, 11, 17, 4);  // Khafre, behind
  pyramid(cx - 9, 24, 29, 4);   // Khufu, huge, in front
  pyramid(cx + 15, 5, 11, 3);   // Menkaure, small, in front of Khafre's slope

  // ---- the Great Sphinx: left-facing profile, facing the pyramids ----
  const s = cx + 18;                         // leftmost column (paw tips)

  // dark outline of the whole figure
  rect(s, base, s + 15, base, PAL.deep);                 // ground shadow
  rect(s + 4, base - 13, s + 9, base - 13, PAL.dark);    // nemes crown
  rect(s + 4, base - 12, s + 9, base - 12, PAL.dark);
  rect(s + 3, base - 11, s + 10, base - 11, PAL.dark);
  rect(s + 2, base - 10, s + 10, base - 10, PAL.dark);
  rect(s + 2, base - 9, s + 11, base - 9, PAL.dark);
  rect(s + 2, base - 8, s + 11, base - 8, PAL.dark);     // flaring hood
  rect(s + 2, base - 7, s + 11, base - 7, PAL.dark);
  rect(s + 3, base - 6, s + 14, base - 6, PAL.dark);     // shoulders / body top
  rect(s + 3, base - 5, s + 15, base - 5, PAL.dark);
  rect(s + 3, base - 4, s + 15, base - 1, PAL.dark);     // body + rump
  rect(s, base - 3, s + 5, base - 1, PAL.dark);          // front paws

  // head: dark blue-striped hood with a solid bright face slab in front
  rect(s + 3, base - 10, s + 5, base - 10, PAL.light);   // forehead
  rect(s + 6, base - 10, s + 6, base - 10, PAL.dark);
  rect(s + 7, base - 10, s + 7, base - 10, PAL.blue6);
  rect(s + 8, base - 10, s + 8, base - 10, PAL.dark);
  rect(s + 9, base - 10, s + 9, base - 10, PAL.blue6);
  rect(s + 10, base - 10, s + 10, base - 10, PAL.dark);
  rect(s + 2, base - 9, s + 2, base - 9, PAL.dark);      // front rim
  rect(s + 3, base - 9, s + 3, base - 9, PAL.light);     // face slab
  rect(s + 4, base - 9, s + 4, base - 9, PAL.deep);      // eye
  rect(s + 5, base - 9, s + 5, base - 9, PAL.light);
  rect(s + 6, base - 9, s + 6, base - 9, PAL.dark);
  rect(s + 7, base - 9, s + 7, base - 9, PAL.blue6);
  rect(s + 8, base - 9, s + 8, base - 9, PAL.dark);
  rect(s + 9, base - 9, s + 9, base - 9, PAL.blue6);
  rect(s + 10, base - 9, s + 11, base - 9, PAL.dark);
  rect(s + 2, base - 8, s + 2, base - 8, PAL.light);     // nose (juts forward)
  rect(s + 3, base - 8, s + 5, base - 8, PAL.light);
  rect(s + 6, base - 8, s + 6, base - 8, PAL.dark);
  rect(s + 7, base - 8, s + 7, base - 8, PAL.blue6);
  rect(s + 8, base - 8, s + 8, base - 8, PAL.dark);
  rect(s + 9, base - 8, s + 9, base - 8, PAL.blue6);
  rect(s + 10, base - 8, s + 11, base - 8, PAL.dark);
  rect(s + 2, base - 7, s + 2, base - 6, PAL.dark);      // lappet over chest
  rect(s + 3, base - 7, s + 4, base - 7, PAL.light);     // chin
  rect(s + 5, base - 7, s + 5, base - 7, PAL.mid2);      // mouth
  rect(s + 6, base - 7, s + 6, base - 7, PAL.dark);
  rect(s + 7, base - 7, s + 7, base - 7, PAL.blue6);
  rect(s + 8, base - 7, s + 8, base - 7, PAL.dark);
  rect(s + 9, base - 7, s + 9, base - 7, PAL.blue6);
  rect(s + 10, base - 7, s + 11, base - 7, PAL.dark);

  // chest + body: lit top edge, shaded rump (directional only)
  rect(s + 4, base - 6, s + 13, base - 6, PAL.light);
  rect(s + 4, base - 5, s + 11, base - 5, PAL.mid);
  rect(s + 12, base - 5, s + 12, base - 5, PAL.mid2);
  rect(s + 13, base - 5, s + 14, base - 5, PAL.blue6);
  rect(s + 4, base - 4, s + 11, base - 3, PAL.mid);
  rect(s + 12, base - 4, s + 12, base - 3, PAL.mid2);
  rect(s + 13, base - 4, s + 14, base - 3, PAL.blue6);
  rect(s + 4, base - 2, s + 11, base - 2, PAL.mid);
  rect(s + 12, base - 2, s + 12, base - 2, PAL.mid2);
  rect(s + 13, base - 2, s + 14, base - 2, PAL.blue6);
  rect(s + 4, base - 1, s + 14, base - 1, PAL.mid2);     // shaded underside

  rect(s + 15, base - 6, s + 15, base - 6, PAL.dark);    // tail tip
  rect(s + 16, base - 5, s + 16, base - 4, PAL.dark);
  rect(s + 7, base - 5, s + 7, base - 4, PAL.mid2);      // shoulder line

  // front paws stretching toward the pyramids
  rect(s + 1, base - 3, s + 5, base - 3, PAL.light);     // lit tops
  rect(s + 1, base - 2, s + 5, base - 2, PAL.mid);
  rect(s + 1, base - 1, s + 5, base - 1, PAL.mid2);
  rect(s + 3, base - 1, s + 3, base - 1, PAL.deep);      // toe line
};
