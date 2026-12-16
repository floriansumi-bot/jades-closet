/* sfx.js — tiny synthesised sound effects (no audio files). */
(function () {
  let ctx = null, on = true;
  const get = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return null; } }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };
  // note: [freq, start, dur, type, vol, slideTo]
  const SOUNDS = {
    pop:    [[660, 0, .07, "sine", .18, 990]],
    blip:   [[880, 0, .05, "square", .05], [1180, .05, .05, "square", .04]],
    coin:   [[988, 0, .08, "square", .06], [1319, .07, .18, "square", .06]],
    chime:  [[784, 0, .18, "sine", .14], [988, .1, .18, "sine", .12], [1319, .2, .4, "sine", .12]],
    door:   [[220, 0, .09, "triangle", .2, 160], [330, .08, .12, "triangle", .14]],
    paper:  [[1600, 0, .05, "sawtooth", .03, 900], [1200, .05, .05, "sawtooth", .025, 700]],
    squeak: [[1200, 0, .09, "sine", .14, 1800], [1500, .1, .08, "sine", .1, 2200]],
    sad:    [[392, 0, .16, "triangle", .1, 330]],
    levelup:[[523, 0, .12, "square", .06], [659, .1, .12, "square", .06], [784, .2, .12, "square", .06], [1047, .3, .35, "square", .07]],
  };
  function play(name) {
    if (!on) return;
    const c = get(); if (!c) return;
    const t0 = c.currentTime + .01;
    (SOUNDS[name] || []).forEach(([f, s, d, type, v, slide]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t0 + s);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + s + d);
      g.gain.setValueAtTime(0, t0 + s);
      g.gain.linearRampToValueAtTime(v, t0 + s + .01);
      g.gain.exponentialRampToValueAtTime(.0001, t0 + s + d);
      o.connect(g); g.connect(c.destination);
      o.start(t0 + s); o.stop(t0 + s + d + .02);
    });
  }
  window.Sfx = { play, set enabled(v) { on = !!v; }, get enabled() { return on; } };
})();
