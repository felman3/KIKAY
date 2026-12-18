/* Optional, generated-in-browser ambience. No recordings, no copyrighted
   music: soft chords drift in and out, with a few quiet notes over them.
   Nothing plays until the visitor chooses it. */
window.Sound = (() => {
  let ctx = null, master = null, wet = null, on = false, timers = [];
  const AC = window.AudioContext || window.webkitAudioContext;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // D major, unhurried: Dmaj9, Bm7, Gmaj7, A(add9)
  const chords = [[50, 57, 61, 64, 66], [47, 54, 57, 62, 66], [43, 50, 54, 59, 62], [45, 52, 57, 59, 64]];
  const melody = [74, 76, 78, 81, 83, 86];
  let ci = 0;

  function build() {
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    // a simple space: feedback delay
    const dl = ctx.createDelay(2); dl.delayTime.value = .42;
    const fb = ctx.createGain(); fb.gain.value = .38;
    const dlf = ctx.createBiquadFilter(); dlf.type = 'lowpass'; dlf.frequency.value = 1500;
    wet = ctx.createGain(); wet.gain.value = .35;
    dl.connect(dlf); dlf.connect(fb); fb.connect(dl); dlf.connect(wet);
    lp.connect(master); wet.connect(master); master.connect(comp); comp.connect(ctx.destination);
    master._in = lp; master._dl = dl;
  }
  function pad() {
    if (!on) return;
    const t = ctx.currentTime, notes = chords[ci++ % chords.length];
    notes.forEach((m, i) => {
      [-4, 4].forEach(det => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = hz(m); o.detune.value = det;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(.032 / (1 + i * .25), t + 3.2);
        g.gain.linearRampToValueAtTime(0, t + 11);
        o.connect(g); g.connect(master._in); g.connect(master._dl);
        o.start(t); o.stop(t + 11.2);
      });
    });
    timers.push(setTimeout(pad, 8000));
  }
  function pluck(m, vol = .05) {
    if (!ctx || !on) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .015);
    g.gain.exponentialRampToValueAtTime(.0001, t + 2.4);
    o.connect(g); g.connect(master._in); g.connect(master._dl);
    o.start(t); o.stop(t + 2.5);
  }
  function drift() {
    if (!on) return;
    if (Math.random() < .7) pluck(melody[Math.random() * melody.length | 0], .03);
    timers.push(setTimeout(drift, 2600 + Math.random() * 3800));
  }
  function start() {
    if (!AC) return false;
    if (!ctx) build();
    ctx.resume();
    on = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(.9, ctx.currentTime + 2.5);
    pad(); timers.push(setTimeout(drift, 3000));
    return true;
  }
  function stop() {
    on = false; timers.forEach(clearTimeout); timers = [];
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
  }
  // the soft rustle of paper, made from filtered noise
  function paper() {
    if (!ctx || !on) return;
    const t = ctx.currentTime, len = 1.1, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) * (Math.random() < .5 ? 1 : .35);
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = .7;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .05); g.gain.exponentialRampToValueAtTime(.001, t + len);
    src.connect(bp); bp.connect(g); g.connect(master._in);
    src.start(t);
    setTimeout(() => pluck(66, .03), 700);
  }
  // fall silent while the page is hidden; pick up again on return
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !on) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });
  return {
    start, stop, paper,
    get on() { return on; },
    chime() { pluck(melody[Math.random() * 3 | 0] + 12, .035); }
  };
})();
