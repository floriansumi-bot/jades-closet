/* fishing.js — "Glimmer Reel", Petalbrook's fishing mini-game (original).
 * Cast (stop the power meter) → wait for the bite (tap when the bobber dives,
 * not on nibbles) → reel: hold to pull, release to ease off, and keep the line
 * tension inside the safe zone until the catch bar fills.
 * Fishing.start({ spot: "pond"|"lake", level, weather, night, bait, onCatch, onClose }) */
(function () {
  const T = (en, fr) => (window.I18N && I18N.lang === "fr" ? fr : en);
  const O = "#3f2a3a";

  // id, en, fr, where, min level, weight, price, difficulty 0..1, colours [body, belly, fin], size cm [min,max], conditions
  const SPECIES = [
    ["minnow", "Minnow", "Vairon", ["pond", "lake"], 1, 30, 4, .12, ["#a9b8c9", "#eef3f8", "#8296ad"], [4, 9]],
    ["bluegill", "Bluegill", "Crapet arlequin", ["pond", "lake"], 1, 24, 7, .2, ["#6c8cbf", "#ffd98a", "#4a6290"], [10, 20]],
    ["sunfish", "Sunfish", "Perche-soleil", ["pond"], 1, 20, 9, .25, ["#f2b061", "#ffe9b8", "#d88a3a"], [10, 22]],
    ["perch", "Pond perch", "Perche", ["pond", "lake"], 1, 18, 11, .3, ["#9fc46a", "#f3f0c8", "#e8914f"], [15, 30], { stripes: 1 }],
    ["carp", "Carp", "Carpe", ["pond", "lake"], 2, 14, 15, .38, ["#c9a46a", "#f3e2c0", "#a07a45"], [30, 70]],
    ["trout", "Rainbow trout", "Truite arc-en-ciel", ["lake"], 2, 13, 22, .42, ["#8fb7a6", "#fde3ef", "#6f9a8a"], [25, 60], { band: "#ff8fbf" }],
    ["catfish", "Catfish", "Poisson-chat", ["pond", "lake"], 3, 9, 26, .48, ["#6b6b78", "#c9c4bd", "#4f4f5a"], [30, 90], { night: 1, whiskers: 1 }],
    ["koi", "Koi", "Koï", ["pond"], 3, 6, 40, .5, ["#fffaf2", "#fffaf2", "#ff8a5a"], [30, 70], { spots: "#ff6a3d" }],
    ["pike", "Pike", "Brochet", ["lake"], 4, 7, 36, .6, ["#7f9a5a", "#e9e6c0", "#5f7a3a"], [50, 110], { long: 1, spotsPale: 1 }],
    ["eel", "Eel", "Anguille", ["pond", "lake"], 4, 6, 44, .66, ["#4a5a4a", "#9aa88a", "#3a4a3a"], [40, 120], { eel: 1, night: 1 }],
    ["snowchar", "Snow char", "Omble des neiges", ["lake"], 5, 6, 90, .7, ["#b9d4ef", "#ffffff", "#8fb3dc"], [30, 70], { weather: "snow", spotsPale: 1 }],
    ["goldcarp", "Golden carp", "Carpe dorée", ["pond", "lake"], 5, 3, 80, .72, ["#ffd34f", "#fff3b8", "#e6a800"], [30, 60], { shine: 1 }],
    ["lantern", "Lantern fish", "Poisson-lanterne", ["lake"], 5, 5, 70, .7, ["#3a3a7a", "#6c6cc8", "#2a2a5a"], [15, 30], { night: 1, lantern: 1 }],
    ["rainsprite", "Rain sprite", "Lutin de pluie", ["pond", "lake"], 6, 5, 110, .78, ["#8fd3ff", "#e6f7ff", "#5aa9d6"], [10, 25], { weather: "rain", shine: 1 }],
    ["petalkoi", "Petal koi", "Koï pétale", ["pond"], 6, 4, 120, .8, ["#ffd6e8", "#fff", "#ff8fbf"], [30, 60], { weather: "petals", spots: "#ff5fa2" }],
    ["moonsturgeon", "Moon sturgeon", "Esturgeon lunaire", ["lake"], 8, 2, 260, .92, ["#c9c4e8", "#f3f0ff", "#8a84c0"], [100, 200], { night: 1, long: 1, shine: 1 }],
  ].map(([id, en, fr, where, lv, w, price, diff, col, size, cond]) => ({ id, en, fr, where, lv, w, price, diff, col, size, cond: cond || {} }));
  const JUNK = { id: "boot", en: "Old boot", fr: "Vieille botte", price: 1, junk: true, col: ["#7a5a3a", "#5a3a2a", "#3a2a1a"], size: [25, 30], cond: {} };
  const name = sp => T(sp.en, sp.fr);

  function fishSVG(sp, size = 120) {
    if (sp.junk) return `<svg viewBox="0 0 120 80" width="${size}" aria-hidden="true"><path d="M30,10 L62,10 L64,46 C84,46 104,50 106,62 L106,70 L26,70 Z" fill="#7a5a3a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M26,62 L106,62" stroke="${O}" stroke-width="3"/><path d="M40,20 l14,0 M40,30 l14,0" stroke="#d9c39c" stroke-width="2"/><circle cx="92" cy="20" r="5" fill="#6fbf73"/></svg>`;
    const [body, belly, fin] = sp.col, c = sp.cond;
    const len = c.eel ? 1.35 : c.long ? 1.18 : 1;
    const bw = 70 * len, cx = 58;
    const bodyPath = c.eel
      ? `M14,40 C30,22 70,30 98,36 C110,38 114,42 112,46 C100,52 70,54 40,48 C28,46 18,46 14,40 Z`
      : `M${cx - bw / 2},40 C${cx - bw / 2 + 10},${18} ${cx + bw / 2 - 16},${16} ${cx + bw / 2},38 C${cx + bw / 2 - 10},${58} ${cx - bw / 2 + 14},${62} ${cx - bw / 2},40 Z`;
    const tailX = c.eel ? 14 : cx - bw / 2;
    const spots = c.spots ? [[cx - 6, 30, 6], [cx + 10, 40, 5], [cx - 16, 44, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.spots}"/>`).join("") : "";
    const pale = c.spotsPale ? [[cx - 12, 32], [cx, 28], [cx + 12, 34], [cx - 4, 42], [cx + 8, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#fff" opacity=".7"/>`).join("") : "";
    const stripes = c.stripes ? [cx - 12, cx, cx + 12].map(x => `<path d="M${x},24 C${x - 2},34 ${x - 2},44 ${x},54" stroke="${fin}" stroke-width="4" opacity=".55" fill="none"/>`).join("") : "";
    const band = c.band ? `<path d="M${cx - bw / 2 + 8},40 C${cx},36 ${cx + 20},36 ${cx + bw / 2 - 6},38" stroke="${c.band}" stroke-width="6" opacity=".7" fill="none"/>` : "";
    const lantern = c.lantern ? `<path d="M${cx + 20},20 C${cx + 30},6 ${cx + 44},8 ${cx + 46},14" stroke="${fin}" stroke-width="2.4" fill="none"/><circle cx="${cx + 47}" cy="15" r="6" fill="#fff6a8" stroke="${O}" stroke-width="2"/><circle cx="${cx + 47}" cy="15" r="12" fill="#fff6a8" opacity=".35"/>` : "";
    const whisk = c.whiskers ? `<path d="M${cx + bw / 2 - 4},42 q10,4 16,12 M${cx + bw / 2 - 6},44 q6,8 8,16" stroke="${O}" stroke-width="1.6" fill="none"/>` : "";
    const shine = c.shine ? `<path d="M${cx - 10},24 l3,-7 3,7 7,3 -7,3 -3,7 -3,-7 -7,-3 Z" fill="#fff" opacity=".9"/>` : "";
    return `<svg viewBox="0 0 120 80" width="${size}" aria-hidden="true">
      <path d="M${tailX + 4},40 L${tailX - 12},${c.eel ? 34 : 24} L${tailX - 8},40 L${tailX - 12},${c.eel ? 46 : 56} Z" fill="${fin}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
      ${c.eel ? "" : `<path d="M${cx - 8},${20} C${cx},8 ${cx + 12},10 ${cx + 16},${20} Z" fill="${fin}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`}
      <path d="${bodyPath}" fill="${body}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M${cx - bw / 2 + 10},44 C${cx - 6},${56} ${cx + 18},${54} ${cx + bw / 2 - 8},42 C${cx + 10},50 ${cx - 10},50 ${cx - bw / 2 + 10},44 Z" fill="${belly}" opacity=".9"/>
      ${stripes}${band}${spots}${pale}
      <path d="M${cx - 2},44 C${cx + 6},54 ${cx + 12},54 ${cx + 14},46 Z" fill="${fin}" stroke="${O}" stroke-width="2"/>
      <circle cx="${cx + bw / 2 - 12}" cy="35" r="4.6" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="${cx + bw / 2 - 11}" cy="35" r="2.4" fill="${O}"/>
      <path d="M${cx + bw / 2 - 2},42 q-4,2 -6,0" stroke="${O}" stroke-width="2" fill="none"/>
      ${lantern}${whisk}${shine}
    </svg>`;
  }

  /* which fish can bite here, now? */
  function pool(spot, level, weather, night, bait) {
    return SPECIES.filter(sp => sp.where.includes(spot) && sp.lv <= level
      && (!sp.cond.night || night) && (!sp.cond.weather || sp.cond.weather === weather))
      .map(sp => ({ sp, w: sp.w * (bait && sp.price >= 40 ? 2.4 : 1) * (sp.cond.weather ? 1.6 : 1) * (sp.cond.night && night ? 1.4 : 1) }));
  }
  function roll(spot, level, weather, night, bait) {
    if (Math.random() < .05) return JUNK;
    const P = pool(spot, level, weather, night, bait);
    let t = Math.random() * P.reduce((a, b) => a + b.w, 0);
    for (const p of P) { t -= p.w; if (t <= 0) return p.sp; }
    return P[0] ? P[0].sp : SPECIES[0];
  }

  /* ---------------- the mini-game ---------------- */
  let ov = null, raf = 0;
  function close() { cancelAnimationFrame(raf); if (ov) { ov.remove(); ov = null; } }

  function start(o) {
    close();
    ov = document.createElement("div");
    ov.className = `mg fishing spot-${o.spot}${o.night ? " night" : ""}`;
    ov.innerHTML = `
      <div class="mg-top"><div class="mg-title">🎣 ${T("Glimmer Reel", "Glimmer Reel")} · ${o.spot === "lake" ? T("Lake Lumi", "Lac Lumi") : T("Willow Park pond", "Étang du parc")}</div>
        <button class="mg-x" aria-label="${T("Stop fishing", "Arrêter")}">✕</button></div>
      <div class="fish-water"><div class="ripples"></div><div class="fish-sprite"></div><div class="splash"></div><div class="bobber"></div><div class="fish-shadow"></div><div class="line"></div>
        <svg class="rod" viewBox="0 0 200 300" preserveAspectRatio="none"><path d="M196,300 L110,40" stroke="#6b4a3a" stroke-width="7" stroke-linecap="round"/><path d="M196,300 L170,222" stroke="#2b2b2b" stroke-width="10" stroke-linecap="round"/><circle cx="172" cy="236" r="10" fill="#c9ccd2" stroke="#3f2a3a" stroke-width="3"/></svg>
        <div class="streak"></div></div>
      <div class="mg-panel">
        <div class="mg-msg"></div>
        <div class="meter cast"><i class="fill"></i></div>
        <div class="reel">
          <div class="reel-row"><span>${T("Tension", "Tension")}</span><div class="tension"><i class="zone"></i><i class="needle"></i></div></div>
          <div class="reel-row"><span>${T("Catch", "Prise")}</span><div class="progress"><i></i></div></div>
        </div>
        <button class="btn primary big mg-act"></button>
        <div class="mg-sub"></div>
      </div>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add("in"));
    const $ = s => ov.querySelector(s);
    const msg = (t, sub = "") => { $(".mg-msg").innerHTML = t; $(".mg-sub").textContent = sub; };
    const act = $(".mg-act");
    ov.querySelector(".mg-x").onclick = () => { close(); o.onClose && o.onClose(); };

    const lvl = o.level;
    let phase = "cast", t0 = performance.now(), power = 0, sp = null, biteAt = 0, nibbles = [], tension = 40, prog = 25, holding = false, surge = 0;
    const zoneW = Math.min(46, 26 + lvl * 2.2);         // safe zone width in %, better rods → wider
    let zoneC = 55;

    const setPhase = p => {
      phase = p; t0 = performance.now(); ov.dataset.phase = p;
      if (p === "cast") { msg(T("Tap to cast — stop the meter in the sparkle!", "Touche pour lancer — arrête la jauge dans l'étincelle !")); act.textContent = T("🎣 Cast", "🎣 Lancer"); }
      if (p === "wait") {
        msg(T("Wait for it…", "Patience…"), T("Tap when the bobber dives — not on nibbles!", "Touche quand le bouchon plonge — pas aux touches légères !"));
        act.textContent = T("⏳ Hook!", "⏳ Ferrer !");
        sp = roll(o.spot, lvl, o.weather, o.night, o.bait);
        const wait = 1600 + Math.random() * 3200;
        biteAt = t0 + wait;
        nibbles = Array.from({ length: Math.floor(Math.random() * 3) }, () => t0 + Math.random() * (wait - 500));
      }
      if (p === "reel") {
        const sz = .55 + Math.min(1, (sp.size[1] || 30) / 120) * .7;
        sprite.innerHTML = fishSVG(sp, Math.round(110 * sz)); sprite.classList.add("on");
        const sp_ = $(".splash"); sp_.classList.remove("go"); void sp_.offsetWidth; sp_.classList.add("go");
        msg(T("<b>Hold</b> to reel · <b>release</b> to ease off", "<b>Maintiens</b> pour mouliner · <b>relâche</b> pour détendre"), T("Keep the needle in the green", "Garde l'aiguille dans le vert"));
        act.textContent = T("🌀 Hold to reel", "🌀 Maintenir");
        tension = 45; prog = 25; zoneC = 55;
      }
    };
    setPhase("cast");

    const bob = $(".bobber"), shadow = $(".fish-shadow"), water = $(".fish-water"), sprite = $(".fish-sprite");
    let streak = 0;
    const fail = text => {
      phase = "done"; ov.dataset.phase = "done"; streak = 0; sprite.classList.remove("on"); $(".streak").textContent = "";
      msg(text); act.textContent = T("🎣 Try again", "🎣 Réessayer"); if (window.Sfx) Sfx.play("sad");
      o.onMiss && o.onMiss();
    };
    const success = () => {
      phase = "done"; ov.dataset.phase = "caught";
      const size = Math.round(sp.size[0] + Math.random() * (sp.size[1] - sp.size[0]));
      sprite.classList.remove("on");
      if (!sp.junk) streak += 1;
      const res = o.onCatch ? o.onCatch(sp, size, streak) : {};
      $(".streak").textContent = streak >= 2 ? `🔥 ×${streak}` : "";
      if (window.Sfx) Sfx.play(sp.junk ? "blip" : "chime");
      $(".mg-msg").innerHTML = `<div class="catch-card ${sp.junk ? "junk" : ""}">${res.isNew ? `<span class="new">${T("NEW!", "NOUVEAU !")}</span>` : ""}
        <div class="cc-fish">${fishSVG(sp, 150)}</div><b>${name(sp)}</b><small>${size} cm · ${sp.price} 🌸${res.xp ? ` · +${res.xp} XP` : ""}</small></div>`;
      if (res.record) $(".mg-msg .catch-card").insertAdjacentHTML("beforeend", `<em class="rec">📏 ${T("New size record!", "Nouveau record de taille !")}</em>`);
      $(".mg-sub").textContent = res.levelUp ? T(`⭐ Fishing level ${res.levelUp}! New fish can bite now.`, `⭐ Pêche niveau ${res.levelUp} ! De nouveaux poissons mordent.`) : "";
      act.textContent = T("🎣 Cast again", "🎣 Relancer");
    };

    const down = e => {
      e.preventDefault();
      if (phase === "cast") {
        const good = Math.abs(power - .82) < .1;
        bob.style.setProperty("--d", (30 + power * 50) + "%");
        if (window.Sfx) Sfx.play("blip");
        msg(good ? T("✨ Perfect cast!", "✨ Lancer parfait !") : T("Nice cast!", "Joli lancer !"));
        o.bait = o.bait || good;
        setTimeout(() => setPhase("wait"), 400);
        phase = "flying";
      } else if (phase === "wait") {
        const now = performance.now();
        if (now >= biteAt && now <= biteAt + (sp.junk ? 1200 : 1000 - sp.diff * 420 + lvl * 30)) { if (window.Sfx) Sfx.play("pop"); setPhase("reel"); }
        else if (now < biteAt) fail(T("Too early — you scared it away! 🐟💨", "Trop tôt — il a eu peur ! 🐟💨"));
      } else if (phase === "reel") { holding = true; }
      else if (phase === "done") { setPhase("cast"); }
    };
    const up = () => { holding = false; };
    act.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    act.addEventListener("pointercancel", up);
    const key = e => { if (e.key === " " || e.key === "Enter") { if (e.type === "keydown" && !e.repeat) down(e); if (e.type === "keyup") up(); } };
    window.addEventListener("keydown", key); window.addEventListener("keyup", key);
    const origClose = close;
    ov._cleanup = () => { window.removeEventListener("pointerup", up); window.removeEventListener("keydown", key); window.removeEventListener("keyup", key); };

    let last = performance.now();
    const loop = now => {
      if (!ov) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const el = (now - t0) / 1000;
      if (phase === "cast") {
        power = (Math.sin(el * 3.2 - Math.PI / 2) + 1) / 2;
        $(".meter.cast .fill").style.width = (power * 100) + "%";
      }
      if (phase === "wait") {
        const nib = nibbles.some(n => now > n && now < n + 260);
        const bite = now >= biteAt;
        bob.classList.toggle("nibble", nib && !bite);
        bob.classList.toggle("bite", bite);
        if (bite && !bob._sfx) { bob._sfx = 1; if (window.Sfx) Sfx.play("squeak"); }
        if (bite && now > biteAt + (sp.junk ? 1200 : 1000 - sp.diff * 420 + lvl * 30)) { bob.classList.remove("bite"); bob._sfx = 0; fail(T("It got away… too slow! 🐟", "Il s'est échappé… trop lent ! 🐟")); }
      } else { bob.classList.remove("nibble", "bite"); bob._sfx = 0; }
      if (phase === "reel") {
        // the fish fights: surges push tension around, the safe zone drifts
        const d = sp.diff;
        if (Math.random() < dt * (0.8 + d * 2.2)) surge = (Math.random() - .35) * (30 + d * 70);
        surge *= Math.pow(.15, dt);
        zoneC += Math.sin(el * (0.7 + d * 1.6)) * dt * (6 + d * 22);
        zoneC = Math.max(zoneW / 2 + 4, Math.min(96 - zoneW / 2, zoneC));
        tension += ((holding ? 62 : -48) + surge) * dt;
        tension = Math.max(0, Math.min(100, tension));
        const inZone = Math.abs(tension - zoneC) <= zoneW / 2;
        prog += (inZone ? (holding ? 22 : 9) : -(10 + d * 14)) * dt;
        $(".tension .zone").style.left = (zoneC - zoneW / 2) + "%"; $(".tension .zone").style.width = zoneW + "%";
        $(".tension .needle").style.left = tension + "%";
        $(".tension").classList.toggle("danger", tension > 90);
        $(".progress i").style.width = Math.max(0, prog) + "%";
        const fx_ = 50 + Math.sin(el * (1.4 + d * 2)) * 28 + surge * .15;
        shadow.style.setProperty("--x", fx_ + "%");
        sprite.style.left = fx_ + "%"; sprite.style.top = (78 - prog * .3) + "%";
        sprite.style.transform = `translate(-50%,-50%) scaleX(${Math.cos(el * (1.4 + d * 2)) > 0 ? 1 : -1}) rotate(${surge * .2}deg)`;
        water.classList.toggle("tense", tension > 80);
        if (tension >= 100) fail(T("Snap! The line broke. 💥", "Clac ! La ligne a cassé. 💥"));
        else if (prog <= 0) fail(T("It wriggled free… 🐟💨", "Il s'est libéré… 🐟💨"));
        else if (prog >= 100) success();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  window.Fishing = { SPECIES, JUNK, fishSVG, start, close: () => { if (ov && ov._cleanup) ov._cleanup(); close(); }, name, pool };
})();
