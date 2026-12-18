/* The garden: seven hand-drawn flowers, each holding one note.
   Each species is drawn the way it actually grows: rose with serrated
   compound leaves and a side bud, tulip with broad strap leaves from the
   base, daisy with a basal rosette and a bare stalk, lily with narrow
   leaves up the stem, sampaguita with opposite oval leaves, cosmos with
   thread-fine foliage, baby's breath as an airy branching cloud.
   Ink lines draw themselves, then the watercolour washes in. One rAF
   loop runs only while the garden is on screen. */
(function () {
  const G = window.CONTENT.garden;
  const TAU = Math.PI * 2;
  const r1 = n => Math.round(n * 10) / 10;
  const P = (r, a) => r1(r * Math.cos(a)) + ' ' + r1(r * Math.sin(a));
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rng = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

  /* ---------- petal and leaf shapes ---------- */
  const petal = (a, len, w, k = .55) =>
    `M0 0C${P(len * .5, a - w)} ${P(len, a - w * k)} ${P(len, a)}C${P(len, a + w * k)} ${P(len * .5, a + w)} 0 0Z`;
  const sharpPetal = (a, len, w) =>
    `M0 0C${P(len * .45, a - w)} ${P(len * .85, a - w * .35)} ${P(len, a)}C${P(len * .85, a + w * .35)} ${P(len * .45, a + w)} 0 0Z`;
  const notchPetal = (a, len, w) =>
    `M0 0C${P(len * .5, a - w)} ${P(len * 1.02, a - w * .75)} ${P(len, a - w * .38)}L${P(len * .9, a - .07)}L${P(len * 1.01, a)}L${P(len * .9, a + .07)}L${P(len, a + w * .38)}C${P(len * 1.02, a + w * .75)} ${P(len * .5, a + w)} 0 0Z`;
  // leaf along +x; curve bends the tip toward -y
  const lance = (L, w, c = 0) =>
    `M0 0C${r1(L * .3)} ${r1(-w - c * L * .2)} ${r1(L * .7)} ${r1(-w - c * L * .6)} ${r1(L)} ${r1(-c * L)}C${r1(L * .7)} ${r1(w * .8 - c * L * .6)} ${r1(L * .3)} ${r1(w * .8 - c * L * .2)} 0 0Z`;
  const spoon = (L, w) =>
    `M0 0C${r1(L * .5)} ${r1(-w * .2)} ${r1(L * .55)} ${r1(-w)} ${r1(L * .85)} ${r1(-w)}C${r1(L * 1.04)} ${r1(-w)} ${r1(L * 1.04)} ${r1(w)} ${r1(L * .85)} ${r1(w)}C${r1(L * .55)} ${r1(w)} ${r1(L * .5)} ${r1(w * .2)} 0 0Z`;
  function serrated(L, w) {
    const n = 12, up = [], lo = [];
    for (let i = 1; i < n; i++) {
      const t = i / n, hw = w * Math.sin(Math.PI * Math.pow(t, .8)) * (i % 2 ? 1 : .8);
      up.push(`${r1(L * t)} ${r1(-hw)}`); lo.unshift(`${r1(L * t)} ${r1(hw * .9)}`);
    }
    return `M0 0L${up.join('L')}L${r1(L)} 0L${lo.join('L')}Z`;
  }
  const LEAF_FILL = 'url(#gLeaf)', INK = '#3b2a22';
  const leafG = (x, y, ang, d, extra = '') =>
    `<g class="leaf" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)})"><g class="leaf-s"><path d="${d}" fill="${LEAF_FILL}" opacity=".88"/><path d="${d}${extra}" fill="none" stroke="${INK}" stroke-width="1" vector-effect="non-scaling-stroke"/></g></g>`;

  /* ---------- heads: [fills, inks], local units, radius ~50 ---------- */
  const DRAW = {
    rose() {
      // a cupped rose seen from slightly above: swirl of petals inside a cup
      const cup = 'M-44 -4C-48 -30 -26 -50 0 -48C26 -50 48 -30 44 -4C40 22 22 36 0 37C-22 36 -40 22 -44 -4Z';
      let sw = '';
      for (let i = 0; i < 9; i++) {
        const r = 5 + i * 4.3, a0 = i * 2.15 - 1, a1 = a0 + 2.3, am = (a0 + a1) / 2;
        sw += `M${P(r, a0)}Q${P(r * 1.28, am)} ${P(r, a1)}`;
      }
      const lip = 'M-41 8C-28 24 -10 29 2 27C17 25 31 17 41 3';
      const sep = 'M-4 35C-14 44 -26 47 -34 42C-24 38 -13 36 -4 35ZM4 35C14 44 26 47 34 42C24 38 13 36 4 35Z';
      return [
        `<path d="${sep}" fill="#8f9d80"/><path d="${cup}" fill="url(#gRose)"/><circle cy="-8" r="22" fill="#7a2737" opacity=".55"/>`,
        `<path d="${sep}"/><path d="${cup}"/><g transform="translate(0 -8)"><path d="${sw}"/></g><path d="${lip}"/>`,
        -36
      ];
    },
    tulip() {
      const back = 'M-20 -40C-16 -58 -6 -68 2 -70C12 -64 18 -54 20 -40';
      const cup = 'M-25 -6C-31 -36 -17 -62 0 -66C17 -62 31 -36 25 -6C14 7 -14 7 -25 -6Z';
      const front = 'M-25 -6C-20 -30 -10 -52 4 -63C16 -48 20 -26 14 2';
      return [
        `<path d="${back}Z" fill="#c98a90" opacity=".8"/><path d="${cup}" fill="url(#gTulip)"/><path d="${front}C2 6 -16 6 -25 -6Z" fill="#e7b3ae" opacity=".7"/>`,
        `<path d="${back}"/><path d="${cup}"/><path d="${front}"/><path d="M4 -63C0 -40 -2 -18 0 3" opacity=".5"/>`,
        0
      ];
    },
    daisy() {
      const p = [];
      for (let i = 0; i < 22; i++) p.push(petal(i * TAU / 22 + .05, 44 + (i % 3) * 2, .13, .7));
      let dots = '';
      for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 2 + (i % 5) * 2; dots += `<circle cx="${r1(r * Math.cos(a))}" cy="${r1(r * Math.sin(a))}" r=".9"/>`; }
      return [
        `<g transform="scale(1 .78)"><path d="${p.join('')}" fill="url(#gDaisy)"/><circle r="12" fill="#d4a24c"/></g>`,
        `<g transform="scale(1 .78)"><path d="${p.join('')}"/><circle r="12"/>${dots}</g>`,
        0
      ];
    },
    lily() {
      const p = [];
      let stripes = '', stam = '', anth = '', spots = '';
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 - Math.PI / 2 + .12;
        p.push(sharpPetal(a, 62 - (i % 2) * 6, .3));
        stripes += `M${P(9, a)}L${P(44, a)}`;
        for (let k = 0; k < 4; k++) { const rr = 14 + k * 6, aa = a + (k % 2 ? .1 : -.1); spots += `<circle cx="${r1(rr * Math.cos(aa))}" cy="${r1(rr * Math.sin(aa))}" r="1.3"/>`; }
        const b = a + TAU / 12, ex = 36 * Math.cos(b), ey = 36 * Math.sin(b);
        stam += `M0 0Q${P(20, b + .15)} ${r1(ex)} ${r1(ey)}`;
        anth += `<ellipse cx="${r1(ex)}" cy="${r1(ey)}" rx="4.4" ry="1.9" transform="rotate(${r1(b * 180 / Math.PI)} ${r1(ex)} ${r1(ey)})"/>`;
      }
      return [
        `<g transform="scale(1 .9)"><path d="${p.join('')}" fill="url(#gLily)"/><g fill="#8a2f45" opacity=".7">${spots}</g></g>`,
        `<g transform="scale(1 .9)"><path d="${p.join('')}"/><path d="${stripes}" stroke="#a0485b"/><path d="${stam}" stroke="#7d6a4e"/>${anth}</g>`,
        0
      ];
    },
    sampaguita() {
      const at = [[0, 0, 1], [-22, 12, .85], [20, 16, .8]];
      let f = '', k = '';
      at.forEach(([x, y, s]) => {
        const p = [];
        for (let i = 0; i < 9; i++) p.push(petal(i * TAU / 9 + .2, 16, .33));
        const d = p.join('');
        f += `<g transform="translate(${x} ${y}) scale(${s})"><path d="${d}" fill="#fdfaf2"/><circle r="3" fill="#e9d79c"/></g>`;
        k += `<g transform="translate(${x} ${y}) scale(${s})"><path d="${d}"/><circle r="3"/></g>`;
      });
      const buds = '<ellipse cx="-5" cy="-21" rx="3.8" ry="7.5" transform="rotate(-14 -5 -21)"/><ellipse cx="13" cy="-17" rx="3.3" ry="6.5" transform="rotate(20 13 -17)"/><ellipse cx="31" cy="0" rx="2.8" ry="5.5" transform="rotate(52 31 0)"/>';
      return [
        f + `<g fill="#f3ead2">${buds}</g>`,
        k + buds + '<path d="M-3 -14L0 -2M11 -11L6 4M27 4L21 11"/>',
        0
      ];
    },
    cosmos() {
      const p = [];
      let veins = '';
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + .2;
        p.push(notchPetal(a, 46, .34));
        veins += `M${P(12, a)}L${P(38, a)}M${P(14, a - .12)}L${P(34, a - .16)}M${P(14, a + .12)}L${P(34, a + .16)}`;
      }
      let disc = '';
      for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 1.5 + (i % 4) * 1.8; disc += `<circle cx="${r1(r * Math.cos(a))}" cy="${r1(r * Math.sin(a))}" r=".8"/>`; }
      return [
        `<path d="${p.join('')}" fill="url(#gCosmos)"/><circle r="9.5" fill="#d4a24c"/>`,
        `<path d="${p.join('')}"/><path d="${veins}" stroke="#b0566a" opacity=".55"/><circle r="9.5"/>${disc}`,
        0
      ];
    },
    breath() {
      // a loose dome of tiny five-petalled florets on hair-thin branches
      const R = rng(11);
      let br = '', dots = '';
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI * (.12 + .76 * i / 7) + (R() - .5) * .12, L = 28 + R() * 20;
        const ex = L * Math.cos(a), ey = L * Math.sin(a);
        br += `M0 6Q${r1(ex * .4)} ${r1(ey * .5)} ${r1(ex)} ${r1(ey)}`;
        for (let j = 0; j < 4; j++) {
          const b = a + (j - 1.5) * .42 + (R() - .5) * .2, l2 = 7 + R() * 11;
          const fx = ex + l2 * Math.cos(b), fy = ey + l2 * Math.sin(b);
          br += `M${r1(ex)} ${r1(ey)}L${r1(fx)} ${r1(fy)}`;
          dots += `<circle cx="${r1(fx)}" cy="${r1(fy)}" r="${r1(1.6 + R() * 1)}"/>`;
        }
        dots += `<circle cx="${r1(ex)}" cy="${r1(ey)}" r="${r1(1.5 + R() * .8)}"/>`;
      }
      return [
        '',
        `<path d="${br}" stroke="#7d8a6e" stroke-width=".9"/><g fill="#fdfbf5" stroke="#6b5547" stroke-width=".8">${dots}</g>`,
        0
      ];
    }
  };

  /* ---------- leaves, the way each species grows ---------- */
  function bez(c, t) {
    const [p0, p1, p2, p3] = c, u = 1 - t;
    return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
            u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
  }
  function stemAng(c, t) { const a = bez(c, t), b = bez(c, Math.min(1, t + .02)); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; }
  const FOLIAGE = {
    rose(c, h) {
      let s = '', thorns = '';
      [[.3, 1], [.55, -1]].forEach(([t, sd]) => {
        const [x, y] = bez(c, t), a = stemAng(c, t) + sd * 58, L = 58;
        // compound leaf: rachis, two pairs of leaflets, one terminal
        s += `<g class="leaf" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(a)})"><g class="leaf-s">
          <path d="M0 0L${L} 0" stroke="${INK}" stroke-width="1" vector-effect="non-scaling-stroke" fill="none"/>
          ${[[.38, -1], [.38, 1], [.7, -1], [.7, 1]].map(([u, side]) => `<g transform="translate(${r1(L * u)} 0) rotate(${side * 52})"><path d="${serrated(20, 7)}" fill="${LEAF_FILL}" opacity=".9"/><path d="${serrated(20, 7)}" fill="none" stroke="${INK}" stroke-width="1" vector-effect="non-scaling-stroke"/></g>`).join('')}
          <g transform="translate(${L} 0)"><path d="${serrated(24, 8)}" fill="${LEAF_FILL}" opacity=".9"/><path d="${serrated(24, 8)}" fill="none" stroke="${INK}" stroke-width="1" vector-effect="non-scaling-stroke"/></g>
        </g></g>`;
      });
      for (let i = 0; i < 6; i++) {
        const t = .12 + i * .12, [x, y] = bez(c, t), a = (stemAng(c, t) + (i % 2 ? 70 : -70)) * Math.PI / 180;
        thorns += `M${r1(x)} ${r1(y)}l${r1(7 * Math.cos(a))} ${r1(7 * Math.sin(a))}`;
      }
      return s + `<path d="${thorns}" stroke="#5f6e52" stroke-width="1.2" fill="none"/>`;
    },
    tulip(c, h) {
      const L = Math.min(260, h * .55);
      return leafG(-2, 0, -112, lance(L, L * .12, -.08), `M0 0L${r1(L * .92)} ${r1(L * .06)}`) +
             leafG(2, -4, -70, lance(L * .88, L * .11, .1), `M0 0L${r1(L * .85)} ${r1(-L * .07)}`);
    },
    daisy() {
      return [[-176, 56], [-156, 50], [-132, 38], [-48, 40], [-24, 52], [-4, 58]]
        .map(([a, L]) => leafG(0, -2, a, spoon(L, L * .19), `M0 0L${r1(L * .8)} 0`)).join('');
    },
    lily(c) {
      let s = '';
      for (let i = 0; i < 9; i++) {
        const t = .12 + i * .07, [x, y] = bez(c, t), sd = i % 2 ? 1 : -1;
        s += leafG(x, y, stemAng(c, t) + sd * 36, lance(46 - i * 2.5, 5.5, sd * -.04));
      }
      return s;
    },
    sampaguita(c) {
      let s = '';
      [.25, .5, .72].forEach((t, i) => {
        const [x, y] = bez(c, t), a = stemAng(c, t), L = 34 - i * 4;
        s += leafG(x, y, a + 66, lance(L, L * .36, .05), `M0 0L${r1(L * .9)} 0`) + leafG(x, y, a - 66, lance(L, L * .36, -.05), `M0 0L${r1(L * .9)} 0`);
      });
      return s;
    },
    cosmos(c) {
      let s = '';
      [[.3, 1], [.5, -1], [.68, 1]].forEach(([t, sd], k) => {
        const [x, y] = bez(c, t), a = stemAng(c, t) + sd * 48, L = 46 - k * 6;
        let d = `M0 0Q${r1(L * .5)} ${r1(-sd * 3)} ${L} 0`;
        for (let i = 1; i < 6; i++) {
          const u = i / 6 * L, l = 14 * (1 - i / 7);
          d += `M${r1(u)} 0q${r1(l * .4)} ${-l * .6} ${r1(l)} ${r1(-l)}M${r1(u)} 0q${r1(l * .4)} ${l * .6} ${r1(l)} ${r1(l)}`;
        }
        s += `<g class="leaf" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(a)})"><g class="leaf-s"><path d="${d}" fill="none" stroke="#6f7f60" stroke-width="1.1" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g></g>`;
      });
      return s;
    },
    breath(c) {
      let s = '';
      [.2, .38, .55].forEach((t, i) => {
        const [x, y] = bez(c, t), a = stemAng(c, t);
        s += leafG(x, y, a + 55, lance(22 - i * 3, 2.6)) + leafG(x, y, a - 55, lance(22 - i * 3, 2.6));
      });
      // a side branch with its own small cloud
      const [x, y] = bez(c, .62), a = stemAng(c, .62) + 40;
      s += `<g class="leaf" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(a)})"><g class="leaf-s"><path d="M0 0Q20 -4 40 -2" stroke="#5f6e52" stroke-width="1.2" fill="none"/>${[[40, -2], [46, -9], [47, 4], [36, -10], [52, -2]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.6" fill="#fdfbf5" stroke="${INK}" stroke-width=".9" vector-effect="non-scaling-stroke"/>`).join('')}</g></g>`;
      return s;
    }
  };

  /* ---------- layouts ---------- */
  const LAYOUT = {
    wide: { w: 1200, h: 830, ground: 800, font: 26,
      f: {
        sampaguita: { bx: 150, dx: -30, h: 215, s: 1.5, bend: 18, side: -1 },
        lily:       { bx: 285, dx: -46, h: 370, s: 1.55, bend: -30, side: -1 },
        tulip:      { bx: 430, dx: 8,   h: 470, s: 1.45, bend: 22, side: -1 },
        rose:       { bx: 610, dx: -6,  h: 600, s: 1.55, bend: -20, side: 1 },
        cosmos:     { bx: 775, dx: 52,  h: 440, s: 1.4, bend: 30, side: 1 },
        daisy:      { bx: 920, dx: 34,  h: 250, s: 1.25, bend: -22, side: 1 },
        breath:     { bx: 1065, dx: 20, h: 380, s: 1.45, bend: -18, side: 1 } } },
    narrow: { w: 600, h: 1100, ground: 1070, font: 34,
      f: {
        rose:       { bx: 300, dx: -8,  h: 780, s: 1.45, bend: -22, side: 1 },
        lily:       { bx: 160, dx: -52, h: 610, s: 1.3, bend: -25, side: -1 },
        cosmos:     { bx: 430, dx: 78,  h: 590, s: 1.25, bend: 30, side: 1 },
        tulip:      { bx: 245, dx: -42, h: 420, s: 1.3, bend: 20, side: -1 },
        daisy:      { bx: 400, dx: 40,  h: 285, s: 1.15, bend: -20, side: 1 },
        sampaguita: { bx: 90,  dx: -18, h: 250, s: 1.35, bend: 16, side: 1 },
        breath:     { bx: 530, dx: 8,   h: 400, s: 1.3, bend: -15, side: -1 } } }
  };
  const ORDER = ['rose', 'tulip', 'daisy', 'lily', 'sampaguita', 'cosmos', 'breath'];   // note numbers (content order)
  const BLOOM = ['rose', 'lily', 'tulip', 'cosmos', 'daisy', 'sampaguita', 'breath'];  // the order they open in

  const bed = document.getElementById('gardenBed');
  let svg, plants = [], grasses = [], mode = '', startT = null, visible = false, raf = 0, wind = 0, windT = 0, lastX = null;

  const DEFS = `<defs>
    <radialGradient id="gRose" cy=".42"><stop offset="0" stop-color="#6e2633"/><stop offset=".5" stop-color="#a84a5f"/><stop offset="1" stop-color="#d79a9b"/></radialGradient>
    <linearGradient id="gTulip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efc8c0"/><stop offset="1" stop-color="#b06a74"/></linearGradient>
    <radialGradient id="gLily"><stop offset="0" stop-color="#dc96a0"/><stop offset=".45" stop-color="#f2d2cb"/><stop offset="1" stop-color="#fcf3ec"/></radialGradient>
    <radialGradient id="gCosmos"><stop offset="0" stop-color="#b25b6c"/><stop offset=".4" stop-color="#dfa6ad"/><stop offset="1" stop-color="#f5ddd9"/></radialGradient>
    <radialGradient id="gDaisy"><stop offset=".55" stop-color="#fdfaf3"/><stop offset="1" stop-color="#ecbcc0"/></radialGradient>
    <linearGradient id="gLeaf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7c8c6c"/><stop offset="1" stop-color="#b9c4a6"/></linearGradient>
  </defs>`;

  function headSVG(id, scale = 1) {
    const [fills, inks, ay] = DRAW[id]();
    return `<g transform="scale(${scale}) translate(0 ${ay})"><g transform="translate(2.4 -1.8)">${fills}</g><g fill="none" stroke="${INK}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">${inks}</g></g>`;
  }

  function build() {
    const m = innerWidth <= 700 ? 'narrow' : 'wide';
    if (m === mode && svg) return;
    mode = m;
    const L = LAYOUT[m];
    const gr = rng(7);
    let grass = '';
    for (let i = 0; i < (m === 'wide' ? 52 : 34); i++) {
      const x = L.w * (.04 + .92 * gr()), h = 22 + gr() * 64, lean = (gr() - .5) * 30;
      grass += `<path class="grass" data-x="${r1(x)}" d="M${r1(x)} ${L.ground}Q${r1(x + lean * .3)} ${r1(L.ground - h * .6)} ${r1(x + lean)} ${r1(L.ground - h)}"/>`;
    }
    const ground = `<path d="M${L.w * .03} ${L.ground}C${L.w * .3} ${L.ground - 6} ${L.w * .6} ${L.ground + 5} ${L.w * .97} ${L.ground - 2}" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width="1"/>`;
    let body = '', labels = '', shadows = '';
    plants = [];
    BLOOM.forEach((id, bi) => {
      const c = L.f[id], idx = ORDER.indexOf(id), data = G.flowers[idx];
      const hx = c.dx, hy = -c.h;
      const curve = [[0, 0], [c.dx * .05 + c.bend, hy * .35], [c.dx * .85 - c.bend * .4, hy * .72], [hx, hy]];
      const stem = `M0 0C${r1(curve[1][0])} ${r1(curve[1][1])} ${r1(curve[2][0])} ${r1(curve[2][1])} ${hx} ${hy}`;
      let extra = '';
      if (id === 'rose') { // a closed bud on a short side shoot
        const [x, y] = bez(curve, .72), a = stemAng(curve, .72) + 34;
        extra = `<g class="leaf" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(a)})"><g class="leaf-s"><path d="M0 0Q22 -2 40 -1" fill="none" stroke="#5f6e52" stroke-width="1.3"/><g transform="translate(46 -1) rotate(90)"><path d="M0 -12C7 -8 8 2 0 8C-8 2 -7 -8 0 -12Z" fill="#a84a5f"/><path d="M0 -12C7 -8 8 2 0 8C-8 2 -7 -8 0 -12ZM-6 4C-3 0 3 0 6 4M0 8L0 14" fill="none" stroke="${INK}" stroke-width="1" vector-effect="non-scaling-stroke"/></g></g></g>`;
      }
      const [fills, inks, ay] = DRAW[id]();
      const R = 50 * c.s;
      body += `<g transform="translate(${c.bx} ${L.ground})"><g class="sway">
        <path class="stem" d="${stem}" fill="none" stroke="#5f6e52" stroke-width="1.6" stroke-linecap="round"/>
        ${FOLIAGE[id](curve, c.h)}${extra}
        <g class="head"><g transform="translate(0 ${ay})">
          <g class="wash" transform="translate(2.4 -1.8)">${fills}</g>
          <g class="ink" fill="none" stroke="${INK}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">${inks}</g>
        </g></g>
        <g class="fl-hit" tabindex="0" role="button" aria-label="Flower ${idx + 1}, ${data.name}: ${data.prompt}" data-i="${idx}">
          <circle class="hit-ring" cx="${hx}" cy="${r1(hy + (id === 'tulip' ? -34 * c.s : id === 'rose' ? -14 * c.s : 0))}" r="${r1(R + (m === 'narrow' ? 26 : 16))}" fill="transparent"/>
        </g>
      </g></g>`;
      shadows += `<ellipse cx="${c.bx}" cy="${L.ground + 2}" rx="${r1(30 + c.s * 14)}" ry="5" fill="${INK}" opacity=".06"/>`;
      // plate reference number beside each head; the key below names them
      const cx = c.bx + hx, cy = L.ground + hy;
      const top = id === 'tulip' ? cy - 66 * c.s : id === 'rose' ? cy - 70 * c.s : cy - R * .78;
      const lx = cx + (id === 'tulip' ? 32 * c.s : R * .82) * (c.side > 0 ? 1 : -1);
      labels += `<text class="fl-label" data-i="${idx}" x="${r1(lx)}" y="${r1(top - 6)}" font-size="${L.font}" text-anchor="middle">${idx + 1}</text>`;
      plants.push({ id, idx, c, bi, s: c.s, hx, hy, hv: 0, nod: 0, nodV: 0 });
    });
    bed.innerHTML = `<svg viewBox="0 0 ${L.w} ${L.h}" role="presentation">${DEFS}<g class="shadows">${shadows}</g><g fill="none" stroke="#7d8a6e" stroke-width="1.1" stroke-linecap="round">${grass}</g>${ground}${body}<g class="labels">${labels}</g></svg>`;
    svg = bed.firstChild;
    svg.querySelectorAll('.ink *').forEach(e => { e.setAttribute('vector-effect', 'non-scaling-stroke'); e.setAttribute('pathLength', '1'); });
    const sways = svg.querySelectorAll('.sway');
    plants.forEach((p, i) => {
      const sw = sways[i];
      p.sway = sw; p.head = sw.querySelector('.head'); p.stem = sw.querySelector('.stem'); p.wash = sw.querySelector('.wash');
      p.leaves = sw.querySelectorAll('.leaf-s');
      p.len = p.stem.getTotalLength(); p.stem.style.strokeDasharray = p.len;
      p.ph = i * 1.7 + .4; p.label = svg.querySelector(`.fl-label[data-i="${p.idx}"]`);
      if (readSet.has(p.idx)) p.label.classList.add('fl-read');
      const hit = sw.querySelector('.fl-hit');
      hit.addEventListener('click', () => { p.nodV += 3.5; openNote(p.idx); });
      hit.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openNote(p.idx); } });
      hit.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') p.hover = true; });
      hit.addEventListener('pointerleave', () => { p.hover = false; });
      hit.addEventListener('focus', () => { p.hover = true; });
      hit.addEventListener('blur', () => { p.hover = false; });
    });
    grasses = [...svg.querySelectorAll('.grass')];
    frame(performance.now(), true);
  }

  function frame(now, once) {
    const t = now / 1000;
    const st = startT == null ? -1 : (reduce ? 1e3 : t - startT);
    windT *= .96;
    const nat = Math.sin(t * .5) * .6 + Math.pow(Math.max(0, Math.sin(t * .23 + 1)), 6) * 2.4;
    wind += ((nat + windT) - wind) * .05;
    plants.forEach(p => {
      const d = .3 + p.bi * .34;
      const sp = clamp((st - d) / 1.2, 0, 1);                 // stem grows
      const lf = easeOut(clamp((st - d - .5) / 1.2, 0, 1));    // leaves unfold
      const ink = easeOut(clamp((st - d - .9) / 1.5, 0, 1));   // the head is drawn
      const wash = clamp((st - d - 1.7) / 1.4, 0, 1);          // then coloured in
      p.stem.style.strokeDashoffset = r1(p.len * (1 - sp));
      const ls = `scale(${(Math.round(lf * 100) / 100)})`;
      p.leaves.forEach(l => l.setAttribute('transform', ls));
      p.head.style.setProperty('--d', (1 - ink).toFixed(3));
      p.wash.style.opacity = (wash * .95).toFixed(3);
      p.head.style.opacity = ink > 0 ? 1 : 0;
      // hover lift and a small nod when tapped (a damped spring, no bounce past rest)
      p.hv += ((p.hover || p.idx === current ? 1 : 0) - p.hv) * .12;
      p.nodV += -p.nod * .08; p.nodV *= .82; p.nod += p.nodV;
      const open = .86 + .14 * ink;
      const sc = p.s * open * (1 + .05 * p.hv);
      const tilt = (reduce ? 0 : Math.sin(t * .8 + p.ph) * 3.5) + (1 - ink) * -14 + p.nod * 2;
      p.head.setAttribute('transform', `translate(${p.hx} ${p.hy}) rotate(${r1(tilt)}) scale(${sc.toFixed(3)})`);
      const tall = p.c.h / 500;
      const a = reduce ? 0 : (Math.sin(t * .9 + p.ph) * .9 + Math.sin(t * .37 + p.ph * 2) * .6 + wind * 1.4) * tall + p.hv * 1.2 + p.nod * .6;
      p.sway.setAttribute('transform', `rotate(${r1(a * 10) / 10})`);
      if (ink > .9 && p.label) p.label.classList.add('show');
    });
    if (!reduce) grasses.forEach((g, i) => {
      g.setAttribute('transform', `rotate(${r1(Math.sin(t * 1.1 + i) * 1.5 + wind * 2.2)} ${g.dataset.x} ${LAYOUT[mode].ground})`);
    });
    if (!once && visible) raf = requestAnimationFrame(frame);
  }

  const io = new IntersectionObserver(es => es.forEach(e => {
    visible = e.isIntersecting;
    if (visible) {
      if (startT == null && e.intersectionRatio > .15) startT = performance.now() / 1000;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    }
  }), { threshold: [0, .15, .4] });

  bed.addEventListener('pointermove', e => {
    if (lastX != null) windT = clamp(windT + (e.clientX - lastX) * .02, -5, 5);
    lastX = e.clientX;
  });
  bed.addEventListener('pointerleave', () => lastX = null);

  /* ---------- the note: a specimen card ---------- */
  const note = document.getElementById('note');
  const scrim = document.createElement('div'); scrim.className = 'scrim'; document.body.appendChild(scrim);
  const readSet = new Set();
  let lastFocus = null, current = -1;
  const $n = id => document.getElementById(id);
  function fillNote(i) {
    const f = G.flowers[i];
    current = i;
    $n('noteFig').innerHTML = `<svg viewBox="-75 -80 150 150" aria-hidden="true">${DEFS.replace(/id="g/g, 'id="n')
      .replace(/url\(#g/g, 'url(#n')}${headSVG(ORDER[i]).replace(/url\(#g/g, 'url(#n')}</svg>`;
    $n('noteMeta').textContent = `Fig. ${i + 1} · ${f.latin}`;
    $n('noteName').textContent = f.name;
    $n('notePrompt').textContent = f.prompt;
    const msg = $n('noteMsg');
    msg.textContent = f.message;
    msg.classList.toggle('ph', /^\s*\[/.test(f.message));
    msg.classList.toggle('big', f.message.trim().length <= 2);
    $n('noteCount').textContent = `${i + 1} of ${G.flowers.length}`;
    readSet.add(i);
    if (svg) {
      svg.querySelectorAll('.fl-label.sel').forEach(l => l.classList.remove('sel'));
      const l = svg.querySelector(`.fl-label[data-i="${i}"]`); if (l) l.classList.add('fl-read', 'sel');
    }
    const li = document.querySelector(`#gardenIndex li[data-i="${i}"]`); if (li) li.classList.add('read');
  }
  function openNote(i) {
    if (note.hidden) lastFocus = document.activeElement;
    fillNote(i);
    note.hidden = false; scrim.classList.add('on');
    note.classList.remove('turn');
    requestAnimationFrame(() => requestAnimationFrame(() => note.classList.add('open')));
    windT += 3;
    if (window.Sound && Sound.on) Sound.chime();
    setTimeout(() => $n('noteClose').focus({ preventScroll: true }), 60);
  }
  function step(dir) {
    const i = (current + dir + G.flowers.length) % G.flowers.length;
    note.classList.add('turn');
    setTimeout(() => { fillNote(i); note.classList.remove('turn'); if (window.Sound && Sound.on) Sound.chime(); }, reduce ? 0 : 220);
  }
  function closeNote() {
    if (note.hidden) return;
    note.classList.remove('open'); scrim.classList.remove('on');
    current = -1;
    if (svg) svg.querySelectorAll('.fl-label.sel').forEach(l => l.classList.remove('sel'));
    setTimeout(() => { note.hidden = true; }, 450);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  $n('noteClose').addEventListener('click', closeNote);
  $n('notePrev').addEventListener('click', () => step(-1));
  $n('noteNext').addEventListener('click', () => step(1));
  scrim.addEventListener('click', closeNote);
  addEventListener('keydown', e => {
    if (note.hidden) return;
    if (e.key === 'Escape') closeNote();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  // swipe between notes on touch
  let sx = null;
  note.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  note.addEventListener('touchend', e => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });

  // the plate key: the same seven notes as a list
  const idx = document.getElementById('gardenIndex');
  idx.innerHTML = G.flowers.map((f, i) => `<li data-i="${i}"><button><span class="num">${i + 1}</span><em>${f.name}</em><span class="pr">${f.prompt}</span></button></li>`).join('');
  idx.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => openNote(i)));

  build();
  io.observe(bed);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 200); });
  window.Garden = { openNote, closeNote, headSVG };
})();
