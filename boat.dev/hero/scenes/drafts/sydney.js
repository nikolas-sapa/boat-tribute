// Sydney Opera House — connected sail cluster (v2).
// Redesign after "separate white teeth" rejection. The shells are now one
// CONNECTED mass: five right-leaning blades (long convex leading edge
// shearing down-left from a sharp tip at the top-right, short steep
// trailing edge) whose bases all merge into the podium — no sky reaches
// the base anywhere. Separation comes from (a) narrow true-sky slits
// between the upper tips (1-4 cells, closing by mid-height) and (b) dark
// creases along each trailing edge where the next shell rises behind it.
// Tip hierarchy is steep (6/12/18/26/6 rows) so the dominant center-right
// shell reads instantly. A 1-cell PAL.deep rim wraps the whole union so
// it pops off the sky. Base: dark glass wall with mid2 mullions and sun
// doors, broad stepped podium, tall mast with sun flag at the right.
window.MONUMENT = function (cx, base) {
  const P = base - 10; // shell feet row = top of glass wall

  // ---- scratch grid for the shell cluster ----
  const COL0 = cx - 40, COL1 = cx + 40, ROW0 = base - 40;
  const GW = COL1 - COL0 + 1, GH = P - ROW0 + 1;
  const g = [];
  for (let r = 0; r < GH; r++) g.push(new Array(GW).fill(0));
  const put = function (x, y, v) {
    const c = x - COL0, r = y - ROW0;
    if (c >= 0 && c < GW && r >= 0 && r < GH) g[r][c] = v;
  };
  const get = function (x, y) {
    const c = x - COL0, r = y - ROW0;
    return (c >= 0 && c < GW && r >= 0 && r < GH) ? g[r][c] : 0;
  };

  // ---- five right-leaning blades: [apexDx, height, spanL, spanR] ----
  const shells = [
    [-29,  6,  6,  5],   // small far left
    [-15, 12, 18, 10],
    [ -7, 18, 22, 13],
    [ 13, 26, 30, 17],   // dominant shell, center-right
    [ 25, 10, 12,  5],   // right tail blade, tucked behind the dominant shell
  ];
  const QL = 0.55, QR = 1.5;

  // fill the union
  for (const [dx, h, L, R] of shells) {
    const ax = cx + dx, ay = P - h;
    for (let y = ay; y <= P; y++) {
      const u = (y - ay) / h;
      const xl = Math.round(ax - L * Math.pow(u, QL));
      const xr = Math.round(ax + R * Math.pow(u, QR));
      for (let x = xl; x <= xr; x++) put(x, y, 1);
    }
  }

  // dark rim: every sky cell touching the union
  const rim = [];
  for (let r = 0; r < GH; r++) {
    for (let c = 0; c < GW; c++) {
      if (g[r][c] !== 0) continue;
      let touch = false;
      for (let dr = -1; dr <= 1 && !touch; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const rr = r + dr, cc = c + dc;
          if (rr >= 0 && rr < GH && cc >= 0 && cc < GW && g[rr][cc] === 1) {
            touch = true; break;
          }
        }
      }
      if (touch) rim.push([c, r]);
    }
  }
  for (const [c, r] of rim) g[r][c] = 2;

  // keep tips clean: clear rim cells above each apex so the needle tips
  // don't grow dark horns — the tip stays a light point in open sky
  for (const [dx, h] of shells) {
    const ax = cx + dx, ay = P - h;
    for (let y = ay - 2; y <= ay - 1; y++) {
      for (let x = ax - 2; x <= ax + 2; x++) {
        if (get(x, y) === 2) put(x, y, 0);
      }
    }
  }

  // dark creases: along each trailing edge where white continues to the
  // right (the next shell rising behind) — the shell-overlap shadow
  for (const [dx, h, L, R] of shells) {
    const ax = cx + dx, ay = P - h;
    for (let y = ay + 2; y <= P - 1; y++) {
      const u = (y - ay) / h;
      const x = Math.round(ax + R * Math.pow(u, QR));
      if (get(x, y) === 1 && get(x + 1, y) === 1) {
        put(x, y, 2); put(x + 1, y, 2);
      }
    }
  }

  // blue6 shaded underside band, just right of the crease, mid-height only
  for (let si = 1; si <= 3; si++) {
    const [dx, h, L, R] = shells[si];
    const ax = cx + dx, ay = P - h;
    const wBand = si === 3 ? 2 : 1; // dominant shell gets a wider shadow
    for (let y = ay + Math.round(h * 0.35); y <= ay + Math.round(h * 0.9); y++) {
      const u = (y - ay) / h;
      const x = Math.round(ax + R * Math.pow(u, QR)) + 2;
      for (let b = 0; b < wBand; b++) {
        if (get(x + b, y) === 1) put(x + b, y, 3);
      }
    }
  }

  // emit grid runs
  for (let r = 0; r < GH; r++) {
    let c = 0;
    while (c < GW) {
      const v = g[r][c];
      if (v === 0) { c++; continue; }
      let c2 = c;
      while (c2 + 1 < GW && g[r][c2 + 1] === v) c2++;
      const color = v === 1 ? PAL.light : v === 2 ? PAL.deep : PAL.blue6;
      rect(COL0 + c, ROW0 + r, COL0 + c2, ROW0 + r, color);
      c = c2 + 1;
    }
  }

  // ---- dark glass wall with mullions and glowing doors ----
  rect(cx - 35, P, cx + 32, base - 5, PAL.deep);
  rect(cx - 24, P, cx - 24, base - 5, PAL.mid2);   // mullions
  rect(cx - 12, P, cx - 12, base - 5, PAL.mid2);
  rect(cx + 0, P, cx + 0, base - 5, PAL.mid2);
  rect(cx + 12, P, cx + 12, base - 5, PAL.mid2);
  rect(cx + 24, P, cx + 24, base - 5, PAL.mid2);
  rect(cx - 12, base - 8, cx - 10, base - 5, PAL.sun);  // doors
  rect(cx + 1, base - 8, cx + 3, base - 5, PAL.sun);
  rect(cx + 14, base - 8, cx + 16, base - 5, PAL.sun);

  // ---- broad stepped podium with dark edge ----
  rect(cx - 35, base - 4, cx + 32, base - 4, PAL.mid);
  rect(cx - 35, base - 3, cx + 33, base - 3, PAL.mid2);
  rect(cx - 35, base - 2, cx + 33, base - 2, PAL.mid2);
  rect(cx - 35, base - 1, cx + 34, base, PAL.deep);

  // ---- tall flag mast at the right, sun flag flying left ----
  rect(cx + 34, base - 37, cx + 34, base - 2, PAL.dark);
  rect(cx + 34, base - 38, cx + 34, base - 38, PAL.light);
  rect(cx + 28, base - 37, cx + 33, base - 36, PAL.sun);
};
