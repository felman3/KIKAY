/* Choreography for the six chapters. Everything that moves on scroll is
   measured once per frame from one loop and written only as transform,
   opacity or clip-path. Each chapter gets its own movement:
   02 doors of light, then the photograph settles into a print
   03 a garden that draws itself
   04 a sheet of paper laid over the garden; a seal that breaks
   05 a print that grows into the whole screen; film; an album
   06 one morning (morning.js)
   07 quiet, one flower, the light comes up, a few words, dusk */
(function () {
  const C = window.CONTENT;
  const $ = s => document.querySelector(s);
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPh = s => /^\s*\[/.test(s || '');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- content ---------- */
  const get = path => path.split('.').reduce((o, k) => o && o[k], C);
  document.querySelectorAll('[data-c]').forEach(el => {
    const v = get(el.dataset.c); if (v == null) return;
    if (v === '' && el.tagName === 'FIGCAPTION') { el.remove(); return; }
    el.textContent = v; if (isPh(v)) el.classList.add('ph');
  });
  $('#paperBody').innerHTML = C.letter.paragraphs.map(p => `<p${isPh(p) ? ' class="ph"' : ''}>${esc(p)}</p>`).join('');
  $('#finalLines').innerHTML = C.final.lines.map(l => `<p${isPh(l) ? ' class="ph"' : ''}>${esc(l)}</p>`).join('');

  /* contact sheet: six frames, in the order they were taken */
  const frames = [
    ['f1-look', '13:29:58', 'Kikay smiling at me across the table'],
    ['f2-hand', '13:31:20', 'My hand reaching over to Kikay, who does not look impressed'],
    ['f3-hug', '13:34:41', 'Kikay hugging me from behind and grinning'],
    ['f4-scrunch', '13:35:57', 'Kikay scrunching her nose beside me'],
    ['f5-tongue', '13:36:00', 'Kikay sticking her tongue out beside me'],
    ['f6-point', '13:37:47', 'Me pointing at the camera, Kikay pointing at herself, surprised']];
  $('#strip').dataset.gallery = 'sheet';
  $('#strip').innerHTML = `<span class="strip-edge" aria-hidden="true">KIKAY 400 &nbsp;·&nbsp; 27 · V · 26</span>` + frames.map(([img, time, alt], i) => `
    <figure class="frame" tabindex="0" role="button" data-zoom="img/${img}.webp" data-date="${C.memories.sheet.date}, ${time.slice(0, 5)}" aria-label="View larger: ${esc(alt)}">
      <picture><source type="image/avif" srcset="img/${img}-s.avif 900w, img/${img}.avif 1800w" sizes="(max-width:700px) 76vw, 66vh"><img src="img/${img}-s.webp" width="900" height="675" srcset="img/${img}-s.webp 900w, img/${img}.webp 1800w" sizes="(max-width:700px) 76vw, 66vh" alt="${esc(alt)}" loading="lazy" decoding="async"></picture>
      <figcaption aria-hidden="true"><span>${time}</span><span>${i + 1}A ▸</span></figcaption>
      ${i === 0 ? `<svg class="mark" viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true"><path d="M52 4C78 3 97 16 97 38C97 62 76 77 48 76C20 75 3 62 3 40C3 18 22 6 46 5C58 4.5 66 6 70 9"/></svg><span class="mark-text" aria-hidden="true">${esc(C.memories.sheet.mark)}</span>` : ''}
    </figure>`).join('');

  /* album prints and portraits */
  const printAlt = { ceiling: 'Kikay and me in a low-angle selfie under a ceiling of speaker panels, a monstera behind us',
    branches: 'The two of us pulling faces in front of a painted branch panel', beige: 'Kikay and me up close, Kikay sticking her tongue out' };
  $('#prints').innerHTML = C.memories.prints.map((p, i) => `
    <figure class="print print-${i + 1}" tabindex="0" role="button" data-zoom="img/${p.img}.webp" data-date="${esc(p.date)}" aria-label="View larger: ${esc(printAlt[p.img] || p.date)}">
      <span class="tape" aria-hidden="true"></span>
      ${(() => { const L = p.img === 'beige', sw = L ? 900 : 675, fw = L ? 1800 : 1350, sz = '(max-width:700px) 74vw, 36vw';
        return `<picture><source type="image/avif" srcset="img/${p.img}-s.avif ${sw}w, img/${p.img}.avif ${fw}w" sizes="${sz}"><img src="img/${p.img}-s.webp" width="${sw}" height="${L ? 675 : 900}" srcset="img/${p.img}-s.webp ${sw}w, img/${p.img}.webp ${fw}w" sizes="${sz}" alt="${esc(printAlt[p.img] || '')}" loading="lazy" decoding="async"></picture>`; })()}
      <figcaption><span class="date">${esc(p.date)}</span>${p.caption ? `<span class="cap${isPh(p.caption) ? ' ph' : ''}">${esc(p.caption)}</span>` : ''}</figcaption>
    </figure>`).join('') + '<svg class="pressed-print" viewBox="0 0 200 300" aria-hidden="true"><use href="#pressedFern"/></svg>';
  const portAlt = { 'kikay-wink': 'Kikay winking and scrunching her face at the camera', 'kikay-bear': 'Kikay smiling, hugging a grey bear pillow against a green curtain' };
  $('#portraits').insertAdjacentHTML('beforeend', C.memories.portraits.map((p, i) => `
    <figure class="portrait portrait-${i + 1}" tabindex="0" role="button" data-zoom="img/${p.img}.webp" data-date="${esc(p.date)}" aria-label="View larger: ${esc(portAlt[p.img] || 'Kikay')}">
      <div class="pic"><picture><source type="image/avif" srcset="img/${p.img}-s.avif 675w, img/${p.img}.avif 1350w" sizes="(max-width:700px) 80vw, 42vw"><img src="img/${p.img}-s.webp" width="675" height="900" srcset="img/${p.img}-s.webp 675w, img/${p.img}.webp 1350w" sizes="(max-width:700px) 80vw, 42vw" alt="${esc(portAlt[p.img] || 'Kikay')}" loading="lazy" decoding="async"></picture></div>
      <figcaption><span class="date">${esc(p.date)}</span>${p.caption ? `<p class="cap${isPh(p.caption) ? ' ph' : ''}">${esc(p.caption)}</p>` : ''}</figcaption>
    </figure>`).join(''));

  /* the last flower: a cosmos, the one that holds "∞" in the garden */
  (function () {
    const TAU = Math.PI * 2, cx = 80, cy = 70;
    const pt = (r, t) => `${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`;
    let d = '';
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 - Math.PI / 2 + .2, w = .34, L = 52;
      d += `M${cx} ${cy}C${pt(L * .5, a - w)} ${pt(L * 1.02, a - w * .75)} ${pt(L, a - w * .38)}L${pt(L * .9, a - .07)}L${pt(L * 1.01, a)}L${pt(L * .9, a + .07)}L${pt(L, a + w * .38)}C${pt(L * 1.02, a + w * .75)} ${pt(L * .5, a + w)} ${cx} ${cy}`;
    }
    let leaf = 'M80 196Q60 190 44 178';
    for (let i = 1; i < 5; i++) { const x = 80 - i * 8, y = 196 - i * 4.5; leaf += `M${x} ${y}q-4 -8 -10 -12M${x} ${y}q-8 2 -13 8`; }
    $('#lastBloom').innerHTML = `<path class="fill" d="${d}"/><circle class="disc" cx="${cx}" cy="${cy}" r="9"/>
      <path class="ln green" d="M80 258C76 220 86 170 80 82"/><path class="ln green" d="${leaf}"/><path class="ln" d="${d}"/><circle class="ln" cx="${cx}" cy="${cy}" r="9"/>`;
    $('#lastBloom').querySelectorAll('.ln').forEach(p => { p.setAttribute('pathLength', 1); p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1; });
  })();

  /* ---------- opening & sound ---------- */
  const html = document.documentElement, soundBtn = $('#sound'), chapter = $('#chapter');
  let started = false;
  function setSound(on) {
    if (on) { if (!Sound.start()) return; } else Sound.stop();
    soundBtn.setAttribute('aria-pressed', on);
    soundBtn.querySelector('.sound-label').textContent = on ? 'sound on' : 'sound off';
  }
  function begin(withSound) {
    if (started) return;
    started = true;
    if (withSound) setSound(true);
    soundBtn.hidden = false;
    $('#opening').classList.add('gone');
    html.classList.remove('locked');
    window.scrollTo(0, 0);
    setTimeout(() => chapter.classList.add('show'), 1500);
    setTimeout(() => $('#opening').setAttribute('aria-hidden', 'true'), 1700);
  }
  $('#begin').addEventListener('click', () => begin(false));
  $('#beginSound').addEventListener('click', () => begin(true));
  $('.skip').addEventListener('click', () => begin(false));
  soundBtn.addEventListener('click', () => setSound(!Sound.on));
  $('#again').addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ---------- the letter ---------- */
  $('#openLetter').addEventListener('click', () => {
    const env = $('#envelope'), stage = $('#letterStage'), paper = $('#paper');
    if (env.classList.contains('opened')) return;
    env.classList.add('opened');
    if (Sound.on) Sound.paper();
    setTimeout(() => {
      stage.classList.add('done');
      paper.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => paper.classList.add('in')));
      setTimeout(() => {
        const top = paper.getBoundingClientRect().top + scrollY - Math.min(110, innerHeight * .12);
        window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
        paper.setAttribute('tabindex', '-1'); paper.focus({ preventScroll: true });
      }, reduce ? 0 : 900);
    }, reduce ? 0 : 2100);
  });

  /* ---------- a closer look at a photograph ---------- */
  // Opens from wherever the photograph sits on the page. Photographs that
  // belong to a set (the contact sheet, the film strip) can be browsed with
  // the arrows, the arrow keys or a swipe.
  const lb = $('#lightbox'), lbImg = $('#lightImg'), lbPrev = $('#lightPrev'), lbNext = $('#lightNext'), lbCount = $('#lightCount');
  let lbFrom = null, lbFocus = null, lbSet = null, lbIdx = 0, lbToken = 0;
  function rectTransform(from, to) {
    const s = from.width / to.width;
    return `translate(${(from.left + from.width / 2) - (to.left + to.width / 2)}px,${(from.top + from.height / 2) - (to.top + to.height / 2)}px) scale(${s})`;
  }
  function loadBig(fig) {
    const tok = ++lbToken, big = new Image();
    big.src = fig.dataset.zoom;
    big.decode().then(() => { if (!lb.hidden && tok === lbToken) lbImg.src = big.src; }).catch(() => {});
  }
  function showMeta(fig) {
    $('#lightDate').textContent = fig.dataset.date || '';
    if (lbSet) lbCount.textContent = `${lbIdx + 1} / ${lbSet.length}`;
  }
  function openLight(fig) {
    const img = fig.querySelector('img');
    const g = fig.closest('[data-gallery]');
    lbSet = g ? [...g.querySelectorAll('[data-zoom]')] : null;
    lbIdx = lbSet ? lbSet.indexOf(fig) : 0;
    lbPrev.hidden = lbNext.hidden = !lbSet; lbCount.textContent = '';
    lbFrom = img; lbFocus = document.activeElement;
    lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
    showMeta(fig);
    lb.hidden = false;
    loadBig(fig);
    lbImg.style.transition = 'none';
    lbImg.style.transform = reduce ? 'none' : rectTransform(img.getBoundingClientRect(), lbImg.getBoundingClientRect());
    requestAnimationFrame(() => requestAnimationFrame(() => {
      lb.classList.add('open');
      lbImg.style.transition = 'transform .7s cubic-bezier(.22,.61,.36,1), opacity .25s';
      lbImg.style.transform = 'none';
    }));
    $('#lightClose').focus({ preventScroll: true });
  }
  function stepLight(dir) {
    if (!lbSet) return;
    lbIdx = (lbIdx + dir + lbSet.length) % lbSet.length;
    const fig = lbSet[lbIdx], img = fig.querySelector('img');
    lbFrom = img; lbImg.style.opacity = 0;
    setTimeout(() => {
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lbImg.style.opacity = 1;
      showMeta(fig); loadBig(fig);
    }, reduce ? 0 : 160);
  }
  function closeLight() {
    if (lb.hidden) return;
    lb.classList.remove('open');
    if (!reduce && lbFrom) lbImg.style.transform = rectTransform(lbFrom.getBoundingClientRect(), lbImg.getBoundingClientRect());
    setTimeout(() => { lb.hidden = true; lbImg.style.transform = 'none'; }, reduce ? 0 : 560);
    const back = lbSet ? lbSet[lbIdx] : lbFocus;
    if (back && back.focus) back.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#lightbox')) return;
    const fig = e.target.closest('[data-zoom]');
    if (fig) openLight(fig);
  });
  document.addEventListener('keydown', e => {
    if (!lb.hidden) {
      if (e.key === 'Escape') closeLight();
      else if (e.key === 'ArrowRight') stepLight(1);
      else if (e.key === 'ArrowLeft') stepLight(-1);
      else if (e.key === 'Tab') { // keep focus inside the viewer
        e.preventDefault();
        const items = [lbPrev, lbNext, $('#lightClose')].filter(b => !b.hidden);
        const at = items.indexOf(document.activeElement);
        items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
      }
      return;
    }
    const fig = e.target.closest && e.target.closest('[data-zoom]');
    if (fig && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openLight(fig); }
  });
  lbPrev.addEventListener('click', e => { e.stopPropagation(); stepLight(-1); });
  lbNext.addEventListener('click', e => { e.stopPropagation(); stepLight(1); });
  lb.addEventListener('click', e => { if (e.target === lb || e.target === lbImg || e.target.id === 'lightClose') closeLight(); });
  let lx = null, ly = null;
  lb.addEventListener('touchstart', e => { lx = e.touches[0].clientX; ly = e.touches[0].clientY; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (lx == null) return;
    const dx = e.changedTouches[0].clientX - lx, dy = e.changedTouches[0].clientY - ly; lx = null;
    if (lbSet && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { e.preventDefault(); stepLight(dx < 0 ? 1 : -1); }
  });

  /* ---------- reveal on view ---------- */
  const rio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); rio.unobserve(e.target);
  }), { threshold: .22, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.print').forEach((el, i) => { el.style.transitionDelay = `${i * .28}s, ${i * .28}s, 0s`; rio.observe(el); });
  document.querySelectorAll('.portrait').forEach(el => rio.observe(el));

  /* ---------- scroll scenes ---------- */
  const first = $('#first'), fPrint = $('#firstPrint'), fPhoto = $('#firstPhoto'), fImg = fPhoto.querySelector('img'), fLight = fPhoto.querySelector('.first-light');
  const fBack = fPrint.querySelector('.print-back');
  const fBig = $('.first-big'), fHand = $('.first-hand'), fCap = $('.first-caption'), cue = $('.scroll-cue');
  const push = $('#push'), pPhoto = $('#pushPhoto'), pImg = pPhoto.querySelector('img'), pBorder = $('#pushBorder'), pFrame = $('#pushFrame'), pText = $('#pushText');
  const sheet = $('#sheet'), strip = $('#strip'), pName = $('#portraitsName'), portraits = $('#portraits');
  const fin = $('#final'), finPhoto = $('#finalPhoto'), finDark = $('.final-dark'), finSun = $('.final-sun'), finImg = finPhoto.querySelector('img');
  const bloom = $('#lastBloom'), slot = $('#bloomSlot');
  const bloomLines = [...bloom.querySelectorAll('.ln')], bloomFill = bloom.querySelector('.fill'), bloomDisc = bloom.querySelector('.disc');
  const sections = [...document.querySelectorAll('[data-chapter]')];
  let vh = innerHeight, vw = innerWidth, T = null, slotC = null;

  function layout() {
    vh = innerHeight; vw = innerWidth;
    // where the photograph ends up after the push: full screen on wide screens,
    // its own 4:3 shape on portrait screens so neither face is cropped
    const narrow = vw / vh < .9;
    T = narrow ? { x: 0, w: vw, h: vw * .75, y: Math.max(vh * .1, (vh - vw * .75) / 2 - vh * .1) } : { x: 0, y: 0, w: vw, h: vh };
    Object.assign(pPhoto.style, { left: T.x + 'px', top: T.y + 'px', width: T.w + 'px', height: T.h + 'px' });
    Object.assign(pBorder.style, { left: 0, top: 0, width: T.w + 'px', height: T.h + 'px' });
    pPhoto.style.setProperty('--fade', 0);
    const s = slot.getBoundingClientRect(), st = $('.final-stage').getBoundingClientRect();
    slotC = { x: s.left - st.left + s.width / 2, y: s.top - st.top + s.height / 2, scale: s.height / 244 };
    measure();
    tick(true);
  }
  addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(layout, 120); });

  // where the mirror sits inside the photograph (fractions of the image)
  const MIR = { l: .155, r: .787, t: .156, b: .859, ox: .471, oy: .507 }, Z0 = 1.25;
  // Scroll is eased a little on mouse and trackpad so wheel steps glide
  // instead of jumping; touch scrolling is already smooth, and reduced
  // motion gets no easing at all.
  const smooth = !reduce && matchMedia('(pointer: fine)').matches;
  let sy = scrollY, lastY = -1;
  const box = new Map();
  function measure() { [first, push, sheet, fin, portraits].forEach(el => { const r = el.getBoundingClientRect(); box.set(el, { top: r.top + scrollY, h: r.height }); }); }
  function progress(el) {
    const b = box.get(el); if (!b) return 0;
    return clamp((sy - b.top) / Math.max(1, b.h - vh));
  }
  function tick(force) {
    const target = scrollY;
    sy = smooth && !force ? sy + (target - sy) * .16 : target;
    if (Math.abs(target - sy) < .5) sy = target;
    if (!force && sy === lastY) return;
    lastY = sy;

    /* 02 ─ light through the mirror, the camera pulls back, the moment becomes a print */
    const p = reduce ? 1 : progress(first);
    const W = fPhoto.offsetWidth, H = fPhoto.offsetHeight;
    const a = ease(seg(p, .02, .3)), b = ease(seg(p, .36, .66)), c = ease(seg(p, .76, .97));
    const mx = v => MIR.ox + (v - MIR.ox) * Z0, my = v => MIR.oy + (v - MIR.oy) * Z0;
    const mL = mx(MIR.l) * W, mR = (1 - mx(MIR.r)) * W, mT = my(MIR.t) * H, mB = (1 - my(MIR.b)) * H;
    const half = (W - mL - mR) / 2, open = lerp(.03, 1, a);
    const L = lerp(mL + half * (1 - open), 0, b), R = lerp(mR + half * (1 - open), 0, b), Tp = lerp(mT, 0, b), B = lerp(mB, 0, b);
    const rad = lerp(half * open, 0, b);
    fPhoto.style.clipPath = `inset(${Tp.toFixed(1)}px ${R.toFixed(1)}px ${B.toFixed(1)}px ${L.toFixed(1)}px round ${rad.toFixed(1)}px ${rad.toFixed(1)}px 0 0)`;
    fImg.style.transform = `scale(${lerp(Z0, 1, b).toFixed(4)})`;
    fLight.style.opacity = (1 - b * .75 - c * .25).toFixed(3);
    fBack.style.opacity = c.toFixed(3);
    fPrint.style.transform = `translateY(${(-c * vh * .02).toFixed(1)}px) rotate(${(-2.4 * c).toFixed(2)}deg) scale(${(1 - .1 * c).toFixed(4)})`;
    const tA = seg(p, .12, .3), tB = seg(p, .22, .38), tC = seg(p, .58, .74);
    fBig.style.opacity = tA.toFixed(3); fBig.style.transform = `translateY(${((1 - ease(tA)) * 30 - b * 40).toFixed(1)}px)`;
    fHand.style.opacity = tB.toFixed(3); fHand.style.transform = `translateY(${(-b * 26).toFixed(1)}px)`;
    fCap.style.opacity = tC.toFixed(3);
    cue.style.opacity = (.5 * (1 - seg(p, .02, .1))).toFixed(3);

    /* 05a ─ a print, picked up and brought close until it is the whole room */
    const q = reduce ? 1 : progress(push);
    const g = ease(seg(q, .04, .62));
    const sw = T.w * (vw / vh < .9 ? .64 : .4), sh = sw * .75;
    const S = { x: T.x + (T.w - sw) / 2 + T.w * .04, y: T.y + (T.h - sh) / 2, w: sw, h: sh };
    const Rx = lerp(S.x, T.x, g), Ry = lerp(S.y, T.y, g), Rw = lerp(S.w, T.w, g), Rh = lerp(S.h, T.h, g);
    pPhoto.style.clipPath = `inset(${(Ry - T.y).toFixed(1)}px ${(T.x + T.w - Rx - Rw).toFixed(1)}px ${(T.y + T.h - Ry - Rh).toFixed(1)}px ${(Rx - T.x).toFixed(1)}px)`;
    // the whole photograph sits inside the print, then grows with it
    const sS = lerp(S.h / T.h, 1, g), ox = lerp(S.x + S.w / 2 - (T.x + T.w / 2), 0, g), oy = lerp(S.y + S.h / 2 - (T.y + T.h / 2), 0, g);
    pImg.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) scale(${sS.toFixed(4)})`;
    const pad = lerp(12, 0, g);
    // the white border is a plain box moved and scaled with transform only (no layout work)
    const bw = Rw + pad * 2, bh = Rh + pad * 2 + lerp(36, 0, g);
    pBorder.style.transform = `translate(${(Rx - pad).toFixed(1)}px,${(Ry - pad).toFixed(1)}px) scale(${(bw / T.w).toFixed(4)},${(bh / T.h).toFixed(4)})`;
    pBorder.style.opacity = (1 - seg(g, .75, 1)).toFixed(3);
    const rot = lerp(2.2, 0, g);
    pFrame.style.transform = `rotate(${rot.toFixed(2)}deg)`;
    pFrame.style.transformOrigin = `${Rx + Rw / 2}px ${Ry + Rh / 2}px`;
    const tq = seg(q, .64, .82);
    if (vw / vh >= .9) pPhoto.style.setProperty('--fade', seg(q, .6, .8).toFixed(3));
    pText.style.opacity = tq.toFixed(3);
    pText.style.transform = `translateY(${((1 - ease(tq)) * 24).toFixed(1)}px)`;

    /* 05b ─ the contact sheet slides past */
    const sp = reduce ? 0 : progress(sheet);
    const travel = Math.max(0, strip.scrollWidth - vw + vw * .12);
    strip.style.transform = `translateX(${(-ease(sp) * travel).toFixed(1)}px)`;
    if (sp > .04 || (reduce && box.get(sheet) && box.get(sheet).top - sy < vh * .6)) sheet.classList.add('marked');

    /* 05d ─ her name drifts slower than the portraits */
    if (!reduce) {
      const b = box.get(portraits), top = b ? b.top - sy : 0;
      if (b && top < vh && top + b.h > 0) pName.style.transform = `translateY(${(-top * .18).toFixed(1)}px)`;
    }

    /* 06 ─ quiet. one flower. the light comes up. a few words. dusk. */
    const fp = reduce ? 1 : progress(fin);
    const draw = seg(fp, .05, .3);
    bloomLines.forEach((ln, i) => { ln.style.strokeDashoffset = (1 - clamp(draw * 1.9 - i * .3)).toFixed(3); });
    bloomFill.style.fillOpacity = (seg(fp, .26, .34) * .38).toFixed(3);
    bloomDisc.style.fillOpacity = (seg(fp, .28, .34) * .9).toFixed(3);
    const mv = ease(seg(fp, .35, .5));
    if (slotC) {
      const bx = vw / 2, by = vh / 2 - 120 + 122, s0 = Math.min(1.5, vh / 520);
      bloom.style.transform = `translate(${(lerp(0, slotC.x - bx, mv)).toFixed(1)}px,${(lerp(0, slotC.y - by, mv)).toFixed(1)}px) scale(${lerp(s0, slotC.scale, mv).toFixed(4)})`;
    }
    const show = ease(seg(fp, .38, .56)), lit = ease(seg(fp, .42, .64)), dusk = reduce ? 0 : ease(seg(fp, .92, 1));
    finPhoto.style.opacity = show.toFixed(3);
    finDark.style.opacity = (Math.max(1 - lit, dusk * .4)).toFixed(3);
    finSun.style.opacity = (seg(fp, .5, .7) * (1 - dusk * .6)).toFixed(3);
    finImg.style.transform = `scale(${lerp(1.06, 1, ease(seg(fp, .38, .95))).toFixed(4)})`;
    fin.classList.toggle('lit', fp > .64);
    fin.classList.toggle('signed', fp > .78);

    /* 06 ─ one morning (its scenes live in morning.js) */
    if (window.MorningTick) window.MorningTick(sy);

    /* chapter mark */
    if (started) {
      const mid = vh * .5;
      let cur = sections[0];
      for (const s of sections) if (s.getBoundingClientRect().top <= mid) cur = s;
      chapter.querySelector('.chapter-no').textContent = cur.dataset.chapter;
      chapter.querySelector('.chapter-name').textContent = cur.dataset.name;
      const dark = cur.id === 'first' || cur.id === 'final';
      chapter.classList.toggle('on-dark', dark);
      soundBtn.classList.toggle('on-dark', dark);
      chapter.classList.toggle('hide', cur.id === 'final' && fp < .97);
    }
  }
  function loop() { tick(); requestAnimationFrame(loop); }
  // re-measure whenever the page's height changes (the letter opening, fonts, images)
  if (window.ResizeObserver) new ResizeObserver(() => { measure(); tick(true); }).observe(document.body);
  layout(); requestAnimationFrame(loop);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  fImg.decode && fImg.decode().then(() => tick(true)).catch(() => {});
})();
