/* Chapter six: one morning, 20 December 2026, 8:18 – 11:54.
   Fifty-nine photographs, told in the order they were taken.
   Only the times from the photo files are used as captions; any
   other words come from content.js (empty by default).
   Each scene moves differently:
     the view      a slow camera pan across the hills (scroll-driven)
     café          two prints wiped in like an editorial spread
     terrace burst a flipbook you turn by scrolling
     terrace       a wide photograph with prints drifting at their own pace
     stairs        a torn sheet of paper lifts off the photograph
     11:21 / 11:49 photographs settle from over-exposure
     11:54         two instant prints develop
     the roll      every photograph of the morning, as a contact sheet */
(function () {
  const C = window.CONTENT, M = C.morning;
  const $ = s => document.querySelector(s);
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DAY = '20 Dec 2026';

  /* ---------- the roll: every photograph, in order ---------- */
  const ROLL = {"081851":"P","082836":"P","082914":"P","101953":"P","101954":"P","101956":"P","101958":"P","101959":"P","102000":"P","102001":"P","102002":"P","102003":"P","102004":"P","102005":"P","102005b":"P","102006":"P","102008":"P","102009":"P","102010":"P","102012":"P","102012b":"P","102043":"P","102047":"P","102150":"L","102206":"L","102208":"L","102211":"L","102212":"L","102213":"L","102255":"L","102257":"L","102258":"L","102259":"L","102300b":"L","105116":"P","105116b":"P","110112":"P","110112b":"P","110113":"P","110124":"P","110227":"P","111712":"P","111718":"P","111723":"P","111724":"P","111846b":"P","111847":"P","112103":"L","112104":"L","112105":"L","112106":"L","114933":"P","115450":"L","115452":"L","115453":"L","115454b":"L","115456b":"L","115457":"L","115458":"L"};
  const time = t => `${+t.slice(0, 2)}:${t.slice(2, 4)}`;
  const clock = t => `${t.slice(0, 2)}:${t.slice(2, 4)}:${t.slice(4, 6)}`;
  // plain descriptions of what each part of the morning shows
  function alt(t) {
    const n = +t.slice(0, 6);
    if (n < 82800) return 'Kikay smiling at the camera in the morning, green hills behind her';
    if (n < 82900) return 'Kikay and me taking a selfie together under a wooden ceiling';
    if (n < 90000) return 'Kikay smiling close to the camera';
    if (n < 102013) return 'Kikay posing at the terrace railing, hills and mountains behind her';
    if (n < 102100) return 'Kikay and me standing together at the terrace railing';
    if (n < 102200) return 'The view from the terrace: green hills, two peaks and a cloudy sky';
    if (n < 102250) return 'Kikay sitting on a stone bench at the terrace, the view behind her';
    if (n < 102400) return 'Kikay and me sitting together on the stone bench at the terrace';
    if (n < 105200) return 'Kikay standing on a brick plaza in front of a white church';
    if (n < 110120) return 'Kikay from behind, walking up a long flight of stairs';
    if (n < 110200) return 'Kikay standing on the stairs, holding a jacket';
    if (n < 110300) return 'Kikay and me standing together on the stairs';
    if (n < 111800) return 'Kikay standing on garden steps among trees';
    if (n < 111900) return 'Kikay making a peace sign on the garden steps';
    if (n < 112200) return n === 112103 ? 'Kikay laughing with her hands over her face, trees behind her' : 'Kikay smiling and making peace signs among the trees';
    if (n < 115000) return 'Kikay in profile on a wooden boardwalk under the trees';
    return 'Kikay and me sitting together on a bench in a bamboo garden';
  }
  const tags = Object.keys(ROLL).sort();   // number-like keys would otherwise jump ahead of the rest
  const secs = t => +t.slice(0, 2) * 3600 + +t.slice(2, 4) * 60 + +t.slice(4, 6);
  // split the roll wherever more than five minutes pass between photographs
  const groups = [];
  tags.forEach((t, i) => {
    if (!i || secs(t) - secs(tags[i - 1]) > 300) groups.push([]);
    groups[groups.length - 1].push([t, i]);
  });
  $('#mRoll').dataset.gallery = 'roll';
  $('#rollCount').textContent = `${tags.length} photographs`;
  $('#mRoll').innerHTML = groups.map(g => {
    const a = g[0][0], z = g[g.length - 1][0];
    const span = time(a) === time(z) ? time(a) : `${time(a)} – ${time(z)}`;
    return `<section class="roll-group" aria-label="${span}, ${g.length} photograph${g.length > 1 ? 's' : ''}">
      <h3 class="roll-when"><span class="hand">${span}</span><span class="smallcaps">${g.length} photograph${g.length > 1 ? 's' : ''}</span></h3>
      <div class="roll-row">${g.map(([t, i]) => {
        const L = ROLL[t] === 'L', ar = L ? 4 / 3 : 3 / 4;
        return `<figure class="roll-cell" style="--ar:${ar.toFixed(4)}" tabindex="0" role="button" data-zoom="img/morning/roll/${t}.webp" data-date="${DAY}, ${clock(t)}" aria-label="Photograph ${i + 1} of ${tags.length}, ${clock(t)}: ${esc(alt(t))}">
          <picture><source type="image/avif" srcset="img/morning/roll/${t}-t.avif"><img src="img/morning/roll/${t}-t.webp" width="${L ? 360 : 270}" height="${L ? 270 : 360}" alt="${esc(alt(t))}" loading="lazy" decoding="async"></picture>
          <figcaption aria-hidden="true">${clock(t)}</figcaption></figure>`;
      }).join('')}</div></section>`;
  }).join('');

  /* ---------- featured photographs ---------- */
  const SIZE = { '0818-kikay': [1500, 2000], '0828-us': [1500, 2000], '1022-us-bench': [2000, 1500], '1020-us-standing': [1500, 2000],
    '1022-kikay-laughing': [2000, 1500], '1101-stairs': [1500, 2000], '1102-us-stairs': [1500, 2000], '1121-kikay-hands': [2000, 1500],
    '1149-boardwalk': [1500, 2000], '1154-us-bamboo': [2000, 1500], '1154-us-bamboo-calm': [2000, 1500] };
  const ALT = {
    '0818-kikay': 'Kikay in a white top, smiling softly, green hills and a blue sky behind her',
    '0828-us': 'Kikay and me taking a selfie together under a wooden ceiling',
    '1022-us-bench': 'Kikay and me smiling on a stone bench at the terrace, mountains and purple flowers behind us',
    '1020-us-standing': 'Kikay and me standing together at the terrace railing',
    '1022-kikay-laughing': 'Kikay laughing on the stone bench, the hills behind her',
    '1101-stairs': 'Kikay from behind, her long hair down, walking up a flight of red stairs',
    '1102-us-stairs': 'Kikay and me standing together on the stairs, trees and an archway above',
    '1121-kikay-hands': 'Kikay laughing with both hands over her face, trees behind her',
    '1149-boardwalk': 'Kikay in profile on a wooden boardwalk under the trees, holding a jacket',
    '1154-us-bamboo': 'Kikay and me on a bench in a bamboo garden, me resting my chin on my hand, Kikay with her tongue out',
    '1154-us-bamboo-calm': 'Kikay and me sitting close on a bench in a bamboo garden, smiling'
  };
  const TIME = { '0818-kikay': '081851', '0828-us': '082836', '1022-us-bench': '102259', '1020-us-standing': '102043', '1022-kikay-laughing': '102213',
    '1101-stairs': '110112', '1102-us-stairs': '110227', '1121-kikay-hands': '112103', '1149-boardwalk': '114933', '1154-us-bamboo': '115457', '1154-us-bamboo-calm': '115452' };
  function fig(name, cls, sizes, extra = '') {
    const [w, h] = SIZE[name], t = TIME[name], cap = (M.captions || {})[name] || '';
    return `<figure class="${cls}" tabindex="0" role="button" data-zoom="img/morning/${name}.webp" data-date="${DAY}, ${clock(t)}" aria-label="View larger: ${esc(ALT[name])}">
      <div class="pic"><picture>
        <source type="image/avif" srcset="img/morning/${name}-s.avif ${w > h ? 1000 : 750}w, img/morning/${name}-m.avif ${w > h ? 1400 : 1050}w, img/morning/${name}.avif ${w}w" sizes="${sizes}">
        <img src="img/morning/${name}-s.webp" srcset="img/morning/${name}-s.webp ${w > h ? 1000 : 750}w, img/morning/${name}-m.webp ${w > h ? 1400 : 1050}w, img/morning/${name}.webp ${w}w" sizes="${sizes}"
        width="${w}" height="${h}" alt="${esc(ALT[name])}" loading="lazy" decoding="async"></picture>${extra}</div>
      <figcaption><span class="hand m-time">${time(t)}</span>${cap ? `<span class="m-cap">${esc(cap)}</span>` : ''}</figcaption></figure>`;
  }
  $('#mCafe').innerHTML =
    fig('0818-kikay', 'm-fig wipe m-cafe-a', '(max-width:700px) 70vw, 30vw') +
    fig('0828-us', 'm-fig wipe m-cafe-b', '(max-width:700px) 78vw, 36vw') +
    '<svg class="m-sprig" viewBox="0 0 200 300" aria-hidden="true"><use href="#pressedFern"/></svg>';
  $('#mTerrace').innerHTML =
    fig('1022-us-bench', 'm-fig m-wide', '(max-width:700px) 100vw, 78vw') +
    fig('1020-us-standing', 'm-fig m-print m-t1', '(max-width:700px) 46vw, 20vw') +
    fig('1022-kikay-laughing', 'm-fig m-print m-t2', '(max-width:700px) 60vw, 28vw');
  $('#mStairs').innerHTML =
    fig('1101-stairs', 'm-fig m-tear', '(max-width:700px) 80vw, 36vw', '<span class="tear-paper" aria-hidden="true"></span>') +
    fig('1102-us-stairs', 'm-fig m-print m-stairs-us', '(max-width:700px) 60vw, 26vw');
  $('#mEditorial').innerHTML =
    fig('1121-kikay-hands', 'm-fig expose m-hands', '(max-width:700px) 100vw, 56vw', '<span class="glare" aria-hidden="true"></span>') +
    fig('1149-boardwalk', 'm-fig expose m-board', '(max-width:700px) 78vw, 32vw', '<span class="glare" aria-hidden="true"></span>');
  $('#mLast').innerHTML =
    fig('1154-us-bamboo-calm', 'm-fig m-instant develop m-i1', '(max-width:700px) 74vw, 30vw', '<span class="dev" aria-hidden="true"></span>') +
    fig('1154-us-bamboo', 'm-fig m-instant develop m-i2', '(max-width:700px) 80vw, 36vw', '<span class="dev" aria-hidden="true"></span>');

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { threshold: .3, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('#morning .m-fig, #morning .roll-cell').forEach(el => io.observe(el));
  document.querySelectorAll('#mRoll .roll-cell').forEach((el, i) => { el.style.transitionDelay = `${(i % 6) * .06}s`; });

  /* ---------- flipbook frames: decoded ahead so turning is instant ---------- */
  const FLIP = ['101953', '101954', '101956', '101958', '101959', '102000', '102001', '102002', '102003', '102004', '102005', '102005', '102006', '102008', '102009', '102010', '102012', '102012'];
  const frames = [];
  let flipReady = false, curFrame = 0;
  const flipImg = $('#mFlipImg'), flipClock = $('#mFlipClock'), flipCount = $('#mFlipCount');
  // one tiny AVIF decode tells us which format this browser can use
  let ext = 'webp';
  const probe = new Image();
  probe.onload = () => { if (probe.width) ext = 'avif'; };
  probe.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=';
  const frameSrc = i => `img/morning/flip/${String(i + 1).padStart(2, '0')}.${ext}`;
  function preloadFlip() {
    if (flipReady) return; flipReady = true;
    FLIP.forEach((_, i) => { const im = new Image(); im.src = frameSrc(i); im.decode && im.decode().then(() => { im._ok = true; }).catch(() => { im._ok = true; }); frames[i] = im; });
  }
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) preloadFlip(); }), { rootMargin: '150% 0px' }).observe($('#mFlip'));
  function setFrame(i, force) {
    if (i === curFrame && !force) return;
    if (!force && frames[i] && !frames[i]._ok) return;   // wait for the frame rather than flash an empty print
    curFrame = i;
    flipImg.src = frames[i] ? frames[i].src : frameSrc(i);
    flipClock.textContent = `${FLIP[i].slice(0, 2)}:${FLIP[i].slice(2, 4)}:${FLIP[i].slice(4)}`;
    flipCount.textContent = `${i + 1} / ${FLIP.length}`;
  }
  if (reduce) { // no flicker: hold the frame where she turns to look at the view
    setFrame(12, true);
  }

  /* ---------- scroll scenes, driven from the main loop ---------- */
  const view = $('#mView'), viewImg = $('#mViewPhoto img'), viewTitle = $('#mViewTitle'), flip = $('#mFlip');
  const viewDawn = document.createElement('div'); viewDawn.className = 'm-dawn'; viewDawn.setAttribute('aria-hidden', 'true');
  $('#mView .m-view-stage').appendChild(viewDawn);
  const drift = [...document.querySelectorAll('#mTerrace .m-print, #mStairs .m-stairs-us')];
  let vh = innerHeight, vw = innerWidth, boxes = new Map();
  function measure() {
    vh = innerHeight; vw = innerWidth;
    [view, flip, $('#mTerrace'), $('#mStairs')].forEach(el => { const r = el.getBoundingClientRect(); boxes.set(el, { top: r.top + scrollY, h: r.height }); });
  }
  const prog = (el, sy) => { const b = boxes.get(el); return b ? clamp((sy - b.top) / Math.max(1, b.h - vh)) : 0; };
  addEventListener('resize', measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(document.body);
  measure();

  window.MorningTick = function (sy) {
    /* the view: the camera travels slowly across the hills */
    const p = reduce ? .5 : prog(view, sy);
    const iw = viewImg.offsetWidth, travel = Math.max(0, iw - vw);
    viewImg.style.transform = `translateX(${(-travel * (.1 + .8 * ease(seg(p, 0, 1)))).toFixed(1)}px) scale(${(1.04 - .04 * seg(p, 0, .6)).toFixed(4)})`;
    viewDawn.style.opacity = reduce ? 0 : (1 - ease(seg(p, 0, .14))).toFixed(3);
    const ti = seg(p, .12, .32);
    viewTitle.style.opacity = reduce ? 1 : ti.toFixed(3);
    viewTitle.style.transform = `translateY(${((1 - ease(ti)) * 18).toFixed(1)}px)`;

    /* the burst, as a flipbook */
    if (!reduce) {
      const f = seg(prog(flip, sy), .08, .92);
      setFrame(Math.min(FLIP.length - 1, Math.floor(f * FLIP.length)));
    }

    /* prints drifting at their own pace */
    if (!reduce) drift.forEach((el, i) => {
      const host = el.parentElement, b = boxes.get(host); if (!b) return;
      const mid = b.top + b.h / 2 - sy - vh / 2;
      el.style.setProperty('--dy', `${(mid * (i % 2 ? -.08 : .06)).toFixed(1)}px`);
    });
  };
})();
