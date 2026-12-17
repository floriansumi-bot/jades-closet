/* life.js — Petalbrook's "life sim" layer, built on top of app.js globals.
 * Personalities & gossip · relationship standing (nemesis ↔ best friend) · gift tastes ·
 * skills & XP · the bag · fish journal · plaza market · errands · thieving & the town-hall cell ·
 * dating. All original content. Loaded after app.js. */
(function () {
  const T = (en, fr) => (window.I18N && I18N.lang === "fr" ? fr : en);
  const F = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
  const sfx = k => window.Sfx && Sfx.play(k);
  const now = () => Date.now();

  /* =============================== DATA =============================== */
  const PERS = {
    m1: { k: "dreamy", sass: -5, gossip: -1, romance: 1, date: "picnic" },
    m2: { k: "sassy", sass: 6, gossip: 5, romance: 1, date: "bistro", thief: 1 },
    m3: { k: "cheerful", sass: 2, gossip: 3, romance: 1, date: "cafe" },
    m4: { k: "peppy", sass: -3, gossip: 1, romance: 1, date: "picnic" },
    m5: { k: "calm", sass: -4, gossip: -3, romance: 1, date: "bistro" },
  };
  const PK = {
    dreamy: ["🌸", "Dreamy", "Rêveuse"], sassy: ["💅", "Sassy", "Piquante"], cheerful: ["☀️", "Cheerful", "Joyeuse"],
    peppy: ["⚡", "Peppy", "Pétillante"], calm: ["🌿", "Calm", "Posé"], kind: ["💛", "Kind", "Gentil·le"],
  };
  if (window.Villagers) Object.assign(PERS, Villagers.pers);
  const pers = id => PERS[id] || { k: "kind", sass: -3, gossip: 0, romance: 1, date: "cafe" };
  const persLabel = id => { const p = PK[pers(id).k]; return `${p[0]} ${T(p[1], p[2])}`; };

  // what villagers think of each other (-1 … 1)
  const OPIN = { m1: { m2: .5, m3: .5, m4: 0, m5: 1 }, m2: { m1: -.5, m3: .5, m4: -1, m5: 0 },
    m3: { m1: .5, m2: .5, m4: .5, m5: 1 }, m4: { m1: .5, m2: -1, m3: .5, m5: .5 }, m5: { m1: 1, m2: 0, m3: 1, m4: .5 } };

  const GOODS = {
    petfood: ["🥫", "Pet food", "Nourriture pour animaux", 4, ["petfood"]],
    pettreat: ["🦴", "Pet treat", "Friandise pour animaux", 8, ["petfood"]],
    bouquet: ["💐", "Wildflower bouquet", "Bouquet sauvage", 14, ["flowers", "pretty"]],
    cookies: ["🍪", "Honey cookies", "Biscuits au miel", 8, ["food", "sweet"]],
    candle: ["🕯️", "Fig candle", "Bougie à la figue", 16, ["cozy"]],
    vinyl: ["💿", "Mystery vinyl", "Vinyle mystère", 30, ["music"]],
    pastels: ["🖍️", "Pastel set", "Set de pastels", 22, ["art"]],
    zine: ["📰", "Fashion zine", "Fanzine mode", 10, ["fashion"]],
    perfume: ["🧴", "Peony perfume", "Parfum pivoine", 45, ["glam", "pretty"]],
    hotsauce: ["🌶️", "Volcano hot sauce", "Sauce volcan", 9, ["spicy", "food"]],
    sweatband: ["🎽", "Sweatband set", "Bandeaux de sport", 12, ["sporty"]],
    beans: ["🫘", "Single-origin beans", "Café d'origine", 26, ["coffee", "cozy"]],
    cactus: ["🪴", "Tiny cactus", "Mini cactus", 18, ["cozy", "pretty"]],
    crystal: ["🔮", "Moon crystal", "Cristal de lune", 60, ["glam", "rare"]],
    plushie: ["🧸", "Pocket teddy", "Nounours de poche", 20, ["cute", "cozy"]],
    sneakers: ["👟", "Lucky laces", "Lacets porte-bonheur", 7, ["sporty"]],
  };
  const RECIPES = [
    ["latte", "☕", "Heart latte", "Latte cœur", 1, ["pour", "decorate"], ["coffee", "sweet"], 14],
    ["croque", "🥪", "Croque toast", "Croque-toast", 1, ["chop", "toast"], ["food", "savory"], 14],
    ["smoothie", "🥤", "Berry smoothie", "Smoothie fruits rouges", 2, ["chop", "pour"], ["food", "sweet", "sporty"], 16],
    ["pancakes", "🥞", "Fluffy pancakes", "Pancakes moelleux", 2, ["stir", "toast", "pour"], ["food", "sweet"], 20],
    ["tart", "🥧", "Fruit tart", "Tarte aux fruits", 3, ["chop", "stir", "toast"], ["food", "sweet", "pretty"], 24],
    ["omurice", "🍳", "Omurice", "Omurice", 4, ["chop", "stir", "toast", "decorate"], ["food", "savory"], 28],
    ["parfait", "🍨", "Strawberry parfait", "Parfait fraise", 5, ["chop", "pour", "decorate"], ["food", "sweet", "pretty"], 30],
    ["matcharoll", "🍰", "Matcha roll cake", "Roulé au matcha", 6, ["stir", "pour", "toast", "decorate"], ["food", "sweet", "art"], 36],
  ].map(([id, e, en, fr, lv, steps, tags, price]) => ({ id, e, en, fr, lv, steps, tags, price }));

  const TASTE = {
    m1: { love: ["art", "flowers"], like: ["sweet", "pretty", "cozy", "cute"], dislike: ["spicy", "sporty"], hate: ["junk", "slimy"] },
    m2: { love: ["fashion", "glam"], like: ["pretty", "rare", "sweet"], dislike: ["cozy", "sporty"], hate: ["junk", "fish"] },
    m3: { love: ["music", "spicy"], like: ["savory", "rare", "glam", "cute"], dislike: ["coffee"], hate: ["junk"] },
    m4: { love: ["sporty", "savory"], like: ["fish", "flowers"], dislike: ["sweet", "glam"], hate: ["junk"] },
    m5: { love: ["coffee", "cozy", "rare"], like: ["sweet", "art", "music", "fish"], dislike: ["glam", "spicy"], hate: ["junk"] },
    _: { love: [], like: ["sweet", "flowers", "pretty"], dislike: [], hate: ["junk"] },
  };

  if (window.Villagers) Object.assign(TASTE, Villagers.taste);
  const SKILLS = { fishing: ["🎣", "Fishing", "Pêche"], cooking: ["🍳", "Cooking", "Cuisine"], bowling: ["🎳", "Bowling", "Bowling"], thieving: ["🤏", "Thieving", "Larcin"] };
  const XPT = [0, 30, 80, 150, 240, 350, 480, 640, 830, 1050];
  const lvOf = xp => { let l = 1; XPT.forEach((t, i) => { if (xp >= t) l = i + 1; }); return l; };

  /* ============================ STATE ============================ */
  function ensure(s) {
    if (!s.bag) s.bag = {};
    if (!s.fishdex) s.fishdex = {};
    if (!s.skills) s.skills = {};
    Object.keys(SKILLS).forEach(k => { if (!s.skills[k]) s.skills[k] = { xp: 0 }; });
    if (!s.errands) s.errands = { day: -1, list: [] };
    if (!s.life) s.life = { shifts: -1, shiftCount: 0, steals: 0, caught: 0, dates: 0 };
    if (!s.shopSeen) s.shopSeen = [];
    Object.values(s.rel || {}).forEach(r => { if (r.spark == null) { r.spark = 0; r.romance = null; r.dates = 0; } if (!r.known.gifts) r.known.gifts = {}; });
  }
  const st = () => state;
  const skillLv = k => lvOf(st().skills[k].xp);
  function addXp(k, n) {
    const s = st().skills[k], before = lvOf(s.xp);
    if ((k === "fishing" && todayEvent() === 18) || (k === "bowling" && todayEvent() === 7)) n *= 2;
    s.xp += Math.max(0, Math.round(n));
    const after = lvOf(s.xp);
    if (after > before) {
      setTimeout(() => { sfx("levelup"); toast(T(`⭐ ${SKILLS[k][1]} level ${after}!`, `⭐ ${SKILLS[k][2]} niveau ${after} !`) + " " + perkText(k, after)); }, 500);
      return after;
    }
    return 0;
  }
  function perkText(k, l) {
    if (k === "fishing") return T("New fish can bite & a sturdier line.", "De nouveaux poissons mordent & ligne plus solide.");
    if (k === "cooking") { const r = RECIPES.find(x => x.lv === l); return r ? T(`New recipe: ${r.e} ${r.en}`, `Nouvelle recette : ${r.e} ${r.fr}`) : T("Bigger tips.", "Plus de pourboires."); }
    if (k === "bowling") return T("Steadier aim.", "Visée plus stable.");
    if (k === "thieving") return T("Quicker hands, sharper timing.", "Mains plus rapides, meilleur timing.");
    return "";
  }

  /* ============================ BAG ============================ */
  function info(key) {
    const [t, id] = key.split(":");
    if (t === "f") {
      const sp = id === "boot" ? Fishing.JUNK : Fishing.SPECIES.find(x => x.id === id);
      if (!sp) return null;
      const tags = sp.junk ? ["junk"] : ["fish"].concat(sp.price >= 70 ? ["rare"] : [], id === "eel" || id === "catfish" ? ["slimy"] : [], sp.price < 12 ? ["plainfish"] : []);
      return { key, kind: "fish", name: Fishing.name(sp), price: sp.price, tags, icon: Fishing.fishSVG(sp, 56), sp };
    }
    if (t === "d") { const r = RECIPES.find(x => x.id === id); return r && { key, kind: "food", name: T(r.en, r.fr), price: r.price, tags: r.tags, icon: `<span class="emo">${r.e}</span>` }; }
    if (t === "g") { const g = GOODS[id]; return g && { key, kind: "good", name: T(g[1], g[2]), price: g[3], tags: g[4], icon: `<span class="emo">${g[0]}</span>` }; }
    if (t === "p") { const n = npcById(id); return { key, kind: "parcel", name: T(`Parcel for ${n ? n.name : "?"}`, `Colis pour ${n ? n.name : "?"}`), price: 0, tags: ["parcel"], icon: `<span class="emo">📦</span>`, to: id }; }
    return null;
  }
  const bag = () => st().bag;
  const addBag = (k, n = 1) => { bag()[k] = (bag()[k] || 0) + n; };
  const takeBag = (k, n = 1) => { if (!bag()[k]) return false; bag()[k] -= n; if (bag()[k] <= 0) delete bag()[k]; return true; };
  const bagList = filter => Object.entries(bag()).map(([k, n]) => ({ ...info(k), n })).filter(x => x.key && (!filter || filter(x)));

  function openBag(tab = "items") {
    const tabs = [["items", "🎒", T("Items", "Objets")], ["journal", "📖", T("Fish journal", "Carnet de pêche")], ["skills", "⭐", T("Skills", "Compétences")], ["errands", "📦", T("Errands", "Courses")]];
    const body = {
      items: () => {
        const L = bagList();
        if (!L.length) return `<p class="empty">${T("Your bag is empty. Go fishing, work a café shift or visit the market!", "Ton sac est vide. Va pêcher, travaille au café ou passe au marché !")}</p>`;
        const groups = [["fish", T("Fish", "Poissons")], ["food", T("Café dishes", "Plats du café")], ["good", T("Goods & gifts", "Objets & cadeaux")], ["parcel", T("Parcels", "Colis")]];
        return groups.map(([k, label]) => {
          const g = L.filter(x => x.kind === k); if (!g.length) return "";
          return `<h3>${label}</h3><div class="baggrid">${g.map(x => `<div class="bagitem" title="${esc(x.name)}"><div class="bi-ico">${x.icon}</div><b>${esc(x.name)}</b><small>${x.price ? x.price + " 🌸" : T("to deliver", "à livrer")}</small><span class="cnt">×${x.n}</span></div>`).join("")}</div>`;
        }).join("");
      },
      journal: () => {
        const D = st().fishdex, got = Fishing.SPECIES.filter(s => D[s.id]).length;
        return `<p class="muted">${T(`${got} of ${Fishing.SPECIES.length} species caught`, `${got} espèces sur ${Fishing.SPECIES.length} attrapées`)}</p>
          <div class="journal">${Fishing.SPECIES.map(s => {
            const d = D[s.id];
            const hint = s.cond.night ? T("night", "la nuit") : s.cond.weather ? { rain: T("rain", "pluie"), snow: T("snow", "neige"), petals: T("petal breeze", "pétales") }[s.cond.weather] : "";
            const where = s.where.map(w => w === "lake" ? T("lake", "lac") : T("pond", "étang")).join(" · ");
            return `<div class="jf ${d ? "got" : ""}"><div class="jf-ico">${Fishing.fishSVG(s, 70)}</div>
              <b>${d ? esc(Fishing.name(s)) : "???"}</b>
              <small>${d ? `×${d.n} · ${T("best", "record")} ${d.best} cm` : `${T("Lv", "Niv.")} ${s.lv} · ${where}${hint ? " · " + hint : ""}`}</small></div>`;
          }).join("")}</div>`;
      },
      skills: () => `<div class="skills">${Object.entries(SKILLS).map(([k, [e, en, fr]]) => {
          const xp = st().skills[k].xp, l = lvOf(xp), lo = XPT[l - 1], hi = XPT[l] ?? XPT[XPT.length - 1];
          const pct = l >= XPT.length ? 100 : Math.round((xp - lo) / (hi - lo) * 100);
          return `<div class="skill"><span class="sk-ico">${e}</span><div class="sk-main"><div class="sk-top"><b>${T(en, fr)}</b><span>${T("Lv", "Niv.")} ${l}</span></div>
            <div class="xpbar"><i style="width:${pct}%"></i></div><small>${l >= XPT.length ? T("Max level!", "Niveau max !") : `${xp - lo} / ${hi - lo} XP`}</small></div></div>`;
        }).join("")}
        <p class="muted small">${T("Fish at the pond or Lake Lumi · work shifts at Café Lumière · bowl at Starlight Lanes · …and thieving trains itself, if you dare.", "Pêche à l'étang ou au lac Lumi · travaille au Café Lumière · joue à Starlight Lanes · …et le larcin s'entraîne tout seul, si tu oses.")}</p></div>`,
      errands: () => errandsHTML(true),
    };
    modal(`<div class="bag-sheet"><h2>🎒 ${T("Jade's bag", "Le sac de Jade")} <span class="petal-pill">${st().petals} 🌸</span></h2>
      <div class="stabs">${tabs.map(([k, e, l]) => `<button class="stab ${k === tab ? "on" : ""}" data-btab="${k}">${e} ${l}</button>`).join("")}</div>
      <div class="bag-body">${body[tab]()}</div></div>`, { cls: "sheet" });
    const m = document.querySelector(".modal");
    m.querySelectorAll("[data-btab]").forEach(b => b.onclick = () => openBag(b.dataset.btab));
    wireErrands(m);
  }

  /* ============================ STANDING ============================ */
  function standing(aff) {
    if (aff >= 0) { const L = Social.LEVELS[Social.levelOf(aff)]; return { name: L.name, emoji: L.emoji, neg: false }; }
    if (aff <= -60) return { name: T("Nemesis", "Ennemi·e juré·e"), emoji: "⚔️", neg: true };
    if (aff <= -30) return { name: T("Rival", "Rival·e"), emoji: "⚡", neg: true };
    return { name: T("Frosty", "En froid"), emoji: "🧊", neg: true };
  }
  const tierOf = aff => aff <= -60 ? -3 : aff <= -30 ? -2 : aff < 0 ? -1 : 0;
  function standLabel(id) {
    const r = rel(id), s = standing(r.aff);
    if (r.romance === "dating") return `💕 ${T("Dating", "En couple")}`;
    return `${s.emoji} ${s.name}`;
  }
  function onGain(id, before, after) {
    const tb = tierOf(before), ta = tierOf(after), n = npcById(id); if (!n) return;
    if (ta < tb) setTimeout(() => { sfx("sad"); toast(T(`${standing(after).emoji} ${n.name} now sees you as: ${standing(after).name}`, `${standing(after).emoji} ${n.name} te voit maintenant comme : ${standing(after).name}`)); }, 500);
    else if (ta > tb && tb < 0) setTimeout(() => toast(T(`🕊️ Things are thawing with ${n.name}.`, `🕊️ Ça se réchauffe avec ${n.name}.`)), 500);
  }
  const COLD_HELLO = { en: ["Oh. It's you.", "Don't you have somewhere else to be?", "*pointedly looks the other way*", "Hm. Bold of you to show your face."],
    fr: ["Ah. C'est toi.", "Tu n'as pas un autre endroit où être ?", "*détourne ostensiblement le regard*", "Hm. Culotté de te montrer ici."] };
  const COLD_GREET = { en: ["What do you want?", "Make it quick.", "*sighs* …Yes?"], fr: ["Qu'est-ce que tu veux ?", "Fais vite.", "*soupire* …Oui ?"] };
  const HURT = { en: ["Wow. Okay. Rude. 😤", "…I'm going to pretend you didn't say that.", "Was that supposed to be funny?", "Okay, ouch."],
    fr: ["Waouh. D'accord. Malpoli. 😤", "…Je vais faire comme si tu n'avais rien dit.", "C'était censé être drôle ?", "Aïe, ok."] };
  const L_ = o => o[window.I18N && I18N.lang === "fr" ? "fr" : "en"];
  const coldHello = () => pick(L_(COLD_HELLO));
  const coldGreet = () => pick(L_(COLD_GREET));
  const hurtLine = () => pick(L_(HURT));

  /* sassy answers and flirty answers get mixed into small talk */
  const SASS = { en: ["Wow. Riveting question. 🙄", "Is this going to be on the test?", "Mm-hm. Anyway, back to ME…", "Bold of you to ask me that. 💅"],
    fr: ["Waouh. Question passionnante. 🙄", "Ce sera à l'examen ?", "Mm-mh. Bref, revenons à MOI…", "Osé de me demander ça. 💅"] };
  const FLIRT = { en: ["Honestly? I just like hearing you talk. 💘", "Is it warm in here, or is it just you?", "I'd answer, but I got distracted by your smile.", "Ask me that again over dinner sometime? 😉"],
    fr: ["Franchement ? J'aime juste t'entendre parler. 💘", "Il fait chaud ici, ou c'est toi ?", "Je répondrais bien, mais ton sourire m'a distrait·e.", "Repose-moi la question autour d'un dîner, un de ces jours ? 😉"] };
  function sassFor(npc) { return pers(npc.id).sass; }
  function decorateTalk(npc, beats) {
    const r = rel(npc.id), lv = levelOf(Math.max(0, r.aff));
    return beats.map(b => {
      if (!b || !b.c) return b;
      const c = b.c.slice();
      if (!c.some(x => x.tone === "sassy")) c.push({ t: pick(L_(SASS)), tone: "sassy" });
      if (lv >= 3 && r.romance !== "friends" && !c.some(x => x.tone === "flirty")) c.push({ t: pick(L_(FLIRT)), tone: "flirty" });
      return { ...b, c };
    });
  }
  /* how much a tone lands with this person */
  function toneValue(npc, tone) {
    const p = pers(npc.id), r = rel(npc.id);
    if (tone === "sassy") return p.sass;
    if (tone === "flirty") {
      if (r.romance === "friends") return -2;
      const lv = levelOf(Math.max(0, r.aff));
      return p.romance ? (lv >= 3 ? 5 : 1) : -3;
    }
    return null;
  }
  function onChoice(npc, ch, d) {
    const r = rel(npc.id);
    if (ch.tone === "flirty" && d > 0) { r.spark = Math.min(100, (r.spark || 0) + 12); }
    if (ch.tone === "flirty" && d <= 0) { r.spark = Math.max(0, (r.spark || 0) - 6); }
  }

  /* ============================ GOSSIP ============================ */
  const GOSSIP = {
    sassyNeg: { en: ["Did you see {x}'s outfit today? Iconic. As in, iconically tragic. 💅", "{x} claims to 'not do drama'. Honey, {x} IS the drama.", "Between us? {x} practises victory dances in the park. Every. Single. Morning."],
      fr: ["T'as vu la tenue de {x} aujourd'hui ? Iconique. Dans le genre tragique. 💅", "{x} dit « ne pas aimer les histoires ». Chéri·e, {x} EST l'histoire.", "Entre nous ? {x} répète des danses de victoire au parc. Tous. Les. Matins."] },
    niceNeg: { en: ["Don't tell {x}, but my umbrella was borrowed three weeks ago… still waiting. 😅", "{x} is lovely, but SO loud at the café. My poor ears!"],
      fr: ["Ne le dis pas à {x}, mais mon parapluie a été emprunté il y a trois semaines… j'attends toujours. 😅", "{x} est adorable, mais TELLEMENT bruyant·e au café. Mes pauvres oreilles !"] },
    pos: { en: ["{x} left cookies on my doorstep yesterday. Who does that?! An angel, that's who.", "Secretly? I think {x} is the coolest person in Petalbrook. Don't repeat that."],
      fr: ["{x} a laissé des biscuits devant ma porte hier. Qui fait ça ?! Un ange, voilà qui.", "En secret ? Je trouve {x} la personne la plus cool de Petalbrook. Ne le répète pas."] },
    juicy: { en: ["Word is {x} got a mystery letter at the café… no name, just a pressed flower. 👀", "{x} has been sneaking down to the lake at night. Fishing? Or… something else?"],
      fr: ["Il paraît que {x} a reçu une lettre mystère au café… pas de nom, juste une fleur séchée. 👀", "{x} descend en douce au lac la nuit. Pour pêcher ? Ou… autre chose ?"] },
  };
  function gossipBeat(npc) {
    const others = state.npcs.filter(n => n.id !== npc.id); if (!others.length) return null;
    const x = pick(others), p = pers(npc.id), op = (OPIN[npc.id] || {})[x.id] ?? 0;
    const kind = op < 0 ? (p.sass > 0 ? "sassyNeg" : "niceNeg") : op > .6 ? "pos" : (p.sass > 0 && rng() < .5 ? "sassyNeg" : "juicy");
    const neg = kind === "sassyNeg" || kind === "niceNeg";
    const lover = p.gossip >= 3, hater = p.gossip <= -1;
    const me = state.player.name, xn = x.name;
    const R = (en, fr) => F(T(en, fr), { x: xn, me });
    const ripple = sign => () => {
      if (rng() > .45) return;
      setTimeout(() => {
        const g = gain(x.id, sign > 0 ? 3 : -5);
        toast(sign > 0 ? R(`💛 Word got around — {x} heard you stood up for them.`, `💛 Ça s'est su — {x} a appris que tu l'as défendu·e.`)
          : R(`🗣️ Word travels fast… {x} heard what you said. (${g.real} ❤)`, `🗣️ Les nouvelles vont vite… {x} a su ce que tu as dit. (${g.real} ❤)`));
      }, 1800);
    };
    const c = neg ? [
      { t: R("Ugh, so true. 🙄", "Pff, trop vrai. 🙄"), tone: "sassy", d: lover || p.sass > 0 ? 4 : -1,
        r: lover || p.sass > 0 ? R("RIGHT?! Finally someone gets it. 💅", "HEIN ?! Enfin quelqu'un qui comprend. 💅") : R("Haha… okay, maybe I'm being a bit mean.", "Haha… bon, je suis peut-être un peu méchant·e."), rm: lover ? "laugh" : "meh", after: ripple(-1) },
      { t: R("Spill. I want ALL the details. 👀", "Raconte. Je veux TOUS les détails. 👀"), tone: "bold", d: lover ? 4 : hater ? -2 : 1,
        r: lover ? R("Okay — *leans in* — you did NOT hear this from me…", "Bon — *se penche* — tu ne tiens PAS ça de moi…") : R("Oh! I— shouldn't have said anything, sorry.", "Oh ! Je— n'aurais rien dû dire, pardon."), rm: lover ? "laugh" : "shy", after: ripple(-1) },
      { t: R("Aw, {x}'s really nice though!", "Oh, {x} est super gentil·le pourtant !"), tone: "sweet", d: lover ? -4 : 2,
        r: lover ? R("Ugh, fine, Saint {me}. 🙄", "Pff, d'accord, Saint·e {me}. 🙄") : R("You're right. That was unfair of me. 💛", "Tu as raison. C'était injuste de ma part. 💛"), rm: lover ? "meh" : "shy", after: ripple(1) },
      { t: R("I'd rather not talk behind anyone's back.", "Je préfère ne pas parler dans le dos des gens."), tone: "deep", d: lover ? -5 : hater ? 4 : 1,
        r: lover ? R("Wow. Boring. 🙄", "Waouh. Ennuyeux. 🙄") : hater ? R("…You're a good person, you know that?", "…Tu es quelqu'un de bien, tu sais ?") : R("Fair enough!", "C'est juste !"), rm: lover ? "meh" : "happy" },
    ] : [
      { t: R("Right?! {x}'s the best.", "Hein ?! {x} est génial·e."), tone: "sweet", d: 3, r: R("I knew you'd get it!", "Je savais que tu comprendrais !"), rm: "happy", after: ripple(1) },
      { t: R("Spill. I want ALL the details. 👀", "Raconte. Je veux TOUS les détails. 👀"), tone: "bold", d: lover ? 4 : 1, r: R("Ooh, okay, so…", "Ooh, bon, alors…"), rm: "laugh" },
      { t: R("Hm. I'm not convinced. 😏", "Hm. Pas convaincu·e. 😏"), tone: "sassy", d: p.sass > 0 ? 3 : -3,
        r: p.sass > 0 ? R("Ha! A fellow skeptic. I like you.", "Ha ! Un·e sceptique. Tu me plais.") : R("Oh… okay. I really like {x}, actually.", "Oh… bon. Moi j'aime beaucoup {x}, en fait."), rm: p.sass > 0 ? "laugh" : "meh", after: p.sass > 0 ? null : ripple(-1) },
    ];
    return { m: lover ? "laugh" : "neutral", s: F(pick(L_(GOSSIP[kind])), { x: xn }), c };
  }

  /* ============================ GIFTS ============================ */
  function verdict(id, x) {
    const t = TASTE[id] || TASTE._;
    if (x.tags.some(g => t.hate.includes(g))) return "hate";
    if (x.tags.some(g => t.love.includes(g))) return "love";
    if (x.tags.some(g => t.dislike.includes(g))) return "dislike";
    if (x.tags.some(g => t.like.includes(g))) return "like";
    return "neutral";
  }
  const GIFT_D = { love: 9, like: 4, neutral: 1, dislike: -3, hate: -8 };
  const GIFT_LINES = {
    love: { en: ["Wait— for ME?! This is perfect. 🥹", "How did you KNOW?! I love it!"], fr: ["Attends— pour MOI ?! C'est parfait. 🥹", "Comment tu SAVAIS ?! J'adore !"] },
    like: { en: ["Aw, that's thoughtful. Thank you!", "Ooh, nice! Thanks 💛"], fr: ["Oh, c'est attentionné. Merci !", "Ooh, sympa ! Merci 💛"] },
    neutral: { en: ["Oh! Um, thanks.", "That's… nice of you."], fr: ["Oh ! Euh, merci.", "C'est… gentil de ta part."] },
    dislike: { en: ["Oh. Hm. It's the thought that counts?", "…Thanks, I guess. 😅"], fr: ["Oh. Hm. C'est l'intention qui compte ?", "…Merci, j'imagine. 😅"] },
    hateSassy: { en: ["Is this a joke? Please tell me this is a joke. 😐", "You're giving me… THIS? Bold. Wrong, but bold."], fr: ["C'est une blague ? Dis-moi que c'est une blague. 😐", "Tu me donnes… ÇA ? Osé. Raté, mais osé."] },
    hate: { en: ["Ew— sorry, I mean… why would you give me this?", "I… don't know what to say. Not in a good way."], fr: ["Beurk— pardon, enfin… pourquoi tu me donnes ça ?", "Je… ne sais pas quoi dire. Pas dans le bon sens."] },
  };
  function openGift(id) {
    const n = npcById(id), r = rel(id);
    const L = bagList(x => x.kind !== "parcel" || x.to === id);
    modal(`<h2>🎁 ${T(`A gift for ${esc(n.name)}`, `Un cadeau pour ${esc(n.name)}`)}</h2>
      <p class="muted">${T("One gift a day. Everyone has their own taste — watch how they react.", "Un cadeau par jour. Chacun a ses goûts — observe sa réaction.")}</p>
      ${L.length ? `<div class="baggrid pickable">${L.map(x => { const k = r.known.gifts[x.tags.join(",")];
        return `<button class="bagitem" data-gk="${x.key}"><div class="bi-ico">${x.icon}</div><b>${esc(x.name)}</b><small>${k ? { love: "💖", like: "🙂", neutral: "😐", dislike: "😕", hate: "💢" }[k] : (x.kind === "parcel" ? "📦" : "")}</small><span class="cnt">×${x.n}</span></button>`; }).join("")}</div>`
      : `<p class="empty">${T("Nothing in your bag yet — the plaza market has gifts, and the lake has fish.", "Rien dans ton sac — le marché de la place a des cadeaux, et le lac des poissons.")}</p>`}`, { cls: "sheet" });
    document.querySelectorAll("[data-gk]").forEach(b => b.onclick = () => give(id, b.dataset.gk));
  }
  function give(id, key) {
    const n = npcById(id), r = rel(id), x = info(key); if (!x || !takeBag(key)) return;
    closeModal(true);
    r.t.gift = true;
    if (x.kind === "parcel") {
      const e = state.errands.list.find(e => e.type === "parcel" && e.to === id && !e.done);
      if (e) completeErrand(e);
      gain(id, 3); save();
      return miniScene(id, "happy", T("A parcel for me? Oh, from them! Thanks for bringing it 📦", "Un colis pour moi ? Oh, de sa part ! Merci de l'avoir apporté 📦"), 3, T("You: “Special delivery!”", "Toi : « Livraison spéciale ! »"));
    }
    const v = verdict(id, x); r.known.gifts[x.tags.join(",")] = v;
    let d = GIFT_D[v];
    const errand = state.errands.list.find(e => e.accepted && !e.done && e.type === "deliver" && e.to === id && e.want === key);
    const line = pick(L_(GIFT_LINES[v === "hate" && pers(id).sass > 0 ? "hateSassy" : v]));
    const g = gain(id, d);
    if (errand) completeErrand(errand);
    event("gift", { to: id, verdict: v });
    save();
    sfx(d > 0 ? "chime" : "sad");
    miniScene(id, { love: "love", like: "happy", neutral: "neutral", dislike: "meh", hate: "meh" }[v], line, g.real, T(`You: “I got you this — ${x.name}.”`, `Toi : « Je t'ai apporté ça — ${x.name}. »`));
  }

  /* ============================ MARKET ============================ */
  const MARKET_STOCK = () => { const k = Object.keys(GOODS).filter(x => !x.startsWith('pet')); const sh = k.slice().sort((a, b) => ((a.charCodeAt(0) * 31 + state.day * 7) % 13) - ((b.charCodeAt(1) * 17 + state.day * 3) % 13)); return sh.slice(0, 8); };
  function openMarket(tab = "sell") {
    const fish = bagList(x => x.kind === "fish" || x.kind === "food");
    const fishTotal = fish.reduce((a, x) => a + x.price * x.n, 0);
    const sell = fish.length ? `<div class="rows">${fish.map(x => `<div class="row"><div class="bi-ico">${x.icon}</div><div class="grow"><b>${esc(x.name)}</b><small>×${x.n}</small></div><button class="btn primary sm" data-sell="${x.key}">${T("Sell", "Vendre")} ${x.price} 🌸</button></div>`).join("")}</div>
      <button class="btn primary" data-sellall>${T(`Sell everything · ${fishTotal} 🌸`, `Tout vendre · ${fishTotal} 🌸`)}</button>`
      : `<p class="empty">${T("Nothing to sell. Fish and café dishes sell here!", "Rien à vendre. Poissons et plats du café se vendent ici !")}</p>`;
    const buy = `<div class="shopgrid">${MARKET_STOCK().map(k => { const g = GOODS[k];
      return `<div class="shopitem"><div class="thumb emo-thumb">${g[0]}</div><b>${T(g[1], g[2])}</b><small>${g[4].map(t => "#" + t).join(" ")}</small>
        <div class="buyrow"><button class="btn primary sm" data-buy="${k}" ${state.petals < g[3] ? "disabled" : ""}>${g[3]} 🌸</button><button class="btn ghost sm steal" data-steal="${k}" title="${T("Steal", "Voler")}">🤏</button></div></div>`; }).join("")}</div>`;
    modal(`<div class="shop market">
      <div class="shop-head"><span class="shop-ico">🧺</span><div><h2>${T("Plaza Market", "Marché de la place")}</h2><p class="muted">${T("Run by Old Ferro · fish, dishes, little gifts", "Tenu par le vieux Ferro · poissons, plats, petits cadeaux")} · <b>${state.petals} 🌸</b></p></div></div>
      <div class="stabs"><button class="stab ${tab === "sell" ? "on" : ""}" data-mtab="sell">💰 ${T("Sell", "Vendre")}</button><button class="stab ${tab === "buy" ? "on" : ""}" data-mtab="buy">🛍️ ${T("Buy gifts", "Acheter")}</button></div>
      ${tab === "sell" ? sell : buy}</div>`, { cls: "wide" });
    const m = document.querySelector(".modal");
    m.querySelectorAll("[data-mtab]").forEach(b => b.onclick = () => openMarket(b.dataset.mtab));
    m.querySelectorAll("[data-sell]").forEach(b => b.onclick = () => { sellKeys([b.dataset.sell], 1); openMarket("sell"); });
    const all = m.querySelector("[data-sellall]"); if (all) all.onclick = () => { sellKeys(fish.map(x => x.key), Infinity); openMarket("sell"); };
    m.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => { const g = GOODS[b.dataset.buy]; if (state.petals < g[3]) return; state.petals -= g[3]; addBag("g:" + b.dataset.buy); sfx("coin"); save(); toast(T(`🛍️ ${g[0]} ${g[1]} → bag`, `🛍️ ${g[0]} ${g[2]} → sac`)); openMarket("buy"); });
    m.querySelectorAll("[data-steal]").forEach(b => b.onclick = () => { const k = b.dataset.steal, g = GOODS[k];
      closeModal(true);
      steal({ value: g[3], owner: T("Old Ferro", "Le vieux Ferro"), item: `${g[0]} ${T(g[1], g[2])}`, onSuccess: () => addBag("g:" + k) }); });
  }
  function sellKeys(keys, max) {
    let total = 0;
    keys.forEach(k => { const x = info(k); let n = Math.min(bag()[k] || 0, max); total += n * x.price; takeBag(k, n); });
    if (!total) return;
    if (todayEvent() === 3) total = Math.round(total * 1.25);
    state.petals += total; sfx("coin"); event("sell", { petals: total }); save();
    toast(T(`💰 Sold for ${total} 🌸`, `💰 Vendu pour ${total} 🌸`));
  }

  /* ============================ FISHING ============================ */
  function fish(spot) {
    const night = ["night", "dusk"].includes(timeOfDay());
    let caught = 0;
    Fishing.start({ spot, level: skillLv("fishing"), weather: state.weather, night,
      onCatch: (sp, size, streak = 0) => {
        const key = "f:" + sp.id; addBag(key);
        let isNew = false, record = false;
        if (!sp.junk) { const d = state.fishdex[sp.id] || (isNew = true, state.fishdex[sp.id] = { n: 0, best: 0 }); record = !isNew && size > d.best; d.n++; d.best = Math.max(d.best, size); }
        const xp = sp.junk ? 2 : 6 + Math.round(sp.price / 4) + (isNew ? 10 : 0) + (record ? 5 : 0) + Math.min(10, Math.max(0, streak - 1) * 2);
        const up = addXp("fishing", xp); caught++;
        event("catch", { sp: sp.id });
        save();
        return { isNew, record, xp, levelUp: up };
      },
      onClose: () => { render(); } });
  }

  /* ============================ ERRANDS ============================ */
  const ERR_TXT = {
    catch: ["🎣", "Catch {n} fish for the Lake Lumi survey", "Attraper {n} poissons pour le recensement du lac Lumi"],
    shift: ["☕", "Serve a 2★+ shift at Café Lumière", "Faire un service 2★+ au Café Lumière"],
    bowl: ["🎳", "Score {n}+ at Starlight Lanes", "Marquer {n}+ à Starlight Lanes"],
    sell: ["💰", "Sell {n} 🌸 worth at the market", "Vendre pour {n} 🌸 au marché"],
    gift: ["🎁", "Give {to} a gift they like", "Offrir à {to} un cadeau qui lui plaît"],
    deliver: ["🐟", "Bring {to} a {want}", "Apporter un·e {want} à {to}"],
    parcel: ["📦", "Deliver {from}'s parcel to {to}", "Livrer le colis de {from} à {to}"],
  };
  const errText = e => { const x = ERR_TXT[e.type], to = npcById(e.to), from = npcById(e.from);
    return `${x[0]} ${F(T(x[1], x[2]), { n: e.n, to: to ? to.name : "", from: from ? from.name : "", want: e.want ? (info(e.want) || {}).name : "" })}`; };
  function dailyErrands() {
    if (state.errands.day === state.day) return;
    const fishLv = skillLv("fishing");
    const poolFish = Fishing.SPECIES.filter(s => s.lv <= Math.max(1, fishLv) && !s.cond.night && !s.cond.weather);
    const present = state.present.filter(id => npcById(id));
    const mk = (o, src) => ({ id: uid("er"), prog: 0, done: false, accepted: src !== "board" ? false : false, src, reward: 30, ...o });
    const board = [
      () => mk({ type: "catch", n: 3, reward: 30 }, "board"),
      () => mk({ type: "shift", n: 2, reward: 35 }, "board"),
      () => mk({ type: "bowl", n: 40 + skillLv("bowling") * 5, reward: 35 }, "board"),
      () => mk({ type: "sell", n: 40, reward: 25 }, "board"),
      () => present.length && mk({ type: "gift", to: pick(present), reward: 25 }, "board"),
    ].sort(() => rng() - .5).map(f => f()).filter(Boolean).slice(0, 3);
    const vill = [];
    present.filter(id => rel(id).aff >= 0).sort(() => rng() - .5).slice(0, 2).forEach(id => {
      const others = state.npcs.filter(n => n.id !== id);
      if (rng() < .5 && others.length) vill.push(mk({ type: "parcel", from: id, to: pick(others).id, reward: 30 }, id));
      else { const sp = pick(poolFish); vill.push(mk({ type: "deliver", from: id, to: id, want: "f:" + sp.id, reward: 20 + sp.price }, id)); }
    });
    state.errands = { day: state.day, list: board.concat(vill) };
  }
  function acceptErrand(e) {
    e.accepted = true;
    if (e.type === "parcel") addBag("p:" + e.to);
    sfx("paper"); save();
    toast(T(`📦 Errand accepted: ${errText(e)}`, `📦 Course acceptée : ${errText(e)}`));
  }
  function completeErrand(e) {
    if (e.done) return;
    e.done = true; e.accepted = true;
    state.petals += e.reward;
    if (e.from) gain(e.from, 6);
    sfx("coin"); save();
    setTimeout(() => toast(T(`✅ Errand done! +${e.reward} 🌸`, `✅ Course terminée ! +${e.reward} 🌸`) + (e.from ? ` · +6 ❤ ${npcById(e.from).name}` : "")), 300);
  }
  function event(type, d) {
    (state.errands.list || []).filter(e => e.accepted && !e.done).forEach(e => {
      if (type === "catch" && e.type === "catch") { e.prog++; if (e.prog >= e.n) completeErrand(e); }
      if (type === "shift" && e.type === "shift" && d.stars >= e.n) completeErrand(e);
      if (type === "bowl" && e.type === "bowl" && d.score >= e.n) completeErrand(e);
      if (type === "sell" && e.type === "sell") { e.prog += d.petals; if (e.prog >= e.n) completeErrand(e); }
      if (type === "gift" && e.type === "gift" && e.to === d.to && ["love", "like"].includes(d.verdict)) completeErrand(e);
    });
  }
  function errandsHTML(activeOnly) {
    dailyErrands();
    const L = state.errands.list.filter(e => activeOnly ? e.accepted : e.src === "board");
    if (!L.length) return activeOnly ? `<p class="empty">${T("No errands yet — check the notice board or ask the villagers.", "Aucune course — regarde le panneau ou demande aux villageois.")}</p>` : "";
    return `<div class="tasks errands"><h3>📦 ${activeOnly ? T("Your errands", "Tes courses") : T("Errands on the board", "Courses du panneau")}</h3><ul>${L.map(e =>
      `<li class="${e.done ? "done" : ""}"><span class="tick">${e.done ? "✓" : ""}</span><span class="grow">${esc(errText(e))}${e.type === "catch" || e.type === "sell" ? ` <small class="muted">${Math.min(e.prog, e.n)}/${e.n}</small>` : ""}</span>
        ${e.done ? `<b>✓</b>` : e.accepted ? `<b>+${e.reward} 🌸</b>` : `<button class="btn primary sm" data-err="${e.id}">${T("Take it", "Accepter")} · ${e.reward} 🌸</button>`}</li>`).join("")}</ul></div>`;
  }
  function wireErrands(m, after) {
    m.querySelectorAll("[data-err]").forEach(b => b.onclick = () => { const e = state.errands.list.find(x => x.id === b.dataset.err); if (e) { acceptErrand(e); b.outerHTML = `<b>+${e.reward} 🌸</b>`; after && after(); } });
  }
  function npcErrandCard(id) {
    dailyErrands();
    const e = state.errands.list.find(x => x.src === id && !x.done);
    if (!e) return "";
    const ask = e.type === "parcel" ? T(`“Could you drop this parcel off for ${npcById(e.to).name}? Their house is on Station Road.”`, `« Tu pourrais déposer ce colis chez ${npcById(e.to).name} ? Sa maison est sur la route de la Gare. »`)
      : T(`“I'd love a ${info(e.want).name}… any luck at the water?”`, `« J'adorerais un·e ${info(e.want).name}… de la chance au bord de l'eau ? »`);
    return `<div class="errand-card"><span>📦</span><div class="grow"><b>${T("Errand", "Course")}</b><small>${esc(ask)}</small></div>${e.accepted ? `<em>${T("in progress", "en cours")}</em>` : `<button class="btn primary sm" data-err="${e.id}">${T("Sure!", "OK !")} · ${e.reward} 🌸</button>`}</div>`;
  }

  /* ============================ THIEVING ============================ */
  let jailTimer = 0;
  const FERRO = { name: "Ferro", skin: "#e0ac80", bodyType: "masc", hairStyle: "buzz", hairColor: "#bfbfbf", eyes: "#5b3a29", facialHair: "moustache", makeup: {} };
  const CLERK = { name: "Clerk", skin: "#f3c9a0", bodyType: "fem", hairStyle: "bob", hairColor: "#3b2f2a", eyes: "#3b5a7a", facialHair: "none", makeup: { lip: "#e84a7f", lashes: true } };
  function ownerFig(id, name) {
    const n = id && npcById(id), m = n || (/Ferro/.test(name) ? FERRO : CLERK);
    const look = n ? state.npcLooks[id] : {};
    return `<div class="ofig">${Avatar.renderAvatar(m, look || {}, itemsMap(), { crop: "bust", mood: "neutral", blink: false })}<span class="alert">!</span></div>`;
  }
  function steal({ value, owner, ownerId, item, onSuccess }) {
    const lv = skillLv("thieving");
    const ov = document.createElement("div");
    ov.className = "mg steal in";
    ov.innerHTML = `<div class="mg-top"><div class="mg-title">🤏 ${T("Sticky Fingers", "Doigts de fée")} · ${esc(item)}</div><button class="mg-x">✕</button></div>
      <div class="steal-stage"><div class="owner">${ownerFig(ownerId, owner)}<div class="o-name">${esc(owner)}</div><div class="o-state"></div></div>
        <div class="loot">${esc(item.split(" ")[0])}</div><div class="hand">🤚</div></div>
      <div class="mg-panel"><div class="mg-msg">${T("<b>Hold</b> to reach while they're not looking. Let go when they turn!", "<b>Maintiens</b> pour tendre la main quand on ne te regarde pas. Lâche quand on se retourne !")}</div>
        <div class="reel-row"><span>${T("Grab", "Prise")}</span><div class="progress"><i></i></div></div>
        <button class="btn primary big mg-act">🤏 ${T("Hold to reach", "Maintenir")}</button><div class="mg-sub">${T(`Thieving Lv ${lv} · value ${value} 🌸`, `Larcin niv. ${lv} · valeur ${value} 🌸`)}</div></div>`;
    document.body.appendChild(ov);
    const $ = s => ov.querySelector(s);
    let holding = false, prog = 0, watch = true, warn = false, nextT = performance.now() + 900 + Math.random() * 700, done = false, raf, last = performance.now(), graceT = 0;
    const need = 1.1 + value / 70 - lv * .06;              // seconds of reaching needed
    const away = () => 900 + lv * 140 + Math.random() * 900 - value * 3;
    const look = () => 700 + Math.random() * 900;
    const warnT = Math.max(160, 260 + lv * 40 - value * 1.5);
    const end = () => { done = true; cancelAnimationFrame(raf); window.removeEventListener("pointerup", up); setTimeout(() => ov.remove(), 50); };
    const up = () => { holding = false; ov.classList.remove("reaching"); };
    $(".mg-act").addEventListener("pointerdown", e => { e.preventDefault(); holding = true; ov.classList.add("reaching"); });
    window.addEventListener("pointerup", up);
    $(".mg-x").onclick = () => { end(); render(); };
    const loop = t => {
      if (done) return;
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      if (t > nextT) {
        if (warn) { warn = false; watch = true; nextT = t + look(); graceT = t + 130; }
        else if (watch) { watch = false; nextT = t + Math.max(450, away()); }
        else { warn = true; nextT = t + warnT; }
      }
      ov.dataset.eye = watch ? "watch" : warn ? "warn" : "away";
      $(".o-state").textContent = watch ? T("👀 watching", "👀 regarde") : warn ? T("…turning!", "…se retourne !") : T("💤 busy", "💤 occupé·e");
      if (holding) {
        if (watch && t > graceT) {
          end(); state.life.caught++; addXp("thieving", 2);
          return busted({ value, owner, ownerId, item });
        }
        if (!watch) prog += dt / need;
      } else prog = Math.max(0, prog - dt * .15);
      $(".progress i").style.width = Math.min(100, prog * 100) + "%";
      if (prog >= 1) {
        end(); state.life.steals++;
        onSuccess && onSuccess();
        const up2 = addXp("thieving", 6 + value / 3);
        save(); sfx("coin");
        modal(`<div class="bought"><div class="kicker">${T("Nobody saw a thing…", "Personne n'a rien vu…")}</div><h2>🤏 ${esc(item)}</h2><p class="muted">${T("It's in your bag.", "C'est dans ton sac.")} +${Math.round(6 + value / 3)} XP</p><button class="btn primary" data-close>😇</button></div>`, { cls: "sheet-center", onClose: () => render() });
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  function busted({ value, owner, ownerId, item }) {
    sfx("sad");
    if (ownerId) gain(ownerId, -12);
    const witness = pick(state.present.filter(id => id !== ownerId && npcById(id)));
    let wline = "";
    if (witness) {
      const w = npcById(witness), p = pers(witness);
      if (p.thief) { gain(witness, 2); wline = T(`${w.name} saw everything… and looks weirdly impressed. 😏`, `${w.name} a tout vu… et semble bizarrement impressionné·e. 😏`); }
      else { gain(witness, -5); wline = T(`${w.name} saw everything and looks very disappointed.`, `${w.name} a tout vu et semble très déçu·e.`); }
    }
    const fine = Math.max(10, value * 2);
    const jail = value >= 25 || state.petals < fine;
    if (!jail) {
      state.petals -= fine; save();
      return modal(`<div class="busted"><div class="siren">🚨</div><h2>${T("Caught!", "Pris·e !")}</h2>
        <p>${T(`${esc(owner)} grabs your wrist. Officer Bramble writes you a fine.`, `${esc(owner)} t'attrape le poignet. L'agente Bramble te colle une amende.`)}</p>
        <div class="fine">−${fine} 🌸</div>${wline ? `<p class="muted">${esc(wline)}</p>` : ""}<button class="btn primary" data-close>${T("Sorry…", "Pardon…")}</button></div>`, { cls: "sheet-center nodismiss", onClose: () => render() });
    }
    const secs = Math.round(Math.max(10, Math.min(120, 10 + value * 1.4)));
    state.jailUntil = now() + secs * 1000;
    state.jailWhy = item;
    save();
    modal(`<div class="busted"><div class="siren">🚨</div><h2>${T("Caught red-handed!", "Pris·e la main dans le sac !")}</h2>
      <p>${T(`Officer Bramble marches Jade to the holding cell under the Town Hall.`, `L'agente Bramble escorte Jade jusqu'à la cellule sous la mairie.`)}</p>
      <div class="fine">⛓️ ${secs}s</div>${wline ? `<p class="muted">${esc(wline)}</p>` : ""}<button class="btn primary" data-close>${T("…fine.", "…d'accord.")}</button></div>`, { cls: "sheet-center nodismiss", onClose: () => showJail() });
  }
  function inJail() { return state.jailUntil && state.jailUntil > now(); }
  function showJail() {
    if (!inJail()) return;
    document.querySelectorAll(".jail").forEach(x => x.remove());
    const ov = document.createElement("div");
    ov.className = "jail";
    ov.innerHTML = `<div class="jail-room"><div class="jail-window">🌙</div><div class="jail-bench"></div>
      <div class="jail-jade">${Avatar.renderAvatar(state.player, state.outfit, itemsMap(), { flat: true, mood: "sad" })}</div>
      <div class="bars">${"<i></i>".repeat(9)}</div></div>
      <div class="jail-card"><b>⛓️ ${T("Town Hall holding cell", "Cellule de la mairie")}</b><div class="jail-clock">--</div>
      <small>${T(`For: ${esc(state.jailWhy || "mischief")}. Officer Bramble is doing a crossword.`, `Motif : ${esc(state.jailWhy || "bêtises")}. L'agente Bramble fait des mots croisés.`)}</small>
      <div class="jail-tip">${pick([T("Tip: higher Thieving levels mean longer gaps to sneak.", "Astuce : plus ton Larcin est haut, plus tu as de temps pour agir."),
        T("Bramble: “Petalbrook's a nice town. Let's keep it that way.”", "Bramble : « Petalbrook est une gentille ville. Restons-en là. »"),
        T("You count the bricks. There are 212. Probably.", "Tu comptes les briques. Il y en a 212. Sûrement.")])}</div></div>`;
    document.body.appendChild(ov);
    const tick = () => {
      const left = Math.ceil((state.jailUntil - now()) / 1000);
      if (left <= 0) {
        clearInterval(jailTimer); state.jailUntil = 0; state.pos = { ...doorPos("hall") }; state.tab = "town"; save();
        ov.classList.add("out"); setTimeout(() => { ov.remove(); render(); toast(T("🔓 Free! Bramble: “Behave, now.”", "🔓 Libre ! Bramble : « Tiens-toi bien, maintenant. »")); }, 400);
        return;
      }
      ov.querySelector(".jail-clock").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    };
    clearInterval(jailTimer); jailTimer = setInterval(tick, 250); tick();
  }
  function pickpocket(id) {
    const n = npcById(id); closeModal(true);
    const value = 15 + Math.round(rng() * 25);
    steal({ value, owner: n.name, ownerId: id, item: T(`👛 ${n.name}'s coin purse`, `👛 Le porte-monnaie de ${n.name}`), onSuccess: () => { state.petals += value; toast(`+${value} 🌸`); } });
  }

  /* ============================ DATING ============================ */
  const DATES = {
    picnic: { e: "🧺", en: "a picnic in Willow Park", fr: "un pique-nique au parc", scene: "park" },
    cafe: { e: "☕", en: "a cosy evening at Café Lumière", fr: "une soirée cosy au Café Lumière", scene: "window" },
    bistro: { e: "🕯️", en: "dinner at Le Petit Bistro", fr: "un dîner au Petit Bistro", scene: "bistro" },
  };
  function dateBeats(n, kind) {
    const S = (m, s) => ({ m, s }), C = (m, s, c) => ({ m, s, c: c.map(([t, tone, d, r]) => ({ t, tone, d, r, rm: d >= 4 ? "love" : d > 0 ? "happy" : "meh" })) });
    const intro = {
      picnic: T("*Sunlight through the willow leaves. A checked blanket, two lemonades.* I packed way too many sandwiches. I was nervous.", "*Le soleil à travers les saules. Une couverture à carreaux, deux limonades.* J'ai fait beaucoup trop de sandwichs. J'étais nerveux·se."),
      cafe: T("*The café after closing, fairy lights on, just the two of you.* I asked Théo for the keys. Don't tell anyone.", "*Le café après la fermeture, guirlandes allumées, rien que vous deux.* J'ai demandé les clés à Théo. Ne le dis à personne."),
      bistro: T("*Candlelight, a tiny table by the window, soft accordion music.* You look… really nice tonight.", "*Bougies, petite table près de la fenêtre, accordéon doux.* Tu es… vraiment jolie ce soir."),
    }[kind];
    return [
      S("shy", intro),
      C("shy", T("So… why did you say yes?", "Alors… pourquoi tu as dit oui ?"), [
        [T("Because I've wanted this for a while. 💘", "Parce que j'en avais envie depuis un moment. 💘"), "flirty", 5, T("…Oh. Me too. A lot.", "…Oh. Moi aussi. Beaucoup.")],
        [T("You make me laugh like nobody else.", "Tu me fais rire comme personne."), "sweet", 4, T("That might be the nicest thing anyone's said to me.", "C'est peut-être la plus belle chose qu'on m'ait dite.")],
        [T("Free food, obviously.", "La bouffe gratuite, évidemment."), "funny", pers(n.id).sass > 0 ? 3 : 1, T("Wow. Romantic. …I'm laughing though.", "Waouh. Romantique. …Bon, je ris quand même.")]]),
      C("happy", T("If we could go anywhere tomorrow, where would you take me?", "Si on pouvait aller n'importe où demain, tu m'emmènerais où ?"), [
        [T("Somewhere with stars. Lots of stars.", "Quelque part avec des étoiles. Plein."), "deep", 4, T("I'd like that. Stars and you.", "J'aimerais bien. Les étoiles et toi.")],
        [T("Here again. This is already perfect.", "Encore ici. C'est déjà parfait."), "sweet", 4, T("You're going to make me blush.", "Tu vas me faire rougir.")],
        [T("A karaoke bar, so I can serenade you badly.", "Un karaoké, pour te chanter faux une sérénade."), "funny", 3, T("Terrifying. I'm in.", "Terrifiant. J'en suis.")]]),
      C("love", T("*The evening ends too soon.* So… can I see you again?", "*La soirée finit trop vite.* Alors… on se revoit ?"), [
        [T("I'd really like that. 💕", "J'aimerais beaucoup. 💕"), "sweet", 5, T("*a wide, helpless smile* Good. Great. Yes.", "*un grand sourire désarmé* Bien. Super. Oui.")],
        [T("Only if you pick the place next time.", "Seulement si tu choisis l'endroit la prochaine fois."), "bold", 3, T("Deal. I already have ideas.", "Marché conclu. J'ai déjà des idées.")],
        [T("Let's take it slow, okay?", "Allons-y doucement, d'accord ?"), "deep", 2, T("Of course. Slow is good.", "Bien sûr. Doucement, c'est bien.")]]),
    ];
  }
  function dateAsk(n) {
    const r = rel(n.id), p = pers(n.id), dk = p.date, D = DATES[dk];
    return [{ m: "shy", s: T(`Um. Can I ask you something? Would you… want to go on a date with me? I was thinking ${D.en} ${D.e}`, `Euh. Je peux te demander un truc ? Tu… voudrais sortir avec moi ? Je pensais à ${D.fr} ${D.e}`),
      c: [{ t: T("Yes! I'd love to. 💕", "Oui ! Avec plaisir. 💕"), tone: "sweet", d: 4, r: T("Really?! Okay. Okay! Tonight, then.", "Vraiment ?! D'accord. D'accord ! Ce soir, alors."), rm: "love", after: () => { r._goDate = dk; } },
        { t: T("Maybe another time?", "Une autre fois, peut-être ?"), tone: "chill", d: 0, r: T("Oh — sure, no pressure at all. 😊", "Oh — bien sûr, aucune pression. 😊"), rm: "shy", after: () => { r.askedDay = state.day; r.spark = Math.max(0, r.spark - 20); } },
        { t: T("I'd rather we stay friends.", "Je préfère qu'on reste ami·e·s."), tone: "deep", d: 0, r: T("…Okay. I get it. Friends it is. I'm glad I asked, though.", "…D'accord. Je comprends. Ami·e·s, alors. Je suis content·e d'avoir demandé."), rm: "sad", after: () => { r.romance = "friends"; r.spark = 0; } }] }];
  }
  function wantsToAsk(id) {
    const r = rel(id);
    return !r.romance && r.spark >= 36 && levelOf(Math.max(0, r.aff)) >= 3 && r.askedDay !== state.day && !r.t.date;
  }
  function goOnDate(n, kind) {
    const r = rel(n.id), D = DATES[kind];
    r.t.date = true;
    runScene({ npc: n, beats: dateBeats(n, kind), scene: D.scene, title: `${D.e} ${T("Date with", "Rendez-vous avec")} ${n.name}`, hangout: true,
      onDone: () => {
        r.dates = (r.dates || 0) + 1; state.life.dates++; r.spark = Math.min(100, r.spark + 15);
        gain(n.id, 4);
        if (r.dates === 1) addMemory(n.id, T(`First date with ${n.name} ${D.e}`, `Premier rendez-vous avec ${n.name} ${D.e}`), D.scene, "love");
        if (r.dates >= 2 && r.romance !== "dating") { r.romance = "dating"; setTimeout(() => { if (window.confetti) confetti(); toast(T(`💕 You and ${n.name} are now dating!`, `💕 ${n.name} et toi sortez ensemble !`)); }, 400); }
        save();
      } });
  }
  function askOut(id) {
    const n = npcById(id), r = rel(id), kind = pers(id).date;
    closeModal(true);
    if (r.romance === "friends") return miniScene(id, "shy", T("I like what we have as friends. Let's keep it that way, okay? 💛", "J'aime ce qu'on a en tant qu'ami·e·s. Gardons ça, d'accord ? 💛"), 0, T("You: “Want to go out sometime?”", "Toi : « Ça te dirait de sortir un de ces jours ? »"));
    goOnDate(n, kind);
  }

  /* ============================ TOWN HOOKS ============================ */
  function statics(TP) {
    const out = [];
    const bw = TP.bowling.door;
    out.push({ id: "b-bowling", x: bw.x, y: bw.y + 8, w: 280, h: 280 * 284 / 256, cls: "bld",
      html: TownMap.shop({ color: "#2f2a55", roof: "#7a5cff", awning: "#ffcc4d", sign: "Starlight Lanes", emoji: "🎳", winA: "🎳", winB: "⭐", floors: 1, door: "#ffcc4d" }),
      collider: { x: bw.x - 126, y: bw.y - 140, w: 252, h: 136 }, door: { x: bw.x, y: bw.y + 34 }, reach: 60,
      prompt: `🎳 Starlight Lanes`, onEnter: () => window.MiniGames && MiniGames.openBowling() });
    const bi = TownMap.PLACES.bistro;
    if (bi) out.push({ id: "b-bistro", x: bi.door.x, y: bi.door.y + 8, w: 200, h: 200 * 284 / 256, cls: "bld",
      html: TownMap.shop({ color: "#fbe3d6", roof: "#9c2f3f", awning: "#9c2f3f", sign: "Le Petit Bistro", emoji: "🕯️", winA: "🍷", winB: "🥖", floors: 1, door: "#5a2a32" }),
      collider: { x: bi.door.x - 90, y: bi.door.y - 100, w: 180, h: 96 }, door: { x: bi.door.x, y: bi.door.y + 34 }, reach: 56,
      prompt: `🕯️ Le Petit Bistro`, onEnter: openBistro });
    const venue = (k, look, prompt, fn, w = 250) => { const d = TP[k].door; out.push({ id: "b-" + k, x: d.x, y: d.y + 8, w, h: w * 284 / 256, cls: "bld", html: TownMap.shop(look),
      collider: { x: d.x - w * .45, y: d.y - w * .5, w: w * .9, h: w * .5 - 4 }, door: { x: d.x, y: d.y + 34 }, reach: 58, prompt, onEnter: fn }); };
    venue("cinema", { color: "#3a2a5a", roof: "#c0392b", awning: "#ffd34f", sign: "Moonbeam Cinema", emoji: "🎬", winA: "🎞️", winB: "🍿", floors: 2, door: "#c0392b" }, "🎬 Moonbeam Cinema", () => (window.Cinema ? Cinema.open() : openCinema()), 270);
    venue("library", { color: "#e6edf7", roof: "#4f7fbf", sign: T("Library", "Bibliothèque"), emoji: "📚", floors: 2, style: "hall", door: "#3f5f8f" }, T("📚 Library", "📚 Bibliothèque"), openLibrary, 250);
    venue("petshop", { color: "#fff1d6", roof: "#f0a43b", awning: "#7ed6a0", sign: "Paws & Whiskers", emoji: "🐾", winA: "🐶", winB: "🐱", floors: 1, door: "#f0a43b" }, "🐾 Paws & Whiskers", () => Pets.openShop(), 250);
    const pier = TP.pier.door;
    out.push({ id: "fish-lake", x: pier.x, y: pier.y + 12, w: 1, h: 1, cls: "ghost", html: "", reach: 70, prompt: T("🎣 Fish at Lake Lumi", "🎣 Pêcher au lac Lumi"), onTap: () => fish("lake") });
    out.push({ id: "fish-pond", x: 1410, y: 1012, w: 1, h: 1, cls: "ghost", html: "", reach: 70, prompt: T("🎣 Fish in the pond", "🎣 Pêcher dans l'étang"), onTap: () => fish("pond") });
    out.push({ id: "market", x: 905, y: 1010, w: 1, h: 1, cls: "ghost", html: "", reach: 70, prompt: T("🧺 Plaza market", "🧺 Marché de la place"), onTap: () => openMarket() });
    return out;
  }
  function openCinema() {
    const pals = state.present.map(npcById).filter(n => n && rel(n.id).aff >= 20);
    const FILMS = [["🌙", "Moonlight on Lake Lumi", "Clair de lune sur le lac Lumi", "deep"], ["🤖", "Toaster Uprising 3", "La Révolte des grille-pain 3", "funny"], ["💌", "Letters to Nobody", "Lettres à personne", "sweet"], ["🏎️", "Turbo Granny", "Mamie Turbo", "bold"]];
    const f = FILMS[state.day % FILMS.length];
    modal(`<div class="shop cinema"><div class="shop-head"><span class="shop-ico">🎬</span><div><h2>Moonbeam Cinema</h2><p class="muted">${T("Now showing", "À l'affiche")}: <b>${f[0]} ${T(f[1], f[2])}</b> · ${T("ticket", "billet")} 8 🌸</p></div></div>
      <div class="rows"><div class="row"><span class="emo">🍿</span><div class="grow"><b>${T("Watch alone", "Regarder seul·e")}</b><small>${T("A cosy evening", "Une soirée tranquille")}</small></div><button class="btn primary sm" data-film="">8 🌸</button></div>
      ${pals.map(n => `<div class="row">${bust(n, state.npcLooks[n.id], "happy")}<div class="grow"><b>${T("Invite", "Inviter")} ${esc(n.name)}</b><small>${persLabel(n.id)}</small></div><button class="btn primary sm" data-film="${n.id}" ${rel(n.id).t.film ? "disabled" : ""}>16 🌸</button></div>`).join("")}</div>
      <button class="btn ghost" data-close>${T("Leave", "Sortir")}</button></div>`, { cls: "sheet" });
    document.querySelectorAll("[data-film]").forEach(b => b.onclick = () => {
      const id = b.dataset.film, cost = id ? 16 : 8; if (state.petals < cost) return toast(T("Not enough petals.", "Pas assez de pétales."));
      state.petals -= cost; closeModal(true);
      if (!id) { save(); return toast(T(`🍿 You watched ${f[1]}. ${f[0]} Lovely.`, `🍿 Tu as regardé ${f[2]}. ${f[0]} Sympa.`)); }
      const n = npcById(id), loves = (n.tones[f[3]] ?? 2) >= 4; rel(id).t.film = true;
      runScene({ npc: n, scene: "cinema", title: `🎬 ${T(f[1], f[2])}`, hangout: true, beats: [
        { m: "happy", s: T("*The lights dim. You share the popcorn.*", "*Les lumières baissent. Vous partagez le popcorn.*") },
        { m: loves ? "love" : "meh", s: loves ? T("That was SO good. I'm thinking about it already.", "C'était TROP bien. J'y repense déjà.") : T("Hm. Not really my kind of film… but the company was nice.", "Hm. Pas trop mon genre de film… mais la compagnie était bien.") }],
        onDone: () => { gain(id, loves ? 6 : 3); save(); } });
    });
  }
  function openLibrary() {
    const done = state.life.readDay === state.day;
    modal(`<div class="shop library"><div class="shop-head"><span class="shop-ico">📚</span><div><h2>${T("Petalbrook Library", "Bibliothèque de Petalbrook")}</h2><p class="muted">${T("Noor's quiet kingdom. One book a day teaches you something.", "Le royaume calme de Noor. Un livre par jour t'apprend quelque chose.")}</p></div></div>
      <div class="rows">${Object.entries(SKILLS).filter(([k]) => k !== "thieving").map(([k, [e, en, fr]]) => `<div class="row"><span class="emo">📖</span><div class="grow"><b>${{ fishing: T("The Patient Angler", "Le Pêcheur patient"), cooking: T("Butter, Mostly", "Du beurre, surtout"), bowling: T("Zen & the Art of the Strike", "Le Zen et l'art du strike") }[k]}</b><small>${e} +15 XP ${T(en, fr)}</small></div>
        <button class="btn primary sm" data-read="${k}" ${done ? "disabled" : ""}>${done ? T("Tomorrow", "Demain") : T("Read", "Lire")}</button></div>`).join("")}</div>
      <button class="btn ghost" data-close>${T("Leave", "Sortir")}</button></div>`, { cls: "sheet" });
    document.querySelectorAll("[data-read]").forEach(b => b.onclick = () => { state.life.readDay = state.day; addXp(b.dataset.read, 15); sfx("paper"); save(); closeModal(true); toast(T("📖 A good read. +15 XP", "📖 Une bonne lecture. +15 XP")); });
  }
  function openBistro() {
    const dating = state.npcs.filter(n => rel(n.id).romance === "dating" || (rel(n.id).spark >= 36 && levelOf(Math.max(0, rel(n.id).aff)) >= 3 && rel(n.id).romance !== "friends"));
    modal(`<div class="shop bistro">
      <div class="shop-head"><span class="shop-ico">🕯️</span><div><h2>Le Petit Bistro</h2><p class="muted">${T("Candlelit tables for two. Dates only — Monsieur Roux is very strict about that.", "Tables aux chandelles pour deux. Rendez-vous uniquement — Monsieur Roux est très strict là-dessus.")}</p></div></div>
      ${dating.length ? `<p>${T("Invite someone to dinner:", "Inviter quelqu'un à dîner :")}</p><div class="rows">${dating.map(n => `<div class="row">${bust(n, state.npcLooks[n.id], "shy")}<div class="grow"><b>${esc(n.name)}</b><small>${standLabel(n.id)}</small></div>
        <button class="btn primary sm" data-dinner="${n.id}" ${rel(n.id).t.date || !state.present.includes(n.id) ? "disabled" : ""}>${rel(n.id).t.date ? T("Done today", "Fait aujourd'hui") : !state.present.includes(n.id) ? T("Not in town", "Absent·e") : "🕯️ " + T("Dinner", "Dîner")}</button></div>`).join("")}</div>`
      : `<p class="empty">${T("Nobody to bring yet. Grow close to someone and see if sparks fly… 💘", "Personne à inviter pour l'instant. Rapproche-toi de quelqu'un et vois si ça fait des étincelles… 💘")}</p>`}
      <button class="btn ghost" data-close>${T("Leave", "Sortir")}</button></div>`, { cls: "sheet" });
    document.querySelectorAll("[data-dinner]").forEach(b => b.onclick = () => { closeModal(true); goOnDate(npcById(b.dataset.dinner), "bistro"); });
  }

  /* ============================ CALENDAR ============================ */
  const MONTHS = [["Spring", "Printemps", "🌷"], ["Summer", "Été", "☀️"], ["Autumn", "Automne", "🍂"], ["Winter", "Hiver", "❄️"]];
  const EVENTS = {
    3: ["🧺", "Market Day", "Jour de marché", "Fish and dishes sell for +25% at the plaza market.", "Poissons et plats se vendent +25 % au marché."],
    7: ["🎳", "League Night", "Soirée de ligue", "Double bowling XP at Starlight Lanes.", "XP de bowling doublée à Starlight Lanes."],
    10: ["🌷", "Flower Fair", "Foire aux fleurs", "Sora fills the plaza with blooms. Bouquets are half price.", "Sora remplit la place de fleurs. Bouquets à moitié prix."],
    14: ["🎬", "Premiere Night", "Soirée d'avant-première", "A new film at the Moonbeam — friends love being invited.", "Nouveau film au Moonbeam — les amis adorent être invités."],
    18: ["🎣", "Fishing Derby", "Concours de pêche", "Old Hugo's derby at Lake Lumi. Double fishing XP.", "Le concours du vieux Hugo au lac Lumi. XP de pêche doublée."],
    21: ["👗", "Fashion Night", "Nuit de la mode", "Valentina judges the plaza runway. Style bonuses are doubled.", "Valentina juge le défilé de la place. Bonus de style doublés."],
    25: ["🏮", "Lantern Workshop", "Atelier lanternes", "The village makes paper lanterns for the festival.", "Le village fabrique des lanternes en papier pour la fête."],
    28: ["🌕", "Moonlight Festival", "Fête du Clair de lune", "Lanterns on Lake Lumi, music, food stalls — the whole village comes.", "Lanternes sur le lac Lumi, musique, stands — tout le village vient."],
  };
  const dom = () => ((state.day - 1) % 28) + 1;
  const month = () => Math.floor((state.day - 1) / 28) % 4;
  const year = () => Math.floor((state.day - 1) / 112) + 1;
  const dateStr = () => `${dom()} ${T(MONTHS[month()][0], MONTHS[month()][1])}`;
  const todayEvent = () => EVENTS[dom()] ? dom() : 0;
  function openCalendar() {
    const m = MONTHS[month()], d = dom();
    const cells = Array.from({ length: 28 }, (_, i) => { const n = i + 1, e = EVENTS[n];
      return `<div class="cal-d ${n === d ? "today" : n < d ? "past" : ""} ${e ? "ev" : ""}"><b>${n}</b>${e ? `<span>${e[0]}</span>` : ""}</div>`; }).join("");
    const list = Object.entries(EVENTS).map(([n, e]) => `<li class="${+n < d ? "past" : +n === d ? "today" : ""}"><span class="ce">${e[0]}</span><div class="grow"><b>${n} · ${T(e[1], e[2])}</b><small>${T(e[3], e[4])}</small></div>${+n === d ? `<em>${T("today!", "aujourd'hui !")}</em>` : +n > d ? `<em>${T("in", "dans")} ${n - d} ${T("d", "j")}</em>` : ""}</li>`).join("");
    modal(`<div class="calendar"><h2>${m[2]} ${T(m[0], m[1])} · ${T("Year", "An")} ${year()}</h2>
      <p class="muted small">${T("Day", "Jour")} ${state.day} ${T("in Petalbrook", "à Petalbrook")} · <span class="js-clock">${clockStr()}</span> · ${T("a full day lasts 20 minutes — sleep at home to start the next one", "une journée dure 20 minutes — dors chez toi pour passer à la suivante")}</p>
      <div class="cal-grid">${cells}</div><h3>${T("Village events this month", "Événements du village ce mois-ci")}</h3><ul class="cal-list">${list}</ul></div>`, { cls: "sheet" });
  }

  /* ============================ MAP ============================ */
  function openMap() {
    const W = TownMap.W, H = TownMap.H, P = Town.PLACES, TP = TownMap.PLACES;
    const pins = [
      ["home", "🏠", typeof homeName === "function" ? homeName() : "Home"], ["cafe", "☕", P.cafe.label], ["boutique", "👗", P.boutique.label], ["hall", "🏛️", P.hall.label],
      ["nest", "🛋️", P.nest.label], ["plaza", "⛲", P.plaza.label], ["park", "🌳", P.park.label], ["station", "🚉", P.station.label],
      ["terrace", "🍽️", T("Jade's Terrace", "Terrasse de Jade")], ["bowling", "🎳", "Starlight Lanes"], ["cinema", "🎬", "Moonbeam"], ["library", "📚", T("Library", "Bibliothèque")], ["petshop", "🐾", "Paws & Whiskers"], ["bistro", "🕯️", "Le Petit Bistro"], ["pier", "🎣", T("Lake Lumi pier", "Ponton du lac")], ["market", "🧺", T("Market", "Marché")],
    ].filter(([k]) => TP[k]);
    const houses = TownMap.HOUSES.map(h => { const n = npcById(h.owner); return n ? [h.x, h.y, n.emoji, n.name] : null; }).filter(Boolean);
    const people = state.present.map(id => { const n = npcById(id); const sp = state.spots[id]; const c = sp === "plaza" ? TP.plaza.c : sp === "park" ? TP.park.c : sp === "cafe" ? TP.cafe.door : sp === "lake" ? TP.pier.c : sp === "east" ? { x: 2650, y: 900 } : sp && sp.startsWith("at:") && TP[sp.slice(3)] ? TP[sp.slice(3)].door : null; return n && c ? [c.x + (rng() - .5) * 90, c.y + (rng() - .5) * 60, n] : null; }).filter(Boolean);
    const pct = (x, y) => `left:${x / W * 100}%;top:${y / H * 100}%`;
    modal(`<div class="mapsheet"><h2>🗺️ ${T("Petalbrook", "Petalbrook")}</h2><p class="muted small">${T("Tap a place to go there.", "Touche un lieu pour y aller.")}</p>
      <div class="minimap">${TownMap.ground(state.weather)}
        ${houses.map(([x, y, e, nm]) => `<span class="mm-house" style="${pct(x, y)}" title="${esc(nm)}">🏡<small>${esc(nm.split(" ").pop())}</small></span>`).join("")}
        ${pins.map(([k, e, l]) => { const d = TP[k].door; return `<button class="mm-pin" data-go="${k}" style="${pct(d.x, d.y)}" title="${esc(l)}"><span>${e}</span></button>`; }).join("")}
        ${people.map(([x, y, n]) => `<span class="mm-npc" style="${pct(x, y)};--pc:${n.color}">${esc(n.name[0])}</span>`).join("")}
        <span class="mm-me" style="${pct(state.pos.x, state.pos.y)}">⭐</span>
      </div>
      <div class="mm-legend">${pins.map(([k, e, l]) => `<button data-go="${k}"><span>${e}</span>${esc(l)}</button>`).join("")}</div></div>`, { cls: "wide mapmodal" });
    document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => {
      const k = b.dataset.go, d = TP[k].door;
      closeModal(true);
      state.pos = { x: d.x, y: d.y + (TP[k].kind === "spot" ? 0 : 44) }; state.tab = "town"; save(); render();
    });
  }

  /* NPC sheet additions */
  function sheetExtras(id) {
    const r = rel(id), t = r.t, n = npcById(id);
    const canDate = r.romance === "dating" || (r.spark >= 36 && levelOf(Math.max(0, r.aff)) >= 3);
    return `${npcErrandCard(id)}
      <div class="ns-actions extra">
        <button class="act" data-act="lgift" data-id="${id}" ${t.gift ? "disabled" : ""}><span class="ai">🎀</span><b>${T("Gift", "Cadeau")}</b><small>${t.gift ? T("Given today", "Offert") : T("From your bag", "De ton sac")}</small></button>
        ${canDate ? `<button class="act romance" data-act="ldate" data-id="${id}" ${t.date ? "disabled" : ""}><span class="ai">💘</span><b>${r.romance === "dating" ? T("Date", "Rendez-vous") : T("Ask out", "Inviter")}</b><small>${t.date ? T("Done today", "Fait") : DATES[pers(id).date].e + " " + T("Their idea", "Son idée")}</small></button>` : ""}
        <button class="act sneaky" data-act="lpick" data-id="${id}" ${t.pick ? "disabled" : ""}><span class="ai">🤏</span><b>${T("Pickpocket", "Pickpocket")}</b><small>${t.pick ? T("Tried today", "Tenté") : T("Risky…", "Risqué…")}</small></button>
      </div>
      ${r.spark > 0 && r.romance !== "friends" ? `<div class="spark"><span>💘</span><div class="xpbar pink"><i style="width:${r.spark}%"></i></div></div>` : ""}`;
  }
  function act(a, el) {
    const id = el.dataset.id;
    if (a === "bag") { openBag(); return true; }
    if (a === "map") { openMap(); return true; }
    if (a === "calendar") { openCalendar(); return true; }
    if (a === "pets") { Pets.openCare(); return true; }
    if (a === "zoom") { const z = state.zoom === .7 ? 1 : .7; state.zoom = z; save(); if (fx.ow) fx.ow.setZoom(z); return true; }
    if (a === "lgift") { openGift(id); return true; }
    if (a === "ldate") { askOut(id); return true; }
    if (a === "lpick") { rel(id).t.pick = true; save(); pickpocket(id); return true; }
    return false;
  }

  window.Life = { openCalendar, dateStr, todayEvent, EVENTS, openMap, ensure, PERS, persLabel, pers, standing, standLabel, onGain, coldHello, coldGreet, hurtLine, decorateTalk, toneValue, onChoice,
    gossipBeat, openBag, openGift, give, openMarket, fish, statics, errandsHTML, wireErrands, dailyErrands, event, addXp, skillLv, lvOf,
    sheetExtras, act, addBag, takeBag, info, inJail, showJail, steal, dateAsk, wantsToAsk, goOnDate, RECIPES, GOODS, DATES, bagList };
})();
