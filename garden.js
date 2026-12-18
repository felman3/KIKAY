/* The garden: seven hand-drawn flowers, each holding one note.
   Drawn as SVG ink lines over offset watercolour fills (like an old
   botanical plate). Wind and blooming are driven by one rAF loop that
   only runs while the garden is on screen. */
(function () {
  const G = window.CONTENT.garden;
  const TAU = Math.PI * 2;
  const r1 = n => Math.round(n * 10) / 10;
  const P = (r, a) => r1(r * Math.cos(a)) + ' ' + r1(r * Math.sin(a));
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function petal(a, len, w, k = .55) {
    return `M0 0C${P(len * .5, a - w)} ${P(len, a - w * k)} ${P(len, a)}C${P(len, a + w * k)} ${P(len * .5, a + w)} 0 0Z`;
  }
  function sharpPetal(a, len, w) {
    return `M0 0C${P(len * .45, a - w)} ${P(len * .85, a - w * .35)} ${P(len, a)}C${P(len * .85, a + w * .35)} ${P(len * .45, a + w)} 0 0Z`;
  }
  function notchPetal(a, len, w) {
    return `M0 0C${P(len * .5, a - w)} ${P(len * 1.02, a - w * .75)} ${P(len, a - w * .38)}L${P(len * .9, a - .07)}L${P(len * 1.01, a)}L${P(len * .9, a + .07)}L${P(len, a + w * .38)}C${P(len * 1.02, a + w * .75)} ${P(len * .5, a + w)} 0 0Z`;
  }

  /* each returns [fills, inks] in head-local units (radius ~50) */
  const DRAW = {
    rose() {
      const o = [], m = [];
      for (let i = 0; i < 6; i++) o.push(petal(i * TAU / 6 - .3, 50, .62));
      for (let i = 0; i < 5; i++) m.push(petal(i * TAU / 5 + .35, 35, .7));
      let sp = 'M0 0';
      for (let t = 0; t <= 1.0001; t += .035) sp += 'L' + P(2 + t * 21, t * TAU * 2.3);
      return [
        `<path d="${o.join('')}" fill="url(#gRose)"/><path d="${m.join('')}" fill="url(#gRoseIn)"/><circle r="16" fill="#6e2633" opacity=".85"/>`,
        `<path d="${o.join('')}"/><path d="${m.join('')}"/><path d="${sp}"/>`
      ];
    },
    tulip() {
      const cup = 'M-25 -6C-31 -36 -17 -62 0 -66C17 -62 31 -36 25 -6C14 7 -14 7 -25 -6Z';
      return [
        `<path d="${cup}" fill="url(#gTulip)"/>`,
        `<path d="${cup}"/><path d="M0 -66C-9 -42 -8 -16 0 3"/><path d="M-25 -6C-12 -22 -5 -46 9 -61"/><path d="M25 -6C15 -22 11 -42 16 -57"/>`
      ];
    },
    daisy() {
      const p = [];
      for (let i = 0; i < 20; i++) p.push(petal(i * TAU / 20, 46, .15, .7));
      let dots = '';
      for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 3 + (i % 4) * 2; dots += `<circle cx="${r1(r * Math.cos(a))}" cy="${r1(r * Math.sin(a))}" r=".9"/>`; }
      return [
        `<g transform="scale(1 .8)"><path d="${p.join('')}" fill="#fbf8f0"/><circle r="12" fill="#d4a24c"/></g>`,
        `<g transform="scale(1 .8)"><path d="${p.join('')}"/><circle r="12"/><g class="dots">${dots}</g></g>`
      ];
    },
    lily() {
      const p = [], st = [];
      let stripes = '', stam = '';
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 - Math.PI / 2;
        p.push(sharpPetal(a, 60, .3));
        stripes += `M${P(10, a)}L${P(40, a)}`;
        const b = a + TAU / 12;
        stam += `M0 0L${P(32, b)}`;
        st.push(`<ellipse cx="${r1(35 * Math.cos(b))}" cy="${r1(35 * Math.sin(b))}" rx="4.2" ry="2" transform="rotate(${r1(b * 180 / Math.PI)} ${r1(35 * Math.cos(b))} ${r1(35 * Math.sin(b))})"/>`);
      }
      return [
        `<path d="${p.join('')}" fill="url(#gLily)"/>`,
        `<path d="${p.join('')}"/><path d="${stripes}" stroke="#a0485b" stroke-width="1.1"/><path d="${stam}"/><g class="anth">${st.join('')}</g>`
      ];
    },
    sampaguita() {
      const at = [[0, 0, 1], [-22, 10, .85], [19, 15, .8]];
      let f = '', k = '';
      at.forEach(([x, y, s]) => {
        const p = [];
        for (let i = 0; i < 8; i++) p.push(petal(i * TAU / 8 + .2, 16, .36));
        const d = p.join('');
        f += `<g transform="translate(${x} ${y}) scale(${s})"><path d="${d}" fill="#fdfaf2"/><circle r="3" fill="#e9d79c"/></g>`;
        k += `<g transform="translate(${x} ${y}) scale(${s})"><path d="${d}"/></g>`;
      });
      const buds = '<ellipse cx="-6" cy="-27" rx="4.2" ry="8.5" transform="rotate(-12 -6 -27)"/><ellipse cx="15" cy="-20" rx="3.6" ry="7.5" transform="rotate(18 15 -20)"/>';
      return [
        f + `<g fill="#f6efdc">${buds}</g>`,
        k + buds + '<path d="M-4 -18L0 -2M12 -13L6 4"/>'
      ];
    },
    cosmos() {
      const p = [];
      for (let i = 0; i < 8; i++) p.push(notchPetal(i * TAU / 8 + .2, 46, .34));
      return [
        `<path d="${p.join('')}" fill="url(#gCosmos)"/><circle r="9" fill="#d4a24c"/>`,
        `<path d="${p.join('')}"/><circle r="9"/><path d="M-4 -3l2 2M3 -4l1 2M-1 4l2 -1"/>`
      ];
    },
    breath() {
      let br = '', dots = '', dk = '';
      for (let i = 0; i < 17; i++) {
        const a = -Math.PI * (.12 + .76 * (i / 16)), r = 22 + ((i * 37) % 26);
        const ex = r * Math.cos(a), ey = r * Math.sin(a);
        const mx = ex * .5 + (i % 2 ? 5 : -5), my = ey * .55;
        br += `M0 8Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}`;
        const rr = 3 + (i % 3) * .7;
        dots += `<circle cx="${r1(ex)}" cy="${r1(ey)}" r="${rr}"/>`;
      }
      return [
        `<g fill="#fdfbf5">${dots}</g>`,
        `<path d="${br}" stroke="#7d8a6e"/>${dots}`
      ];
    }
  };

  const LAYOUT = {
    wide: { w: 1200, h: 800, ground: 780, font: 22,
      f: { // dx from base, height, scale, base x, bend, label side
        lily:       { bx: 270, dx: -40, h: 340, s: 1.6, bend: -30, side: -1 },
        tulip:      { bx: 420, dx: 10,  h: 450, s: 1.45, bend: 25,  side: -1 },
        rose:       { bx: 605, dx: -5, h: 590, s: 1.75, bend: -20, side: 1 },
        cosmos:     { bx: 770, dx: 50,  h: 420, s: 1.45, bend: 30,  side: 1 },
        daisy:      { bx: 915, dx: 40,  h: 260, s: 1.4, bend: -25, side: 1 },
        sampaguita: { bx: 160, dx: -45, h: 200, s: 1.5, bend: 20, side: -1 },
        breath:     { bx: 1060, dx: 22, h: 370, s: 1.5, bend: -20, side: 1 } } },
    narrow: { w: 600, h: 1040, ground: 1020, font: 30,
      f: {
        rose:       { bx: 310, dx: -10, h: 770, s: 1.6, bend: -25, side: 1 },
        lily:       { bx: 175, dx: -60, h: 600, s: 1.35, bend: -25, side: 1 },
        cosmos:     { bx: 420, dx: 80,  h: 570, s: 1.3, bend: 30, side: -1 },
        tulip:      { bx: 250, dx: -45, h: 400, s: 1.3, bend: 20, side: 1 },
        daisy:      { bx: 395, dx: 45,  h: 290, s: 1.25, bend: -20, side: 1 },
        sampaguita: { bx: 95,  dx: -20, h: 240, s: 1.35, bend: 18, side: 1 },
        breath:     { bx: 525, dx: 10,  h: 390, s: 1.3, bend: -15, side: -1 } } }
  };
  const ORDER = ['rose', 'tulip', 'daisy', 'lily', 'sampaguita', 'cosmos', 'breath'];   // note numbers
  const BLOOM = ['rose', 'lily', 'tulip', 'cosmos', 'daisy', 'sampaguita', 'breath'];  // bloom order

  const bed = document.getElementById('gardenBed');
  let svg, plants = [], mode = '', startT = null, visible = false, raf = 0, wind = 0, windT = 0, lastX = null;

  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
            u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
  }
  function leaf(len, w) {
    return `M0 0C${r1(len * .3)} ${-w} ${r1(len * .7)} ${-w} ${len} 0C${r1(len * .7)} ${r1(w * .8)} ${r1(len * .3)} ${r1(w * .8)} 0 0Z`;
  }

  function build() {
    const m = innerWidth <= 700 ? 'narrow' : 'wide';
    if (m === mode && svg) return;
    mode = m;
    const L = LAYOUT[m];
    let defs = `<defs>
      <radialGradient id="gRose"><stop offset="0" stop-color="#7c2a3a"/><stop offset=".55" stop-color="#b0566a"/><stop offset="1" stop-color="#dca3a2"/></radialGradient>
      <radialGradient id="gRoseIn"><stop offset="0" stop-color="#5e1f2b"/><stop offset="1" stop-color="#a54b5e"/></radialGradient>
      <linearGradient id="gTulip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecc3bc"/><stop offset="1" stop-color="#b56f78"/></linearGradient>
      <radialGradient id="gLily"><stop offset="0" stop-color="#e3a3a1"/><stop offset=".4" stop-color="#f3d6cd"/><stop offset="1" stop-color="#fbf1ea"/></radialGradient>
      <radialGradient id="gCosmos"><stop offset="0" stop-color="#b8606f"/><stop offset=".4" stop-color="#e0aab0"/><stop offset="1" stop-color="#f4dcd8"/></radialGradient>
      <linearGradient id="gLeaf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f8e70"/><stop offset="1" stop-color="#b9c4a6"/></linearGradient>
    </defs>`;
    // ground: a loose ink line and grasses
    let ground = `<path d="M${L.w * .04} ${L.ground}C${L.w * .3} ${L.ground - 6} ${L.w * .6} ${L.ground + 5} ${L.w * .96} ${L.ground - 2}" fill="none" stroke="#3b2a22" stroke-opacity=".35" stroke-width="1"/>`;
    let grass = '';
    const gr = (n => () => (n = (n * 9301 + 49297) % 233280) / 233280)(7);
    for (let i = 0; i < (m === 'wide' ? 46 : 30); i++) {
      const x = L.w * (.05 + .9 * gr()), h = 24 + gr() * 60, lean = (gr() - .5) * 30;
      grass += `<path class="grass" data-x="${r1(x)}" d="M${r1(x)} ${L.ground}Q${r1(x + lean * .3)} ${r1(L.ground - h * .6)} ${r1(x + lean)} ${r1(L.ground - h)}"/>`;
    }
    let body = '', labels = '';
    plants = [];
    BLOOM.forEach((id, bi) => {
      const c = L.f[id], idx = ORDER.indexOf(id), data = G.flowers[idx];
      const hx = c.dx, hy = -c.h;
      const p0 = [0, 0], p1 = [c.dx * .05 + c.bend, hy * .35], p2 = [c.dx * .85 - c.bend * .4, hy * .72], p3 = [hx, hy];
      const stem = `M0 0C${r1(p1[0])} ${r1(p1[1])} ${r1(p2[0])} ${r1(p2[1])} ${hx} ${hy}`;
      let leaves = '';
      [[.22, 1], [.42, -1], [.6, 1]].slice(0, c.h > 300 ? 3 : 2).forEach(([t, sd], li) => {
        const pt = bez(p0, p1, p2, p3, t), pt2 = bez(p0, p1, p2, p3, t + .02);
        const ang = Math.atan2(pt2[1] - pt[1], pt2[0] - pt[0]) * 180 / Math.PI + sd * 62;
        const len = (id === 'breath' || id === 'sampaguita' ? 34 : 54) * (1 - li * .15);
        leaves += `<g class="leaf" transform="translate(${r1(pt[0])} ${r1(pt[1])}) rotate(${r1(ang)})"><g class="leaf-s"><path d="${leaf(len, len * .26)}" fill="url(#gLeaf)" opacity=".85"/><path d="${leaf(len, len * .26)}M0 0L${r1(len * .9)} 0" fill="none" stroke="#3b2a22" stroke-width="1" vector-effect="non-scaling-stroke"/></g></g>`;
      });
      const [fills, inks] = DRAW[id]();
      const R = 50 * c.s;
      body += `<g transform="translate(${c.bx} ${L.ground})"><g class="sway">
        <path class="stem" d="${stem}" fill="none" stroke="#5f6e52" stroke-width="1.6" stroke-linecap="round"/>
        ${leaves}
        <g class="head" data-hx="${hx}" data-hy="${hy}">
          <g transform="translate(2.4 -1.8)" opacity=".92">${fills}</g>
          <g fill="none" stroke="#3b2a22" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" class="ink">${inks}</g>
        </g>
        <g class="fl-hit" tabindex="0" role="button" aria-label="${data.name}: ${data.prompt}" data-i="${idx}">
          <circle class="hit-ring" cx="${hx}" cy="${hy - (id === 'tulip' ? 32 : 0)}" r="${r1(R + 16)}" fill="transparent" stroke="none"/>
        </g>
      </g></g>`;
      // plate reference: a small figure number by each head; the key below names them
      const cx = c.bx + hx, cy = L.ground + hy;
      const top = id === 'tulip' ? cy - 66 * c.s : cy - R * .78;
      const lx = cx + (id === 'tulip' ? 30 * c.s : R * .8) * (c.side > 0 ? 1 : -1), ly = top - 6;
      labels += `<text class="fl-label" data-i="${idx}" x="${r1(lx)}" y="${r1(ly)}" font-size="${L.font * 1.25}" text-anchor="middle">${idx + 1}</text>`;
      plants.push({ id, idx, c, bi, s: c.s, hx, hy });
    });
    bed.innerHTML = `<svg viewBox="0 0 ${L.w} ${L.h}" role="presentation">${defs}<g fill="none" stroke="#7d8a6e" stroke-width="1.1" stroke-linecap="round" class="grasses">${grass}</g>${ground}${body}<g class="labels">${labels}</g></svg>`;
    svg = bed.firstChild;
    // the ink stroke attribute on <g> is not inherited by vector-effect; set per element
    svg.querySelectorAll('.ink *').forEach(e => e.setAttribute('vector-effect', 'non-scaling-stroke'));
    const sways = svg.querySelectorAll('.sway'), heads = svg.querySelectorAll('.head'), stems = svg.querySelectorAll('.stem');
    plants.forEach((p, i) => {
      p.sway = sways[i]; p.head = heads[i]; p.stem = stems[i]; p.leaves = sways[i].querySelectorAll('.leaf-s');
      p.len = p.stem.getTotalLength(); p.stem.style.strokeDasharray = p.len;
      p.ph = i * 1.7 + .4; p.label = svg.querySelector(`.fl-label[data-i="${p.idx}"]`);
      if (readSet.has(p.idx)) p.label.classList.add('fl-read');
    });
    grasses = [...svg.querySelectorAll('.grass')];
    svg.querySelectorAll('.fl-hit').forEach(h => {
      h.addEventListener('click', () => openNote(+h.dataset.i));
      h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openNote(+h.dataset.i); } });
    });
    frame(performance.now(), true);
  }
  let grasses = [];

  function frame(now, once) {
    const t = now / 1000;
    const st = startT == null ? -1 : (reduce ? 1e3 : t - startT);
    // wind: slow breathing plus an occasional gust, plus whatever the pointer stirs up
    windT *= .96;
    const nat = Math.sin(t * .5) * .6 + Math.pow(Math.max(0, Math.sin(t * .23 + 1)), 6) * 2.4;
    wind += ((nat + windT) - wind) * .05;
    plants.forEach(p => {
      const d = .35 + p.bi * .32;
      const sp = clamp((st - d) / 1.2, 0, 1), hb = easeOut(clamp((st - d - .8) / 1.6, 0, 1)), lf = easeOut(clamp((st - d - .4) / 1.2, 0, 1));
      p.stem.style.strokeDashoffset = r1(p.len * (1 - sp));
      p.leaves.forEach(l => l.setAttribute('transform', `scale(${r1(lf * 100) / 100})`));
      const sc = Math.max(.001, hb) * p.s;
      const tilt = reduce ? 0 : Math.sin(t * .8 + p.ph) * 4;
      p.head.setAttribute('transform', `translate(${p.hx} ${p.hy}) rotate(${r1(tilt)}) scale(${(sc).toFixed(3)})`);
      p.head.style.opacity = r1(clamp(hb * 1.6, 0, 1) * 100) / 100;
      const tall = p.c.h / 500;
      const a = reduce ? 0 : (Math.sin(t * .9 + p.ph) * .9 + Math.sin(t * .37 + p.ph * 2) * .6 + wind * 1.4) * tall;
      p.sway.setAttribute('transform', `rotate(${r1(a * 10) / 10})`);
      if (hb > .85 && p.label) p.label.classList.add('show');
    });
    if (!reduce) grasses.forEach((g, i) => {
      const a = Math.sin(t * 1.1 + i) * 1.5 + wind * 2.2;
      const x = +g.dataset.x;
      g.setAttribute('transform', `rotate(${r1(a)} ${x} ${LAYOUT[mode].ground})`);
    });
    if (!once && visible) raf = requestAnimationFrame(frame);
  }

  const io = new IntersectionObserver(es => es.forEach(e => {
    visible = e.isIntersecting;
    if (visible) {
      if (startT == null && e.intersectionRatio > .18) startT = performance.now() / 1000;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    }
  }), { threshold: [0, .18, .4] });

  bed.addEventListener('pointermove', e => {
    if (lastX != null) windT = clamp(windT + (e.clientX - lastX) * .02, -5, 5);
    lastX = e.clientX;
  });
  bed.addEventListener('pointerleave', () => lastX = null);

  /* ---------- the note ---------- */
  const note = document.getElementById('note');
  const scrim = document.createElement('div'); scrim.className = 'scrim'; document.body.appendChild(scrim);
  const readSet = new Set();
  let lastFocus = null;
  function fill(el, s) { el.textContent = s; el.classList.toggle('ph', /^\s*\[/.test(s)); }
  function openNote(i) {
    const f = G.flowers[i];
    lastFocus = document.activeElement;
    document.getElementById('noteMeta').textContent = `No. ${i + 1} — ${f.latin}`;
    document.getElementById('noteName').textContent = f.name;
    document.getElementById('notePrompt').textContent = f.prompt;
    fill(document.getElementById('noteMsg'), f.message);
    document.getElementById('noteMsg').classList.toggle('big', f.message.trim().length <= 2);
    note.hidden = false; scrim.classList.add('on');
    requestAnimationFrame(() => requestAnimationFrame(() => note.classList.add('open')));
    readSet.add(i);
    svg.querySelector(`.fl-label[data-i="${i}"]`).classList.add('fl-read');
    const li = document.querySelector(`#gardenIndex li[data-i="${i}"]`); if (li) li.classList.add('read');
    windT += 3;
    if (window.Sound && Sound.on) Sound.chime();
    setTimeout(() => document.getElementById('noteClose').focus({ preventScroll: true }), 60);
  }
  function closeNote() {
    if (note.hidden) return;
    note.classList.remove('open'); scrim.classList.remove('on');
    setTimeout(() => { note.hidden = true; }, 500);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.getElementById('noteClose').addEventListener('click', closeNote);
  scrim.addEventListener('click', closeNote);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeNote(); });

  // a plain list of the same seven notes, for anyone who would rather not hunt
  const idx = document.getElementById('gardenIndex');
  idx.innerHTML = G.flowers.map((f, i) => `<li data-i="${i}"><button><span class="num">${i + 1}</span><em>${f.name}</em><span class="pr">${f.prompt}</span></button></li>`).join('');
  idx.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => openNote(i)));

  build();
  io.observe(bed);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 200); });
  window.Garden = { openNote, closeNote };
})();
