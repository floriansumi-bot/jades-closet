/* wardrobe.js — three new collections for Petal & Thread (Tokyo · Milano · Street, 150 pieces)
 * plus golden limited pieces, rotating stock with gold-framed new arrivals.
 * Each row: [english, français, category, subtype, colour, pattern, season]. */
(function () {
  const FRL = window.I18N && I18N.lang === "fr";
  const T = (en, fr) => (window.I18N && I18N.lang === "fr" ? fr : en);
  const C = {
    tokyo: [
      ["Sakura sailor top", "Haut marin sakura", "top", "sailor", "#ffd6e8", "solid", "spring"], ["Navy sailor blouse", "Blouse marin marine", "top", "sailor", "#2f3f6f", "solid", "all"],
      ["Shibuya graphic tee", "T-shirt graphique Shibuya", "top", "graphic", "#ffffff", "solid", "summer"], ["Kawaii heart tee", "T-shirt cœur kawaii", "top", "graphic", "#ffc6dd", "solid", "summer"],
      ["Uniform knit vest", "Gilet de maille d'uniforme", "top", "knitvest", "#c9b896", "solid", "fall"], ["Argyle school vest", "Gilet d'école à losanges", "top", "knitvest", "#3f4f8a", "plaid", "fall"],
      ["Cream turtleneck", "Col roulé crème", "top", "turtleneck", "#f6efe2", "solid", "winter"], ["Matcha turtleneck", "Col roulé matcha", "top", "turtleneck", "#9fc48a", "solid", "winter"],
      ["Lolita ruffle blouse", "Blouse à volants lolita", "top", "ruffle", "#fffaf6", "solid", "all"], ["Strawberry cami", "Caraco fraise", "top", "cami", "#ff8fa8", "dots", "summer"],
      ["Cloud hoodie", "Sweat nuage pastel", "top", "hoodie", "#c9e4ff", "solid", "fall"], ["Tokyo mesh tank", "Débardeur résille Tokyo", "top", "tank", "#2b2b2b", "solid", "summer"],
      ["Plaid pleated skirt", "Jupe plissée écossaise", "bottom", "pleated", "#8a3b4a", "plaid", "fall"], ["Grey school pleats", "Jupe plissée grise", "bottom", "pleated", "#8f949c", "solid", "all"],
      ["Pastel pleated mini", "Mini plissée pastel", "bottom", "pleated", "#c9b4ff", "solid", "spring"], ["Hakama culottes", "Jupe-culotte hakama", "bottom", "culottes", "#4a3f6a", "solid", "all"],
      ["Linen wide trousers", "Pantalon large en lin", "bottom", "wide", "#e9dcc3", "solid", "summer"], ["Denim midi skirt", "Jupe midi en jean", "bottom", "midi", "#5b7ca8", "solid", "spring"],
      ["Sakura yukata", "Yukata sakura", "dress", "yukata", "#ffd6e8", "floral", "summer"], ["Indigo yukata", "Yukata indigo", "dress", "yukata", "#2f3f6f", "floral", "summer"],
      ["Goldfish yukata", "Yukata poisson rouge", "dress", "yukata", "#fff6ea", "dots", "summer"], ["Maid-café pinafore", "Tablier de café", "dress", "pinafore", "#2b2b2b", "solid", "all"],
      ["Gothic frill dress", "Robe gothique à volants", "dress", "frilly", "#2b2633", "solid", "fall"], ["Candy frill dress", "Robe bonbon à volants", "dress", "frilly", "#ffc6dd", "dots", "spring"],
      ["Strawberry milk dress", "Robe lait-fraise", "dress", "dress", "#ffd6e8", "solid", "spring"], ["Oatmeal knit dress", "Robe en maille avoine", "dress", "knitdress", "#d9c3a6", "solid", "winter"],
      ["Haori jacket", "Veste haori", "outerwear", "kimono", "#7a3b5a", "floral", "all"], ["Crane kimono", "Kimono aux grues", "outerwear", "kimono", "#f6efe2", "floral", "spring"],
      ["Oversized school blazer", "Blazer d'école oversize", "outerwear", "blazer", "#2f3f6f", "solid", "all"], ["Harajuku varsity", "Teddy Harajuku", "outerwear", "varsity", "#ff8fbf", "solid", "fall"],
      ["Pastel puffer", "Doudoune pastel", "outerwear", "puffer", "#c9e4ff", "solid", "winter"], ["Fluffy pink cardigan", "Gilet rose duveteux", "outerwear", "cardigan", "#ffe3ef", "solid", "winter"],
      ["Wooden geta", "Getas en bois", "shoes", "geta", "#c08b5a", "solid", "summer"], ["Mary-jane platforms", "Plateformes babies", "shoes", "platforms", "#2b2b2b", "solid", "all"],
      ["Pink platform sneakers", "Baskets plateformes roses", "shoes", "platforms", "#ffc6dd", "solid", "spring"], ["School loafers", "Mocassins d'école", "shoes", "loafers", "#5a3a2a", "solid", "all"],
      ["White hi-tops", "Baskets montantes blanches", "shoes", "hightops", "#fdfbf7", "solid", "all"], ["Kanzashi flower pin", "Épingle kanzashi", "headwear", "kanzashi", "#ff8fbf", "solid", "spring"],
      ["Cat-ear headband", "Serre-tête oreilles de chat", "headwear", "ears", "#2b2b2b", "solid", "all"], ["Bunny-ear headband", "Serre-tête oreilles de lapin", "headwear", "ears", "#fffaf6", "solid", "spring"],
      ["Star hair clips", "Barrettes étoiles", "headwear", "clips", "#ffd34f", "solid", "all"], ["Sailor beret", "Béret marin", "headwear", "beret", "#2f3f6f", "solid", "fall"],
      ["Knit bucket hat", "Bob en maille", "headwear", "bucket", "#f6efe2", "solid", "winter"], ["Lace knee socks", "Chaussettes hautes en dentelle", "accessory", "socks", "#fffaf6", "solid", "all"],
      ["Pearl choker", "Ras-de-cou en perles", "accessory", "pearls", "#fffaf6", "solid", "all"], ["Pastel headphones", "Casque pastel", "accessory", "headphones", "#c9b4ff", "solid", "all"],
      ["Round glasses", "Lunettes rondes", "accessory", "glasses", "#5a3a2a", "solid", "all"], ["Charm bag", "Sac à breloques", "accessory", "bag", "#ffc6dd", "solid", "all"],
      ["Obi belt", "Ceinture obi", "accessory", "belt", "#e84a5f", "solid", "all"], ["Lilac babydoll dress", "Robe babydoll lilas", "dress", "dress", "#c9b4ff", "solid", "spring"],
    ],
    milano: [
      ["Milan silk blouse", "Chemisier en soie milanais", "top", "blouse", "#fffaf6", "solid", "all"], ["Riviera stripe tee", "Marinière de la Riviera", "top", "tshirt", "#ffffff", "stripes", "summer"],
      ["Camel turtleneck", "Col roulé camel", "top", "turtleneck", "#c69a4c", "solid", "fall"], ["Black turtleneck", "Col roulé noir", "top", "turtleneck", "#2b2b2b", "solid", "winter"],
      ["Linen polo", "Polo en lin", "top", "polo", "#e9dcc3", "solid", "summer"], ["Sorrento polo", "Polo Sorrente", "top", "polo", "#5aa9d6", "solid", "summer"],
      ["Lemon print blouse", "Chemisier imprimé citron", "top", "blouse", "#fff3b0", "floral", "summer"], ["Champagne satin cami", "Caraco satin champagne", "top", "cami", "#e8d2b0", "solid", "all"],
      ["Cashmere crewneck", "Pull col rond cachemire", "top", "sweater", "#b9a3c8", "solid", "winter"], ["Terracotta wrap top", "Haut cache-cœur terracotta", "top", "wrap", "#c4553a", "solid", "summer"],
      ["Tailored trousers", "Pantalon tailleur", "bottom", "pants", "#3a3a4a", "solid", "all"], ["Ivory palazzo trousers", "Pantalon palazzo ivoire", "bottom", "wide", "#f6efe2", "solid", "summer"],
      ["Black pencil midi", "Jupe crayon midi noire", "bottom", "midi", "#2b2b2b", "solid", "all"], ["Caramel midi skirt", "Jupe midi caramel", "bottom", "midi", "#c9a37a", "solid", "fall"],
      ["Riviera linen shorts", "Short en lin Riviera", "bottom", "shorts", "#f6efe2", "solid", "summer"], ["Houndstooth culottes", "Jupe-culotte pied-de-poule", "bottom", "culottes", "#4a4a4a", "plaid", "fall"],
      ["Red evening gown", "Robe du soir rouge", "dress", "gown", "#c0392b", "solid", "all"], ["Gold silk gown", "Robe de soirée en soie dorée", "dress", "gown", "#d4af37", "solid", "all"],
      ["Lemon sundress", "Robe d'été citron", "dress", "dress", "#fff3b0", "dots", "summer"], ["Amalfi maxi", "Robe longue Amalfi", "dress", "maxi", "#5aa9d6", "floral", "summer"],
      ["White shirt dress", "Robe chemise blanche", "dress", "shirtdress", "#fdfbf7", "solid", "summer"], ["Olive shirt dress", "Robe chemise olive", "dress", "shirtdress", "#7f8a5a", "solid", "fall"],
      ["Black knit dress", "Robe en maille noire", "dress", "knitdress", "#2b2b2b", "solid", "winter"], ["Camel knit dress", "Robe en maille camel", "dress", "knitdress", "#c69a4c", "solid", "fall"],
      ["Camel trench", "Trench camel", "outerwear", "trench", "#c9a37a", "solid", "fall"], ["Black trench", "Trench noir", "outerwear", "trench", "#2b2b2b", "solid", "all"],
      ["Cream blazer", "Blazer crème", "outerwear", "blazer", "#f6efe2", "solid", "all"], ["Navy blazer", "Blazer marine", "outerwear", "blazer", "#2f3f6f", "solid", "all"],
      ["Pinstripe blazer", "Blazer à fines rayures", "outerwear", "blazer", "#3a3a4a", "stripes", "all"], ["Charcoal wool coat", "Manteau en laine anthracite", "outerwear", "coat", "#4a4a5a", "solid", "winter"],
      ["Teddy coat", "Manteau teddy", "outerwear", "coat", "#e9d6bd", "solid", "winter"], ["Leather jacket", "Veste en cuir", "outerwear", "jacket", "#2b2b2b", "solid", "fall"],
      ["Suede loafers", "Mocassins en daim", "shoes", "loafers", "#a8683e", "solid", "all"], ["Red heels", "Escarpins rouges", "shoes", "heels", "#c0392b", "solid", "all"],
      ["Nude heels", "Escarpins nude", "shoes", "heels", "#e0ac80", "solid", "all"], ["Leather mules", "Mules en cuir", "shoes", "mules", "#5a3a2a", "solid", "all"],
      ["Velvet mules", "Mules en velours", "shoes", "mules", "#7a3b6a", "solid", "fall"], ["Riviera sandals", "Sandales Riviera", "shoes", "sandals", "#c69a4c", "solid", "summer"],
      ["Riding boots", "Bottes d'équitation", "shoes", "boots", "#3a2a20", "solid", "fall"], ["Silk headscarf", "Foulard en soie", "headwear", "headscarf", "#d4af37", "dots", "all"],
      ["Straw sun hat", "Capeline en paille", "headwear", "hat", "#e9d6a6", "solid", "summer"], ["Red wool beret", "Béret en laine rouge", "headwear", "beret", "#c0392b", "solid", "winter"],
      ["Gold chain", "Chaîne dorée", "accessory", "chain", "#d4af37", "solid", "all"], ["Pearl necklace", "Collier de perles", "accessory", "pearls", "#fffaf6", "solid", "all"],
      ["Cat-eye sunglasses", "Lunettes papillon", "accessory", "glasses", "#2b2b2b", "solid", "summer"], ["Leather handbag", "Sac à main en cuir", "accessory", "bag", "#7a4a2b", "solid", "all"],
      ["Silk scarf", "Écharpe en soie", "accessory", "scarf", "#ff8a5a", "solid", "all"], ["Gold hoops", "Créoles dorées", "accessory", "earrings", "#d4af37", "solid", "all"],
      ["Statement belt", "Ceinture statement", "accessory", "belt", "#2b2b2b", "solid", "all"], ["Lavender cardigan", "Cardigan lavande", "outerwear", "cardigan", "#c9b4ff", "solid", "spring"],
    ],
    street: [
      ["Oversized logo tee", "T-shirt logo oversize", "top", "graphic", "#2b2b2b", "solid", "all"], ["Smiley graphic tee", "T-shirt smiley", "top", "graphic", "#ffd34f", "solid", "summer"],
      ["Skate tee", "T-shirt skate", "top", "graphic", "#6fbf73", "solid", "summer"], ["Basketball jersey", "Maillot de basket", "top", "jersey", "#c0392b", "solid", "summer"],
      ["Retro football jersey", "Maillot de foot rétro", "top", "jersey", "#2f6fbf", "solid", "all"], ["Neon jersey", "Maillot néon", "top", "jersey", "#b6ff4a", "solid", "summer"],
      ["Black hoodie", "Sweat à capuche noir", "top", "hoodie", "#2b2b2b", "solid", "fall"], ["Tie-dye hoodie", "Sweat tie-dye", "top", "hoodie", "#c9b4ff", "dots", "fall"],
      ["White crop tank", "Débardeur crop blanc", "top", "tank", "#ffffff", "solid", "summer"], ["Striped longsleeve", "Manches longues rayées", "top", "longsleeve", "#ffffff", "stripes", "all"],
      ["Khaki cargo pants", "Cargo kaki", "bottom", "cargo", "#7f8a5a", "solid", "all"], ["Black cargo pants", "Cargo noir", "bottom", "cargo", "#2b2b2b", "solid", "all"],
      ["Grey joggers", "Jogging gris", "bottom", "joggers", "#9e9e9e", "solid", "all"], ["Track joggers", "Jogging de survêtement", "bottom", "joggers", "#2f3f6f", "stripes", "all"],
      ["Baggy jeans", "Jean baggy", "bottom", "wide", "#5b7ca8", "solid", "all"], ["Ripped jeans", "Jean déchiré", "bottom", "jeans", "#7ea6cf", "solid", "all"],
      ["Denim shorts", "Short en jean", "bottom", "shorts", "#5b7ca8", "solid", "summer"], ["Plaid mini skirt", "Mini-jupe écossaise", "bottom", "skirt", "#c0392b", "plaid", "fall"],
      ["Black biker shorts", "Cycliste noir", "bottom", "shorts", "#2b2b2b", "solid", "summer"], ["Lilac parachute pants", "Pantalon parachute lilas", "bottom", "cargo", "#c9b4ff", "solid", "all"],
      ["Grey hoodie dress", "Robe sweat grise", "dress", "knitdress", "#9e9e9e", "solid", "fall"], ["Black slip dress", "Robe nuisette noire", "dress", "dress", "#2b2b2b", "solid", "summer"],
      ["Checker maxi", "Robe longue damier", "dress", "maxi", "#2b2b2b", "plaid", "summer"], ["Navy varsity", "Teddy marine", "outerwear", "varsity", "#2f3f6f", "solid", "fall"],
      ["Green varsity", "Teddy vert", "outerwear", "varsity", "#3f8f5a", "solid", "fall"], ["Black bomber", "Bomber noir", "outerwear", "bomber", "#2b2b2b", "solid", "all"],
      ["Olive bomber", "Bomber olive", "outerwear", "bomber", "#7f8a5a", "solid", "all"], ["Silver puffer", "Doudoune argentée", "outerwear", "puffer", "#c9ccd2", "solid", "winter"],
      ["Orange puffer", "Doudoune orange", "outerwear", "puffer", "#ff8a3d", "solid", "winter"], ["Denim jacket", "Veste en jean", "outerwear", "jacket", "#5b7ca8", "solid", "spring"],
      ["Flannel overshirt", "Surchemise en flanelle", "outerwear", "jacket", "#c0392b", "plaid", "fall"], ["Black hi-tops", "Baskets montantes noires", "shoes", "hightops", "#2b2b2b", "solid", "all"],
      ["Red hi-tops", "Baskets montantes rouges", "shoes", "hightops", "#c0392b", "solid", "all"], ["Chunky sneakers", "Baskets chunky", "shoes", "platforms", "#fdfbf7", "solid", "all"],
      ["Neon runners", "Runners néon", "shoes", "sneakers", "#b6ff4a", "solid", "summer"], ["Combat boots", "Rangers", "shoes", "boots", "#2b2b2b", "solid", "fall"],
      ["Slides", "Claquettes", "shoes", "sandals", "#2b2b2b", "solid", "summer"], ["Snapback cap", "Casquette snapback", "headwear", "cap", "#2b2b2b", "solid", "all"],
      ["Red cap", "Casquette rouge", "headwear", "cap", "#c0392b", "solid", "summer"], ["Paisley bandana", "Bandana paisley", "headwear", "bandana", "#c0392b", "dots", "all"],
      ["Blue bandana", "Bandana bleu", "headwear", "bandana", "#2f3f6f", "dots", "all"], ["Black beanie", "Bonnet noir", "headwear", "beanie", "#2b2b2b", "solid", "winter"],
      ["Camo bucket hat", "Bob camouflage", "headwear", "bucket", "#7f8a5a", "dots", "summer"], ["Chunky chain", "Grosse chaîne", "accessory", "chain", "#c9ccd2", "solid", "all"],
      ["Studio headphones", "Casque de studio", "accessory", "headphones", "#2b2b2b", "solid", "all"], ["Crossbody bag", "Sac bandoulière", "accessory", "bag", "#2b2b2b", "solid", "all"],
      ["Tube socks", "Chaussettes tube", "accessory", "socks", "#ffffff", "stripes", "all"], ["Shield sunglasses", "Lunettes masque", "accessory", "glasses", "#2b2b2b", "solid", "summer"],
      ["Studded belt", "Ceinture cloutée", "accessory", "belt", "#2b2b2b", "solid", "all"], ["Neon windbreaker", "Coupe-vent néon", "outerwear", "jacket", "#b6ff4a", "solid", "spring"],
    ],
    gold: [
      ["Golden sakura kimono", "Kimono sakura doré", "outerwear", "kimono", "#e8c766", "floral", "all"], ["Gilded trench", "Trench doré", "outerwear", "trench", "#d4af37", "solid", "all"],
      ["Diamond puffer", "Doudoune diamant", "outerwear", "puffer", "#e6eef7", "solid", "winter"], ["Moonlight slip dress", "Robe nuisette clair de lune", "dress", "dress", "#e8e0ff", "solid", "all"],
      ["24k varsity", "Teddy 24 carats", "outerwear", "varsity", "#d4af37", "solid", "all"], ["Pearl gown", "Robe de soirée perlée", "dress", "gown", "#fffaf6", "dots", "all"],
      ["Gold hi-tops", "Baskets montantes dorées", "shoes", "hightops", "#d4af37", "solid", "all"], ["Golden kanzashi", "Kanzashi doré", "headwear", "kanzashi", "#e8c766", "solid", "all"],
      ["Royal chain", "Chaîne royale", "accessory", "chain", "#e8c766", "solid", "all"], ["Sequin jersey", "Maillot à sequins", "top", "jersey", "#d4af37", "dots", "all"],
      ["Golden yukata", "Yukata doré", "dress", "yukata", "#e8c766", "floral", "summer"], ["Velvet gold blazer", "Blazer velours doré", "outerwear", "blazer", "#c9a227", "solid", "all"],
    ],
  };
  const COLL = { tokyo: ["🇯🇵", "Tokyo", "Tokyo"], milano: ["🇮🇹", "Milano", "Milano"], street: ["🧢", "Street", "Street"], gold: ["✨", "Limited", "Édition limitée"] };
  const start = Town.BOUTIQUE.length;
  Object.entries(C).forEach(([coll, rows]) => rows.forEach(r => Town.BOUTIQUE.push([FRL ? r[1] : r[0], r[2], r[3], r[4], r[5], r[6], coll])));
  const keysOf = coll => Town.BOUTIQUE.map((r, k) => [r, k]).filter(([r]) => (r[6] || "classic") === coll).map(([, k]) => k);
  const isGold = k => Town.BOUTIQUE[k] && Town.BOUTIQUE[k][6] === "gold";
  const price = k => Math.round(Town.clothPrice(Town.BOUTIQUE[k][1]) * (isGold(k) ? 3 : (Town.BOUTIQUE[k][6] && Town.BOUTIQUE[k][6] !== "classic") ? 1.15 : 1) / 5) * 5;

  function restock() {
    const seen = new Set(state.shopSeen || []);
    const normal = Town.BOUTIQUE.map((_, k) => k).filter(k => !isGold(k));
    const shuffle = a => a.slice().sort(() => rng() - .5);
    const fresh = shuffle(normal.filter(k => !seen.has(k))).slice(0, 5);
    const rest = shuffle(normal.filter(k => !fresh.includes(k))).slice(0, 9);
    const limited = rng() < .75 ? shuffle(keysOf("gold").filter(k => !(state.items || []).some(i => i.name === Town.BOUTIQUE[k][0])))[0] : null;
    state.boutique = { stock: fresh.concat(rest), sold: [], fresh, limited: limited ?? null, day: state.day };
    state.shopSeen = Array.from(new Set([...(state.shopSeen || []), ...fresh]));
  }
  function drop() {   // a few new arrivals during the day
    if (!state.boutique || !state.boutique.stock) return;
    const seen = new Set(state.shopSeen || []);
    const add = Town.BOUTIQUE.map((_, k) => k).filter(k => !isGold(k) && !seen.has(k) && !state.boutique.stock.includes(k)).sort(() => rng() - .5).slice(0, 2);
    if (!add.length) return;
    state.boutique.stock = add.concat(state.boutique.stock);
    state.boutique.fresh = (state.boutique.fresh || []).concat(add);
    state.shopSeen = Array.from(new Set([...(state.shopSeen || []), ...add]));
    save();
    toast(T("✨ New arrivals just landed at Petal & Thread!", "✨ Des nouveautés viennent d'arriver chez Pétale & Fil !"));
  }

  let tab = "all";
  function openBoutique(t) {
    if (t) tab = t;
    const B = state.boutique || {};
    if (!B.fresh) restock();
    const st = state.boutique;
    const keys = [st.limited, ...st.stock].filter(k => k != null);
    const show = keys.filter(k => tab === "all" || (tab === "new" ? st.fresh.includes(k) || k === st.limited : (Town.BOUTIQUE[k][6] || "classic") === tab));
    const tiles = show.map(k => {
      const it = boutiqueItem(k), p = price(k), sold = st.sold.includes(k), gold = k === st.limited, fresh = st.fresh.includes(k);
      const owned = state.items.some(i => i.name === it.name);
      const v = Style.vibeShares(Style.itemVibes(it))[0];
      const coll = COLL[Town.BOUTIQUE[k][6]];
      return `<div class="shopitem ${sold ? "sold" : ""} ${gold ? "gold limited" : fresh ? "gold" : ""}">
        ${gold ? `<span class="ribbon">✨ ${T("Limited", "Limité")}</span>` : fresh ? `<span class="ribbon">${T("NEW", "NOUVEAU")}</span>` : ""}
        <div class="thumb" style="--c:${it.color}">${Avatar.renderItemIcon(it)}</div>
        <b>${esc(it.name)}</b><small>${coll ? coll[0] + " " : ""}${v ? Style.VIBES[v[0]].emoji + " " + Style.VIBES[v[0]].label : ""}${owned ? " · " + T("owned", "déjà à toi") : ""}</small>
        <div class="buyrow"><button class="btn ${sold ? "ghost" : "primary"} sm" data-act="buycloth" data-k="${k}" ${sold || state.petals < p ? "disabled" : ""}>${sold ? T("Sold ✓", "Vendu ✓") : `${p} 🌸`}</button>
        ${sold ? "" : `<button class="btn ghost sm steal" data-wsteal="${k}" title="${T("Steal", "Voler")}">🤏</button>`}</div>
      </div>`;
    }).join("") || `<p class="empty">${T("Nothing from this collection today — come back tomorrow!", "Rien de cette collection aujourd'hui — reviens demain !")}</p>`;
    const tabs = [["all", "🛍️", T("All", "Tout")], ["new", "✨", T("New", "Nouveau")], ["tokyo", "🇯🇵", "Tokyo"], ["milano", "🇮🇹", "Milano"], ["street", "🧢", "Street"]];
    modal(`<div class="shop boutique-shop">
      <div class="shop-head"><span class="shop-ico">👗</span><div><h2>${Town.PLACES.boutique.label}</h2><p class="muted">${T("New arrivals all day · you have", "Des nouveautés toute la journée · tu as")} <b>${state.petals} 🌸</b></p></div></div>
      <div class="stabs">${tabs.map(([k, e, l]) => `<button class="stab ${k === tab ? "on" : ""}" data-btq="${k}">${e} ${l}</button>`).join("")}</div>
      <div class="shopgrid">${tiles}</div>
      <button class="btn ghost" data-close>${T("Leave the shop", "Quitter la boutique")}</button>
    </div>`, { cls: "wide" });
    const m = document.querySelector(".modal");
    m.querySelectorAll("[data-btq]").forEach(b => b.onclick = () => openBoutique(b.dataset.btq));
    m.querySelectorAll("[data-wsteal]").forEach(b => b.onclick = () => {
      const k = +b.dataset.wsteal, it = boutiqueItem(k);
      closeModal(true);
      Life.steal({ value: price(k), owner: T("the boutique clerk", "la vendeuse"), item: `👗 ${it.name}`, onSuccess: () => {
        st.sold.push(k); state.items.unshift({ ...it, id: uid("it"), status: "clean", favorite: false, timesWorn: 0, lastWorn: null, photo: null, notes: "" }); } });
    });
  }
  window.Wardrobe = { C, COLL, restock, drop, openBoutique, price, isGold, start };
})();
