/* storyline.js — the main story: Jade opens a little terrace restaurant on Lumi Lane,
 * stocks it, cooks, chats with customers and decorates it, while the village restores
 * itself, bundle by bundle, for the Moonlight Festival. Original content. */
(function () {
  const T = (en, fr) => (window.I18N && I18N.lang === "fr" ? fr : en);
  const O = "#4a3346";
  const sfx = k => window.Sfx && Sfx.play(k);
  const svg = (vb, inner) => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
  const shadow = (cx, cy, rx, ry = 8) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#2b4a22" opacity=".2"/>`;
  const st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const dom = () => ((state.day - 1) % 28) + 1;
  const nightish = () => ["dusk", "night"].includes(timeOfDay());

  /* ============================ DATA ============================ */
  const PANTRY = {
    flour: ["🌾", "Flour", "Farine", 3], eggs: ["🥚", "Eggs", "Œufs", 4], milk: ["🥛", "Milk", "Lait", 3], fruit: ["🍓", "Fruit", "Fruits", 4],
    coffee: ["☕", "Coffee beans", "Grains de café", 5], cheese: ["🧀", "Cheese", "Fromage", 5], rice: ["🍚", "Rice", "Riz", 3], herbs: ["🌿", "Herbs", "Herbes", 2],
  };
  const EXTRA = [
    { id: "grilledfish", e: "🐟", en: "Grilled lake fish", fr: "Poisson du lac grillé", lv: 2, steps: ["chop", "toast", "decorate"], tags: ["food", "savory", "fish"], price: 30 },
    { id: "risotto", e: "🥘", en: "Herb risotto", fr: "Risotto aux herbes", lv: 3, steps: ["chop", "stir", "pour"], tags: ["food", "savory"], price: 26 },
  ];
  const ING = { latte: ["coffee", "milk"], croque: ["flour", "cheese"], smoothie: ["fruit", "milk"], pancakes: ["flour", "eggs", "milk"], tart: ["flour", "fruit"],
    omurice: ["rice", "eggs"], parfait: ["fruit", "milk"], matcharoll: ["flour", "eggs", "milk"], grilledfish: ["fish", "herbs"], risotto: ["rice", "cheese", "herbs"] };
  const recipes = () => Life.RECIPES.concat(EXTRA);
  const recipe = id => recipes().find(r => r.id === id);
  const rname = r => T(r.en, r.fr);

  const DECOR = {
    table: ["🪑", "Bistro table", "Table bistrot", 40, 2], parasol: ["⛱️", "Parasol table", "Table parasol", 70, 3],
    longtable: ["🍽️", "Long table", "Grande table", 90, 4], planter: ["🪴", "Olive planter", "Jardinière d'olivier", 35, 2],
    chalk: ["🖍️", "Chalkboard menu", "Ardoise menu", 30, 2], lights: ["💡", "String lights", "Guirlande lumineuse", 55, 3],
    lantern: ["🏮", "Paper lanterns", "Lanternes en papier", 60, 3], arch: ["🌸", "Flower arch", "Arche fleurie", 120, 5],
    fountain: ["⛲", "Little fountain", "Petite fontaine", 150, 6], oven: ["🔥", "Wood-fired oven", "Four à bois", 200, 6],
  };
  const SIGNS = ["#ff8fbf", "#7ed6a0", "#6c8cff", "#ffb13d", "#9c2f3f", "#7a5cff"];
  const SLOTS = [[3010, 880], [3130, 880], [3010, 990], [3130, 990], [3010, 1100], [3130, 1100]];

  const CH = [
    { id: "lot", e: "🗝️", en: "A place of your own", fr: "Un lieu à toi", goal: ["Talk to Mayor Odile at the Town Hall", "Parle à la maire Odile à la mairie"], done: s => s.story.flags.lease },
    { id: "stock", e: "🧺", en: "Stocking up", fr: "Faire le plein", goal: ["Stock 6 ingredients at your terrace (or harvest the garden by the station)", "Stocke 6 ingrédients à ta terrasse (ou récolte le jardin près de la gare)"], done: s => s.story.flags.stocked },
    { id: "open", e: "🍽️", en: "Opening day", fr: "Jour d'ouverture", goal: ["Open your terrace for a first service", "Ouvre ta terrasse pour un premier service"], done: s => s.terrace.services >= 1, reward: 60 },
    { id: "decor", e: "🎨", en: "Make it yours", fr: "À ton image", goal: ["Place 3 decorations on your terrace", "Place 3 décorations sur ta terrasse"], done: s => s.terrace.decor.filter(Boolean).length >= 3, reward: 50 },
    { id: "regulars", e: "⭐", en: "Regulars", fr: "Les habitués", goal: ["Serve 12 dishes and reach ★★ reputation", "Sers 12 plats et atteins ★★ de réputation"], done: s => s.terrace.served >= 12 && s.terrace.rep >= 40, reward: 80 },
    { id: "lantern", e: "🏮", en: "The light on the lake", fr: "La lumière sur le lac", goal: ["Visit the Lake Lumi pier after dusk", "Va au ponton du lac Lumi après le coucher du soleil"], done: s => s.story.flags.sawLantern },
    { id: "restore", e: "📜", en: "Restoring Petalbrook", fr: "Restaurer Petalbrook", goal: ["Complete the 4 restoration bundles at the Town Hall", "Complète les 4 lots de restauration à la mairie"], done: s => BUNDLES.every(b => s.story.bundles[b.id]) },
    { id: "festival", e: "🌕", en: "The Moonlight Festival", fr: "La fête du Clair de lune", goal: ["Host the festival: pier, day 28, after dusk (sleep to move days on)", "Organise la fête : ponton, jour 28, après le coucher du soleil (dors pour avancer)"], done: s => s.story.flags.festival },
    { id: "after", e: "✨", en: "Petalbrook's heart", fr: "Le cœur de Petalbrook", goal: ["Keep your terrace thriving — the festival returns every 28th", "Fais vivre ta terrasse — la fête revient chaque 28"], done: () => false },
  ];
  const BUNDLES = [
    { id: "lake", e: "🎣", en: "Lake bundle", fr: "Lot du lac", need: ["Catch 5 different fish species", "Attrape 5 espèces de poissons"], prog: s => [Object.keys(s.fishdex || {}).length, 5],
      change: ["Lanterns now line the shore of Lake Lumi.", "Des lanternes bordent désormais le lac Lumi."] },
    { id: "kitchen", e: "🍳", en: "Kitchen bundle", fr: "Lot de la cuisine", need: ["Serve 25 dishes at your terrace", "Sers 25 plats à ta terrasse"], prog: s => [s.terrace.served, 25],
      change: ["A night-market stall has opened on the plaza.", "Un stand de marché nocturne a ouvert sur la place."] },
    { id: "style", e: "👗", en: "Style bundle", fr: "Lot du style", need: ["Wear an outfit with a style score of 80+", "Porte une tenue avec un score de style de 80+"], prog: s => [s.story.bestStyle || 0, 80],
      change: ["Festive bunting now hangs over the plaza.", "Des fanions de fête flottent au-dessus de la place."] },
    { id: "friends", e: "💞", en: "Friendship bundle", fr: "Lot de l'amitié", need: ["Become friends with 4 villagers", "Deviens ami·e avec 4 villageois"], prog: s => [s.npcs.filter(n => (s.rel[n.id] || {}).aff >= 40).length, 4],
      change: ["A flower arch now welcomes everyone to the pier.", "Une arche fleurie accueille désormais tout le monde au ponton."] },
  ];

  /* ============================ STATE ============================ */
  function ensure(s) {
    if (!s.story) s.story = { ch: 0, flags: {}, bundles: {}, bestStyle: 0 };
    if (!s.terrace) s.terrace = { pantry: {}, menu: ["latte", "croque"], decor: [null, null, null, null, null, null], storage: {}, rep: 0, served: 0, services: 0, sign: "#ff8fbf", harvest: -1, today: { day: -1, n: 0 } };
  }
  const tr = () => state.terrace;
  const starsOf = rep => Math.max(0, Math.min(5, Math.floor(rep / 20)));
  const starN = (n, max) => `<span class="stars-h">${"<i class=on>★</i>".repeat(n)}${"<i>★</i>".repeat(Math.max(0, max - n))}</span>`;
  const starStr = rep => starN(starsOf(rep), 5);
  const charm = () => tr().decor.filter(Boolean).reduce((a, k) => a + DECOR[k][4], 0);
  const slotsOpen = () => tr().rep >= 40 ? 6 : 4;
  const fishKeys = () => Object.keys(state.bag || {}).filter(k => k.startsWith("f:") && k !== "f:boot" && state.bag[k] > 0);
  const hasIng = i => i === "fish" ? fishKeys().length > 0 : (tr().pantry[i] || 0) > 0;
  const canCook = id => (ING[id] || []).every(hasIng);
  function useIng(id) {
    (ING[id] || []).forEach(i => {
      if (i === "fish") { const k = fishKeys().sort((a, b) => Life.info(a).price - Life.info(b).price)[0]; Life.takeBag(k); }
      else tr().pantry[i] -= 1;
    });
  }
  const pantryTotal = () => Object.values(tr().pantry).reduce((a, b) => a + b, 0);

  /* ============================ CHAPTERS ============================ */
  const mayorScene = (beats, title, onDone, scene = "station") =>
    runScene({ npc: Town.MAYOR.model, look: Town.MAYOR.look, items: Town.MAYOR.items, guide: true, beats, scene, title, onDone });
  const B = (m, en, fr) => ({ m, s: T(en, fr) });
  const Q = (m, en, fr, c) => ({ m, s: T(en, fr), c: c.map(([ten, tfr, tone, ren, rfr, rm]) => ({ t: T(ten, tfr), tone, r: T(ren, rfr), rm })) });

  function leaseScene() {
    mayorScene([
      B("happy", "Ah, {me}! Just who I hoped to see. Walk with me a moment?", "Ah, {me} ! Exactement qui j'espérais voir. Tu marches un peu avec moi ?"),
      B("neutral", "*She unrolls an old map of Petalbrook and taps an empty lot at the far end of Lumi Lane.*", "*Elle déroule une vieille carte de Petalbrook et tapote un terrain vide au bout de Lumi Lane.*"),
      B("neutral", "That used to be the Moonlight Terrace. Margot — Old Hugo's wife — served lemonade and lake trout there every summer. It's been empty for eleven years.", "C'était la Terrasse du Clair de lune. Margot — la femme du vieux Hugo — y servait limonade et truite du lac chaque été. Il est vide depuis onze ans."),
      Q("happy", "The village needs a place to gather again. I think it should be yours. A little terrace restaurant. What do you say?", "Le village a besoin d'un lieu pour se retrouver. Je crois qu'il devrait être à toi. Une petite terrasse-restaurant. Qu'en dis-tu ?", [
        ["I'd love that. I'll make it the cosiest spot in town.", "J'adorerais. J'en ferai l'endroit le plus cosy de la ville.", "sweet", "I knew it! Margot would be pleased.", "Je le savais ! Margot serait contente.", "love"],
        ["A restaurant? Me? …Yes. Absolutely yes.", "Un restaurant ? Moi ? …Oui. Mille fois oui.", "bold", "That's the spirit!", "Voilà l'esprit !", "laugh"],
        ["Do I get a tiny chef hat?", "J'ai droit à une mini toque ?", "funny", "The tiniest. It comes with the lease.", "La plus petite. Elle est fournie avec le bail.", "laugh"]]),
      B("happy", "Rent is free for the first season. But the pantry is bare — stock up, open your doors, and let's see who comes.", "Le loyer est offert la première saison. Mais le garde-manger est vide — remplis-le, ouvre tes portes, et on verra qui vient."),
      B("neutral", "*She presses a brass key into your hand. It's shaped like a crescent moon.*", "*Elle te glisse une clé en laiton dans la main. Elle a la forme d'un croissant de lune.*"),
    ], T("🗝️ A place of your own", "🗝️ Un lieu à toi"), () => {
      state.story.flags.lease = true; state.petals += 60; save();
      setTimeout(() => toast(T("🗝️ The lot at the end of Lumi Lane is yours! Find 🍽️ there to stock & open your terrace. (+60 🌸)", "🗝️ Le terrain au bout de Lumi Lane est à toi ! Trouve 🍽️ là-bas pour remplir et ouvrir ta terrasse. (+60 🌸)")), 400);
    });
  }
  function gaspardScene() {
    const n = npcById("m6"); if (!n) return;
    runScene({ npc: n, scene: "window", title: T("🍽️ A critic", "🍽️ Un critique"), beats: [
      B("meh", "*Gaspard is sitting at your last table, arms crossed, plate spotless.* …So. The amateur opens a restaurant.", "*Gaspard est assis à ta dernière table, bras croisés, assiette impeccable.* …Bon. L'amateur ouvre un restaurant."),
      Q("meh", "Sauce: under-salted. Plating: chaotic. Chairs: acceptable. Why are you doing this?", "Sauce : pas assez salée. Dressage : chaotique. Chaises : acceptables. Pourquoi tu fais ça ?", [
        ["Because this village needs a place to sit together.", "Parce que ce village a besoin d'un endroit où s'asseoir ensemble.", "deep", "…Hm. Margot used to say exactly that.", "…Hm. Margot disait exactement ça.", "shy"],
        ["Because I'm going to be good at it. Watch.", "Parce que je vais être doué·e. Regarde bien.", "bold", "Ha! We'll see. I'll be back tomorrow. For research.", "Ha ! On verra. Je reviens demain. Pour la recherche.", "laugh"],
        ["Says the man who burns soufflés.", "Dit l'homme qui brûle ses soufflés.", "sassy", "*He chokes on his coffee.* …Fair. Unfair, but fair.", "*Il s'étrangle avec son café.* …Juste. Injuste, mais juste.", "laugh"]]),
      B("happy", "*He scribbles on a napkin and slides it over.* My vinaigrette. Tell no one. Ever.", "*Il griffonne sur une serviette et te la glisse.* Ma vinaigrette. Ne le dis à personne. Jamais."),
    ], onDone: () => { tr().pantry.herbs = (tr().pantry.herbs || 0) + 5; tr().rep += 5; save(); toast(T("📝 Gaspard's secret vinaigrette: +5 herbs, +5 reputation", "📝 La vinaigrette secrète de Gaspard : +5 herbes, +5 réputation")); } });
  }
  let scenePlaying = false;
  function lanternScene() {
    if (scenePlaying || document.querySelector(".vn")) return;
    scenePlaying = true; setTimeout(() => { scenePlaying = false; }, 4000);
    const h = npcById("m12");
    const beats = [
      B("neutral", "*Out on the dark water, a pale light flickers… then goes out.* …You saw it too, didn't you.", "*Sur l'eau sombre, une lumière pâle vacille… puis s'éteint.* …Tu l'as vue aussi, hein."),
      B("sad", "Margot hung a lantern on this pier every Moonlight Festival. When she passed, nobody had the heart to light the festival again.", "Margot accrochait une lanterne à ce ponton à chaque fête du Clair de lune. Quand elle est partie, personne n'a eu le cœur de rallumer la fête."),
      Q("sad", "But your terrace has the village eating together again. Maybe… it's time. Will you help bring the festival back?", "Mais ta terrasse a de nouveau réuni le village autour d'une table. Peut-être… qu'il est temps. Tu m'aides à faire revivre la fête ?", [
        ["We'll do it together. For Margot.", "On le fera ensemble. Pour Margot.", "sweet", "*His voice cracks.* …For Margot.", "*Sa voix se brise.* …Pour Margot.", "love"],
        ["What was the festival like?", "C'était comment, la fête ?", "deep", "Lanterns on the water. Music till midnight. The whole town in their best clothes, for one night.", "Des lanternes sur l'eau. De la musique jusqu'à minuit. Toute la ville sur son trente-et-un, le temps d'une nuit.", "happy"],
        ["Let's make it the best one Petalbrook's ever had.", "Faisons-en la plus belle que Petalbrook ait connue.", "bold", "Heh. Margot would've liked you.", "Heh. Margot t'aurait bien aimé·e.", "laugh"]]),
      B("happy", "Go see Odile. She keeps the old restoration ledger at the Town Hall. The village has to be ready.", "Va voir Odile. Elle garde l'ancien registre de restauration à la mairie. Le village doit être prêt."),
    ];
    const done = () => { state.story.flags.sawLantern = true; save(); setTimeout(() => toast(T("📜 A Restoration board is waiting at the Town Hall.", "📜 Un tableau de restauration t'attend à la mairie.")), 400); };
    if (h) runScene({ npc: h, scene: "lake", title: T("🏮 The light on the lake", "🏮 La lumière sur le lac"), beats, onDone: done });
    else mayorScene(beats, T("🏮 The light on the lake", "🏮 La lumière sur le lac"), done, "lake");
  }
  function festivalScene(first) {
    mayorScene([
      B("neutral", "*The moon rises full and gold over Lake Lumi. Paper lanterns bob on the water — hundreds of them.*", "*La lune se lève, pleine et dorée, sur le lac Lumi. Des lanternes en papier flottent sur l'eau — des centaines.*"),
      B("happy", first ? "Petalbrook — welcome to the Moonlight Festival! The first in eleven years!" : "Petalbrook — welcome back to the Moonlight Festival!", first ? "Petalbrook — bienvenue à la fête du Clair de lune ! La première depuis onze ans !" : "Petalbrook — bienvenue à nouveau à la fête du Clair de lune !"),
      B("happy", "*Your terrace hums. Nonna Pia and Gaspard argue over the sauce. Kai skates by with a lantern. Mara is sketching everyone at once.*", "*Ta terrasse bourdonne. Nonna Pia et Gaspard se disputent la sauce. Kai passe en skate avec une lanterne. Mara dessine tout le monde à la fois.*"),
      Q("love", first ? "And to the one who made this happen… {me}, would you light the first lantern? Margot's lantern." : "{me}, the first lantern is yours. It always will be.", first ? "Et à celle qui a rendu tout ça possible… {me}, veux-tu allumer la première lanterne ? Celle de Margot." : "{me}, la première lanterne est à toi. Elle le sera toujours.", [
        ["For Margot — and for everyone here.", "Pour Margot — et pour vous tous.", "sweet", "*Hugo squeezes your hand. The lantern glows and drifts out over the lake.*", "*Hugo te serre la main. La lanterne s'illumine et dérive sur le lac.*", "love"],
        ["*say nothing — just light it*", "*ne rien dire — juste l'allumer*", "deep", "*The flame catches. Across the water, the old pier light answers — and stays lit.*", "*La flamme prend. De l'autre côté de l'eau, la vieille lumière du ponton répond — et reste allumée.*", "love"],
        ["Is it bad if I'm crying into the lemonade?", "C'est grave si je pleure dans la limonade ?", "funny", "Everyone is, dear. It's tradition.", "Tout le monde pleure, ma chère. C'est la tradition.", "laugh"]]),
      B("neutral", "*One by one, the whole village lights their lanterns. The lake turns to gold.*", "*Un à un, tout le village allume sa lanterne. Le lac devient or.*"),
      B("happy", "The village has its heart back. And its favourite terrace. Same time next month?", "Le village a retrouvé son cœur. Et sa terrasse préférée. Même heure le mois prochain ?"),
    ], T("🌕 The Moonlight Festival", "🌕 La fête du Clair de lune"), () => {
      state.story.flags.festivalDay = state.day;
      if (first) {
        state.story.flags.festival = true; state.petals += 400;
        const gown = { id: uid("it"), name: T("Moonlight gown", "Robe Clair de lune"), category: "dress", subtype: "gown", color: "#e8c766", pattern: "solid", season: "all", status: "clean", favorite: true, timesWorn: 0, lastWorn: null, photo: null, notes: "" };
        state.items.unshift(gown);
        if (npcById("m12")) addMemory("m12", T("The first Moonlight Festival in eleven years 🌕", "La première fête du Clair de lune depuis onze ans 🌕"), "festival", "love");
      } else state.petals += 100;
      state.npcs.forEach(n => { if (rel(n.id).aff >= 0) gain(n.id, 3); });
      save(); if (window.confetti) confetti();
      setTimeout(() => toast(first ? T("🌕 Festival complete! +400 🌸 and a golden Moonlight gown in your closet.", "🌕 Fête réussie ! +400 🌸 et une robe dorée Clair de lune dans ton placard.") : T("🌕 What a night! +100 🌸, everyone's a little closer.", "🌕 Quelle nuit ! +100 🌸, tout le monde s'est rapproché.")), 500);
    }, "festival");
  }
  const festivalTonight = () => state.story.flags.lease && dom() === 28 && nightish() && state.story.flags.festivalDay !== state.day
    && (state.story.flags.festival || state.story.ch === 7);

  let busy = false;
  function check() {
    if (!state || !state.introDone || busy) return;
    if (document.querySelector(".vn, .mg, .modal-back, .jail")) return;
    const s = state;
    s.story.bestStyle = Math.max(s.story.bestStyle || 0, (s.daily && s.daily.best) || 0);
    const c = CH[s.story.ch]; if (!c || !c.done(s)) return;
    s.story.ch += 1;
    if (c.reward) s.petals += c.reward;
    save(); sfx("levelup");
    const next = CH[s.story.ch];
    toast(T(`📜 Chapter complete: ${c.en}${c.reward ? ` · +${c.reward} 🌸` : ""}`, `📜 Chapitre terminé : ${c.fr}${c.reward ? ` · +${c.reward} 🌸` : ""}`));
    if (next) setTimeout(() => toast(`${next.e} ${T("Next", "Ensuite")} : ${T(next.goal[0], next.goal[1])}`), 400);
    if (c.id === "open") { busy = true; setTimeout(() => { busy = false; gaspardScene(); }, 900); }
    if (c.id === "regulars") setTimeout(() => toast(T("🏮 Old Hugo mentioned a strange light on the lake at night…", "🏮 Le vieux Hugo a parlé d'une étrange lumière sur le lac la nuit…")), 1400);
    if (s.tab === "town") setTimeout(() => { if (!document.querySelector(".vn, .mg, .modal-back")) render(); }, 1600);
  }
  function onHall() {
    if (state.story.ch === 0 && !state.story.flags.lease) { leaseScene(); return true; }
    return false;
  }
  function onMove(x, y) {
    const p = TownMap.PLACES.pier.door;
    if (Math.hypot(x - p.x, y - p.y - 60) < 140) {
      if (state.story.ch === 5 && !state.story.flags.sawLantern && nightish()) lanternScene();
    }
  }

  /* ============================ HALL & JOURNAL ============================ */
  function bundleHTML() {
    if (state.story.ch < 6 && !Object.keys(state.story.bundles).length) return "";
    return `<div class="tasks bundles"><h3>📜 ${T("Restoration board", "Tableau de restauration")}</h3>${BUNDLES.map(b => {
      const [v, need] = b.prog(state), done = state.story.bundles[b.id], ready = !done && v >= need;
      return `<div class="bundle ${done ? "done" : ""}"><span class="be">${b.e}</span><div class="grow"><b>${T(b.en, b.fr)}</b><small>${T(b.need[0], b.need[1])}</small>
        <div class="xpbar"><i style="width:${Math.min(100, v / need * 100)}%"></i></div></div>
        ${done ? `<em>✓</em>` : ready ? `<button class="btn primary sm" data-bundle="${b.id}">${T("Restore", "Restaurer")}</button>` : `<em>${Math.min(v, need)}/${need}</em>`}</div>`; }).join("")}</div>`;
  }
  function wireHall(m) {
    m.querySelectorAll("[data-bundle]").forEach(btn => btn.onclick = () => {
      const b = BUNDLES.find(x => x.id === btn.dataset.bundle);
      state.story.bundles[b.id] = true; state.petals += 80; save(); closeModal(true); sfx("levelup");
      modal(`<div class="bought"><div class="kicker">${b.e} ${T(b.en, b.fr)} — ${T("restored!", "restauré !")}</div>
        ${bust(Town.MAYOR.model, Town.MAYOR.look, "love")}
        <p><b>Mayor Odile:</b> ${T("Wonderful! Go and look — the village is changing.", "Merveilleux ! Va voir — le village change.")}</p>
        <p class="muted">✨ ${T(b.change[0], b.change[1])} · +80 🌸</p>
        <button class="btn primary" data-close>${T("Let's see!", "Allons voir !")}</button></div>`, { cls: "sheet-center", onClose: () => render() });
      if (window.confetti) confetti();
    });
  }
  function goalText() { const c = CH[state.story.ch]; return c ? T(c.goal[0], c.goal[1]) : ""; }
  function hudChip() {
    if (!state.introDone) return "";
    const c = CH[state.story.ch]; if (!c) return "";
    const fest = festivalTonight();
    return `<button class="hud-chip quest ${fest ? "fest" : ""}" data-act="quest">${fest ? "🌕 " + T("Festival tonight — go to the pier!", "Fête ce soir — va au ponton !") : `${c.e} ${esc(goalText())}`}</button>`;
  }
  function openJournal() {
    const cur = state.story.ch;
    modal(`<div class="journal-sheet"><h2>📜 ${T("Jade's story", "L'histoire de Jade")}</h2>
      <ol class="chapters">${CH.map((c, i) => `<li class="${i < cur ? "done" : i === cur ? "cur" : "locked"}"><span>${i < cur ? "✓" : i === cur ? c.e : "🔒"}</span>
        <div><b>${i <= cur ? T(c.en, c.fr) : "???"}</b>${i === cur ? `<small>${esc(goalText())}</small>` : ""}</div></li>`).join("")}</ol>
      ${bundleHTML()}
      ${state.story.flags.lease ? `<div class="terr-mini"><b>🍽️ ${T("Your terrace", "Ta terrasse")}</b><span>${starStr(tr().rep)} · ${tr().served} ${T("dishes served", "plats servis")} · ✨ ${charm()} ${T("charm", "charme")}</span></div>` : ""}
      <p class="muted small">${T("Tip: sleep at home to move to the next day. The festival is on the 28th of each month.", "Astuce : dors chez toi pour passer au jour suivant. La fête a lieu le 28 de chaque mois.")}</p></div>`, { cls: "sheet" });
  }

  /* ============================ TOWN DRAWINGS ============================ */
  const D = {
    kiosk: (c, name) => svg("0 0 220 170", `${shadow(110, 164, 100)}<rect x="20" y="70" width="180" height="90" rx="8" fill="#fff6ea" ${st()}/>
      <rect x="20" y="110" width="180" height="50" rx="6" fill="#e9c9a3" ${st()}/>${[40, 80, 120, 160].map(x => `<path d="M${x},116 L${x},156" stroke="#c9a37a" stroke-width="3"/>`).join("")}
      <path d="M10,72 L210,72 L196,40 L24,40 Z" fill="${c}" ${st()}/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${30 + i * 30},40 L${24 + i * 30 + 12},72" stroke="#fff" stroke-width="10" opacity=".55"/>`).join("")}
      <path d="M10,72 q16,14 32,0 q16,14 32,0 q16,14 32,0 q16,14 32,0 q16,14 32,0 q16,14 40,0" fill="${c}" ${st(2.5)}/>
      <rect x="56" y="6" width="108" height="30" rx="8" fill="#fff" ${st(2.5)}/><text x="110" y="26" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="13" fill="${O}">${name}</text>
      <circle cx="56" cy="96" r="7" fill="#ffd34f" ${st(2)}/><rect x="140" y="88" width="34" height="18" rx="4" fill="#fff" ${st(2)}/><path d="M146,97 l22,0" stroke="${c}" stroke-width="3"/>`),
    table: () => svg("0 0 110 90", `${shadow(55, 84, 44)}<rect x="14" y="40" width="16" height="30" rx="4" fill="#b07a4e" ${st(2.4)}/><rect x="80" y="40" width="16" height="30" rx="4" fill="#b07a4e" ${st(2.4)}/>
      <ellipse cx="55" cy="44" rx="30" ry="12" fill="#fff" ${st(2.6)}/><rect x="52" y="44" width="6" height="34" fill="#4a4a5a"/><circle cx="55" cy="40" r="5" fill="#ff8fbf"/>`),
    parasol: c => TownMap.parasolTable(c),
    longtable: () => svg("0 0 140 90", `${shadow(70, 84, 60)}${[20, 50, 80, 110].map(x => `<rect x="${x}" y="22" width="14" height="18" rx="4" fill="#b07a4e" ${st(2)}/>`).join("")}
      <rect x="10" y="36" width="120" height="26" rx="6" fill="#f6efe2" ${st(2.6)}/><path d="M10,46 L130,46" stroke="#ff8fbf" stroke-width="4" opacity=".7"/>
      ${[22, 52, 82, 112].map(x => `<rect x="${x}" y="62" width="14" height="18" rx="4" fill="#b07a4e" ${st(2)}/>`).join("")}<circle cx="70" cy="44" r="6" fill="#ffd34f"/>`),
    planter: () => svg("0 0 80 110", `${shadow(40, 104, 30)}<rect x="12" y="66" width="56" height="38" rx="6" fill="#b07a4e" ${st(2.6)}/><path d="M38,66 L40,30" stroke="#7a5a40" stroke-width="5"/>
      <ellipse cx="40" cy="30" rx="28" ry="22" fill="#8fae6a" ${st(2.6)}/>${[[28, 24], [50, 30], [38, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#4a5a3a"/>`).join("")}`),
    chalk: () => svg("0 0 70 100", `${shadow(35, 96, 26)}<path d="M12,94 L26,14 L44,14 L58,94" fill="none" stroke="#8a5d3e" stroke-width="6"/>
      <rect x="16" y="22" width="38" height="50" rx="4" fill="#2f3a33" ${st(2.4)}/><path d="M22,34 h26 M22,44 h20 M22,54 h24 M22,62 h14" stroke="#fff" stroke-width="2.4" opacity=".85"/>`),
    lights: () => svg("0 0 140 120", `${shadow(70, 116, 60, 4)}<rect x="10" y="20" width="6" height="94" fill="#6b5a4a"/><rect x="124" y="20" width="6" height="94" fill="#6b5a4a"/>
      <path d="M13,24 Q70,64 127,24" stroke="#4a4a5a" stroke-width="2" fill="none"/>${[[28, 34], [46, 42], [70, 46], [94, 42], [112, 34]].map(([x, y]) => `<circle class="bulb" cx="${x}" cy="${y}" r="5" fill="#fff2a8" stroke="${O}" stroke-width="1.4"/>`).join("")}`),
    lantern: () => svg("0 0 90 130", `${shadow(45, 126, 26, 4)}<rect x="42" y="16" width="6" height="108" fill="#6b5a4a"/><path d="M44,20 L84,20" stroke="#6b5a4a" stroke-width="4"/>
      ${[[58, 36, "#ff5a5a"], [76, 44, "#ffb13d"], [66, 58, "#ff5a5a"]].map(([x, y, c]) => `<path d="M${x},20 L${x},${y - 10}" stroke="#4a4a5a" stroke-width="1.4"/><ellipse class="bulb" cx="${x}" cy="${y}" rx="8" ry="10" fill="${c}" ${st(1.6)}/>`).join("")}`),
    arch: () => svg("0 0 150 150", `${shadow(75, 144, 64, 5)}<path d="M20,144 L20,70 Q75,0 130,70 L130,144" fill="none" stroke="#8a5d3e" stroke-width="8"/>
      ${Array.from({ length: 14 }, (_, i) => { const a = Math.PI * (i / 13), x = 75 - Math.cos(a) * 55, y = 70 - Math.sin(a) * 52; return `<circle cx="${x}" cy="${y}" r="8" fill="${["#ff8fbf", "#fff", "#ffd34f", "#c9b4ff"][i % 4]}" ${st(1.6)}/>`; }).join("")}
      ${[[20, 100], [130, 110], [20, 128], [130, 86]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" fill="${["#ff8fbf", "#ffd34f"][i % 2]}" ${st(1.6)}/>`).join("")}`),
    fountain: () => svg("0 0 110 100", `${shadow(55, 94, 46)}<ellipse cx="55" cy="74" rx="46" ry="18" fill="#d9d2c7" ${st(2.6)}/><ellipse cx="55" cy="70" rx="38" ry="12" fill="#7fc6ec"/>
      <rect x="49" y="30" width="12" height="40" fill="#e9e3da" ${st(2.4)}/><ellipse cx="55" cy="30" rx="18" ry="6" fill="#d9d2c7" ${st(2.4)}/>
      <path class="spray" d="M55,26 q-14,-20 -26,10 M55,26 q14,-20 26,10" stroke="#bfe6ff" stroke-width="3" fill="none"/>`),
    oven: () => svg("0 0 110 100", `${shadow(55, 94, 46)}<rect x="10" y="60" width="90" height="34" rx="4" fill="#c9a37a" ${st(2.6)}/>
      <path d="M16,62 Q16,10 55,10 Q94,10 94,62 Z" fill="#c4553a" ${st(2.6)}/>${[[34, 34], [55, 24], [76, 34], [44, 50], [66, 50]].map(([x, y]) => `<rect x="${x - 7}" y="${y - 4}" width="14" height="8" rx="2" fill="#a8442c"/>`).join("")}
      <path d="M36,62 Q36,38 55,38 Q74,38 74,62 Z" fill="#2b1a14" ${st(2.2)}/><path class="flame" d="M48,62 q2,-14 7,-18 q5,6 7,18 Z" fill="#ffb13d"/><rect x="70" y="0" width="12" height="18" fill="#8a7a6a" ${st(2)}/>`),
    shoreLantern: () => svg("0 0 30 64", `<rect x="13" y="18" width="4" height="44" fill="#6b5a4a"/><ellipse class="bulb" cx="15" cy="16" rx="9" ry="11" fill="#ffd34f" ${st(1.6)}/><path d="M9,8 h12" stroke="${O}" stroke-width="2"/>`),
    bunting: () => svg("0 0 460 70", `<path d="M0,10 Q230,60 460,10" stroke="#6b5a4a" stroke-width="2.4" fill="none"/>${Array.from({ length: 17 }, (_, i) => {
      const x = 14 + i * 27, y = 10 + Math.sin(Math.PI * x / 460) * 31; return `<path d="M${x - 9},${y} L${x + 9},${y} L${x},${y + 20} Z" fill="${["#ff8fbf", "#ffd34f", "#6c8cff", "#7ed6a0", "#c9b4ff"][i % 5]}" ${st(1.4)}/>`; }).join("")}`),
    floatLanterns: () => svg("0 0 400 240", Array.from({ length: 26 }, (_, i) => { const a = i * 2.399, r = Math.sqrt((i + .5) / 26), x = 200 + Math.cos(a) * r * 170, y = 120 + Math.sin(a) * r * 95, s = .7 + (i % 3) * .2;
      return `<g class="floatl" style="animation-delay:${(i % 7) * .4}s"><circle cx="${x}" cy="${y}" r="${16 * s}" fill="#ffd34f" opacity=".22"/><path d="M${x - 6 * s},${y + 5 * s} L${x - 4 * s},${y - 6 * s} L${x + 4 * s},${y - 6 * s} L${x + 6 * s},${y + 5 * s} Z" fill="#ffcf6a" ${st(1.1)}/></g>`; }).join("")),
  };
  const decorSVG = k => k === "parasol" ? D.parasol(tr().sign) : D[k]();

  function statics() {
    const out = [], t = tr(), F = state.story.flags;
    if (!F.lease) {
      out.push({ id: "lease-sign", x: 3070, y: 900, w: 120, h: 110, cls: "prop", html: TownMap.signpost(T("For lease", "À louer")), reach: 70, collider: { cx: 3070, cy: 896, r: 6 },
        prompt: T("🪧 For lease", "🪧 À louer"), onTap: () => toast(T("🪧 “Lot for lease — enquire with Mayor Odile at the Town Hall.”", "🪧 « Terrain à louer — s'adresser à la maire Odile, à la mairie. »")) });
    } else {
      out.push({ id: "kiosk", x: 3070, y: 780, w: 220, h: 170, cls: "bld", html: D.kiosk(t.sign, T("Jade's Terrace", "Terrasse de Jade")), collider: { x: 2970, y: 700, w: 200, h: 70 },
        door: { x: 3070, y: 812 }, reach: 64, prompt: `🍽️ ${T("Jade's Terrace", "Terrasse de Jade")} ${"★".repeat(starsOf(t.rep))}`, onEnter: openTerrace });
      t.decor.forEach((k, i) => { if (!k) return; const [x, y] = SLOTS[i], w = k === "longtable" ? 140 : k === "arch" ? 130 : 105;
        out.push({ id: "td" + i, x, y, w, h: w * .85, cls: "prop" + (["lights", "lantern"].includes(k) ? " lamp" : ""), html: decorSVG(k), collider: { x: x - w * .35, y: y - 16, w: w * .7, h: 12 } }); });
    }
    const Bd = state.story.bundles, L = TownMap.LAKE;
    if (Bd.lake) for (let i = 0; i < 12; i++) { const a = Math.PI * 2 * i / 12; if (Math.abs(Math.sin(a) - 1) < .2) continue;
      const x = L.cx + Math.cos(a) * (L.rx + 34), y = L.cy + Math.sin(a) * (L.ry + 26); out.push({ id: "shl" + i, x, y, w: 30, h: 64, cls: "prop lamp", html: D.shoreLantern(), collider: { cx: x, cy: y - 4, r: 5 } }); }
    if (Bd.kitchen) { out.push({ id: "nightstall", x: 570, y: 935, w: 140, h: 124, cls: "prop", html: TownMap.stall(), collider: { x: 505, y: 915, w: 130, h: 16 }, reach: 70,
      prompt: T("🍢 Night market", "🍢 Marché nocturne"), onTap: () => Life.openMarket("buy") }); }
    if (Bd.style) out.push({ id: "bunting", x: 730, y: 676, w: 460, h: 70, cls: "prop", html: D.bunting() });
    if (Bd.friends) out.push({ id: "pierarch", x: 1990, y: 1150, w: 150, h: 150, cls: "prop", html: D.arch(), collider: { x: 1918, y: 1138, w: 10, h: 10 } });
    if (state.story.flags.festival || state.story.ch >= 7) {
      if (dom() === 28 && nightish()) out.push({ id: "floatl", x: L.cx, y: L.cy + 110, w: 400, h: 240, cls: "prop festival", html: D.floatLanterns() });
    }
    if (festivalTonight()) out.push({ id: "festival", x: TownMap.PLACES.pier.door.x, y: 1080, w: 1, h: 1, cls: "ghost", html: "", reach: 120,
      prompt: T("🌕 Start the Moonlight Festival", "🌕 Lancer la fête du Clair de lune"), onTap: () => festivalScene(!state.story.flags.festival) });
    // community garden: daily harvest
    out.push({ id: "garden", x: 250, y: 1890, w: 1, h: 1, cls: "ghost", html: "", reach: 120, prompt: T("🧺 Harvest the garden", "🧺 Récolter le jardin"), onTap: harvest });
    return out;
  }
  function harvest() {
    const t = tr();
    if (t.harvest === state.day) return toast(T("🌱 Nothing ripe yet — come back tomorrow.", "🌱 Rien de mûr — reviens demain."));
    t.harvest = state.day; t.pantry.fruit = (t.pantry.fruit || 0) + 3; t.pantry.herbs = (t.pantry.herbs || 0) + 2;
    if (pantryTotal() >= 6) state.story.flags.stocked = true;
    sfx("chime"); save(); toast(T("🧺 Harvested: 🍓×3, 🌿×2 → your terrace pantry", "🧺 Récolte : 🍓×3, 🌿×2 → garde-manger de ta terrasse"));
  }

  /* ============================ TERRACE ============================ */
  let ov = null;
  function openTerrace(tab = "service") {
    closeTerrace();
    ov = document.createElement("div");
    ov.className = "mg terrace in";
    document.body.appendChild(ov);
    draw(tab);
  }
  function closeTerrace() { if (ov) { ov.remove(); ov = null; } }
  function draw(tab) {
    const t = tr(), lv = Life.skillLv("cooking");
    const tabs = [["service", "🍽️", T("Service", "Service")], ["pantry", "🧺", T("Pantry", "Garde-manger")], ["menu", "📋", T("Menu", "Carte")], ["decor", "🎨", T("Decorate", "Décorer")]];
    const today = t.today.day === state.day ? t.today.n : 0;
    const menuRows = t.menu.map(id => { const r = recipe(id); return r ? `<span class="mchip ${canCook(id) ? "" : "out"}">${r.e} ${esc(rname(r))}${canCook(id) ? "" : " · " + T("out", "épuisé")}</span>` : ""; }).join("");
    const body = {
      service: () => `<div class="terr-hero" style="--sign:${t.sign}">
          <div class="th-stars">${starStr(t.rep)}</div><div class="th-stats"><span>🍽️ ${t.served} ${T("served", "servis")}</span><span>✨ ${charm()} ${T("charm", "charme")}</span><span>👥 ${3 + Math.min(3, Math.floor(charm() / 5))} ${T("guests / service", "clients / service")}</span></div></div>
        <h3>${T("Today's menu", "Carte du jour")}</h3><div class="mchips">${menuRows || `<span class="muted">${T("No dishes on the menu.", "Aucun plat à la carte.")}</span>`}</div>
        <button class="btn primary big" data-open ${today >= 2 || !t.menu.some(canCook) ? "disabled" : ""}>🔔 ${today >= 2 ? T("Closed — two services a day", "Fermé — deux services par jour") : T("Open for service", "Ouvrir le service")} ${today < 2 ? `(${today}/2)` : ""}</button>
        ${!t.menu.some(canCook) ? `<p class="muted small center">${T("Out of ingredients — restock in the Pantry tab.", "Plus d'ingrédients — réapprovisionne dans l'onglet Garde-manger.")}</p>` : ""}
        <p class="muted small">${T("Each guest orders from your menu. Cook it, serve it, chat a little — good food and good company bring tips and reputation.", "Chaque client commande à la carte. Cuisine, sers, discute un peu — bonne cuisine et bonne compagnie rapportent pourboires et réputation.")}</p>`,
      pantry: () => `<div class="rows">${Object.entries(PANTRY).map(([k, [e, en, fr, p]]) => `<div class="row"><span class="emo">${e}</span><div class="grow"><b>${T(en, fr)}</b><small>${T("in stock", "en stock")}: ${t.pantry[k] || 0}</small></div>
          <button class="btn sm" data-buy="${k}" data-n="1" ${state.petals < p ? "disabled" : ""}>+1 · ${p} 🌸</button><button class="btn primary sm" data-buy="${k}" data-n="5" ${state.petals < p * 4 ? "disabled" : ""}>+5 · ${p * 4} 🌸</button></div>`).join("")}
          <div class="row"><span class="emo">🐟</span><div class="grow"><b>${T("Fish", "Poisson")}</b><small>${T("from your bag", "de ton sac")}: ${fishKeys().reduce((a, k) => a + state.bag[k], 0)} · ${T("go fishing to stock up", "va pêcher pour en avoir")}</small></div></div></div>
        <p class="muted small">🧺 ${T("Free fruit & herbs every day: harvest the community garden by the station.", "Fruits & herbes gratuits chaque jour : récolte le jardin partagé près de la gare.")}</p>`,
      menu: () => `<p class="muted small">${T("Up to 4 dishes. New recipes unlock with Cooking levels.", "Jusqu'à 4 plats. Les recettes se débloquent avec les niveaux de Cuisine.")}</p><div class="rows">${recipes().map(r => {
          const on = t.menu.includes(r.id), locked = r.lv > lv;
          return `<div class="row ${locked ? "muted" : ""}"><span class="emo">${locked ? "🔒" : r.e}</span><div class="grow"><b>${esc(rname(r))}</b><small>${(ING[r.id] || []).map(i => i === "fish" ? "🐟" : PANTRY[i][0]).join(" ")} · ${Math.round(r.price * 1.2)} 🌸${locked ? ` · ${T("Cooking Lv", "Cuisine niv.")} ${r.lv}` : ""}</small></div>
            ${locked ? "" : `<button class="btn sm ${on ? "primary" : ""}" data-menu="${r.id}" ${!on && t.menu.length >= 4 ? "disabled" : ""}>${on ? "✓ " + T("On menu", "À la carte") : T("Add", "Ajouter")}</button>`}</div>`; }).join("")}</div>`,
      decor: () => `<div class="slots">${SLOTS.map((_, i) => { const k = t.decor[i], locked = i >= slotsOpen();
          return `<button class="slot ${k ? "full" : ""} ${locked ? "locked" : ""}" data-slot="${i}" ${locked ? "disabled" : ""}>${locked ? `🔒<small>★★</small>` : k ? `${DECOR[k][0]}<small>${T(DECOR[k][1], DECOR[k][2])}</small>` : "＋"}</button>`; }).join("")}</div>
        <p class="muted small">${T("Tap a placed piece to put it back in storage.", "Touche une pièce placée pour la ranger.")}</p>
        ${Object.entries(t.storage).filter(([, n]) => n > 0).length ? `<h3>${T("Storage", "Réserve")}</h3><div class="mchips">${Object.entries(t.storage).filter(([, n]) => n > 0).map(([k, n]) => `<button class="mchip" data-place="${k}">${DECOR[k][0]} ${T(DECOR[k][1], DECOR[k][2])} ×${n}</button>`).join("")}</div>` : ""}
        <h3>${T("Sign colour", "Couleur de l'enseigne")}</h3><div class="mchips">${SIGNS.map(c => `<button class="sw ${t.sign === c ? "on" : ""}" style="background:${c}" data-sign="${c}"></button>`).join("")}</div>
        <h3>${T("Catalogue", "Catalogue")}</h3><div class="rows">${Object.entries(DECOR).map(([k, [e, en, fr, p, ch]]) => `<div class="row"><span class="emo">${e}</span><div class="grow"><b>${T(en, fr)}</b><small>✨ +${ch} ${T("charm", "charme")}</small></div><button class="btn primary sm" data-decor="${k}" ${state.petals < p ? "disabled" : ""}>${p} 🌸</button></div>`).join("")}</div>`,
    };
    ov.innerHTML = `<div class="mg-top"><div class="mg-title">🍽️ ${T("Jade's Terrace", "Terrasse de Jade")} <span class="petal-pill">${state.petals} 🌸</span></div><button class="mg-x" aria-label="Close">✕</button></div>
      <div class="terr-wrap"><div class="stabs">${tabs.map(([k, e, l]) => `<button class="stab ${k === tab ? "on" : ""}" data-ttab="${k}">${e} ${l}</button>`).join("")}</div><div class="terr-body">${body[tab]()}</div></div>`;
    const $$ = s => ov.querySelectorAll(s);
    ov.querySelector(".mg-x").onclick = () => { closeTerrace(); render(); };
    $$("[data-ttab]").forEach(b => b.onclick = () => draw(b.dataset.ttab));
    $$("[data-buy]").forEach(b => b.onclick = () => { const k = b.dataset.buy, n = +b.dataset.n, c = n === 5 ? PANTRY[k][3] * 4 : PANTRY[k][3]; if (state.petals < c) return;
      state.petals -= c; t.pantry[k] = (t.pantry[k] || 0) + n; if (pantryTotal() >= 6) state.story.flags.stocked = true; sfx("coin"); save(); draw("pantry"); });
    $$("[data-menu]").forEach(b => b.onclick = () => { const id = b.dataset.menu; t.menu = t.menu.includes(id) ? t.menu.filter(x => x !== id) : t.menu.concat(id).slice(0, 4); save(); draw("menu"); });
    $$("[data-decor]").forEach(b => b.onclick = () => { const k = b.dataset.decor; if (state.petals < DECOR[k][3]) return; state.petals -= DECOR[k][3]; sfx("coin");
      const i = t.decor.findIndex((x, j) => !x && j < slotsOpen()); if (i >= 0) t.decor[i] = k; else t.storage[k] = (t.storage[k] || 0) + 1; save(); draw("decor"); });
    $$("[data-slot]").forEach(b => b.onclick = () => { const i = +b.dataset.slot, k = t.decor[i]; if (!k) return; t.decor[i] = null; t.storage[k] = (t.storage[k] || 0) + 1; save(); draw("decor"); });
    $$("[data-place]").forEach(b => b.onclick = () => { const k = b.dataset.place, i = t.decor.findIndex((x, j) => !x && j < slotsOpen()); if (i < 0) return toast(T("No free spot.", "Plus de place libre.")); t.decor[i] = k; t.storage[k] -= 1; save(); draw("decor"); });
    $$("[data-sign]").forEach(b => b.onclick = () => { t.sign = b.dataset.sign; save(); draw("decor"); });
    const open = ov.querySelector("[data-open]"); if (open) open.onclick = runService;
  }

  /* ---------------- a service ---------------- */
  const CHATS = [
    [["This view is lovely. Did you plan all this yourself?", "Cette vue est magnifique. Tu as tout imaginé toi-même ?"], [["I wanted a place where everyone feels welcome", "Je voulais un endroit où chacun se sente bienvenu"], "sweet"], [["I planned the chairs. The view did the rest.", "J'ai prévu les chaises. La vue a fait le reste."], "funny"], [["Every detail. Ask me about the napkins.", "Chaque détail. Demande-moi pour les serviettes."], "bold"]],
    [["First time I've eaten outside in weeks. I forgot how nice it is.", "La première fois que je mange dehors depuis des semaines. J'avais oublié comme c'est bien."], [["Then take your time. No rush here.", "Alors prends ton temps. Rien ne presse ici."], "chill"], [["Dessert's on the house, then.", "Le dessert est offert, alors."], "sweet"], [["What's been keeping you inside?", "Qu'est-ce qui te retenait à l'intérieur ?"], "deep"]],
    [["Be honest — what's the secret ingredient?", "Sois honnête — c'est quoi l'ingrédient secret ?"], [["Panic, mostly.", "La panique, surtout."], "funny"], [["Making it for someone in particular.", "Le cuisiner pour quelqu'un en particulier."], "deep"], [["If I told you, I'd have to hire you.", "Si je te le disais, je devrais t'embaucher."], "bold"]],
    [["My mum used to make something like this.", "Ma mère faisait quelque chose comme ça."], [["Tell me about her?", "Tu me parles d'elle ?"], "deep"], [["I hope it tastes like home.", "J'espère que ça a le goût de la maison."], "sweet"], [["Then I've got big shoes to fill.", "Alors la barre est haute."], "chill"]],
    [["Did you hear who's been seen at the bistro together?", "Tu sais qui a été vu ensemble au bistro ?"], [["Spill. Immediately.", "Raconte. Tout de suite."], "sassy"], [["Not my business — but thanks!", "Pas mes affaires — mais merci !"], "deep"], [["If it's me, deny everything.", "Si c'est moi, nie tout."], "funny"]],
    [["Your terrace feels like the old days. Before everyone got so busy.", "Ta terrasse rappelle le bon vieux temps. Avant que tout le monde soit si occupé."], [["That's exactly what I hoped for.", "C'est exactement ce que j'espérais."], "sweet"], [["What were the old days like?", "C'était comment, le bon vieux temps ?"], "deep"], [["Busy is overrated.", "Être occupé, c'est surfait."], "chill"]],
  ];
  const ANON = [["🧳", "A traveller", "Un voyageur"], ["🥾", "A hiker", "Une randonneuse"], ["👨‍👩‍👧", "A family", "Une famille"], ["📸", "A tourist", "Une touriste"], ["🚲", "A cyclist", "Un cycliste"]];
  function runService() {
    const t = tr();
    if (t.today.day !== state.day) t.today = { day: state.day, n: 0 };
    t.today.n += 1;
    const n = 3 + Math.min(3, Math.floor(charm() / 5));
    const vill = state.present.map(npcById).filter(x => x && rel(x.id).aff >= -20).sort(() => rng() - .5);
    const guests = Array.from({ length: n }, (_, i) => vill[i] && rng() < .8 ? { npc: vill[i] } : { anon: ANON[Math.floor(rng() * ANON.length)] });
    ov.className = "mg cafeshift terrace-service in";
    ov.innerHTML = `<div class="mg-top"><div class="mg-title">🍽️ ${T("Service", "Service")} · ${starStr(t.rep)}</div><button class="mg-x">✕</button></div><div class="ticket-row"></div><div class="kitchen"></div>`;
    const kitchen = ov.querySelector(".kitchen"), res = [];
    let earned = 0, tips = 0;
    ov.querySelector(".mg-x").onclick = () => finish();
    const tickets = () => { ov.querySelector(".ticket-row").innerHTML = guests.map((g, i) => `<div class="ticket ${i < res.length ? "done" : i === res.length ? "cur" : ""}"><span>${g.npc ? g.npc.emoji : g.anon[0]}</span><b>${esc(g.npc ? g.npc.name : T(g.anon[1], g.anon[2]))}</b><small>${i < res.length ? (res[i] < 0 ? "✕" : starN(res[i], 3)) : ""}</small></div>`).join(""); };
    const who = g => g.npc ? `<div class="cust">${bust(g.npc, state.npcLooks[g.npc.id], "happy")}</div>` : `<div class="cust anon">${g.anon[0]}</div>`;
    const gname = g => g.npc ? g.npc.name : T(g.anon[1], g.anon[2]);
    const serve = i => {
      tickets();
      if (i >= guests.length) return summary();
      const g = guests[i], avail = t.menu.filter(canCook);
      if (!avail.length) {
        res.push(-1); t.rep = Math.max(0, t.rep - 3);
        kitchen.innerHTML = `<div class="served">${who(g)}<p><b>${esc(gname(g))}:</b> ${T("Nothing left on the menu? Oh… maybe next time.", "Plus rien à la carte ? Oh… une autre fois peut-être.")}</p><p class="muted">−3 ${T("reputation", "réputation")}</p><button class="btn primary">${T("Next", "Suivant")}</button></div>`;
        return kitchen.querySelector("button").onclick = () => serve(i + 1);
      }
      const r = recipe(avail[Math.floor(rng() * avail.length)]);
      kitchen.innerHTML = `<div class="order-intro">${who(g)}<div class="bubble"><b>${esc(gname(g))}</b>${T(`I'll have the ${r.en}, please!`, `Je vais prendre ${r.fr}, s'il te plaît !`)} ${r.e}</div>
        <div class="steps">${r.steps.map(s => `<span>${s}</span>`).join("<i>→</i>")}</div><button class="btn primary big go">👩‍🍳 ${T("Cook", "Cuisiner")}</button></div>`;
      kitchen.querySelector(".steps").innerHTML = r.steps.map(s => `<span>${{ chop: "🔪", stir: "🥄", pour: "🫗", toast: "🔥", decorate: "✨" }[s]}</span>`).join("<i>→</i>");
      kitchen.querySelector(".go").onclick = () => {
        useIng(r.id);
        const area = document.createElement("div"); area.className = "step-area"; kitchen.innerHTML = ""; kitchen.appendChild(area);
        const scores = [];
        const next = k => {
          if (k >= r.steps.length) return served(g, r, scores.reduce((a, b) => a + b, 0) / scores.length, i);
          MiniGames.runStep(r.steps[k], area, s => { scores.push(s); next(k + 1); });
        };
        next(0);
      };
    };
    const served = (g, r, avg, i) => {
      const stars = avg > .85 ? 3 : avg > .55 ? 2 : avg > .2 ? 1 : 0;
      res.push(stars); t.served += 1;
      const pay = Math.round(r.price * 1.2 * [.4, .8, 1, 1.25][stars]);
      earned += pay; t.rep = Math.max(0, Math.min(100, t.rep + [-4, -1, 2, 4][stars]));
      const react = [T("Hmm. I'll… finish it anyway.", "Hmm. Je… vais quand même finir."), T("Not bad!", "Pas mal !"), T("Mm, really good!", "Mmh, vraiment bon !"), T("This is incredible. I'm telling everyone.", "C'est incroyable. Je vais le dire à tout le monde.")][stars];
      const ch = CHATS[Math.floor(rng() * CHATS.length)];
      sfx(stars >= 2 ? "chime" : "sad");
      kitchen.innerHTML = `<div class="served">${who(g)}<div class="dish-big">${r.e}</div><div class="stars s${stars}">${starN(stars, 3)}</div>
        <p><b>${esc(gname(g))}:</b> ${react} <span class="muted">+${pay} 🌸</span></p>
        <div class="tchat"><p>“${T(ch[0][0], ch[0][1])}”</p>${ch.slice(1).map(([txt, tone], k) => `<button class="vn-choice" data-k="${k}"><span class="tone">${(Social.TONES[tone] || {}).emoji || "💬"}</span>${T(txt[0], txt[1])}</button>`).join("")}</div></div>`;
      kitchen.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
        const tone = ch[1 + +b.dataset.k][1];
        let d = g.npc ? toneDelta(g.npc, tone) : (tone === "sassy" ? 0 : 2);
        const tip = Math.max(0, Math.round((stars >= 2 ? (stars - 1) * 3 : 0) + charm() / 3 + Math.max(0, d)));
        tips += tip;
        let line = d >= 3 ? T("Ha! I like you.", "Ha ! Tu me plais.") : d >= 1 ? T("Fair enough!", "C'est vrai !") : T("…Right. The bill, please.", "…D'accord. L'addition, s'il te plaît.");
        let gainTxt = "";
        if (g.npc) { const gg = gain(g.npc.id, Math.round(d * .6) + (stars >= 2 ? 1 : 0)); if (gg.real) gainTxt = ` · ${gg.real > 0 ? "+" : ""}${gg.real} ❤`; }
        kitchen.querySelector(".tchat").innerHTML = `<p><b>${esc(gname(g))}:</b> ${line}</p><p class="muted">🪙 ${T("Tip", "Pourboire")} +${tip} 🌸${gainTxt}</p>
          <button class="btn primary">${i < guests.length - 1 ? T("Next guest →", "Client suivant →") : T("Close up", "Fermer")}</button>`;
        kitchen.querySelector(".tchat button").onclick = () => serve(i + 1);
        save();
      });
    };
    const summary = () => {
      const ok = res.filter(x => x >= 0), total = ok.reduce((a, b) => a + b, 0);
      state.petals += earned + tips; t.services += 1;
      const xp = 5 + total * 3; Life.addXp("cooking", xp);
      if (ok.length) Life.event("shift", { stars: Math.round(total / ok.length) });
      save();
      kitchen.innerHTML = `<div class="served"><h2>${T("Service done!", "Service terminé !")}</h2><div class="th-stars">${starStr(t.rep)}</div>
        <div class="pay"><span>🍽️ ${T("Bills", "Additions")} <b>${earned} 🌸</b></span><span>🪙 ${T("Tips", "Pourboires")} <b>${tips} 🌸</b></span><span>⭐ <b>+${xp} XP</b></span></div>
        <button class="btn primary">${T("Back to the terrace", "Retour à la terrasse")}</button></div>`;
      kitchen.querySelector("button").onclick = () => { ov.className = "mg terrace in"; draw("service"); };
      if (window.confetti && total / Math.max(1, ok.length) >= 2.5) confetti();
    };
    const finish = () => { if (res.length < guests.length && earned) { state.petals += earned + tips; save(); } ov.className = "mg terrace in"; draw("service"); };
    serve(0);
  }

  function act(a) {
    if (a === "quest") { openJournal(); return true; }
    if (a === "terrace") { openTerrace(); return true; }
    return false;
  }
  setInterval(() => { try { if (typeof state !== "undefined" && state && state.story) check(); } catch (e) { console.warn(e); } }, 2500);
  window.Story = { ensure, check, onHall, onMove, statics, hudChip, openJournal, bundleHTML, wireHall, act, openTerrace, festivalScene, CH, BUNDLES, recipes, ING, PANTRY };
})();
