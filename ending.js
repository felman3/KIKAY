/* 07 — the last page opens on a bouquet of daisies drawn in letters.
   The stems grow, the buds open, a golden bow is tied, and a few petals drift.
   Growth follows the scroll (main.js calls EndBouquet.set); the shimmer and
   the drifting petals run on their own only while the last page is on screen. */
(function () {
  const cv = document.getElementById('lastBloom');
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const AR = .615;                                   // width / height, same shape as the slot beside the words
  const RAMP = " .,:;i1tfLCG08@";
  const FONT = 'ui-monospace,Menlo,Consolas,"Courier New",monospace';
  const glow = document.createElement('canvas'), gctx = glow.getContext('2d');

  const h1 = n => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (v, a, b) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);

  // the bouquet, in units of its own height: x from -.31 to .31, y from 0 (top) to 1 (bottom)
  const HEADS = [
    [-.165, .205, .068, .78, -.5], [-.05, .14, .066, .9, .2], [.075, .16, .068, .7, .6], [.19, .235, .064, .62, 1.1],
    [-.215, .335, .066, .6, -1.2], [-.095, .285, .072, .95, -.1], [.035, .3, .074, .85, .3], [.16, .36, .068, .72, .8],
    [-.15, .445, .066, .7, -.7], [-.015, .43, .072, .92, 0], [.115, .47, .064, .66, .5], [-.235, .47, .056, .58, -1.4],
  ].map((f, i) => ({ x: f[0], y: f[1], R: f[2] * 1.1, sq: f[3], rot: f[4], i, n: 13 + (i % 3), order: h1(i + 3) }));
  HEADS.sort((a, b) => a.y - b.y);                   // back to front
  const TIE = { x: 0, y: .665 };
  const STEMS = HEADS.map((f, k) => {
    const bx = (h1(f.i + 9) - .5) * .07, tx = (h1(f.i + 17) - .5) * .022;
    const p = [[bx, .975], [tx, TIE.y], [f.x, f.y]];
    const l1 = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), l2 = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]);
    return { p, l1, l2, f, delay: h1(f.i + 5) * .12 };
  });

  let W = 0, H = 0, dpr = 1, cw = 6, ch = 9, cols = 0, rows = 0;
  let mat, inten, rr, gg, bb, tw;                    // the cached picture, one entry per character cell
  let state = { stem: 0, open: 0, bow: 0 }, dirty = true, visible = false, petals = [], last = 0, raf = 0;

  function size(vw, vh) {
    H = Math.round(Math.min(vh * .8, 760, vw * .9 / AR));
    W = Math.round(H * AR);
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.style.marginLeft = -W / 2 + 'px'; cv.style.marginTop = -H / 2 + 'px';
    ch = clamp(H / 150, 4, 6.5);
    ctx.font = `${ch}px ${FONT}`;
    cw = ctx.measureText('M').width || ch * .6;
    cols = Math.floor(W / cw); rows = Math.floor(H / ch);
    const n = cols * rows;
    mat = new Uint8Array(n); inten = new Float32Array(n); rr = new Float32Array(n); gg = new Float32Array(n); bb = new Float32Array(n);
    tw = new Float32Array(n); for (let i = 0; i < n; i++) tw[i] = h1(i) * 6.283;
    glow.width = Math.max(1, Math.round(W / 6)); glow.height = Math.max(1, Math.round(H / 6));
    dirty = true; draw(performance.now());
    return { W, H };
  }

  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
    const t = clamp(((px - ax) * dx + (py - ay) * dy) / l);
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
  }

  // build the picture for the current growth; only when the scroll has moved it
  function build() {
    const { stem, open, bow } = state;
    const sx = cw / H, sy = ch / H, x0 = -(cols * cw) / H / 2;
    const bl = ease(seg(bow, 0, .7)), bt = ease(seg(bow, .3, 1));
    // per-stem growth, per-flower opening
    STEMS.forEach(s => { s.g = clamp((stem - s.delay) / (1 - .12)); });
    HEADS.forEach(f => { f.o = ease(clamp(open * 1.5 - f.order * .5)); });
    let k = 0;
    for (let r = 0; r < rows; r++) {
      const y = (r + .5) * sy;
      for (let c = 0; c < cols; c++, k++) {
        const x = x0 + (c + .5) * sx;
        let m = 0, I = 0, R = 0, G = 0, B = 0;
        // stems
        for (const s of STEMS) {
          if (s.g <= 0) continue;
          const L = s.g * (s.l1 + s.l2), p = s.p;
          let d, ex, ey;
          if (L <= s.l1) { const t = L / s.l1; ex = p[0][0] + (p[1][0] - p[0][0]) * t; ey = p[0][1] + (p[1][1] - p[0][1]) * t; d = segDist(x, y, p[0][0], p[0][1], ex, ey); }
          else { const t = (L - s.l1) / s.l2; ex = p[1][0] + (p[2][0] - p[1][0]) * t; ey = p[1][1] + (p[2][1] - p[1][1]) * t; d = Math.min(segDist(x, y, p[0][0], p[0][1], p[1][0], p[1][1]), segDist(x, y, p[1][0], p[1][1], ex, ey)); }
          if (d < .0045) {
            const q = 1 - d / .0045;
            m = 1; I = .4 + .38 * q;
            if (y > .955) { R = 196; G = 132; B = 64; }                 // the cut ends
            else { R = 70 + 60 * q; G = 128 + 50 * q; B = 62 + 20 * q; }
          }
          // a bud of light travels up the stem while it grows
          if (s.g < 1 && Math.hypot(x - ex, y - ey) < .011) { m = 4; I = .95; R = 255; G = 206; B = 120; }
        }
        // the bow, around the stems
        if (bow > 0) {
          if (Math.abs(y - TIE.y) < .011 && Math.abs(x) < .042 * Math.min(1, bow * 3)) { m = 3; I = .62; R = 226; G = 160; B = 104; }
          for (const s of [-1, 1]) {
            if (bt > 0) {
              const tx = s * (s < 0 ? .088 : .072), ty = TIE.y + (s < 0 ? .19 : .215) * bt;
              const d = segDist(x, y, 0, TIE.y, tx, ty), w = .014;
              if (d < w && y > TIE.y) { m = 3; I = .5 + .38 * (1 - d / w); R = 224; G = 156; B = 98; }
            }
            if (bl > 0) {
              const cx = s * .074 * bl, cy = TIE.y - .02 * bl, rx = .07 * bl, ry = .04 * bl, a = s * .3;
              const dx = x - cx, dy = y - cy, lx = dx * Math.cos(a) + dy * Math.sin(a), ly = -dx * Math.sin(a) + dy * Math.cos(a);
              const q = Math.hypot(lx / rx, ly / ry);
              if (q < 1 && q > .44) {
                m = 3; I = .5 + .42 * (ly < 0 ? 1 - q * .6 : .55 - (q - .44) * .3);
                R = 236; G = 172; B = 112;
                if (q < .56) { I *= .7; R = 176; G = 112; B = 70; }     // the fold inside the loop
              }
            }
          }
          if (bl > 0 && Math.hypot(x / .021, (y - TIE.y) / .018) < bl) { m = 3; I = .72; R = 214; G = 146; B = 92; }
        }
        // the daisies, back to front
        for (const f of HEADS) {
          const dx = x - f.x, dy = y - f.y;
          if (dx * dx + dy * dy > f.R * f.R * 1.2) continue;
          const st = STEMS.find(s => s.f === f);
          if (st.g < 1) continue;
          const cr = Math.cos(-f.rot), sr = Math.sin(-f.rot);
          const lx = dx * cr - dy * sr, ly = (dx * sr + dy * cr) / f.sq;
          const rad = Math.hypot(lx, ly), th = Math.atan2(ly, lx);
          const o = f.o, Rc = f.R * (.17 + .1 * o);
          if (rad < Rc) {
            const t = rad / Rc, spk = h1(k * 1.7 + f.i);
            m = 5; I = .72 + .25 * (1 - t) - (spk > .7 ? .25 : 0);
            R = 252 - 30 * t; G = 196 - 70 * t - (spk > .7 ? 50 : 0); B = 40 - 20 * t;
            if (o < .05) { R = 255; G = 204; B = 112; I = .9; }          // still a bud: a ball of light
            continue;
          }
          if (o <= 0) continue;
          const step = 6.2832 / f.n, a = th - f.i * .7, kk = Math.round(a / step), d = a - kk * step;
          const L = f.R * o * (.86 + .14 * h1(kk + f.i * 31)), t = rad / L;
          if (t >= 1) continue;
          const wmax = f.R * .13 * Math.min(1, o * 1.4);
          const w = wmax * (t < .8 ? Math.sqrt(Math.max(0, (t - .12) / .68)) : Math.sqrt(Math.max(0, 1 - ((t - .8) / .2) ** 2)));
          const lat = Math.abs(rad * Math.sin(d));
          if (lat < w) {
            const face = Math.sin(th) * (1 - f.sq);                       // petals tipped away from us sit in shadow
            m = 2; I = clamp(.42 + .55 * t - .55 * (lat / w) ** 1.5 - .45 * Math.max(0, face) + .1 * (h1(kk + f.i) - .5));
            const sh = 1 - I;                                              // shade toward cool grey
            R = 248 - 100 * sh; G = 244 - 86 * sh; B = 234 - 56 * sh;
          }
        }
        mat[k] = m; inten[k] = I; rr[k] = R; gg[k] = G; bb[k] = B;
      }
    }
    dirty = false;
  }

  function draw(now) {
    if (!W || !cols) return;
    if (dirty) build();
    const t = reduce ? 0 : now / 1000;
    const buckets = new Map();
    const put = (k, ch2, x, y) => { let b = buckets.get(k); if (!b) buckets.set(k, b = []); b.push(ch2, x, y); };
    const n = cols * rows;
    for (let k = 0; k < n; k++) {
      if (!mat[k]) continue;
      // a slow shimmer, as if the letters were breathing
      const I = clamp(inten[k] + (reduce ? 0 : .07 * Math.sin(t * 1.6 + tw[k])));
      const ci = Math.max(1, Math.round(I * (RAMP.length - 1)));
      const lv = .45 + .55 * I, q = v => Math.min(255, Math.round(v * lv / 8) * 8);
      put((q(rr[k]) << 16) | (q(gg[k]) << 8) | q(bb[k]), RAMP[ci], (k % cols) * cw, Math.floor(k / cols) * ch);
    }
    // loose petals
    for (const p of petals) {
      const c = Math.round(p.x * H / cw + cols / 2), r = Math.round(p.y * H / ch);
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      put(0xd8d6cc, Math.sin(p.ph + t * 3) > 0 ? "'" : '`', c * cw, r * ch);
    }
    const ox = (W - cols * cw) / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.font = `${ch}px ${FONT}`; ctx.textBaseline = 'top';
    for (const [key, arr] of buckets) {
      ctx.fillStyle = '#' + key.toString(16).padStart(6, '0');
      for (let i = 0; i < arr.length; i += 3) ctx.fillText(arr[i], ox + arr[i + 1], arr[i + 2]);
    }
    // a soft glow: the picture, shrunk and laid back over itself
    gctx.clearRect(0, 0, glow.width, glow.height);
    gctx.drawImage(cv, 0, 0, glow.width, glow.height);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .3; ctx.imageSmoothingEnabled = true;
    ctx.drawImage(glow, 0, 0, cv.width, cv.height);
    ctx.restore();
  }

  function loop(now) {
    raf = 0;
    if (!visible || reduce) return;
    const dt = Math.min(.1, (now - (last || now)) / 1000);
    if (now - last >= 33 || dirty) {                                    // about 30 frames a second is plenty for letters
      last = now;
      // once the flowers are open, a petal lets go now and then
      if (state.open > .8 && petals.length < 7 && Math.random() < dt * 1.2) {
        const f = HEADS[Math.floor(Math.random() * HEADS.length)];
        petals.push({ x: f.x + (Math.random() - .5) * f.R, y: f.y, vx: (Math.random() - .5) * .02, vy: .018 + Math.random() * .02, ph: Math.random() * 6 });
      }
      petals.forEach(p => { p.y += p.vy * dt * 2; p.x += (p.vx + Math.sin(now / 900 + p.ph) * .02) * dt * 2; });
      petals = petals.filter(p => p.y < 1.02);
      draw(now);
    }
    raf = requestAnimationFrame(loop);
  }

  function set(s) {
    if (s.stem === state.stem && s.open === state.open && s.bow === state.bow) return;
    state = s; dirty = true;
    if (reduce || !visible) draw(performance.now());
  }

  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (visible && !raf && !reduce) raf = requestAnimationFrame(loop);
  }).observe(document.getElementById('final'));

  window.EndBouquet = { size, set };
})();
