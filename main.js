/* Choreography: opening, scroll-driven scenes, the letter, chapter marks.
   Everything that moves on scroll is read once per frame from one loop
   and written as transform / opacity / clip-path. */
(function () {
  const C = window.CONTENT;
  const $ = s => document.querySelector(s);
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPh = s => /^\s*\[/.test(s || '');

  /* ---------- fill content ---------- */
  const get = path => path.split('.').reduce((o, k) => o && o[k], C);
  document.querySelectorAll('[data-c]').forEach(el => {
    const v = get(el.dataset.c); if (v == null) return;
    if (v === '' && el.tagName === 'FIGCAPTION') { el.remove(); return; }
    el.textContent = v; if (isPh(v)) el.classList.add('ph');
  });
  $('#paperBody').innerHTML = C.letter.paragraphs.map(p => `<p class="${isPh(p) ? 'ph' : ''}"></p>`).join('');
  $('#paperBody').querySelectorAll('p').forEach((el, i) => el.textContent = C.letter.paragraphs[i]);
  $('#finalLines').innerHTML = C.final.lines.map(() => '<p></p>').join('');
  $('#finalLines').querySelectorAll('p').forEach((el, i) => { el.textContent = C.final.lines[i]; if (isPh(C.final.lines[i])) el.classList.add('ph'); });

  /* contact sheet: six frames, in the order they were taken */
  const frames = [
    ['f1-look', '13:29:58', 'Across the table'], ['f2-hand', '13:31:20', 'His hand on her shoulder'], ['f3-hug', '13:34:41', 'Kikay hugging me from behind'],
    ['f4-scrunch', '13:35:57', 'Kikay scrunching her nose'], ['f5-tongue', '13:36:00', 'Kikay sticking her tongue out'], ['f6-point', '13:37:47', 'Me pointing, Kikay surprised']
  ];
  const alts = ['Kikay smiling at me across the table', 'My hand reaching over to Kikay, who does not look impressed', 'Kikay hugging me from behind and grinning',
    'Kikay scrunching her nose beside me', 'Kikay sticking her tongue out beside me', 'Me pointing at the camera, Kikay pointing at herself, surprised'];
  $('#strip').innerHTML = frames.map(([img, time], i) => `
    <figure class="frame">
      <img src="img/${img}-s.webp" srcset="img/${img}-s.webp 900w, img/${img}.webp 1800w" sizes="(max-width:700px) 76vw, 66vh" alt="${alts[i]}" loading="lazy" decoding="async">
      <figcaption><span>${time}</span><span>${i + 1}A  ▸</span></figcaption>
      ${i === 0 ? `<svg class="mark" viewBox="0 0 100 80" preserveAspectRatio="none"><path d="M52 4C78 3 97 16 97 38C97 62 76 77 48 76C20 75 3 62 3 40C3 18 22 6 46 5C58 4.5 66 6 70 9"/></svg><span class="mark-text">${C.memories.sheet.mark}</span>` : ''}
    </figure>`).join('');

  /* prints and portraits */
  const printAlt = { ceiling: 'Kikay and me in a low-angle selfie under a ceiling of speaker panels, a monstera behind us',
    branches: 'The two of us pulling faces in front of a painted branch panel', beige: 'Kikay and me up close, Kikay sticking her tongue out' };
  $('#prints').innerHTML = C.memories.prints.map((p, i) => `
    <figure class="print print-${i + 1}">
      <img src="img/${p.img}-s.webp" srcset="img/${p.img}-s.webp 900w, img/${p.img}.webp 1800w" sizes="(max-width:700px) 80vw, 40vw" alt="${printAlt[p.img] || ''}" loading="lazy" decoding="async">
      <figcaption><span class="date">${p.date}</span><span class="cap ${isPh(p.caption) ? 'ph' : ''}"></span></figcaption>
    </figure>`).join('');
  $('#prints').querySelectorAll('.cap').forEach((el, i) => { const t = C.memories.prints[i].caption; if (t) el.textContent = t; else el.remove(); });
  const portAlt = { 'kikay-wink': 'Kikay winking and scrunching her face at the camera', 'kikay-bear': 'Kikay smiling, hugging a grey bear pillow against a green curtain' };
  $('#portraits').insertAdjacentHTML('beforeend', C.memories.portraits.map((p, i) => `
    <figure class="portrait portrait-${i + 1}">
      <div class="pic"><img src="img/${p.img}-s.webp" srcset="img/${p.img}-s.webp 675w, img/${p.img}.webp 1350w" sizes="(max-width:700px) 80vw, 44vw" alt="${portAlt[p.img] || 'Kikay'}" loading="lazy" decoding="async"></div>
      <figcaption><span class="date">${p.date}</span><p class="cap ${isPh(p.caption) ? 'ph' : ''}"></p></figcaption>
    </figure>`).join(''));
  $('#portraits').querySelectorAll('.cap').forEach((el, i) => { const t = C.memories.portraits[i].caption; if (t) el.textContent = t; else el.remove(); });

  /* last bloom: a single cosmos drawn in one line */
  (function () {
    const TAU = Math.PI * 2, cx = 80, cy = 70;
    let d = '';
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 - Math.PI / 2, w = .33, L = 52;
      const pt = (r, t) => `${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`;
      d += `M${cx} ${cy}C${pt(L * .5, a - w)} ${pt(L * 1.02, a - w * .7)} ${pt(L, a)}C${pt(L * 1.02, a + w * .7)} ${pt(L * .5, a + w)} ${cx} ${cy}`;
    }
    $('#lastBloom').innerHTML = `<path class="fill" d="${d}"/><path class="ln stem" d="M80 258C76 210 86 160 80 80"/><path class="ln leafl" d="M79 190C60 180 50 164 48 146C66 154 76 168 79 190Z"/><path class="ln petals" d="${d}"/><circle class="ln" cx="${cx}" cy="${cy}" r="7"/>`;
    $('#lastBloom').querySelectorAll('.ln').forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p._L = L; });
  })();

  /* ---------- opening ---------- */
  const html = document.documentElement, soundBtn = $('#sound'), chapter = $('#chapter');
  function setSound(on) {
    if (on) { if (!Sound.start()) return; } else Sound.stop();
    soundBtn.setAttribute('aria-pressed', on);
    soundBtn.querySelector('.sound-label').textContent = on ? 'sound on' : 'sound off';
  }
  function begin(withSound) {
    if (withSound) setSound(true);
    soundBtn.hidden = false;
    $('#opening').classList.add('gone');
    html.classList.remove('locked');
    window.scrollTo(0, 0);
    setTimeout(() => chapter.classList.add('show'), 1400);
    started = true;
  }
  let started = false;
  $('#begin').addEventListener('click', () => begin(false));
  $('#beginSound').addEventListener('click', () => begin(true));
  soundBtn.addEventListener('click', () => setSound(!Sound.on));
  $('#again').addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* ---------- the letter ---------- */
  $('#openLetter').addEventListener('click', () => {
    const env = $('#envelope'), stage = $('#letterStage'), paper = $('#paper');
    env.classList.add('opening-env');
    if (Sound.on) Sound.chime();
    setTimeout(() => {
      stage.classList.add('done');
      paper.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => paper.classList.add('in')));
      paper.querySelectorAll('.paper-body p').forEach((p, i) => setTimeout(() => p.classList.add('in'), 700 + i * 650));
      setTimeout(() => {
        const top = paper.getBoundingClientRect().top + scrollY - Math.min(90, innerHeight * .1);
        window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
      }, reduce ? 0 : 1250);
    }, reduce ? 0 : 1900);
  });

  /* ---------- reveal on view ---------- */
  const rio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); rio.unobserve(e.target);
  }), { threshold: .25, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.print,.portrait').forEach((el, i) => {
    if (el.classList.contains('print')) el.style.transitionDelay = (i * .25) + 's';
    rio.observe(el);
  });

  /* ---------- scroll scenes ---------- */
  const first = $('#first'), fPhoto = $('#firstPhoto'), fImg = fPhoto.querySelector('img'), fShade = fPhoto.querySelector('.first-shade');
  const fBig = $('.first-big'), fHand = $('.first-hand'), fCap = $('.first-caption'), cue = $('.scroll-cue');
  const bleedImg = $('#bleed img'), sheet = $('#sheet'), strip = $('#strip');
  const fin = $('#final'), finDark = $('.final-dark'), finSun = $('.final-sun'), finImg = $('#finalPhoto img'), bloom = $('#lastBloom');
  const sections = [...document.querySelectorAll('[data-chapter]')];
  let vh = innerHeight, vw = innerWidth;
  addEventListener('resize', () => { vh = innerHeight; vw = innerWidth; tick(true); });

  // where the mirror sits inside the photo (fractions of the image)
  const MIR = { l: .155, r: .787, t: .156, b: .859, ox: .471, oy: .507 }, Z0 = 1.25;
  function progress(el) {
    const r = el.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - vh));
  }
  let lastY = -1;
  function tick(force) {
    const y = scrollY;
    if (!force && y === lastY) return;
    lastY = y;

    /* 02 — the mirror opens like a pair of doors, then the camera pulls back */
    const p = reduce ? 1 : progress(first);
    const W = fPhoto.offsetWidth, H = fPhoto.offsetHeight;
    const a = ease(seg(p, .02, .34)), b = ease(seg(p, .4, .8));
    const zoom = lerp(Z0, 1, b);
    // mirror rectangle at full zoom
    const mx = v => (MIR.ox + (v - MIR.ox) * Z0), my = v => (MIR.oy + (v - MIR.oy) * Z0);
    const mL = mx(MIR.l) * W, mR = (1 - mx(MIR.r)) * W, mT = my(MIR.t) * H, mB = (1 - my(MIR.b)) * H;
    const mW = W - mL - mR, half = mW / 2;
    // stage A: a sliver of light widening to the mirror's arch
    const open = lerp(.03, 1, a);
    let L = mL + half * (1 - open), Rr = mR + half * (1 - open), T = mT, B = mB;
    // stage B: from the arch out to the full frame
    L = lerp(L, 0, b); Rr = lerp(Rr, 0, b); T = lerp(T, 0, b); B = lerp(B, 0, b);
    const rad = lerp(Math.min(half * open, half), 2, b);
    fPhoto.style.clipPath = `inset(${T.toFixed(1)}px ${Rr.toFixed(1)}px ${B.toFixed(1)}px ${L.toFixed(1)}px round ${rad.toFixed(1)}px ${rad.toFixed(1)}px 3px 3px)`;
    fImg.style.transform = `scale(${zoom.toFixed(4)})`;
    fShade.style.opacity = (1 - b * .7).toFixed(3);
    const tA = seg(p, .12, .3), tB = seg(p, .22, .38), tC = seg(p, .7, .86);
    fBig.style.opacity = tA.toFixed(3); fBig.style.transform = `translateY(${((1 - ease(tA)) * 30 - b * 40).toFixed(1)}px)`;
    fHand.style.opacity = tB.toFixed(3); fHand.style.transform = `translateY(${(-b * 26).toFixed(1)}px)`;
    fCap.style.opacity = tC.toFixed(3);
    cue.style.opacity = (.5 * (1 - seg(p, .02, .1))).toFixed(3);

    /* 05 — full-bleed drift, then the contact sheet slides past */
    if (vw > 700 && !reduce) {
      const r = bleedImg.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const q = clamp((vh - r.top) / (vh + r.height));
        bleedImg.style.transform = `translateY(${(-q * 15).toFixed(2)}%)`;
      }
    }
    const sp = reduce ? 0 : progress(sheet);
    const travel = Math.max(0, strip.scrollWidth - vw + vw * .12);
    strip.style.transform = `translateX(${(-ease(sp) * travel).toFixed(1)}px)`;
    if (sp > .04 || (reduce && sheet.getBoundingClientRect().top < vh * .6)) sheet.classList.add('marked');

    /* 06 — the photograph comes up into the light; the last flower draws itself */
    const fp = reduce ? 1 : progress(fin);
    const lit = ease(seg(fp, .05, .5));
    finDark.style.opacity = (1 - lit).toFixed(3);
    finSun.style.opacity = (seg(fp, .25, .6) * .9).toFixed(3);
    finImg.style.transform = `scale(${lerp(1.08, 1, lit).toFixed(4)})`;
    const draw = seg(fp, .35, .75);
    bloom.querySelectorAll('.ln').forEach((pth, i) => {
      const local = clamp(draw * 1.6 - i * .18);
      pth.style.strokeDashoffset = (pth._L * (1 - local)).toFixed(1);
    });
    bloom.querySelector('.fill').style.fillOpacity = (seg(fp, .7, .85) * .35).toFixed(3);
    fin.classList.toggle('lit', fp > .55);
    fin.classList.toggle('signed', fp > .72);

    /* chapter mark */
    const mid = vh * .5;
    let cur = sections[0];
    for (const s of sections) { const r = s.getBoundingClientRect(); if (r.top <= mid) cur = s; }
    if (started) {
      chapter.querySelector('.chapter-no').textContent = cur.dataset.chapter;
      chapter.querySelector('.chapter-name').textContent = cur.dataset.name;
      const dark = cur.id === 'first' || cur.id === 'final';
      chapter.classList.toggle('on-dark', dark);
      soundBtn.classList.toggle('on-dark', dark);
    }
  }
  function loop() { tick(); requestAnimationFrame(loop); }
  tick(true); requestAnimationFrame(loop);

  // images inside sticky scenes need their final size before the first measure
  fImg.decode && fImg.decode().then(() => tick(true)).catch(() => {});
})();
