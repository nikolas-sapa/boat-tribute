// Hero harbor — an original animated pixel-art scene in boat.dev's palette.
//
// The visitor's landmark (by timezone) stands on the big island; pills visit
// other cities. Drawn cell by cell (6x12 px) on an animated 2D canvas:
// boats cruise and bob, birds cross the sky, the water shimmers, the sun
// path glitters, a lighthouse beam sweeps, clouds drift.
//
// We never remove or reorder the React app's DOM: the original lake demo is
// hidden with CSS and neutralized with a Worker stub (see index.html), and
// this overlay is appended to the hero section, re-appended if hydration
// recovery ever wipes it.
(function () {
  const CW = 6, CH = 12; // cell size in CSS px

  const PAL = {
    sky0: '#263fa9', sky1: '#2c47b5', sky2: '#3a55c3',
    sun: '#fbf1de', halo: '#e0e3f2', light: '#f1f3f9', mid: '#c2c9e6',
    mid2: '#929fd3', blue5: '#6b7cc4', blue6: '#495eb7',
    water: '#1e3180', deep: '#162358', dark: '#0f1634', cloud: '#3d51bb',
  };

  const CITIES = [
    ['athens', 'Athens'],
    ['paris', 'Paris'],
    ['london', 'London'],
    ['newyork', 'New York'],
    ['tokyo', 'Tokyo'],
    ['cairo', 'Cairo'],
    ['rio', 'Rio'],
    ['sydney', 'Sydney'],
  ];

  // timezone → default city
  const EXACT = {
    'Europe/Athens': 'athens', 'Asia/Nicosia': 'athens',
    'Europe/Paris': 'paris',
    'Europe/London': 'london', 'Europe/Dublin': 'london',
    'America/New_York': 'newyork', 'America/Toronto': 'newyork',
    'America/Chicago': 'newyork', 'America/Denver': 'newyork',
    'America/Los_Angeles': 'newyork', 'America/Vancouver': 'newyork',
    'Asia/Tokyo': 'tokyo', 'Asia/Seoul': 'tokyo',
    'Africa/Cairo': 'cairo',
    'America/Sao_Paulo': 'rio',
    'Australia/Sydney': 'sydney', 'Australia/Melbourne': 'sydney',
  };
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const HOME =
    EXACT[tz] ||
    (tz.startsWith('Europe/') ? 'paris' :
     tz.startsWith('Africa/') ? 'cairo' :
     tz.startsWith('Australia/') ? 'sydney' :
     tz.startsWith('America/') ? 'newyork' :
     tz.startsWith('Asia/') ? 'tokyo' : 'athens');

  // ---------- seeded rng so the layout is stable per size ----------
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- overlay shell: canvas + city pills ----------
  const overlay = document.createElement('div');
  overlay.className = 'scene-overlay';

  const canvas = document.createElement('canvas');
  canvas.className = 'scene-art';
  overlay.appendChild(canvas);

  function markYou(button) {
    const tag = document.createElement('span');
    tag.className = 'you';
    tag.textContent = '· you';
    button.appendChild(tag);
  }

  const bar = document.createElement('div');
  bar.className = 'scene-cities';
  bar.setAttribute('aria-label', 'Choose a city');
  for (const [id, label] of CITIES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.city = id;
    b.setAttribute('aria-pressed', id === HOME ? 'true' : 'false');
    b.append(label);
    if (id === HOME) markYou(b);
    b.addEventListener('click', () => {
      harbor.setCity(id);
      for (const btn of bar.querySelectorAll('button')) {
        btn.setAttribute('aria-pressed', btn.dataset.city === id ? 'true' : 'false');
        const you = btn.querySelector('.you');
        if (you) you.remove();
      }
      if (id === HOME) markYou(b);
    });
    bar.appendChild(b);
  }
  overlay.appendChild(bar);

  // ---------- scene renderer ----------
  const ctx = canvas.getContext('2d');
  let G = ctx;                       // active context (main canvas or static layer)
  let cols = 0, rows = 0, horizon = 0, islandCol = 0, sunCol = 0;
  let staticLayer = null;
  let shimmer = [], glitter = [], reflect = [], boats = [], clouds = [];
  let birds = [], buoys = [];
  let current = HOME;

  function rect(c0, r0, c1, r1, color, alpha) {
    if (alpha !== undefined) G.globalAlpha = alpha;
    G.fillStyle = color;
    const cc0 = Math.round(c0), cc1 = Math.round(c1);
    const rr0 = Math.round(r0), rr1 = Math.round(r1);
    G.fillRect(cc0 * CW, rr0 * CH, (cc1 - cc0 + 1) * CW, (rr1 - rr0 + 1) * CH);
    if (alpha !== undefined) G.globalAlpha = 1;
  }

  function tri(cx, baseRow, halfW, topRow, color) {
    for (let i = 0; i <= baseRow - topRow; i++) {
      const hw = Math.round(halfW * (1 - i / (baseRow - topRow)));
      rect(cx - hw, baseRow - i, cx + hw, baseRow - i, color);
    }
  }

  // pyramid with a shaded right face
  function shadedTri(cx, baseRow, halfW, topRow, lit, shade) {
    const h = baseRow - topRow;
    for (let i = 0; i <= h; i++) {
      const hw = Math.round(halfW * (1 - i / h));
      if (hw > 0) {
        rect(cx - hw, baseRow - i, cx - 1, baseRow - i, lit);
        rect(cx + 1, baseRow - i, cx + hw, baseRow - i, shade);
      } else {
        rect(cx, baseRow - i, cx, baseRow - i, lit);
      }
    }
  }

  // ---------- monuments (base = 2 rows above the horizon) ----------
  const MONUMENTS = {
  athens(cx, base) {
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
  },
  paris(cx, base) {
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
  },
  london(cx, base) {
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
  },
  newyork(cx, base) {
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
  },
  tokyo(cx, base) {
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
  },
  cairo(cx, base) {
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
  },
  rio(cx, base) {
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
  },
  sydney(cx, base) {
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
  },
  };

  // pine helper
  function pine(cx, baseRow, h, color) {
    tri(cx, baseRow, Math.max(2, Math.round(h / 3)), baseRow - h, color);
  }

  // ----- static layer: sky, sun, hills, water base, shores, monument -----
  function buildStatic() {
    staticLayer = document.createElement('canvas');
    staticLayer.width = cols * CW;
    staticLayer.height = rows * CH;
    G = staticLayer.getContext('2d');

    // sky bands
    rect(0, 0, cols - 1, horizon - 1, PAL.sky0);
    rect(0, horizon - 8, cols - 1, horizon - 5, PAL.sky1);
    rect(0, horizon - 4, cols - 1, horizon - 1, PAL.sky2);

    // dithered texture
    const rng = mulberry32(42 + cols);
    for (let i = 0; i < cols * 1.4; i++) {
      const c = Math.floor(rng() * cols), r = Math.floor(rng() * (horizon - 9));
      const w = 1 + Math.floor(rng() * 2);
      rect(c, r, c + w, r, rng() < 0.3 ? PAL.blue6 : PAL.sky1);
    }

    // sun + halo
    for (const [r, hw] of [[23, 2], [24, 3], [25, 4], [26, 5], [27, 5], [28, 5], [29, 4], [30, 3], [31, 2]]) {
      rect(sunCol - hw, r, sunCol + hw, r, PAL.halo);
    }
    for (const [r, hw] of [[24, 2], [25, 3], [26, 4], [27, 4], [28, 4], [29, 3], [30, 2]]) {
      rect(sunCol - hw, r, sunCol + hw, r, PAL.sun);
    }

    // water base + horizon line
    rect(0, horizon, cols - 1, rows - 1, PAL.water);
    rect(0, horizon, cols - 1, horizon, PAL.mid2);

    // distant hills on the horizon (atmospheric depth)
    const hills = Math.round(cols / 18);
    for (let i = 0; i < hills; i++) {
      const c = Math.floor((i + rng() * 0.6) * cols / hills);
      const w = 6 + Math.floor(rng() * 10);
      const h = 2 + Math.floor(rng() * 3);
      for (let j = 0; j <= h; j++) {
        rect(c - Math.round(w * (1 - j / h)), horizon - 1 - j,
             c + Math.round(w * (1 - j / h)), horizon - 1 - j, PAL.blue6);
      }
    }
    // lighter far ridge catching the sunlight, right side
    for (let i = 0; i < 5; i++) {
      const c = sunCol - 26 + Math.floor(rng() * 52);
      const w = 5 + Math.floor(rng() * 8);
      const h = 1 + Math.floor(rng() * 2);
      for (let j = 0; j <= h; j++) {
        rect(c - Math.round(w * (1 - j / h)), horizon - 1 - j,
             c + Math.round(w * (1 - j / h)), horizon - 1 - j, PAL.mid2);
      }
    }

    // left pine promontory
    tri(4, horizon, 10, horizon - 12, PAL.dark);
    pine(14, horizon, 7, PAL.dark);
    pine(20, horizon, 5, PAL.dark);
    // village on the headland
    for (const [c, w, h] of [[17, 5, 3], [25, 4, 4], [32, 6, 3], [40, 4, 2], [47, 5, 4]]) {
      rect(c, horizon - h, c + w, horizon - 1, PAL.deep);
      rect(c + 1, horizon - h + 1, c + 1, horizon - h + 1, PAL.mid2);   // lit window
      if (h >= 3) rect(c + w - 1, horizon - h + 2, c + w - 1, horizon - h + 2, PAL.sun);
      if (rng() < 0.5) rect(c, horizon - h - 1, c + w, horizon - h - 1, PAL.mid2);  // roof
    }
    // dock with mooring posts
    rect(58, horizon - 2, 80, horizon - 1, PAL.deep);
    for (let c = 59; c < 80; c += 4) rect(c, horizon, c, horizon + 2, PAL.dark);
    rect(62, horizon - 4, 62, horizon - 3, PAL.deep);
    rect(76, horizon - 4, 76, horizon - 3, PAL.deep);

    // center island carrying the monument
    rect(islandCol - 34, horizon - 2, islandCol + 34, horizon - 1, PAL.deep);
    rect(islandCol - 29, horizon, islandCol + 29, horizon + 2, PAL.dark);
    rect(islandCol - 20, horizon + 3, islandCol + 20, horizon + 4, PAL.dark);
    rect(islandCol - 11, horizon + 5, islandCol + 11, horizon + 6, PAL.dark);
    MONUMENTS[current](islandCol, horizon - 3);

    // second low island with pines
    const isl2 = Math.round(cols * 0.84);
    rect(isl2 - 16, horizon - 1, isl2 + 16, horizon, PAL.deep);
    for (const c of [-12, -6, 2, 9]) pine(isl2 + c, horizon - 1, 5, PAL.dark);

    // right promontory: pines + lighthouse
    tri(cols - 4, horizon, 11, horizon - 13, PAL.dark);
    pine(cols - 18, horizon, 7, PAL.dark);
    pine(cols - 24, horizon, 5, PAL.dark);
    const lh = cols - 10;
    rect(lh - 2, horizon - 9, lh + 2, horizon - 1, PAL.deep);   // tower
    rect(lh - 2, horizon - 7, lh + 2, horizon - 7, PAL.mid2);   // bands
    rect(lh - 2, horizon - 4, lh + 2, horizon - 4, PAL.mid2);
    rect(lh - 1, horizon - 11, lh + 1, horizon - 10, PAL.sun);  // lamp room
    rect(lh - 2, horizon - 12, lh + 2, horizon - 12, PAL.deep); // gallery

    // anchored ship silhouette
    const shipC = Math.round(cols * 0.42);
    rect(shipC - 8, horizon + 6, shipC + 8, horizon + 7, PAL.dark);
    rect(shipC - 5, horizon + 5, shipC + 5, horizon + 5, PAL.dark);
    rect(shipC - 2, horizon + 2, shipC + 1, horizon + 4, PAL.dark);
    rect(shipC + 3, horizon + 3, shipC + 3, horizon + 4, PAL.dark);
    rect(shipC - 2, horizon + 1, shipC + 1, horizon + 1, PAL.mid2);  // lights

    G = ctx;
  }

  function layout() {
    const w = overlay.clientWidth, h = overlay.clientHeight;
    if (!w || !h) return false;
    const newCols = Math.ceil(w / CW), newRows = Math.ceil(h / CH);
    if (newCols === cols && newRows === rows && staticLayer) return true;
    cols = newCols; rows = newRows;
    horizon = Math.round(rows * 0.62);
    islandCol = Math.round(cols * 0.64);
    sunCol = Math.round(cols * 0.86);
    canvas.width = cols * CW;
    canvas.height = rows * CH;
    buildStatic();
    seedDynamic();
    return true;
  }

  function seedDynamic() {
    const rng = mulberry32(7 + cols * 3);

    shimmer = [];
    for (let r = horizon + 1; r < rows; r++) {
      const depth = (r - horizon) / (rows - horizon);
      const n = Math.round(cols * (0.55 - depth * 0.3) / 3);
      for (let i = 0; i < n; i++) {
        shimmer.push({
          c: Math.floor(rng() * cols),
          r,
          w: 2 + Math.floor(rng() * 6),
          color: rng() < 0.72 ? PAL.deep : (rng() < 0.6 ? PAL.blue6 : PAL.sky1),
          phase: rng() * Math.PI * 2,
          speed: 0.4 + rng() * 0.8,
        });
      }
    }

    glitter = [];
    for (let r = horizon + 1; r < rows; r++) {
      const n = r < horizon + 6 ? 3 : r < horizon + 14 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        const spread = 4 + Math.round((r - horizon) * 0.8);
        glitter.push({
          c: sunCol + Math.round((rng() * 2 - 1) * spread),
          r,
          w: 1 + Math.floor(rng() * 3),
          color: rng() < 0.5 ? PAL.sun : (rng() < 0.6 ? PAL.light : PAL.mid2),
          phase: rng() * Math.PI * 2,
          speed: 0.6 + rng() * 1.2,
        });
      }
    }

    reflect = [];
    const streaks = (cx, halfW, count) => {
      for (let i = 0; i < count; i++) {
        reflect.push({
          c: cx + Math.round((rng() * 2 - 1) * halfW * 0.8),
          r: horizon + 2 + i,
          w: 2 + Math.floor(rng() * 4),
          color: PAL.dark,
          alpha: Math.max(0.12, 0.5 - i * 0.05),
        });
      }
    };
    streaks(6, 10, 8);
    streaks(32, 14, 6);
    streaks(islandCol, 26, 9);
    streaks(Math.round(cols * 0.84), 14, 5);
    streaks(cols - 10, 12, 8);
    streaks(Math.round(cols * 0.42), 8, 4);

    // sailing boats: cruise across, wrap at the edges, bob on the swell
    boats = [];
    const lanes = [0.10, 0.22, 0.34, 0.44, 0.83, 0.90, 0.96, 0.16, 0.80];
    lanes.forEach((fx, i) => {
      boats.push({
        fx,
        r: horizon + 4 + Math.floor(rng() * Math.max(1, rows - horizon - 7)),
        speed: (1.2 + rng() * 1.6) * (i % 2 ? 1 : -1),   // cells per second
        phase: rng() * Math.PI * 2,
        size: rng() < 0.35 ? 1 : 2,
      });
    });

    clouds = [];
    for (const [fx, r, w] of [[0.06, 5, 9], [0.2, 12, 6], [0.55, 7, 8], [0.72, 3, 7], [0.45, 16, 5]]) {
      clouds.push({ fx, r, w, speed: 0.5 + rng() * 0.5 });
    }

    // birds crossing the sky, flapping
    birds = [];
    for (let i = 0; i < 3; i++) {
      birds.push({
        fx: rng(), r: 3 + Math.floor(rng() * 10),
        speed: (2 + rng() * 2) * (rng() < 0.5 ? 1 : -1),
        phase: rng() * Math.PI * 2,
      });
    }

    // buoys bobbing near the shores
    buoys = [];
    for (const [fx, r] of [[0.16, horizon + 3], [0.46, horizon + 2], [0.81, horizon + 4], [0.93, horizon + 3]]) {
      buoys.push({ fx, r, phase: rng() * Math.PI * 2 });
    }
  }

  // ----- dynamic drawing -----

  function drawBoat(b, t) {
    // continuous cruise + gentle swell bob
    const c = ((Math.round(b.fx * cols + t * b.speed) % cols) + cols) % cols;
    const bob = Math.round(Math.sin(t * 1.1 + b.phase) * 0.5 + Math.sin(t * 0.53 + b.phase * 2) * 0.3);
    const r = Math.min(rows - 2, b.r + bob);
    const s = b.size;                                  // hull half-width
    const dir = b.speed > 0 ? 1 : -1;

    // wake first (behind the hull), fading
    for (let k = 3; k < 4 + s * 3; k++) {
      rect(c - dir * (s + k), r + 1, c - dir * (s + k) + dir, r + 1, PAL.mid2, 0.45 - k * 0.05);
    }
    // hull with a raised bow
    rect(c - s, r, c + s, r, PAL.dark);
    rect(c + dir * (s + 1), r - 1, c + dir * (s + 1), r - 1, PAL.dark);
    rect(c - s, r + 1, c + s - dir, r + 1, PAL.deep, 0.9);   // waterline shade
    // mast + pennant
    const mastX = c + dir;
    rect(mastX, r - 3 - s * 2, mastX, r - 1, PAL.mid2);
    const flap = Math.round(Math.sin(t * 3 + b.phase)) * dir;
    rect(mastX, r - 3 - s * 2, mastX + dir + flap, r - 3 - s * 2, PAL.sun);
    // main sail (behind the mast) + jib (front)
    const sailH = s * 2 + 2;
    for (let i = 0; i < sailH; i++) {
      const y = r - 1 - i;
      const wMain = Math.max(1, Math.round((1 - i / sailH) * (s * 2 + 1)));
      if (dir > 0) rect(mastX - wMain, y, mastX - 1, y, PAL.light);
      else rect(mastX + 1, y, mastX + wMain, y, PAL.light);
      if (i < sailH - 2) {
        const wJib = Math.max(1, Math.round((1 - i / (sailH - 2)) * (s + 1)));
        if (dir > 0) rect(mastX + 1, y, mastX + 1 + wJib - 1, y, PAL.mid);
        else rect(mastX - wJib, y, mastX - 1, y, PAL.mid);
      }
    }
    // reflection
    rect(c - s, r + 3, c + s, r + 3, PAL.dark, 0.55);
    rect(mastX, r + 4, mastX, r + 4 + s, PAL.light, 0.22);
  }

  function drawBird(b, t) {
    const c = ((Math.round(b.fx * cols + t * b.speed) % cols) + cols) % cols;
    const bob = Math.round(Math.sin(t * 1.7 + b.phase) * 0.7);
    const flap = Math.round(Math.sin(t * 6 + b.phase));      // wing frame
    const dir = b.speed > 0 ? 1 : -1;
    rect(c, b.r + bob, c, b.r + bob, PAL.dark);              // body
    rect(c - dir, b.r + bob - flap, c - dir, b.r + bob - flap, PAL.dark);  // back wing
    rect(c + dir, b.r + bob - flap, c + dir, b.r + bob - flap, PAL.dark);  // front wing
  }

  function drawBuoy(buoy, t) {
    const c = Math.round(buoy.fx * cols);
    const bob = Math.round(Math.sin(t * 1.3 + buoy.phase) * 0.5);
    const r = buoy.r + bob;
    rect(c, r, c, r, PAL.sun, 0.9);
    rect(c - 1, r + 1, c + 1, r + 1, PAL.deep);
    rect(c - 1, r + 3, c + 1, r + 3, PAL.mid2, 0.3 + 0.2 * Math.sin(t * 2 + buoy.phase));
  }

  function frame(now) {
    if (!layout()) { raf = requestAnimationFrame(frame); return; }
    const t = now / 1000;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(staticLayer, 0, 0);

    for (const cl of clouds) {
      const c = Math.round(((cl.fx + t * cl.speed * 0.002) % 1) * cols);
      rect(c, cl.r, c + cl.w, cl.r, PAL.cloud, 0.6);
      rect(c + 2, cl.r - 1, c + cl.w - 1, cl.r - 1, PAL.cloud, 0.4);
    }
    for (const d of shimmer) {
      const a = 0.25 + 0.75 * Math.max(0, Math.sin(t * d.speed + d.phase));
      rect(d.c, d.r, d.c + d.w, d.r, d.color, a * 0.85);
    }
    for (const g2 of glitter) {
      const a = Math.max(0, Math.sin(t * g2.speed + g2.phase));
      if (a > 0.15) rect(g2.c, g2.r, g2.c + g2.w, g2.r, g2.color, a * 0.9);
    }
    for (const rf of reflect) rect(rf.c, rf.r, rf.c + rf.w, rf.r, rf.color, rf.alpha);

    for (const b of boats) drawBoat(b, t);
    for (const buoy of buoys) drawBuoy(buoy, t);
    for (const b of birds) drawBird(b, t);

    // lighthouse beam: sweeps across the sky, stepping through directions
    const lhC = cols - 10, lhR = horizon - 11;
    const sweep = Math.floor((t * 0.5) % 4);
    const beamLen = 8 + (sweep % 2) * 4;
    for (let k = 2; k < beamLen; k++) {
      const c = lhC - (sweep === 0 ? k : sweep === 3 ? -k : 0);
      const r = lhR - (sweep === 1 ? k : sweep === 2 ? -k : 0);
      rect(c, r, c, r, PAL.sun, 0.28 - k * 0.02);
      if (sweep === 0 || sweep === 3) rect(c, r + 1, c, r + 1, PAL.sun, 0.2 - k * 0.015);
      else rect(c + 1, r, c + 1, r, PAL.sun, 0.2 - k * 0.015);
    }
  }

  // ---------- loop + install ----------
  let raf = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tick(now) {
    frame(now);
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (raf) cancelAnimationFrame(raf);
    if (reduced) { frame(0); return; }   // one static frame
    raf = requestAnimationFrame(tick);
  }

  const harbor = {
    setCity(id) {
      current = id;
      if (staticLayer) buildStatic();    // layout() alone would skip the rebuild
    },
  };

  function install() {
    const hero = document.querySelector('.a-lake')?.parentElement ||
      document.querySelector('section.hero');
    if (hero && !hero.contains(overlay)) hero.appendChild(overlay);
  }

  install();
  start();
  window.addEventListener('resize', start);
  window.addEventListener('load', () => setTimeout(install, 200));
  for (const delay of [800, 1500, 2500, 4000]) setTimeout(install, delay);
  new MutationObserver(() => {
    const hero = document.querySelector('.a-lake')?.parentElement;
    if (hero && !hero.contains(overlay)) install();
  }).observe(document.body, { childList: true, subtree: true });
})();
