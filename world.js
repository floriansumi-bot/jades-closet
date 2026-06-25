/* world.js — a tiny Sims-style walkable room.
 * Move the active model around (tap the floor, on-screen pad, or WASD/arrows).
 * Unleash a giant monster that chomps everyone's heads off. Pure fun, no save.
 * Mounts into a container; cleans itself up on destroy. */
(function () {
  const CHAR_H = 156;          // avatar display height (px) at scale 1
  const MON_H = 210;           // the beast is HUGE
  const PLAYER_SPEED = 235;    // px / sec
  const MONSTER_SPEED = 132;
  const BITE_R = 64;

  function monsterSVG() {
    return `<svg viewBox="0 0 220 205" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="mb" cx="50%" cy="34%" r="72%">
        <stop offset="0" stop-color="#8e63d6"/><stop offset="1" stop-color="#3f1f86"/></radialGradient></defs>
      <path d="M30,118 q-24,8 -22,42 q15,5 26,-12 Z" fill="#5e35b1" stroke="#23114f" stroke-width="3"/>
      <path d="M190,118 q24,8 22,42 q-15,5 -26,-12 Z" fill="#5e35b1" stroke="#23114f" stroke-width="3"/>
      <path d="M72,40 L60,6 L88,34 Z" fill="#ce93d8" stroke="#23114f" stroke-width="3"/>
      <path d="M148,40 L160,6 L132,34 Z" fill="#ce93d8" stroke="#23114f" stroke-width="3"/>
      <path d="M110,28 C58,28 24,66 24,118 C24,172 64,200 110,200 C156,200 196,172 196,118 C196,66 162,28 110,28 Z"
        fill="url(#mb)" stroke="#23114f" stroke-width="4"/>
      <circle cx="58" cy="150" r="9" fill="#9575cd" opacity=".55"/><circle cx="164" cy="148" r="11" fill="#9575cd" opacity=".55"/>
      <circle cx="120" cy="176" r="7" fill="#9575cd" opacity=".5"/>
      <g>
        <ellipse cx="84" cy="84" rx="16" ry="19" fill="#fff" stroke="#23114f" stroke-width="3"/>
        <circle cx="86" cy="89" r="7.5" fill="#23114f"/><circle cx="89" cy="85" r="2.5" fill="#fff"/>
        <ellipse cx="136" cy="84" rx="16" ry="19" fill="#fff" stroke="#23114f" stroke-width="3"/>
        <circle cx="134" cy="89" r="7.5" fill="#23114f"/><circle cx="137" cy="85" r="2.5" fill="#fff"/>
        <ellipse cx="110" cy="62" rx="11" ry="13" fill="#fff" stroke="#23114f" stroke-width="3"/>
        <circle cx="110" cy="66" r="5" fill="#23114f"/>
      </g>
      <path d="M72,118 Q110,106 148,118 Q142,170 110,172 Q78,170 72,118 Z" fill="#3a0d2a" stroke="#23114f" stroke-width="3"/>
      <ellipse cx="110" cy="150" rx="15" ry="9" fill="#e573a0"/>
      <g fill="#fff" stroke="#cfcfe0" stroke-width="1">
        <path d="M80,120 l8,17 8,-17 Z"/><path d="M96,122 l8,19 8,-19 Z"/><path d="M112,122 l8,19 8,-19 Z"/><path d="M128,120 l8,17 8,-17 Z"/>
        <path d="M88,170 l7,-14 7,14 Z"/><path d="M106,172 l7,-14 7,14 Z"/><path d="M124,170 l7,-14 7,14 Z"/>
      </g>
    </svg>`;
  }

  class World {
    constructor(container, ctx) {
      this.c = container;
      this.models = ctx.models;
      this.playerId = ctx.activeModelId;
      this.looks = ctx.looks || {};
      this.items = ctx.items || {};
      this.chars = {};
      this.input = { x: 0, y: 0 };
      this.target = null;
      this.eaten = 0;
      this.running = false;
      this.handlers = [];
      this.build();
    }

    build() {
      this.c.innerHTML = `
        <div class="world-wrap">
          <div class="world-bar world-ui">
            <button class="btn primary" data-w="monster">👹 Unleash the monster</button>
            <button class="btn" data-w="regrow">🧟 Regrow heads</button>
            <div class="world-count">💀 Heads eaten: <b id="w-eaten">0</b></div>
          </div>
          <div class="world-scene" id="w-scene">
            <div class="w-floor"></div>
            <div class="w-rug"></div>
            <div class="w-plant w-plant-l">🪴</div>
            <div class="w-plant w-plant-r">🪴</div>
            <div class="w-table">☕</div>
            <div class="w-layer" id="w-layer"></div>
            <div class="world-pad world-ui">
              <button class="pad up"    data-pad="0,-1">▲</button>
              <button class="pad left"  data-pad="-1,0">◀</button>
              <button class="pad right" data-pad="1,0">▶</button>
              <button class="pad down"  data-pad="0,1">▼</button>
            </div>
          </div>
          <p class="hint world-hint">Tap the floor to walk there (très Sims), or use the pad / arrow keys / WASD.
            Then hit <b>👹 Unleash the monster</b> and RUN — it chomps everyone's head off. 🏃‍♀️💨</p>
        </div>`;
      this.scene = this.c.querySelector("#w-scene");
      this.layer = this.c.querySelector("#w-layer");
      this.eatenEl = this.c.querySelector("#w-eaten");

      const r = this.scene.getBoundingClientRect();
      this.W = r.width; this.H = r.height;
      this.bounds = { l: 54, r: this.W - 54, t: this.H * 0.30, b: this.H - 30 };

      // place characters
      const n = this.models.length;
      this.models.forEach((m, i) => {
        const isPlayer = m.id === this.playerId;
        const el = document.createElement("div");
        el.className = "wc" + (isPlayer ? " player" : "");
        const x = this.bounds.l + (this.bounds.r - this.bounds.l) * ((i + 0.5) / n);
        const y = isPlayer ? this.bounds.b - 10 : this.bounds.t + ((i % 2) ? 30 : 70) + (this.H * 0.12);
        this.chars[m.id] = { m, el, x, y, headless: false, isPlayer, face: 1, ghost: null };
        this.layer.appendChild(el);
        this.renderChar(m.id);
        this.place(this.chars[m.id]);
      });

      // monster
      this.monEl = document.createElement("div");
      this.monEl.className = "monster hide";
      this.monEl.innerHTML = monsterSVG();
      this.layer.appendChild(this.monEl);
      this.monster = { x: this.W / 2, y: this.bounds.t - 40, active: false, biteCd: 0 };

      this.bindInput();
    }

    renderChar(id) {
      const ch = this.chars[id];
      const look = this.looks[id] || {};
      ch.el.innerHTML = Avatar.renderAvatar(ch.m, look, this.items, { flat: true, headless: ch.headless })
        + `<div class="wc-name">${ch.isPlayer ? "★ " : ""}${escapeHtml(ch.m.name)}</div>`
        + (ch.headless ? `<div class="wc-ghost">👻</div>` : "");
    }

    place(ch) {
      const s = this.depthScale(ch.y);
      ch.el.style.left = ch.x + "px";
      ch.el.style.top = ch.y + "px";
      ch.el.style.transform = `translate(-50%,-100%) scale(${s * ch.face}, ${s})`;
      ch.el.style.zIndex = Math.round(ch.y);
    }
    depthScale(y) {
      const t = (y - this.bounds.t) / (this.bounds.b - this.bounds.t);
      return 0.62 + Math.max(0, Math.min(1, t)) * 0.5;
    }

    bindInput() {
      const on = (target, ev, fn, opts) => { target.addEventListener(ev, fn, opts); this.handlers.push([target, ev, fn, opts]); };

      // keyboard
      const keys = {};
      const setVec = () => {
        this.input.x = (keys.right || keys.d ? 1 : 0) - (keys.left || keys.a ? 1 : 0);
        this.input.y = (keys.down || keys.s ? 1 : 0) - (keys.up || keys.w ? 1 : 0);
        if (this.input.x || this.input.y) this.target = null;
      };
      const map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "w", a: "a", s: "s", d: "d", W: "w", A: "a", S: "s", D: "d" };
      on(window, "keydown", e => { const k = map[e.key]; if (k) { keys[k] = true; setVec(); e.preventDefault(); } });
      on(window, "keyup", e => { const k = map[e.key]; if (k) { keys[k] = false; setVec(); } });

      // on-screen pad
      this.c.querySelectorAll("[data-pad]").forEach(b => {
        const [dx, dy] = b.dataset.pad.split(",").map(Number);
        const press = e => { e.preventDefault(); this.input.x = dx; this.input.y = dy; this.target = null; };
        const release = e => { e.preventDefault(); if (this.input.x === dx) this.input.x = 0; if (this.input.y === dy) this.input.y = 0; };
        on(b, "pointerdown", press); on(b, "pointerup", release);
        on(b, "pointerleave", release); on(b, "pointercancel", release);
      });

      // tap floor → move there (Sims style)
      on(this.scene, "pointerdown", e => {
        if (e.target.closest(".world-ui")) return;
        const r = this.scene.getBoundingClientRect();
        const x = Math.max(this.bounds.l, Math.min(this.bounds.r, e.clientX - r.left));
        const y = Math.max(this.bounds.t, Math.min(this.bounds.b, e.clientY - r.top));
        this.target = { x, y }; this.input.x = 0; this.input.y = 0;
      });

      // buttons
      this.c.querySelectorAll("[data-w]").forEach(b => on(b, "click", () => {
        if (b.dataset.w === "monster") this.toggleMonster(b);
        else this.regrow();
      }));
    }

    toggleMonster(btn) {
      this.monster.active = !this.monster.active;
      this.monEl.classList.toggle("hide", !this.monster.active);
      if (this.monster.active) {
        this.monster.x = this.W / 2; this.monster.y = this.bounds.t - 30;
        btn.textContent = "🛑 Calm the beast"; btn.classList.remove("primary");
      } else {
        btn.textContent = "👹 Unleash the monster"; btn.classList.add("primary");
      }
    }

    regrow() {
      Object.keys(this.chars).forEach(id => {
        if (this.chars[id].headless) { this.chars[id].headless = false; this.renderChar(id); this.place(this.chars[id]); }
      });
      this.eaten = 0; this.eatenEl.textContent = "0";
      toastWorld(this.scene, "🌱 everyone's heads grew back!");
    }

    nearestHeaded(fromX, fromY) {
      let best = null, bd = Infinity;
      for (const id in this.chars) {
        const ch = this.chars[id]; if (ch.headless) continue;
        const d = Math.hypot(ch.x - fromX, ch.y - fromY);
        if (d < bd) { bd = d; best = ch; }
      }
      return best ? { ch: best, d: bd } : null;
    }

    eat(ch) {
      ch.headless = true;
      this.eaten++; this.eatenEl.textContent = this.eaten;
      this.renderChar(ch.id || ch.m.id); this.place(ch);
      this.monEl.classList.add("chomp");
      setTimeout(() => this.monEl.classList.remove("chomp"), 260);
      toastWorld(this.scene, ["nom! 😋", "miam 👹", "une de plus !", "croquée ! 💀", "slurp"][this.eaten % 5],
        this.monster.x, this.monster.y);
    }

    loop(ts) {
      if (!this.running) return;
      const dt = Math.min(0.05, (ts - this.last) / 1000 || 0); this.last = ts;

      // player
      const p = this.chars[this.playerId];
      if (p && !p.headless) {
        let vx = this.input.x, vy = this.input.y;
        if (!vx && !vy && this.target) {
          const dx = this.target.x - p.x, dy = this.target.y - p.y, d = Math.hypot(dx, dy);
          if (d > 4) { vx = dx / d; vy = dy / d; } else this.target = null;
        }
        const len = Math.hypot(vx, vy) || 1;
        p.x += (vx / len) * PLAYER_SPEED * dt;
        p.y += (vy / len) * PLAYER_SPEED * dt;
        p.x = Math.max(this.bounds.l, Math.min(this.bounds.r, p.x));
        p.y = Math.max(this.bounds.t, Math.min(this.bounds.b, p.y));
        if (vx) p.face = vx < 0 ? -1 : 1;
        this.place(p);
      }

      // monster
      if (this.monster.active) {
        const mon = this.monster;
        const tgt = this.nearestHeaded(mon.x, mon.y);
        if (tgt) {
          const ch = tgt.ch;
          const hx = ch.x, hy = ch.y - CHAR_H * this.depthScale(ch.y) * 0.62;  // head point
          const dx = hx - mon.x, dy = hy - mon.y, d = Math.hypot(dx, dy) || 1;
          mon.x += (dx / d) * MONSTER_SPEED * dt;
          mon.y += (dy / d) * MONSTER_SPEED * dt;
          if (Math.hypot(hx - mon.x, hy - mon.y) < BITE_R) this.eat(ch);
        }
        this.monEl.style.left = mon.x + "px";
        this.monEl.style.top = mon.y + "px";
        this.monEl.style.zIndex = Math.round(mon.y + 30);
      }

      this.raf = requestAnimationFrame(t => this.loop(t));
    }

    start() { this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(t => this.loop(t)); }
    stop() {
      this.running = false; cancelAnimationFrame(this.raf);
      this.handlers.forEach(([t, e, f, o]) => t.removeEventListener(e, f, o));
      this.handlers = [];
    }
  }

  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  function toastWorld(scene, txt, x, y) {
    const t = document.createElement("div");
    t.className = "w-pop"; t.textContent = txt;
    if (x != null) { t.style.left = x + "px"; t.style.top = (y - 60) + "px"; }
    else { t.style.left = "50%"; t.style.top = "16px"; t.style.transform = "translateX(-50%)"; }
    scene.appendChild(t);
    setTimeout(() => t.remove(), 1100);
  }

  let inst = null;
  window.World = {
    mount(container, ctx) { this.destroy(); inst = new World(container, ctx); inst.start(); this._inst = inst; },
    destroy() { if (inst) { inst.stop(); inst = null; this._inst = null; } },
  };
})();
