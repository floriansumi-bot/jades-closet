/* minigames.js — "Café shift" (cooking timing games) and "Starlight Lanes" (bowling).
 * Original designs. Depend on app.js globals + life.js. */
(function () {
  const T = (en, fr) => (window.I18N && I18N.lang === "fr" ? fr : en);
  const sfx = k => window.Sfx && Sfx.play(k);
  const stars = n => `<span class="stars-h">${"<i class=on>★</i>".repeat(n)}${"<i>★</i>".repeat(3 - n)}</span>`;

  function overlay(cls, html) {
    const ov = document.createElement("div");
    ov.className = "mg " + cls; ov.innerHTML = html;
    document.body.appendChild(ov); requestAnimationFrame(() => ov.classList.add("in"));
    return ov;
  }

  /* =========================== CAFÉ SHIFT =========================== */
  const STEP = {
    chop: ["🔪", "Chop!", "Coupe !", "Tap fast — 8 chops before time runs out", "Tape vite — 8 coups avant la fin"],
    stir: ["🥄", "Stir!", "Mélange !", "Swirl your finger round the bowl — 3 full turns", "Fais tourner ton doigt dans le bol — 3 tours"],
    pour: ["🫗", "Pour!", "Verse !", "Hold to pour, let go on the line", "Maintiens pour verser, lâche sur la ligne"],
    toast: ["🔥", "Toast!", "Dore !", "Tap when the needle is golden", "Tape quand l'aiguille est dorée"],
    decorate: ["✨", "Decorate!", "Décore !", "Tap each sparkle before it fades", "Tape chaque étincelle avant qu'elle disparaisse"],
  };
  const FOODS = { chop: ["🍓", "🥬", "🍞", "🥝", "🍅"], stir: ["🥣"], pour: ["🥛", "🍯", "🍫"], toast: ["🍞", "🥞", "🥚"], decorate: ["🍰"] };

  let combo = 0;
  function runStep(kind, area, done) {
    const [ico, en, fr, hen, hfr] = STEP[kind];
    area.innerHTML = `<div class="step-head"><span>${ico}</span><b>${T(en, fr)}</b><small>${T(hen, hfr)}</small></div><div class="step-play step-${kind}"></div><div class="tbar"><i></i></div>`;
    const play = area.querySelector(".step-play"), tbar = area.querySelector(".tbar i");
    let over = false, raf, t0 = performance.now();
    const finish = score => { if (over) return; over = true; cancelAnimationFrame(raf); play.classList.add("fin");
      combo = score > .85 ? combo + 1 : 0;
      area.insertAdjacentHTML("beforeend", `<div class="step-score s${score > .85 ? 3 : score > .55 ? 2 : score > .2 ? 1 : 0}">${score > .85 ? T("Perfect!", "Parfait !") : score > .55 ? T("Nice!", "Bien !") : score > .2 ? T("Okay…", "Bof…") : T("Oops!", "Oups !")}${combo >= 2 ? `<small>🔥 ${T("combo", "combo")} ×${combo}</small>` : ""}</div>`);
      sfx(score > .55 ? "blip" : "sad"); setTimeout(() => done(score), 750); };
    const timer = (secs, onEnd) => { const tick = t => { const k = (t - t0) / 1000 / secs; tbar.style.width = Math.max(0, 100 - k * 100) + "%"; if (k >= 1) return onEnd(); if (!over) raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); };

    if (kind === "chop") {
      const food = FOODS.chop[Math.floor(Math.random() * 5)], need = 8; let n = 0;
      play.innerHTML = `<div class="board"><span class="food">${food}</span><div class="slices"></div><span class="knife">🔪</span></div>`;
      play.onpointerdown = e => { e.preventDefault(); if (over) return; n++; sfx("pop"); play.classList.remove("chopped"); void play.offsetWidth; play.classList.add("chopped");
        play.querySelector(".slices").insertAdjacentHTML("beforeend", `<i style="--r:${Math.random() * 40 - 20}deg">${food}</i>`);
        if (n >= need) finish(1); };
      timer(4.2, () => finish(n / need));
    }
    if (kind === "stir") {
      play.innerHTML = `<div class="bowl"><div class="batter"></div><span class="spoon">🥄</span><div class="turns">0 / 3</div></div>`;
      const bowl = play.querySelector(".bowl"); let last = null, acc = 0, down = false;
      const ang = e => { const r = bowl.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); };
      bowl.onpointerdown = e => { down = true; last = ang(e); bowl.setPointerCapture(e.pointerId); };
      bowl.onpointermove = e => { if (!down || over) return; const a = ang(e); let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; acc += Math.abs(d); last = a;
        const turns = acc / (2 * Math.PI); bowl.style.setProperty("--rot", (acc * 57) + "deg"); play.querySelector(".turns").textContent = `${Math.min(3, turns).toFixed(1)} / 3`;
        if (turns >= 3) finish(1); };
      bowl.onpointerup = () => { down = false; };
      timer(5.5, () => finish(acc / (2 * Math.PI) / 3));
    }
    if (kind === "pour") {
      const lo = .62 + Math.random() * .12, hi = lo + .12; let fill = 0, hold = false, started = false;
      play.innerHTML = `<div class="cup"><div class="liquid"></div><div class="target" style="bottom:${lo * 100}%;height:${(hi - lo) * 100}%"></div></div><button class="btn primary big pourbtn">🫗 ${T("Hold", "Maintenir")}</button>`;
      const btn = play.querySelector(".pourbtn"), liq = play.querySelector(".liquid");
      btn.onpointerdown = e => { e.preventDefault(); hold = true; started = true; play.classList.add("pouring"); };
      const rel = () => { if (!hold) return; hold = false; play.classList.remove("pouring"); const mid = (lo + hi) / 2;
        finish(fill > 1 ? 0 : fill >= lo && fill <= hi ? 1 - Math.abs(fill - mid) / (hi - lo) * .3 : Math.max(0, 1 - Math.abs(fill - mid) * 4)); };
      btn.onpointerup = rel; btn.onpointerleave = rel;
      let last = performance.now();
      const tick = t => { const dt = (t - last) / 1000; last = t; if (hold) { fill += dt * .42; liq.style.height = Math.min(100, fill * 100) + "%"; if (fill > 1.02) { hold = false; finish(0); } }
        const k = (t - t0) / 1000 / 7; tbar.style.width = Math.max(0, 100 - k * 100) + "%"; if (k >= 1 && !started) return finish(0); if (!over) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }
    if (kind === "toast") {
      const zc = .55 + Math.random() * .25, zw = .14, speed = 1.3 + Math.random() * .5;
      play.innerHTML = `<div class="heat"><div class="golden" style="left:${(zc - zw / 2) * 100}%;width:${zw * 100}%"></div><i class="needle"></i></div><div class="pan">${FOODS.toast[Math.floor(Math.random() * 3)]}</div><button class="btn primary big">🔥 ${T("Flip!", "Retourne !")}</button>`;
      const nd = play.querySelector(".needle"); let x = 0;
      const tick = t => { const s = (t - t0) / 1000; x = (Math.sin(s * speed * 2.2 - Math.PI / 2) + 1) / 2; nd.style.left = x * 100 + "%"; play.querySelector(".pan").style.filter = `sepia(${x}) brightness(${1.1 - x * .5})`;
        const k = s / 6; tbar.style.width = Math.max(0, 100 - k * 100) + "%"; if (k >= 1) return finish(0); if (!over) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
      play.querySelector("button").onpointerdown = e => { e.preventDefault(); const d = Math.abs(x - zc); finish(d <= zw / 2 ? 1 - d / zw * .3 : Math.max(0, 1 - (d - zw / 2) * 5)); };
    }
    if (kind === "decorate") {
      play.innerHTML = `<div class="plate"><span class="dish">🍰</span></div>`;
      const plate = play.querySelector(".plate"); let hits = 0, shown = 0; const total = 5;
      const spawn = () => { if (over) return; if (shown >= total) return finish(hits / total); shown++;
        const s = document.createElement("button"); s.className = "spark"; s.textContent = ["✨", "🍓", "💗", "🌸", "⭐"][shown - 1];
        s.style.left = 12 + Math.random() * 70 + "%"; s.style.top = 10 + Math.random() * 65 + "%";
        s.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); hits++; sfx("pop"); s.classList.add("hit"); setTimeout(() => s.remove(), 200); };
        plate.appendChild(s); setTimeout(() => { if (!s.classList.contains("hit")) { s.classList.add("gone"); setTimeout(() => s.remove(), 200); } spawn(); }, 900); };
      spawn(); tbar.style.width = "100%";
    }
  }

  function startShift() {
    if (state.life.shifts === state.day && state.life.shiftCount >= 2) return toast(T("☕ Théo: “Two shifts is plenty! Come back tomorrow.”", "☕ Théo : « Deux services, ça suffit ! Reviens demain. »"));
    const lv = Life.skillLv("cooking");
    const menu = Life.RECIPES.filter(r => r.lv <= lv);
    const custPool = state.present.map(npcById).filter(Boolean);
    const orders = Array.from({ length: 3 }, () => ({ r: menu[Math.floor(Math.random() * menu.length)], who: custPool.length && Math.random() < .7 ? custPool[Math.floor(Math.random() * custPool.length)] : null }));
    const ov = overlay("cafeshift", `<div class="mg-top"><div class="mg-title">☕ ${T("Café shift", "Service au café")} · ${T("Cooking", "Cuisine")} ${T("Lv", "niv.")} ${lv}</div><button class="mg-x">✕</button></div>
      <div class="ticket-row"></div><div class="kitchen"></div>`);
    ov.querySelector(".mg-x").onclick = () => { ov.remove(); render(); };
    const results = [];
    const kitchen = ov.querySelector(".kitchen");
    const tickets = () => { ov.querySelector(".ticket-row").innerHTML = orders.map((o, i) => `<div class="ticket ${i < results.length ? "done" : i === results.length ? "cur" : ""}"><span>${o.r.e}</span><b>${T(o.r.en, o.r.fr)}</b><small>${i < results.length ? stars(results[i]) : o.who ? esc(o.who.name) : T("Customer", "Client")}</small></div>`).join(""); };
    const doOrder = i => {
      tickets();
      if (i >= orders.length) return summary();
      const o = orders[i];
      kitchen.innerHTML = `<div class="order-intro">${o.who ? `<div class="cust">${bust(o.who, state.npcLooks[o.who.id], "happy")}</div>` : `<div class="cust anon">🧑</div>`}
        <div class="bubble">${o.who ? `<b>${esc(o.who.name)}</b>` : ""}${T(`One ${o.r.en}, please!`, `Un·e ${o.r.fr}, s'il te plaît !`)} ${o.r.e}</div>
        <div class="steps">${o.r.steps.map(s => `<span>${STEP[s][0]} ${T(STEP[s][1], STEP[s][2])}</span>`).join("<i>→</i>")}</div>
        <button class="btn primary big go">👩‍🍳 ${T("Start", "C'est parti")}</button></div>`;
      kitchen.querySelector(".go").onclick = () => {
        const scores = []; const area = document.createElement("div"); area.className = "step-area"; kitchen.innerHTML = ""; kitchen.appendChild(area);
        const next = k => { if (k >= o.r.steps.length) {
            const avg = scores.reduce((a, b) => a + b, 0) / scores.length, st = avg > .85 ? 3 : avg > .55 ? 2 : avg > .2 ? 1 : 0;
            results.push(st);
            let gainTxt = "";
            if (o.who && st >= 2) { const g = gain(o.who.id, st === 3 ? 2 : 1); gainTxt = g.real ? ` · +${g.real} ❤` : ""; }
            kitchen.innerHTML = `<div class="served"><div class="dish-big">${o.r.e}</div><div class="stars s${st}">${stars(st)}</div>
              <p>${o.who ? `<b>${esc(o.who.name)}:</b> ` : ""}${[T("Um… thanks?", "Euh… merci ?"), T("Not bad!", "Pas mal !"), T("Yum, this is great!", "Miam, c'est super !"), T("Chef's kiss. 🤌 Perfect!", "Le baiser du chef. 🤌 Parfait !")][st]}${gainTxt}</p>
              <button class="btn primary">${i < orders.length - 1 ? T("Next order →", "Commande suivante →") : T("Finish shift", "Finir le service")}</button></div>`;
            sfx(st >= 2 ? "chime" : "sad");
            kitchen.querySelector("button").onclick = () => doOrder(i + 1);
            return; }
          runStep(o.r.steps[k], area, s => { scores.push(s); next(k + 1); }); };
        next(0);
      };
    };
    const summary = () => {
      const total = results.reduce((a, b) => a + b, 0), avg = total / results.length;
      const wage = 12, tips = total * (3 + Life.skillLv("cooking"));
      state.petals += wage + tips;
      const xp = 6 + total * 4, up = Life.addXp("cooking", xp);
      if (state.life.shifts !== state.day) { state.life.shifts = state.day; state.life.shiftCount = 0; }
      state.life.shiftCount++;
      const best = orders[results.indexOf(Math.max(...results))].r;
      if (Math.max(...results) >= 2) Life.addBag("d:" + best.id);
      Life.event("shift", { stars: Math.round(avg) });
      save();
      kitchen.innerHTML = `<div class="served"><h2>${T("Shift done!", "Service terminé !")}</h2><div class="stars s${Math.round(avg)}">${stars(Math.round(avg))}</div>
        <div class="pay"><span>💼 ${T("Wage", "Salaire")} <b>${wage} 🌸</b></span><span>🪙 ${T("Tips", "Pourboires")} <b>${tips} 🌸</b></span><span>⭐ <b>+${xp} XP</b></span></div>
        ${Math.max(...results) >= 2 ? `<p>${T(`Théo lets you take a ${best.en} ${best.e} home (it's in your bag — great as a gift!)`, `Théo te laisse emporter un·e ${best.fr} ${best.e} (dans ton sac — parfait en cadeau !)`)}</p>` : ""}
        <button class="btn primary">${T("Back to the café", "Retour au café")}</button></div>`;
      kitchen.querySelector("button").onclick = () => { ov.remove(); render(); };
      if (window.confetti && avg >= 2.5) confetti();
    };
    doOrder(0);
  }

  /* =========================== BOWLING =========================== */
  const SKILL = { m1: .4, m2: .62, m3: .55, m4: .8, m5: .5 };
  function openBowling() {
    state.playerAt = "bowling"; save();
    const friends = state.present.map(npcById).filter(n => n && levelOf(Math.max(0, rel(n.id).aff)) >= 1);
    const enemies = state.present.map(npcById).filter(n => n && rel(n.id).aff < 0);
    modal(`<div class="shop bowling-lobby">
      <div class="shop-head"><span class="shop-ico">🎳</span><div><h2>Starlight Lanes</h2><p class="muted">${T("Neon, disco ball, rental shoes. 5 frames a game · 5 🌸", "Néons, boule disco, chaussures de location. 5 frames par partie · 5 🌸")} · <b>${state.petals} 🌸</b></p></div></div>
      <div class="rows">
        <div class="row"><span class="emo">🎳</span><div class="grow"><b>${T("Practice solo", "Entraînement solo")}</b><small>${T("Bowling", "Bowling")} ${T("Lv", "niv.")} ${Life.skillLv("bowling")}</small></div><button class="btn primary sm" data-bowl="">${T("Play", "Jouer")}</button></div>
        ${friends.map(n => `<div class="row">${bust(n, state.npcLooks[n.id], "happy")}<div class="grow"><b>${T("Invite", "Inviter")} ${esc(n.name)}</b><small>${Life.persLabel(n.id)} · ${["🙂", "🙂", "😎", "🔥", "🔥"][Math.round((SKILL[n.id] || .5) * 4)]} ${T("skill", "niveau")}</small></div>
          <button class="btn primary sm" data-bowl="${n.id}" ${rel(n.id).t.bowl ? "disabled" : ""}>${rel(n.id).t.bowl ? T("Played", "Joué") : T("Invite", "Inviter")}</button></div>`).join("")}
        ${enemies.map(n => `<div class="row muted"><span class="emo">😤</span><div class="grow"><b>${esc(n.name)}</b><small>${T("won't play with you.", "refuse de jouer avec toi.")}</small></div></div>`).join("")}
        ${!friends.length ? `<p class="muted small">${T("Become acquaintances with someone to invite them.", "Deviens connaissance avec quelqu'un pour l'inviter.")}</p>` : ""}
      </div>
      <button class="btn ghost" data-close>${T("Leave", "Sortir")}</button></div>`, { cls: "sheet" });
    document.querySelectorAll("[data-bowl]").forEach(b => b.onclick = () => {
      if (state.petals < 5) return toast(T("You need 5 🌸 for a lane.", "Il te faut 5 🌸 pour une piste."));
      state.petals -= 5; save(); closeModal(true); playBowling(b.dataset.bowl ? npcById(b.dataset.bowl) : null);
    });
  }

  function scoreFrames(rolls, frames) {
    let i = 0, total = 0; const out = [];
    for (let f = 0; f < frames; f++) {
      if (rolls[i] == null) { out.push(null); continue; }
      if (rolls[i] === 10) { if (rolls[i + 1] == null || rolls[i + 2] == null) { out.push(null); i++; continue; } total += 10 + rolls[i + 1] + rolls[i + 2]; out.push(total); i++; }
      else { if (rolls[i + 1] == null) { out.push(null); i += 2; continue; }
        const fr = rolls[i] + rolls[i + 1];
        if (fr === 10) { if (rolls[i + 2] == null) { out.push(null); i += 2; continue; } total += 10 + rolls[i + 2]; } else total += fr;
        out.push(total); i += 2; }
    }
    return out;
  }
  function frameMarks(rolls, frames) {   // per-frame display strings
    const out = []; let i = 0;
    for (let f = 0; f < frames; f++) {
      const last = f === frames - 1, a = rolls[i], b = rolls[i + 1], c = rolls[i + 2];
      const m = (v, prev) => v == null ? "" : v === 10 && (prev == null || prev === 10) ? "X" : prev != null && prev !== 10 && prev + v === 10 ? "/" : v === 0 ? "–" : String(v);
      if (!last) { if (a === 10) { out.push(["X", ""]); i++; } else { out.push([m(a), m(b, a)]); i += 2; } }
      else out.push([m(a), a === 10 ? m(b) : m(b, a), c == null ? "" : (a === 10 && b !== 10) ? m(c, b) : (a !== 10 && a + b === 10) ? m(c) : m(c, b === 10 ? null : b)]);
    }
    return out;
  }
  function frameDone(rolls, frames) {   // is the current player's game over?
    let i = 0, f = 0;
    while (f < frames - 1) { if (rolls[i] == null) return false; if (rolls[i] === 10) i++; else { if (rolls[i + 1] == null) return false; i += 2; } f++; }
    const a = rolls[i], b = rolls[i + 1], c = rolls[i + 2];
    if (a == null || b == null) return false;
    if (a === 10 || a + b === 10) return c != null;
    return true;
  }
  const curFrame = (rolls, frames) => { let i = 0, f = 0; while (f < frames - 1 && rolls[i] != null) { if (rolls[i] === 10) i++; else { if (rolls[i + 1] == null) return f; i += 2; } f++; } return f; };

  function playBowling(friend) {
    const FR = 5;
    const players = [{ name: state.player.name, me: true, rolls: [] }].concat(friend ? [{ name: friend.name, npc: friend, rolls: [], skill: SKILL[friend.id] || .5 }] : []);
    const ov = overlay("bowling", `<div class="mg-top"><div class="mg-title">🎳 Starlight Lanes</div><button class="mg-x">✕</button></div>
      <div class="scoreboard"></div>
      <div class="lane-wrap"><canvas width="300" height="620"></canvas><div class="lane-msg"></div>${friend ? `<div class="rival">${bust(friend, state.npcLooks[friend.id], "happy")}<div class="rbub"></div></div>` : ""}</div>
      <div class="mg-panel"><div class="meters"><div class="meter power"><span>${T("Power", "Force")}</span><div><i></i></div></div><div class="meter curve"><span>${T("Spin", "Effet")}</span><div><i></i></div></div></div>
        <button class="btn primary big mg-act"></button></div>`);
    const cv = ov.querySelector("canvas"), g = cv.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = 300 * dpr; cv.height = 620 * dpr; g.scale(dpr * 3, dpr); // lane: 100 units wide → 300px; y units 1:1
    const LW = 100, BR = 6.5, PR = 3.6;
    const pinStart = () => { const P = []; let id = 0; for (let row = 0; row < 4; row++) for (let k = 0; k <= row; k++) P.push({ id: id++, x: 50 + (k - row / 2) * 12, y: 140 - row * 12, vx: 0, vy: 0, down: false, gone: false, a: 0 }); return P; };
    let pins = pinStart(), ball = null, phase = "aim", t0 = performance.now(), aim = 50, power = 0, curve = 0, turn = 0, standingBefore = 10, raf, closed = false;
    const btn = ov.querySelector(".mg-act"), msg = ov.querySelector(".lane-msg");
    const say = (t, ms = 1400) => { msg.textContent = t; msg.classList.add("on"); clearTimeout(say._t); say._t = setTimeout(() => msg.classList.remove("on"), ms); };
    const rivalSay = t => { const b = ov.querySelector(".rbub"); if (!b) return; b.textContent = t; b.classList.add("on"); clearTimeout(rivalSay._t); rivalSay._t = setTimeout(() => b.classList.remove("on"), 1800); };
    ov.querySelector(".mg-x").onclick = () => { closed = true; cancelAnimationFrame(raf); ov.remove(); render(); };

    const board = () => {
      ov.querySelector(".scoreboard").innerHTML = players.map((p, pi) => { const marks = frameMarks(p.rolls, FR), tot = scoreFrames(p.rolls, FR);
        return `<div class="sb-row ${pi === turn ? "cur" : ""}"><b>${esc(p.name)}</b>${marks.map((m, f) => `<div class="fr"><div class="rl">${m.map(x => `<i>${x}</i>`).join("")}</div><span>${tot[f] ?? ""}</span></div>`).join("")}
          <div class="tot">${[...tot].reverse().find(x => x != null) ?? 0}</div></div>`; }).join("");
    };
    const pl = () => players[turn];
    const setPhase = p => {
      phase = p; t0 = performance.now(); ov.dataset.phase = p;
      const human = pl().me;
      btn.style.visibility = human && ["aim", "power", "curve"].includes(p) ? "visible" : "hidden";
      btn.textContent = { aim: T("🎯 Lock aim", "🎯 Viser"), power: T("💪 Set power", "💪 Force"), curve: T("🌀 Set spin & roll!", "🌀 Effet & lancer !") }[p] || "";
      if (!human && p === "aim") aiRoll();
    };
    const trail = [];
    const resetBall = () => { ball = { x: 50, y: 575, vx: 0, vy: 0, moving: false, gutter: false }; trail.length = 0; };
    resetBall();
    const roll = (ax, pw, cu) => {
      aim = ax; power = pw; curve = cu;
      ball = { x: aim, y: 575, vx: 0, vy: -(300 + pw * 260), moving: true, gutter: false, spin: cu };
      standingBefore = pins.filter(p => !p.gone).length;
      setPhase("rolling"); sfx("blip");
    };
    const aiRoll = () => {
      const s = pl().skill; setTimeout(() => {
        if (closed) return;
        const noise = (1 - s) * 16;
        roll(50 + (Math.random() - .5) * noise * 2 + (Math.random() < .5 ? -3 : 3) * s, .72 + (Math.random() - .5) * .3 * (1 - s), (Math.random() - .5) * .8 * (1 - s));
      }, 900);
    };
    btn.addEventListener("pointerdown", e => {
      e.preventDefault();
      if (phase === "aim") { setPhase("power"); }
      else if (phase === "power") { setPhase("curve"); }
      else if (phase === "curve") roll(aim, power, curve);
    });

    const settle = () => {
      const fallen = pins.filter(p => p.down && !p.gone);
      const knocked = fallen.length;
      fallen.forEach(p => { p.gone = true; });
      const P = pl(); P.rolls.push(knocked);
      const fIdx = curFrame(P.rolls, FR);
      const prevInFrame = (() => { // was this the first ball of the frame?
        let i = 0, f = 0; const R = P.rolls; while (i < R.length - 1) { if (f === FR - 1) break; if (R[i] === 10) { i++; f++; } else if (i + 1 < R.length - 1 || i + 1 === R.length - 1) { if (i + 1 >= R.length) break; i += 2; f++; } else break; } return null; })();
      void prevInFrame; void fIdx;
      const left = pins.filter(p => !p.gone).length;
      const strike = knocked === 10 && standingBefore === 10, spare = left === 0 && !strike;
      if (strike) { say("STRIKE! ⚡", 1600); sfx("levelup"); const lw = ov.querySelector(".lane-wrap"); lw.classList.remove("boom"); void lw.offsetWidth; lw.classList.add("boom"); if (!P.me) rivalSay(T("Watch and learn! 😎", "Regarde et apprends ! 😎")); else if (friend) rivalSay(pick([T("No WAY!", "C'est PAS possible !"), T("Okay, show-off! 😆", "Ok, frimeur·se ! 😆")])); }
      else if (spare) { say("SPARE! ✨"); sfx("chime"); }
      else if (knocked === 0) { say(T("Gutter… 😅", "Gouttière… 😅")); if (friend && P.me) rivalSay(pick([T("Ooh, unlucky!", "Oh, pas de chance !"), T("Ha! I mean— so sorry. 😏", "Ha ! Enfin— désolé·e. 😏")])); }
      else say(`${knocked} ${T("pins", "quilles")}`);
      board();
      // decide: same player again (second ball / bonus) or next player
      const R = P.rolls;
      const done = frameDone(R, FR);
      const lastFrame = curFrame(R, FR) === FR - 1;
      let again;
      if (done) again = false;
      else if (lastFrame) { // in 10th-style frame: continue until frame complete
        // reset pins after strike or spare in the last frame
        let i = 0, f = 0; while (f < FR - 1) { if (R[i] === 10) i++; else i += 2; f++; }
        const lf = R.slice(i);
        if (lf.length === 1 && lf[0] === 10) pins = pinStart();
        if (lf.length === 2 && (lf[1] === 10 && lf[0] === 10 || lf[0] + lf[1] === 10)) pins = pinStart();
        again = true;
      } else {
        // normal frame: second ball if first wasn't a strike and frame has one roll so far
        let i = 0, f = 0, firstOfFrame = true;
        while (i < R.length) { if (R[i] === 10) { i++; f++; firstOfFrame = true; } else if (i + 1 < R.length) { i += 2; f++; firstOfFrame = true; } else { firstOfFrame = false; break; } }
        again = !firstOfFrame;
      }
      setTimeout(() => {
        if (closed) return;
        if (!again) {
          pins = pinStart();
          const allDone = players.every(p => frameDone(p.rolls, FR));
          if (allDone) return gameOver();
          turn = (turn + 1) % players.length;
          if (frameDone(pl().rolls, FR)) turn = (turn + 1) % players.length;
          board();
        }
        resetBall(); setPhase("aim");
      }, 1300);
    };
    const gameOver = () => {
      const tot = players.map(p => [...scoreFrames(p.rolls, FR)].reverse().find(x => x != null) || 0);
      const mine = tot[0], strikes = players[0].rolls.filter((r, i) => r === 10).length;
      const xp = Math.round(mine / 3) + strikes * 4 + 5, up = Life.addXp("bowling", xp);
      let line = "";
      if (friend) {
        const r = rel(friend.id); r.t.bowl = true;
        const won = mine > tot[1], close = Math.abs(mine - tot[1]) <= 10, p = Life.pers(friend.id);
        const d = 4 + (close ? 2 : 0) + (p.k === "sassy" && !won ? 2 : 0) + (p.k === "peppy" && won ? -1 : 0);
        const g = gain(friend.id, d);
        if (!r.places.includes("bowling")) { r.places.push("bowling"); addMemory(friend.id, T(`Bowling night with ${friend.name} 🎳`, `Soirée bowling avec ${friend.name} 🎳`), "stage"); }
        line = `<p>${bust(friend, state.npcLooks[friend.id], won ? "laugh" : "love")}<b>${esc(friend.name)}:</b> ${won
          ? (p.k === "sassy" ? T("Fine. FINE. You win. Rematch tomorrow. 💅", "Bon. BON. T'as gagné. Revanche demain. 💅") : T("You're amazing at this! Again sometime?", "T'es trop fort·e ! On remet ça ?"))
          : (p.k === "sassy" ? T("Did you expect anything less? 😌", "Tu t'attendais à quoi ? 😌") : T("That was SO fun, win or lose!", "C'était trop bien, victoire ou pas !"))} ${g.real ? `(+${g.real} ❤)` : ""}</p>`;
      }
      Life.event("bowl", { score: mine });
      save();
      btn.style.visibility = "hidden";
      ov.querySelector(".lane-wrap").insertAdjacentHTML("beforeend", `<div class="bowl-end"><h2>${friend ? (mine > tot[1] ? T("You win! 🏆", "Victoire ! 🏆") : mine === tot[1] ? T("A tie!", "Égalité !") : T(`${friend.name} wins!`, `${friend.name} gagne !`)) : T("Game over!", "Partie terminée !")}</h2>
        <div class="big">${mine}</div><div class="pay"><span>⭐ <b>+${xp} XP</b></span><span>⚡ ${strikes} strike${strikes === 1 ? "" : "s"}</span></div>${line}
        <button class="btn primary">${T("Done", "Terminé")}</button></div>`);
      ov.querySelector(".bowl-end button").onclick = () => { closed = true; cancelAnimationFrame(raf); ov.remove(); render(); };
      if (window.confetti && (!friend || mine > tot[1])) confetti();
    };

    let last = performance.now(), settleT = 0;
    const step = dt => {
      if (!ball.moving) return;
      const prog = Math.max(0, (575 - ball.y) / 450);
      if (!ball.gutter) ball.vx += ball.spin * 34 * prog * dt * (prog > .35 ? 2.2 : .6);
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (!ball.gutter && (ball.x < 4 || ball.x > LW - 4)) { ball.gutter = true; ball.vx = 0; ball.x = ball.x < 50 ? 2 : LW - 2; }
      if (!ball.gutter) pins.forEach(p => { if (p.gone) return; const dx = p.x - ball.x, dy = p.y - ball.y, d = Math.hypot(dx, dy);
        if (d < BR + PR) { const nx = dx / d, ny = dy / d, sp = Math.hypot(ball.vx, ball.vy) * .9;
          p.vx += nx * sp * .95 + ball.vx * .2; p.vy += ny * sp * .95; p.down = true; ball.vx -= nx * sp * .08; ball.vy *= .96;
          p.x = ball.x + nx * (BR + PR); p.y = ball.y + ny * (BR + PR); sfx("pop"); } });
      pins.forEach(p => { if (p.gone) return; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(.18, dt); p.vy *= Math.pow(.18, dt); p.a += (Math.abs(p.vx) + Math.abs(p.vy)) * dt * .2;
        pins.forEach(q => { if (q === p || q.gone) return; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
          if (d < PR * 2 && d > 0) { const sp = Math.hypot(p.vx, p.vy); if (sp > 20) { q.vx += dx / d * sp * .7; q.vy += dy / d * sp * .7; q.down = true; } const o = (PR * 2 - d) / 2; q.x += dx / d * o; q.y += dy / d * o; p.x -= dx / d * o; p.y -= dy / d * o; } });
        if (p.x < 2 || p.x > LW - 2 || p.y < 20) { p.down = true; } });
      if (ball.y < -20) { ball.moving = false; settleT = performance.now() + 900; }
    };
    const draw = () => {
      g.clearRect(0, 0, LW, 620);
      const lg = g.createLinearGradient(0, 0, LW, 0); lg.addColorStop(0, "#e9b97a"); lg.addColorStop(.5, "#f6d6a3"); lg.addColorStop(1, "#e9b97a");
      g.fillStyle = "#24203f"; g.fillRect(0, 0, LW, 620);
      g.fillStyle = lg; g.fillRect(5, 0, LW - 10, 620);
      g.fillStyle = "rgba(160,100,50,.18)"; for (let x = 5; x < LW - 5; x += 4.5) g.fillRect(x, 0, .5, 620);
      g.fillStyle = "#1a1730"; g.fillRect(0, 0, 5, 620); g.fillRect(LW - 5, 0, 5, 620);
      g.fillStyle = "#7a5cff"; [20, 32, 44, 56, 68, 80].forEach(x => { g.beginPath(); g.moveTo(x, 470); g.lineTo(x - 2.4, 478); g.lineTo(x + 2.4, 478); g.fill(); });
      g.fillStyle = "#ff5fa2"; g.fillRect(5, 520, LW - 10, 1.5);
      // aim guide
      if (["aim", "power", "curve"].includes(phase) && pl().me) {
        const tt = (performance.now() - t0) / 1000;
        if (phase === "aim") aim = 50 + Math.sin(tt * 1.6) * 34;
        g.strokeStyle = "rgba(255,95,162,.55)"; g.setLineDash([3, 4]); g.lineWidth = .8; g.beginPath(); g.moveTo(aim, 570);
        for (let k = 0; k <= 20; k++) { const y = 570 - k * 25, pr = k / 20; g.lineTo(aim + (phase === "curve" ? curve * 16 * pr * pr : 0), y); } g.stroke(); g.setLineDash([]);
        ball.x = aim;
      }
      // pins
      pins.forEach(p => { if (p.gone) return; g.save(); g.translate(p.x, p.y);
        if (p.down) { g.rotate(p.a); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(0, 0, PR * .9, PR * 2, 0, 0, 7); g.fill(); g.fillStyle = "#ff3b5c"; g.fillRect(-PR * .9, -PR * .3, PR * 1.8, PR * .5); }
        else { g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.arc(.8, 1.2, PR, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, PR, 0, 7); g.fill(); g.strokeStyle = "#ff3b5c"; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, PR * .55, 0, 7); g.stroke(); }
        g.restore(); });
      // trail
      if (ball && ball.moving) { trail.push([ball.x, ball.y]); if (trail.length > 14) trail.shift(); }
      trail.forEach(([x, y], i) => { g.fillStyle = `rgba(155,123,255,${i / trail.length * .35})`; g.beginPath(); g.arc(x, y, BR * (.4 + i / trail.length * .6), 0, 7); g.fill(); });
      // ball
      if (ball) { g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.arc(ball.x + 1, ball.y + 2, BR, 0, 7); g.fill();
        const bg = g.createRadialGradient(ball.x - 2, ball.y - 2, 1, ball.x, ball.y, BR); bg.addColorStop(0, "#c9b8ff"); bg.addColorStop(1, "#5b3dd6");
        g.fillStyle = bg; g.beginPath(); g.arc(ball.x, ball.y, BR, 0, 7); g.fill();
        g.fillStyle = "#2a1a6a"; [[-1.6, -1.8], [1.4, -2], [0, .4]].forEach(([dx, dy]) => { g.beginPath(); g.arc(ball.x + dx, ball.y + dy, .9, 0, 7); g.fill(); }); }
    };
    const loop = t => {
      if (closed) return;
      const dt = Math.min(.033, (t - last) / 1000); last = t;
      const tt = (t - t0) / 1000;
      if (phase === "power" && pl().me) { power = (Math.sin(tt * 3 - Math.PI / 2) + 1) / 2; ov.querySelector(".meter.power i").style.width = power * 100 + "%"; }
      if (phase === "curve" && pl().me) { curve = Math.sin(tt * 2.6); ov.querySelector(".meter.curve i").style.left = (50 + curve * 50) + "%"; }
      if (phase === "rolling") { for (let k = 0; k < 3; k++) step(dt / 3); if (!ball.moving && t > settleT) { phase = "settling"; settle(); } }
      draw();
      raf = requestAnimationFrame(loop);
    };
    board(); setPhase("aim"); raf = requestAnimationFrame(loop);
    if (friend) rivalSay(pick([T("Prepare to lose! 😄", "Prépare-toi à perdre ! 😄"), T("Loser buys boba!", "Le perdant paie le boba !")]));
  }

  window.MiniGames = { combo: () => combo, runStep, startShift, openBowling, playBowling, scoreFrames, frameDone };
})();
