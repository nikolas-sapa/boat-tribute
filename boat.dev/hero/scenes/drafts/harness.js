// Monument test harness: renders window.MONUMENT from drafts/<city>.js
(function () {
  const CW = 6, CH = 12;
  const PAL = {
    sky0: '#263fa9', sky1: '#2c47b5', sky2: '#3a55c3',
    sun: '#fbf1de', halo: '#e0e3f2', light: '#f1f3f9', mid: '#c2c9e6',
    mid2: '#929fd3', blue5: '#6b7cc4', blue6: '#495eb7',
    water: '#1e3180', deep: '#162358', dark: '#0f1634', cloud: '#3d51bb',
  };
  window.PAL = PAL;

  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');

  window.rect = function (c0, r0, c1, r1, color, alpha) {
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    const cc0 = Math.round(c0), cc1 = Math.round(c1);
    const rr0 = Math.round(r0), rr1 = Math.round(r1);
    ctx.fillRect(cc0 * CW, rr0 * CH, (cc1 - cc0 + 1) * CW, (rr1 - rr0 + 1) * CH);
    if (alpha !== undefined) ctx.globalAlpha = 1;
  };
  window.tri = function (cx, baseRow, halfW, topRow, color) {
    for (let i = 0; i <= baseRow - topRow; i++) {
      const hw = Math.round(halfW * (1 - i / (baseRow - topRow)));
      rect(cx - hw, baseRow - i, cx + hw, baseRow - i, color);
    }
  };
  window.shadedTri = function (cx, baseRow, halfW, topRow, lit, shade) {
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
  };

  const city = new URLSearchParams(location.search).get('city') || 'athens';
  const script = document.createElement('script');
  script.src = city + '.js';
  script.onerror = () => {
    ctx.fillStyle = '#263fa9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f1f3f9';
    ctx.font = '24px monospace';
    ctx.fillText('missing drafts/' + city + '.js', 40, 60);
    window.HARNESS_READY = true;
  };
  script.onload = () => { window.HARNESS_READY = true; };
  document.head.appendChild(script);

  window.drawMonument = function () {
    const cols = canvas.width / CW, rows = canvas.height / CH;
    const horizon = Math.round(rows * 0.72);
    const cx = Math.round(cols * 0.5);
    // sky + water backdrop
    ctx.fillStyle = PAL.sky0; ctx.fillRect(0, 0, canvas.width, horizon * CH);
    ctx.fillStyle = PAL.water; ctx.fillRect(0, horizon * CH, canvas.width, canvas.height - horizon * CH);
    ctx.fillStyle = PAL.mid2; ctx.fillRect(0, horizon * CH, canvas.width, CH);
    // platform
    rect(cx - 34, horizon - 2, cx + 34, horizon - 1, PAL.deep);
    rect(cx - 29, horizon, cx + 29, horizon + 2, PAL.dark);
    if (typeof window.MONUMENT === 'function') {
      window.MONUMENT(cx, horizon - 3);
      return true;
    }
    return false;
  };
})();
