/* openworld.js — the walkable Petalbrook.
 * A small engine: a big world div moved by a following camera, a player you
 * steer with keys / an on-screen joystick / tap-to-walk, wandering actors,
 * building doors you walk up to, simple collisions, depth sorting, speech
 * bubbles, time-of-day light and weather particles.
 * app.js describes the world (statics, actors, player) and handles callbacks. */
(function () {
  let cur = null;                       // the mounted world
  const memo = {};                      // actor positions survive re-mounts

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function mount(root, o) {
    destroy();
    const W = o.size.w, H = o.size.h;
    root.innerHTML = `
      <div class="ow-world ${o.weather ? "wx-" + o.weather : ""}" style="width:${W}px;height:${H}px">
        <div class="ow-ground">${o.groundHTML}</div>
        <div class="ow-ents"></div>
      </div>
      <div class="ow-light ${o.light}"></div>
      <div class="ow-weather">${weatherHTML(o.weather)}</div>
      <div class="ow-joy"><i></i></div>
      <button class="ow-prompt" type="button"></button>`;
    const worldEl = root.querySelector(".ow-world");
    const entsEl = root.querySelector(".ow-ents");
    const joyEl = root.querySelector(".ow-joy");
    const promptEl = root.querySelector(".ow-prompt");

    const make = (cls, html, id) => {
      const el = document.createElement("div");
      el.className = "ent " + cls;
      if (id) el.dataset.ent = id;
      el.innerHTML = html;
      entsEl.appendChild(el);
      return el;
    };

    // statics: buildings, trees, lamps…
    const statics = o.statics.map(s => {
      const el = make("st " + (s.cls || ""), s.html, s.id);
      el.style.width = s.w + "px";
      el.style.left = (s.x - s.w / 2) + "px";
      el.style.top = (s.y - s.h) + "px";
      el.style.zIndex = Math.round(s.y);
      return { ...s, el };
    });
    const colliders = o.colliders.concat(statics.filter(s => s.collider).map(s => s.collider));

    const actors = o.actors.map(a => {
      const m = memo[a.id];
      const p = m && a.keepPos !== false ? { x: m.x, y: m.y } : { x: a.x, y: a.y };
      const el = make("actor " + (a.cls || ""), `<div class="fig">${a.html}</div><span class="tag" style="--pc:${a.color || "#ff8cc6"}">${a.name || ""}</span><div class="bub"></div>`, a.id);
      return { ...a, ...p, el, fig: el.querySelector(".fig"), bub: el.querySelector(".bub"), goal: null, idle: Math.random() * 2, face: 1 };
    });
    const pl = { x: o.player.x, y: o.player.y, face: 1, goal: null, goalEnt: null };
    pl.el = make("actor player", `<div class="ring"></div><div class="fig">${o.player.html}</div><span class="tag you">⭐ ${o.player.name}</span><div class="bub"></div>`, "player");
    pl.fig = pl.el.querySelector(".fig");

    let pet = null;
    if (o.pet) {
      pet = { x: pl.x + 40, y: pl.y + 14, face: 1, id: "pet" };
      pet.el = make("actor pet", `<div class="fig">${o.pet.html}</div><span class="tag pettag">${o.pet.name}${o.pet.mood ? " " + o.pet.mood : ""}</span><div class="bub"></div>`, "pet");
      pet.fig = pet.el.querySelector(".fig"); pet.bub = pet.el.querySelector(".bub");
      pet.el.addEventListener("click", e => { e.stopPropagation(); o.onPet && o.onPet(); });
    }
    let follower = null;
    if (o.follower) {
      const f = o.follower;
      follower = { x: pl.x - 40, y: pl.y + 6, face: 1, id: f.id };
      follower.el = make("actor follower", `<div class="fig">${f.html}</div><span class="tag" style="--pc:${f.color}">${f.name} 💛</span><div class="bub"></div>`, "f-" + f.id);
      follower.fig = follower.el.querySelector(".fig"); follower.bub = follower.el.querySelector(".bub");
      follower.el.addEventListener("click", e => { e.stopPropagation(); o.onActor && o.onActor(f.id); });
    }

    /* ---------- camera ---------- */
    let vw = root.clientWidth, vh = root.clientHeight, scale = 1, zoomMul = o.zoom || 1;
    const fitScale = () => { vw = root.clientWidth; vh = root.clientHeight; scale = clamp(Math.max(vw / 620, vh / 1000), .7, 1.05) * zoomMul; };
    fitScale();
    const cam = { x: 0, y: 0 };
    const camTarget = () => ({
      x: clamp(pl.x - vw / scale / 2, 0, Math.max(0, W - vw / scale)),
      y: clamp(pl.y - 60 - vh / scale / 2, 0, Math.max(0, H - vh / scale)),
    });
    Object.assign(cam, camTarget());
    const ro = new ResizeObserver(fitScale); ro.observe(root);

    /* ---------- collisions ---------- */
    const R = 13;
    const blocked = (x, y) => {
      if (x < 24 || x > W - 24 || y < 90 || y > H - 40) return true;
      for (const c of colliders) {
        if (c.r != null) {
          if (c.gap && x > c.gap[0] + 6 && x < c.gap[1] - 6 && y >= c.gapY) continue;   // e.g. a pier over water
          if (Math.hypot((x - c.cx) / (c.sx || 1), (y - c.cy) / (c.sy || 1)) < c.r + R) return true;
        }
        else if (x > c.x - R && x < c.x + c.w + R && y > c.y - R * .5 && y < c.y + c.h + R * .5) return true;
      }
      return false;
    };
    const step = (e, dx, dy) => {
      let moved = false;
      if (dx && !blocked(e.x + dx, e.y)) { e.x += dx; moved = true; }
      if (dy && !blocked(e.x, e.y + dy)) { e.y += dy; moved = true; }
      return moved;
    };

    /* ---------- input ---------- */
    const keys = new Set();
    const busy = () => !!document.querySelector(".modal-back, .vn");
    const onKey = e => {
      if (busy() || /input|select|textarea/i.test((e.target.tagName || ""))) return;
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(k)) {
        e.preventDefault();
        if (e.type === "keydown") { keys.add(k); pl.goal = null; pl.goalEnt = null; } else keys.delete(k);
      }
      if (e.type === "keydown" && (k === "e" || k === "enter" || k === " ")) { if (near) { e.preventDefault(); near.act(); } }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);

    let ptr = null, joy = null;
    const toWorld = (cx, cy) => { const r = root.getBoundingClientRect(); return { x: (cx - r.left) / scale + cam.x, y: (cy - r.top) / scale + cam.y }; };
    const down = e => {
      if (e.target.closest(".ow-prompt, .ow-hud, button:not(.ent *)") && !e.target.closest(".ent")) return;
      ptr = { id: e.pointerId, sx: e.clientX, sy: e.clientY, t: performance.now(), target: e.target };
    };
    const move = e => {
      if (!ptr || e.pointerId !== ptr.id) return;
      const dx = e.clientX - ptr.sx, dy = e.clientY - ptr.sy;
      if (!joy && Math.hypot(dx, dy) > 14) {
        joy = { x: 0, y: 0 };
        const r = root.getBoundingClientRect();
        joyEl.style.left = (ptr.sx - r.left) + "px"; joyEl.style.top = (ptr.sy - r.top) + "px";
        joyEl.classList.add("on"); pl.goal = null; pl.goalEnt = null;
        try { root.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (joy) {
        const m = Math.min(1, Math.hypot(dx, dy) / 60), a = Math.atan2(dy, dx);
        joy.x = Math.cos(a) * m; joy.y = Math.sin(a) * m;
        joyEl.firstChild.style.transform = `translate(${joy.x * 34}px, ${joy.y * 34}px)`;
      }
    };
    const up = e => {
      if (!ptr || e.pointerId !== ptr.id) return;
      if (!joy) tap(ptr.target, ptr.sx, ptr.sy);
      ptr = null; joy = null; joyEl.classList.remove("on");
    };
    const tap = (target, cx, cy) => {
      if (busy()) return;
      const entEl = target.closest && target.closest("[data-ent]");
      const id = entEl && entEl.dataset.ent;
      const a = id && actors.find(x => x.id === id);
      const s = id && statics.find(x => x.id === id && (x.door || x.onTap));
      if (a) { pl.goalEnt = { kind: "actor", ref: a }; pl.goal = { x: a.x, y: a.y }; return; }
      if (s) { const d = s.door || { x: s.x, y: s.y + 10 }; pl.goalEnt = { kind: "static", ref: s }; pl.goal = { ...d }; return; }
      pl.goalEnt = null; pl.goal = toWorld(cx, cy);
      ping(pl.goal);
    };
    const ping = p => {
      const d = document.createElement("div"); d.className = "ow-ping";
      d.style.left = p.x + "px"; d.style.top = p.y + "px"; d.style.zIndex = 1;
      entsEl.appendChild(d); setTimeout(() => d.remove(), 700);
    };
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerup", up);
    root.addEventListener("pointercancel", up);
    promptEl.addEventListener("click", e => { e.stopPropagation(); if (near) near.act(); });

    /* ---------- actors' brains ---------- */
    const think = (a, dt) => {
      if (a.wander && a.wander.path) {                                     // vehicles: drive the path, jump back to the start
        const P = a.wander.path; a.pi = a.pi || 1;
        const [tx, ty] = P[a.pi], dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
        if (d < 8) { a.pi += 1; if (a.pi >= P.length) { a.x = P[0][0]; a.y = P[0][1]; a.pi = 1; } return true; }
        const sp = Math.min(d, (a.speed || 120) * dt); a.x += dx / d * sp; a.y += dy / d * sp; a.face = dx < 0 ? -1 : 1;
        return true;
      }
      if (!a.wander || a.talking > 0) { a.talking = Math.max(0, (a.talking || 0) - dt); return false; }
      if (dist(a, pl) < 58 && !pl.goal) { a.face = pl.x < a.x ? -1 : 1; return false; }   // stop and look at you
      if (!a.goal) {
        a.idle -= dt;
        if (a.idle > 0) return false;
        const w = a.wander;
        if (w.points) { a.goal = { ...w.points[Math.floor(Math.random() * w.points.length)] }; }
        else { const ang = Math.random() * Math.PI * 2, r = Math.random() * w.r; a.goal = { x: w.x + Math.cos(ang) * r, y: w.y + Math.sin(ang) * r * .6 }; }
      }
      const dx = a.goal.x - a.x, dy = a.goal.y - a.y, d = Math.hypot(dx, dy);
      if (d < 4) { a.goal = null; a.idle = 1.2 + Math.random() * (a.wander.points ? 2 : 4); return false; }
      const sp = (a.speed || 48) * dt;
      if (Math.abs(dx) > 1) a.face = dx < 0 ? -1 : 1;
      if (!step(a, dx / d * sp, dy / d * sp)) { a.goal = null; a.idle = .6; }
      return true;
    };

    /* ---------- prompt for whatever is nearby ---------- */
    let near = null, nearKey = "";
    const findNear = () => {
      let best = null, bd = 1e9;
      statics.forEach(s => { if (!s.door && !s.onTap) return; const d = dist(pl, s.door || { x: s.x, y: s.y + 10 }); if (d < (s.reach || 64) && d < bd) { bd = d; best = { key: s.id, label: s.prompt, act: () => (s.onEnter || s.onTap)() }; } });
      actors.forEach(a => { if (!a.onTap) return; const d = dist(pl, a); if (d < 70 && d < bd) { bd = d; best = { key: a.id, label: a.prompt, act: () => { a.talking = 2; a.face = pl.x < a.x ? -1 : 1; a.onTap(); } }; } });
      if (follower) { const d = dist(pl, follower); if (d < 50 && d < bd && o.follower.prompt) { bd = d; best = { key: "f", label: o.follower.prompt, act: () => o.onActor(o.follower.id) }; } }
      return best;
    };

    /* ---------- loop ---------- */
    let last = performance.now(), raf = 0, saveT = 0, alive = true, prevMoved = false;
    const frame = now => {
      if (!alive) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const isBusy = busy();
      let vx = 0, vy = 0;
      if (!isBusy) {
        if (keys.has("arrowleft") || keys.has("a")) vx -= 1;
        if (keys.has("arrowright") || keys.has("d")) vx += 1;
        if (keys.has("arrowup") || keys.has("w")) vy -= 1;
        if (keys.has("arrowdown") || keys.has("s")) vy += 1;
        if (joy) { vx = joy.x; vy = joy.y; }
        if (!vx && !vy && pl.goal) {
          const dx = pl.goal.x - pl.x, dy = pl.goal.y - pl.y, d = Math.hypot(dx, dy);
          const reach = pl.goalEnt ? (pl.goalEnt.kind === "actor" ? 56 : 20) : 6;
          if (d <= reach) {
            const g = pl.goalEnt; pl.goal = null; pl.goalEnt = null;
            if (g && g.kind === "actor") { g.ref.talking = 2; g.ref.face = pl.x < g.ref.x ? -1 : 1; g.ref.onTap && g.ref.onTap(); }
            if (g && g.kind === "static") (g.ref.onEnter || g.ref.onTap)();
          } else { vx = dx / d; vy = dy / d; if (pl.goalEnt && pl.goalEnt.kind === "actor") pl.goal = { x: pl.goalEnt.ref.x, y: pl.goalEnt.ref.y }; }
        }
      } else { keys.clear(); }
      const mag = Math.hypot(vx, vy);
      let moved = false;
      if (mag > .05) {
        const sp = 210 * dt * Math.min(1, mag) / (mag > 1 ? mag : 1);
        moved = step(pl, vx * sp, vy * sp);
        if (!moved && pl.goal) { pl.goal = null; pl.goalEnt = null; }
        if (Math.abs(vx) > .1) pl.face = vx < 0 ? -1 : 1;
      }
      if (moved !== prevMoved) { pl.el.classList.toggle("walking", moved); prevMoved = moved; if (!moved) o.onMove && o.onMove(Math.round(pl.x), Math.round(pl.y), false); }

      actors.forEach(a => { const w = think(a, dt); if (w !== a._w) { a.el.classList.toggle("walking", w); a._w = w; } });
      if (follower) {
        const tx = pl.x - pl.face * 46, ty = pl.y + 8, dx = tx - follower.x, dy = ty - follower.y, d = Math.hypot(dx, dy);
        const w = d > 10;
        if (w) { const sp = Math.min(d, (d > 120 ? 330 : 200) * dt); follower.x += dx / d * sp; follower.y += dy / d * sp; if (Math.abs(dx) > 2) follower.face = dx < 0 ? -1 : 1; }
        if (w !== follower._w) { follower.el.classList.toggle("walking", w); follower._w = w; }
      }

      if (pet) {
        const lead = follower || pl, tx = lead.x - pl.face * (follower ? 40 : 52), ty = lead.y + 18, dx = tx - pet.x, dy = ty - pet.y, d = Math.hypot(dx, dy);
        const w = d > 14;
        if (w) { const sp = Math.min(d, (d > 140 ? 380 : 230) * dt); pet.x += dx / d * sp; pet.y += dy / d * sp; if (Math.abs(dx) > 2) pet.face = dx < 0 ? -1 : 1; }
        if (w !== pet._w) { pet.el.classList.toggle("walking", w); pet._w = w; }
      }
      // camera
      const t = camTarget();
      cam.x += (t.x - cam.x) * Math.min(1, dt * 6); cam.y += (t.y - cam.y) * Math.min(1, dt * 6);
      worldEl.style.transform = `scale(${scale}) translate(${-cam.x}px, ${-cam.y}px)`;

      // draw
      const place = e => { e.el.style.transform = `translate(${e.x}px, ${e.y}px)`; e.el.style.zIndex = Math.round(e.y) + (e.bubbleUntil > now ? 5000 : 0); e.fig.style.transform = `scaleX(${e.face})`; };
      place(pl); actors.forEach(place); if (follower) place(follower); if (pet) place(pet);
      actors.forEach(a => { memo[a.id] = { x: a.x, y: a.y }; });

      // prompt
      near = isBusy ? null : findNear();
      const nk = near ? near.key : "";
      if (nk !== nearKey) { nearKey = nk; promptEl.classList.toggle("on", !!near); if (near) promptEl.innerHTML = near.label; }

      saveT += dt;
      if (saveT > .5) { saveT = 0; o.onMove && o.onMove(Math.round(pl.x), Math.round(pl.y), moved); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const bubble = (id, text, ms = 2800) => {
      const a = id === "player" ? pl : actors.find(x => x.id === id) || (follower && "f-" + follower.id === id ? follower : null);
      const b = a && a.el.querySelector(".bub"); if (!b) return;
      b.textContent = text; b.classList.add("on"); a.bubbleUntil = performance.now() + ms;
      if (a.wander) a.talking = ms / 1000;
      clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove("on"), ms);
    };

    const pop = (x, y, text, ms = 2800) => {
      const d = document.createElement("div"); d.className = "ow-pop"; d.textContent = text;
      d.style.left = x + "px"; d.style.top = y + "px"; d.style.zIndex = 9000;
      entsEl.appendChild(d); requestAnimationFrame(() => d.classList.add("on"));
      setTimeout(() => { d.classList.remove("on"); setTimeout(() => d.remove(), 300); }, ms);
    };
    cur = {
      pop,
      setZoom(m) { zoomMul = m; fitScale(); },
      zoom: () => zoomMul,
      destroy() {
        alive = false; cancelAnimationFrame(raf); ro.disconnect();
        window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", onKey);
      },
      bubble,
      actors: () => actors.map(a => ({ id: a.id, x: a.x, y: a.y, kind: a.kind })),
      player: () => ({ x: pl.x, y: pl.y }),
      follower: () => follower && { id: follower.id, x: follower.x, y: follower.y },
      el: (id) => { const a = actors.find(x => x.id === id); return a ? a.fig : id === "player" ? pl.fig : null; },
    };
    return cur;
  }

  function weatherHTML(w) {
    const n = { rain: 70, snow: 60, petals: 34, sun: 10 }[w] || 0;
    let h = "";
    for (let i = 0; i < n; i++) {
      const x = Math.random() * 100, d = (Math.random() * -8).toFixed(2), s = (.6 + Math.random() * .8).toFixed(2);
      const dur = w === "rain" ? (.5 + Math.random() * .4) : w === "snow" ? (6 + Math.random() * 6) : w === "petals" ? (7 + Math.random() * 6) : (3 + Math.random() * 3);
      h += `<i style="left:${x}%;animation-delay:${d}s;animation-duration:${dur.toFixed(2)}s;--s:${s};--sway:${(Math.random() * 80 - 40).toFixed(0)}px"></i>`;
    }
    return h;
  }

  function destroy() { if (cur) { cur.destroy(); cur = null; } }
  function forget(id) { delete memo[id]; }

  window.OpenWorld = { mount, destroy, forget, get current() { return cur; } };
})();
