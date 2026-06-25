/* music.js — a cute, looping, girly tune synthesised with Web Audio.
 * No audio files, no copyright, works offline. A floating button toggles it.
 * Browsers block autoplay, so it starts on the first tap (button or anywhere
 * if she'd previously turned it on). */
(function () {
  const KEY = "jc-music";
  const BPM = 112, STEPS = 64;            // 4 bars × 16 sixteenths
  const secPerStep = 60 / BPM / 4;
  let ctx, master, playing = false, started = false, timer = null, nextTime = 0, step = 0;

  const N = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
  };
  // I – V – vi – IV  (C – G – Am – F): [bassRoot, padNotes...]
  const chords = [
    ["C3", "C4", "E4", "G4"],
    ["G3", "B4", "D5", "G4"],
    ["A3", "C5", "E5", "A4"],
    ["F3", "A4", "C5", "F4"],
  ];
  // a sweet pentatonic music-box melody (64 steps; null = rest)
  const lead = [
    "E5", null, "G5", null, "A5", null, "G5", null, "E5", null, "D5", null, "C5", null, null, null,
    "D5", null, "E5", null, "G5", null, null, "E5", "D5", null, "B4", null, "D5", null, null, null,
    "C5", null, "E5", null, "A5", null, "G5", null, "E5", null, "G5", null, "A5", null, null, null,
    "A4", null, "C5", null, "D5", null, "E5", null, "G5", null, "E5", null, "D5", null, "C5", null,
  ];

  function bell(freq, t, dur) {
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    o1.type = "sine"; o2.type = "triangle";
    o1.frequency.value = freq; o2.frequency.value = freq * 2.005;
    const g = ctx.createGain(), g2 = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    g2.gain.value = 0.3;
    o2.connect(g2).connect(g); o1.connect(g); g.connect(master);
    o1.start(t); o2.start(t); o1.stop(t + dur); o2.stop(t + dur);
  }
  function bass(freq, t, dur) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.value = freq;
    f.type = "lowpass"; f.frequency.value = 560;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + dur);
  }
  function pad(notes, t, dur) {
    notes.forEach(n => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = N[n];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.045, t + 0.15);
      g.gain.setValueAtTime(0.045, t + dur - 0.15);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      o.connect(g).connect(master); o.start(t); o.stop(t + dur);
    });
  }
  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(135, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
    g.gain.setValueAtTime(0.45, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.18);
  }
  let noiseBuf = null;
  function hat(t) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
    }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = "highpass"; f.frequency.value = 7500; g.gain.value = 0.1;
    s.connect(f).connect(g).connect(master); s.start(t);
  }

  function playStep(s, t) {
    const bar = Math.floor(s / 16), w = s % 16, ch = chords[bar];
    if (w === 0) pad(ch.slice(1), t, secPerStep * 16 * 0.96);
    if (w === 0 || w === 8) bass(N[ch[0]], t, secPerStep * 6);
    if (w === 4 || w === 12) bass(N[ch[0]] * 1.5, t, secPerStep * 3);
    if (lead[s]) bell(N[lead[s]], t, 0.55);
    if (w % 4 === 0) kick(t);
    if (w % 4 === 2) hat(t);
  }
  function schedule() {
    while (nextTime < ctx.currentTime + 0.12) {
      playStep(step, nextTime);
      nextTime += secPerStep; step = (step + 1) % STEPS;
    }
  }

  function ensureAudio() {
    if (started) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.16;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200;
    master.connect(lp).connect(ctx.destination);
    started = true;
  }
  function start() {
    ensureAudio();
    if (ctx.state === "suspended") ctx.resume();
    playing = true; nextTime = ctx.currentTime + 0.06;
    timer = setInterval(schedule, 25);
    btn.classList.add("playing"); btn.textContent = "🎵";
    try { localStorage.setItem(KEY, "on"); } catch (e) {}
  }
  function stop() {
    playing = false; clearInterval(timer); timer = null;
    btn.classList.remove("playing"); btn.textContent = "🔈";
    try { localStorage.setItem(KEY, "off"); } catch (e) {}
  }
  function toggle() { if (!playing) start(); else stop(); }

  const btn = document.createElement("button");
  btn.className = "music-btn"; btn.textContent = "🔈";
  btn.title = "twinkly background music";
  btn.setAttribute("aria-label", "toggle background music");
  btn.addEventListener("click", toggle);
  document.body.appendChild(btn);

  // if she'd turned it on before, resume on her first interaction anywhere
  let pref = "off"; try { pref = localStorage.getItem(KEY) || "off"; } catch (e) {}
  if (pref === "on") {
    const kick0 = () => { start(); window.removeEventListener("pointerdown", kick0); };
    window.addEventListener("pointerdown", kick0, { once: true });
  }
})();
