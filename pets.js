/* pets.js — Paws & Whiskers pet shop, pets that follow Jade or stay home, daily feeding.
 * Original drawings. Uses app.js globals at call time. */
(function () {
  const T = (en, fr) => (window.I18N && I18N.lang === "fr" ? fr : en);
  const O = "#3f2a3a";
  const sfx = k => window.Sfx && Sfx.play(k);

  // id, kind, en, fr, price, look
  const BREEDS = [
    ["shelterpup", "dog", "Shelter pup", "Chiot du refuge", 60, { c1: "#c9a27a", c2: "#f3e2cc", ear: "flop", tail: "wag", size: 1, patch: "#8a6a4e" }],
    ["dachshund", "dog", "Dachshund", "Teckel", 180, { c1: "#8a4f2a", c2: "#c98a5a", ear: "flop", tail: "thin", size: .9, long: 1 }],
    ["corgi", "dog", "Corgi", "Corgi", 220, { c1: "#e89a4f", c2: "#fff6ea", ear: "point", tail: "stub", size: .95, short: 1 }],
    ["shiba", "dog", "Shiba", "Shiba", 260, { c1: "#e0914a", c2: "#fff3e2", ear: "point", tail: "curl", size: 1 }],
    ["golden", "dog", "Golden retriever", "Golden retriever", 280, { c1: "#e8b86a", c2: "#f7dca6", ear: "flop", tail: "fluff", size: 1.12, fluffy: 1 }],
    ["poodle", "dog", "Poodle", "Caniche", 300, { c1: "#f4f0ea", c2: "#ffffff", ear: "pom", tail: "pom", size: 1, curly: 1 }],
    ["husky", "dog", "Husky", "Husky", 320, { c1: "#6e7684", c2: "#ffffff", ear: "point", tail: "curl", size: 1.1, mask: 1, eye: "#5aa9e6" }],
    ["shelterkit", "cat", "Shelter kitten", "Chaton du refuge", 40, { c1: "#9e9e9e", c2: "#e9e9e9", ear: "cat", tail: "cat", size: .85, stripes: "#6e6e6e" }],
    ["blackcat", "cat", "Black cat", "Chat noir", 140, { c1: "#2b2633", c2: "#3e3848", ear: "cat", tail: "cat", size: 1, eye: "#ffd34f" }],
    ["tabby", "cat", "Tabby", "Chat tigré", 120, { c1: "#e0914a", c2: "#f7d9b0", ear: "cat", tail: "cat", size: 1, stripes: "#b5652a" }],
    ["calico", "cat", "Calico", "Chat calico", 160, { c1: "#fffaf2", c2: "#fffaf2", ear: "cat", tail: "cat", size: 1, patches: ["#e0914a", "#3f3a3a"] }],
    ["siamese", "cat", "Siamese", "Siamois", 240, { c1: "#f3e6d2", c2: "#fbf3e6", ear: "cat", tail: "cat", size: 1, points: "#5a4034", eye: "#5aa9e6" }],
    ["persian", "cat", "Persian", "Persan", 300, { c1: "#f6f1f6", c2: "#ffffff", ear: "cat", tail: "fluff", size: 1.08, fluffy: 1, eye: "#e8a13c" }],
    ["mainecoon", "cat", "Maine Coon", "Maine Coon", 340, { c1: "#8a6a4e", c2: "#d9c3a6", ear: "tuft", tail: "fluff", size: 1.2, fluffy: 1, stripes: "#5e4632" }],
  ].map(([id, kind, en, fr, price, look]) => ({ id, kind, en, fr, price, look }));
  const breed = id => BREEDS.find(b => b.id === id);
  const bname = b => T(b.en, b.fr);
  const NAMES = { dog: ["Biscuit", "Mochi", "Pepper", "Noodle", "Waffles", "Bean", "Pippin", "Maple"], cat: ["Miso", "Luna", "Tofu", "Clementine", "Pudding", "Nori", "Olive", "Sesame"] };

  function svg(b, mood = "happy", size = 90) {
    const L = b.look, cat = b.kind === "cat", c1 = L.c1, c2 = L.c2, eye = L.eye || O;
    const fl = L.fluffy ? 1 : 0;
    const bodyW = (L.long ? 62 : 48) + fl * 6, bodyH = (L.short ? 24 : 28) + fl * 4, by = 64;
    const legH = L.short ? 9 : L.long ? 8 : 13;
    const tail = {
      wag: `<path d="M${50 - bodyW / 2 + 4},${by - 6} q-14,-12 -12,-24" stroke="${c1}" stroke-width="7" fill="none" stroke-linecap="round" class="ptail"/>`,
      thin: `<path d="M${50 - bodyW / 2 + 2},${by - 4} q-16,-4 -20,-14" stroke="${c1}" stroke-width="5" fill="none" stroke-linecap="round" class="ptail"/>`,
      stub: `<ellipse cx="${50 - bodyW / 2 + 2}" cy="${by - 8}" rx="6" ry="5" fill="${c1}" stroke="${O}" stroke-width="2"/>`,
      curl: `<path d="M${50 - bodyW / 2 + 6},${by - 10} c-14,-6 -12,-24 2,-20 c8,2 6,12 -2,10" stroke="${c1}" stroke-width="8" fill="none" stroke-linecap="round" class="ptail"/>`,
      fluff: `<path d="M${50 - bodyW / 2 + 4},${by - 6} q-22,-8 -18,-30 q8,10 6,24" fill="${c1}" stroke="${O}" stroke-width="2" class="ptail"/>`,
      pom: `<path d="M${50 - bodyW / 2 + 4},${by - 8} l-8,-12" stroke="${c1}" stroke-width="4"/><circle cx="${50 - bodyW / 2 - 5}" cy="${by - 22}" r="7" fill="${c1}" stroke="${O}" stroke-width="2"/>`,
      cat: `<path d="M${50 - bodyW / 2 + 4},${by - 4} q-18,-2 -16,-22 q1,-8 6,-8" stroke="${c1}" stroke-width="6" fill="none" stroke-linecap="round" class="ptail"/>`,
    }[L.tail] || "";
    const legs = [-.32, -.12, .14, .32].map((k, i) => `<rect x="${50 + k * bodyW - 4}" y="${by + bodyH / 2 - 6}" width="8" height="${legH + 6}" rx="4" fill="${i % 2 ? c1 : (L.points || c1)}" stroke="${O}" stroke-width="2" class="pleg l${i}"/>`).join("");
    const hx = 50 + bodyW / 2 - 4, hy = by - bodyH / 2 - 8;
    const ears = cat || L.ear === "point" || L.ear === "tuft"
      ? [-1, 1].map(s => `<path d="M${hx + s * 10},${hy - 10} L${hx + s * 15},${hy - 27} L${hx + s * 3},${hy - 16} Z" fill="${L.points || c1}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M${hx + s * 10},${hy - 13} L${hx + s * 13},${hy - 22} L${hx + s * 6},${hy - 16} Z" fill="#ffb3c7"/>${L.ear === "tuft" ? `<path d="M${hx + s * 15},${hy - 27} l${s * 2},-6" stroke="${O}" stroke-width="2"/>` : ""}`).join("")
      : L.ear === "pom" ? [-1, 1].map(s => `<circle cx="${hx + s * 15}" cy="${hy - 2}" r="9" fill="${c1}" stroke="${O}" stroke-width="2"/>`).join("")
      : [-1, 1].map(s => `<path d="M${hx + s * 9},${hy - 14} q${s * 14},-2 ${s * 12},18 q${-s * 6},4 ${-s * 9},-4 Z" fill="${L.patch || c1}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`).join("");
    const curly = L.curly ? [[-10, -18], [0, -22], [10, -18]].map(([dx, dy]) => `<circle cx="${hx + dx}" cy="${hy + dy}" r="7" fill="${c1}" stroke="${O}" stroke-width="2"/>`).join("") : "";
    const stripes = L.stripes ? [-.2, 0, .2].map(k => `<path d="M${50 + k * bodyW},${by - bodyH / 2 + 2} q-3,8 0,14" stroke="${L.stripes}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join("") + `<path d="M${hx - 6},${hy - 14} l2,6 M${hx},${hy - 15} l0,6 M${hx + 6},${hy - 14} l-2,6" stroke="${L.stripes}" stroke-width="2.4" stroke-linecap="round"/>` : "";
    const patches = L.patches ? `<ellipse cx="${50 - bodyW * .15}" cy="${by - 4}" rx="10" ry="8" fill="${L.patches[0]}"/><ellipse cx="${50 + bodyW * .2}" cy="${by + 2}" rx="8" ry="6" fill="${L.patches[1]}"/><path d="M${hx - 12},${hy - 6} q4,-10 12,-12 q-2,8 -12,12" fill="${L.patches[0]}"/>` : "";
    const mask = L.mask ? `<path d="M${hx - 13},${hy} q13,-18 26,0 q-4,12 -13,13 q-9,-1 -13,-13" fill="${c2}"/>` : "";
    const closed = mood === "sleep" || mood === "happy";
    const eyes = mood === "sad"
      ? [-1, 1].map(s => `<path d="M${hx + s * 7 - 3},${hy - 3} q3,3 6,0" stroke="${O}" stroke-width="2" fill="none"/>`).join("")
      : closed && mood === "sleep" ? [-1, 1].map(s => `<path d="M${hx + s * 7 - 3},${hy - 2} q3,2 6,0" stroke="${O}" stroke-width="2" fill="none"/>`).join("")
      : [-1, 1].map(s => `<ellipse cx="${hx + s * 7}" cy="${hy - 2}" rx="${cat ? 3.2 : 3}" ry="${cat ? 4 : 3.4}" fill="${eye}"/>${cat ? `<ellipse cx="${hx + s * 7}" cy="${hy - 2}" rx="1" ry="3" fill="${O}"/>` : ""}<circle cx="${hx + s * 7 + 1}" cy="${hy - 3.4}" r="1.1" fill="#fff"/>`).join("");
    const muzzle = cat
      ? `<path d="M${hx - 2},${hy + 5} l2,2 l2,-2 Z" fill="#ff8fa8"/><path d="M${hx},${hy + 7} q-4,4 -7,1 M${hx},${hy + 7} q4,4 7,1" stroke="${O}" stroke-width="1.6" fill="none"/>
         <path d="M${hx - 9},${hy + 5} l-10,-2 M${hx - 9},${hy + 7} l-10,2 M${hx + 9},${hy + 5} l10,-2 M${hx + 9},${hy + 7} l10,2" stroke="${O}" stroke-width="1" opacity=".6"/>`
      : `<ellipse cx="${hx}" cy="${hy + 7}" rx="9" ry="6.5" fill="${c2}" stroke="${O}" stroke-width="1.6"/><ellipse cx="${hx}" cy="${hy + 4}" rx="3.4" ry="2.4" fill="${O}"/>
         ${mood === "happy" ? `<path d="M${hx - 3},${hy + 9} q3,6 6,0" fill="#ff8fa8" stroke="${O}" stroke-width="1.4"/>` : `<path d="M${hx - 3},${hy + 9} q3,2 6,0" stroke="${O}" stroke-width="1.4" fill="none"/>`}`;
    const s = L.size || 1;
    return `<svg viewBox="0 0 100 100" width="${size}" class="petsvg ${b.kind}" aria-hidden="true"><g transform="translate(${50 - 50 * s},${100 - 100 * s}) scale(${s})">
      <ellipse cx="50" cy="${by + bodyH / 2 + legH + 1}" rx="${bodyW / 2 + 6}" ry="4" fill="rgba(0,0,0,.15)"/>
      ${tail}${legs}
      <ellipse cx="50" cy="${by}" rx="${bodyW / 2}" ry="${bodyH / 2}" fill="${c1}" stroke="${O}" stroke-width="2.6"/>
      <ellipse cx="${50 + 4}" cy="${by + 5}" rx="${bodyW / 2 - 10}" ry="${bodyH / 2 - 7}" fill="${c2}" opacity=".9"/>
      ${stripes}${patches}
      ${curly}${ears}
      <circle cx="${hx}" cy="${hy}" r="${15 + fl * 2}" fill="${L.points && cat ? c1 : c1}" stroke="${O}" stroke-width="2.6"/>
      ${L.points ? `<ellipse cx="${hx}" cy="${hy + 3}" rx="10" ry="9" fill="${L.points}" opacity=".85"/>` : ""}
      ${mask}${eyes}${muzzle}
      <circle cx="${hx - 11}" cy="${hy + 5}" r="2.6" fill="#ffb3c7" opacity=".6"/><circle cx="${hx + 11}" cy="${hy + 5}" r="2.6" fill="#ffb3c7" opacity=".6"/>
    </g></svg>`;
  }

  /* ---------------- state ---------------- */
  function ensure(s) {
    if (!s.pets) s.pets = [];
    if (s.petActive === undefined) s.petActive = null;
    s.pets.forEach(p => { if (p.happy == null) p.happy = 80; });
  }
  const pets = () => state.pets || [];
  const active = () => pets().find(p => p.uid === state.petActive) || null;
  const hungry = p => p.fedDay !== state.day;
  const moodOf = p => p.sulk ? "sad" : p.happy >= 70 ? "happy" : p.happy >= 35 ? "neutral" : "sad";
  function newDay() {
    pets().forEach(p => {
      if (p.fedDay !== state.day - 1 && p.fedDay !== state.day) { p.happy = Math.max(0, p.happy - 30); }
      else p.happy = Math.max(0, p.happy - 8);
      p.sulk = p.happy < 25;
      p.pattedDay = null;
    });
    const a = active(); if (a && a.sulk) { state.petActive = null; setTimeout(() => toast(T(`😿 ${a.name} is sulking at home — they're hungry!`, `😿 ${a.name} boude à la maison — il·elle a faim !`)), 1500); }
  }

  /* ---------------- shop ---------------- */
  function openShop(tab = "adopt") {
    const owned = pets();
    const food = (state.bag || {})["g:petfood"] || 0;
    const adoptTab = `<div class="shopgrid pets">${BREEDS.map(b => `<div class="shopitem petcard"><div class="thumb pet-thumb">${svg(b, "happy", 92)}</div>
        <b>${esc(bname(b))}</b><small>${b.kind === "dog" ? "🐶" : "🐱"} ${b.price < 100 ? T("adoption fee", "frais d'adoption") : T("pedigree", "de race")}</small>
        <button class="btn primary sm" data-adopt="${b.id}" ${state.petals < b.price || owned.length >= 3 ? "disabled" : ""}>${b.price} 🌸</button></div>`).join("")}</div>
      ${owned.length >= 3 ? `<p class="muted small center">${T("Three pets is plenty for one tent… for now!", "Trois animaux, c'est assez pour l'instant !")}</p>` : ""}`;
    const supplies = `<div class="rows">
      <div class="row"><span class="emo">🥫</span><div class="grow"><b>${T("Pet food", "Nourriture")}</b><small>${T("One meal. Feed every pet once a day.", "Un repas. Nourris chaque animal une fois par jour.")} · ${T("in bag", "dans le sac")}: ${food}</small></div>
        <button class="btn primary sm" data-food="1" ${state.petals < 4 ? "disabled" : ""}>4 🌸</button><button class="btn primary sm" data-food="7" ${state.petals < 24 ? "disabled" : ""}>×7 · 24 🌸</button></div>
      <div class="row"><span class="emo">🦴</span><div class="grow"><b>${T("Treat", "Friandise")}</b><small>${T("+20 happiness", "+20 bonheur")}</small></div><button class="btn primary sm" data-treat="1" ${state.petals < 8 ? "disabled" : ""}>8 🌸</button></div></div>`;
    modal(`<div class="shop petshop">
      <div class="shop-head"><span class="shop-ico">🐾</span><div><h2>Paws & Whiskers</h2><p class="muted">${T("Felix's pet shop & clinic", "Animalerie & clinique de Felix")} · <b>${state.petals} 🌸</b></p></div></div>
      <div class="stabs"><button class="stab ${tab === "adopt" ? "on" : ""}" data-ptab="adopt">🐶 ${T("Adopt", "Adopter")}</button><button class="stab ${tab === "supplies" ? "on" : ""}" data-ptab="supplies">🥫 ${T("Supplies", "Fournitures")}</button>${owned.length ? `<button class="stab ${tab === "mine" ? "on" : ""}" data-ptab="mine">💛 ${T("My pets", "Mes animaux")}</button>` : ""}</div>
      ${tab === "adopt" ? adoptTab : tab === "supplies" ? supplies : listHTML()}
    </div>`, { cls: "wide" });
    const m = document.querySelector(".modal");
    m.querySelectorAll("[data-ptab]").forEach(b => b.onclick = () => openShop(b.dataset.ptab));
    m.querySelectorAll("[data-adopt]").forEach(b => b.onclick = () => adopt(b.dataset.adopt));
    m.querySelectorAll("[data-food]").forEach(b => b.onclick = () => { const n = +b.dataset.food, c = n === 7 ? 24 : 4; if (state.petals < c) return; state.petals -= c; Life.addBag("g:petfood", n); sfx("coin"); save(); openShop("supplies"); });
    m.querySelectorAll("[data-treat]").forEach(b => b.onclick = () => { if (state.petals < 8) return; state.petals -= 8; Life.addBag("g:pettreat"); sfx("coin"); save(); openShop("supplies"); });
    wireList(m, () => openShop("mine"));
  }
  function adopt(id) {
    const b = breed(id); if (!b || state.petals < b.price) return;
    closeModal(true);
    const suggestion = NAMES[b.kind][Math.floor(rng() * NAMES[b.kind].length)];
    modal(`<div class="bought"><div class="kicker">${T("Welcome home!", "Bienvenue à la maison !")}</div>
      <div class="bought-fig pet-big">${svg(b, "happy", 180)}</div>
      <label class="fld"><span>${T("Name your", "Nomme ton")} ${esc(bname(b).toLowerCase())}</span><input id="petname" maxlength="14" value="${esc(suggestion)}"/></label>
      <button class="btn primary big" id="petok">💛 ${T("Adopt", "Adopter")} · ${b.price} 🌸</button></div>`, { cls: "sheet-center" });
    document.getElementById("petok").onclick = () => {
      const name = (document.getElementById("petname").value || suggestion).trim().slice(0, 14);
      state.petals -= b.price;
      const p = { uid: uid("pet"), breed: id, kind: b.kind, name, fedDay: state.day, happy: 90, day: state.day };
      state.pets.push(p); state.petActive = p.uid;
      save(); sfx("chime"); closeModal(true);
      if (window.confetti) confetti();
      toast(T(`🐾 ${name} is following you now! Feed them every day.`, `🐾 ${name} te suit maintenant ! Nourris-le·la chaque jour.`));
      render();
    };
  }

  /* ---------------- care ---------------- */
  function listHTML() {
    if (!pets().length) return `<p class="empty">${T("No pets yet.", "Pas encore d'animal.")}</p>`;
    return `<div class="rows">${pets().map(p => { const b = breed(p.breed), mood = moodOf(p);
      return `<div class="row petrow"><div class="pet-mini">${svg(b, mood, 64)}</div><div class="grow"><b>${esc(p.name)}</b><small>${esc(bname(b))} · ${hungry(p) ? T("🍽️ hungry", "🍽️ a faim") : T("😋 fed today", "😋 nourri·e")} · ${p.happy}% ${mood === "happy" ? "💛" : mood === "sad" ? "😿" : "🙂"}</small>
        <div class="xpbar"><i style="width:${p.happy}%"></i></div></div>
        <div class="petbtns"><button class="btn primary sm" data-feed="${p.uid}" ${!hungry(p) ? "disabled" : ""}>🥫 ${T("Feed", "Nourrir")}</button>
        <button class="btn sm" data-pat="${p.uid}" ${p.pattedDay === state.day ? "disabled" : ""}>🤲 ${T("Pet", "Câlin")}</button>
        <button class="btn sm ${state.petActive === p.uid ? "primary" : ""}" data-follow="${p.uid}" ${p.sulk ? "disabled" : ""}>${state.petActive === p.uid ? T("🏠 Leave home", "🏠 Laisser") : T("🚶 Walk", "🚶 Promener")}</button></div></div>`; }).join("")}</div>`;
  }
  function wireList(m, refresh) {
    m.querySelectorAll("[data-feed]").forEach(b => b.onclick = () => { feed(b.dataset.feed); refresh(); });
    m.querySelectorAll("[data-pat]").forEach(b => b.onclick = () => { const p = pets().find(x => x.uid === b.dataset.pat); p.pattedDay = state.day; p.happy = Math.min(100, p.happy + 8); sfx("squeak"); save(); refresh(); });
    m.querySelectorAll("[data-follow]").forEach(b => b.onclick = () => { state.petActive = state.petActive === b.dataset.follow ? null : b.dataset.follow; save(); refresh(); });
  }
  function feed(u) {
    const p = pets().find(x => x.uid === u); if (!p || !hungry(p)) return;
    const treat = (state.bag || {})["g:pettreat"] > 0 && false;
    if (!Life.takeBag("g:petfood")) return toast(T("🥫 No pet food in your bag — Paws & Whiskers sells it.", "🥫 Plus de nourriture — Paws & Whiskers en vend."));
    p.fedDay = state.day; p.happy = Math.min(100, p.happy + 25); p.sulk = false; sfx("chime"); save();
    toast(T(`😋 ${p.name} gobbled it up!`, `😋 ${p.name} a tout englouti !`));
  }
  function openCare() {
    modal(`<div class="bag-sheet"><h2>🐾 ${T("My pets", "Mes animaux")}</h2>${listHTML()}
      ${(state.bag || {})["g:pettreat"] ? `<p class="muted small">🦴 ${T("You have treats — tap Pet to share one.", "Tu as des friandises — un câlin en donne une.")}</p>` : ""}</div>`, { cls: "sheet" });
    wireList(document.querySelector(".modal"), openCare);
  }
  function followerSpec() {
    const p = active(); if (!p) return null;
    const b = breed(p.breed);
    return { html: svg(b, moodOf(p), 70), name: esc(p.name), mood: hungry(p) ? "🍽️" : "" };
  }
  function roomHTML() {
    const home = pets().filter(p => p.uid !== state.petActive);
    return home.map((p, i) => `<button class="r-pet" data-act="pets" style="--i:${i}" title="${esc(p.name)}">${svg(breed(p.breed), p.sulk || hungry(p) ? "sad" : i % 2 ? "sleep" : "happy", 74)}<span>${esc(p.name)}${hungry(p) ? " 🍽️" : ""}</span></button>`).join("");
  }
  const TALK = { dog: [["Woof! 🐾", "Ouaf ! 🐾"], ["*wags furiously*", "*remue la queue frénétiquement*"], ["*brings you a stick*", "*t'apporte un bâton*"]], cat: [["Mrrp? 🐾", "Mrrp ? 🐾"], ["*slow blink*", "*clignement lent*"], ["*headbutts your ankle*", "*te donne un coup de tête*"]] };
  function petTap() {
    const p = active(); if (!p) return;
    const L = TALK[p.kind][Math.floor(rng() * 3)];
    if (window.fx && fx.ow) {} // world bubble handled by caller
    return T(L[0], L[1]) + (hungry(p) ? T(" (hungry!)", " (a faim !)") : "");
  }

  window.Pets = { BREEDS, svg, ensure, newDay, openShop, openCare, followerSpec, roomHTML, active, petTap, feed, pets };
})();
