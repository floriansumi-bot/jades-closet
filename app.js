/* app.js — Jade's Closet: dress up, go to the café, make friends.
 * Vanilla JS, no build step. Everything is saved in localStorage.
 * Depends on avatar.js (drawing), style.js (vibes), social.js (the cast). */

const STORE_KEY = "jadesCloset.v4";
const OLD_KEYS = ["dressingRoom.v3", "dressingRoom.v2"];

/* ---------- catalogue ---------- */
const CATEGORIES = {
  top:       { label: "Tops",    icon: "👚", slot: "top",       subtypes: ["tshirt", "graphic", "tank", "cami", "blouse", "polo", "longsleeve", "turtleneck", "sweater", "knitvest", "sailor", "hoodie", "jersey", "wrap", "ruffle"] },
  bottom:    { label: "Bottoms", icon: "👖", slot: "bottom",    subtypes: ["pants", "jeans", "cargo", "joggers", "leggings", "skirt", "pleated", "midi", "shorts", "wide", "culottes"] },
  dress:     { label: "Dresses", icon: "👗", slot: "dress",     subtypes: ["dress", "shirtdress", "knitdress", "maxi", "gown", "frilly", "pinafore", "yukata"] },
  outerwear: { label: "Layers",  icon: "🧥", slot: "outerwear", subtypes: ["jacket", "blazer", "bomber", "varsity", "puffer", "cardigan", "coat", "trench", "kimono"] },
  shoes:     { label: "Shoes",   icon: "👟", slot: "shoes",     subtypes: ["sneakers", "hightops", "flats", "boots", "heels", "mules", "sandals", "geta", "platforms", "loafers"] },
  headwear:  { label: "Hats",    icon: "👒", slot: "headwear",  subtypes: ["hat", "beanie", "cap", "headband", "headscarf", "beret", "bucket", "clips", "bandana", "kanzashi", "ears"] },
  accessory: { label: "Extras",  icon: "💍", slot: "accessory", subtypes: ["necklace", "pearls", "chain", "earrings", "scarf", "glasses", "headphones", "belt", "bag", "socks"] },
};
const SLOT_ORDER = ["headwear", "top", "dress", "outerwear", "bottom", "shoes", "accessory"];
const SEASONS = ["all", "spring", "summer", "fall", "winter"];
const SEASON_EMOJI = { all: "🌈", spring: "🌷", summer: "☀️", fall: "🍂", winter: "❄️" };
const PATTERNS = ["solid", "stripes", "dots", "plaid", "floral"];
const SWATCHES = ["#e57373", "#f06292", "#ba68c8", "#9575cd", "#7986cb", "#64b5f6",
  "#4dd0e1", "#4db6ac", "#81c784", "#aed581", "#fff176", "#ffb74d", "#ff8a65",
  "#a1887f", "#90a4ae", "#ffffff", "#cfd8dc", "#546e7a", "#37474f", "#212121"];
const SKINS = ["#ffe0c4", "#f3c9a0", "#e0ac80", "#c68863", "#a06a44", "#7a4a2b"];
const HAIRS = ["#3b2f2a", "#5b3a29", "#8a5a2b", "#c69a4c", "#e0c08a", "#222222",
  "#7a3b2e", "#b8554a", "#9b8579", "#d98ab0", "#8e7cc3", "#cfcfcf", "#f2d6e4", "#9fc4e8", "#6fbfa8", "#3a3f6a"];
const HAIR_TIPS = ["none", "#ff8fbf", "#c9b4ff", "#7fb6ff", "#7ed6a0", "#ffd34f", "#f0f0f0", "#c0392b"];
const HAIR_STYLES = (window.Avatar && Avatar.HAIR_ALL) || ["long"];
const EYES = ["#4a3b42", "#5b3a29", "#3b5a3b", "#3b5a7a", "#6b6b6b"];
const BODY_TYPES = ["fem", "masc"];
const FACIAL_HAIR = ["none", "stubble", "moustache", "beard"];
const LIP_COLORS = ["#d98a82", "#e0798f", "#e84a7f", "#c0392b", "#9b3b5a", "#e8714f", "#8a5a4a", "#7a3b6a"];
const SHADOW_COLORS = ["none", "#b06ad4", "#64b5f6", "#e8a13c", "#4db6ac", "#ef9a9a", "#9575cd", "#5a5a5a"];
const AWAY = {
  m1: "painting at home 🎨", m2: "stuck at a fitting ✂️", m3: "sound-checking 🎧", m4: "out on a run 🏃‍♀️", m5: "on a day off ☕",
};
const STORY_GATE = ["Acquaintance", "Friend", "Close friend"];

/* ---------- ids & randomness ---------- */
let _seq = 0;
function uid(prefix) { _seq += 1; return `${prefix}-${_seq}-${(performance.now() | 0).toString(36)}`; }
let _rngState = (Date.now() % 2147483647) || 12345;
function rng() {
  _rngState = (1103515245 * _rngState + 12345 + (performance.now() | 0)) % 2147483648;
  return _rngState / 2147483648;
}
const pick = arr => arr.length ? arr[Math.floor(rng() * arr.length)] : null;
const clampN = (n, a, b) => Math.max(a, Math.min(b, n));

/* ===================================================================
 * SEED DATA
 * =================================================================== */
function seedAppearances() {
  return {
    m1: { skin: SKINS[0], bodyType: "fem", hairStyle: "long", hairColor: HAIRS[1], eyes: EYES[1], facialHair: "none",
      makeup: { lip: "#e0798f", shadow: "#b06ad4", blush: "#ef9a9a", lashes: true, sparkle: true } },
    m2: { skin: SKINS[1], bodyType: "fem", hairStyle: "bob", hairColor: HAIRS[5], eyes: EYES[0], facialHair: "none",
      makeup: { lip: "#e84a7f", shadow: "#64b5f6", blush: "#ef9a9a", lashes: true } },
    m3: { skin: SKINS[4], bodyType: "fem", hairStyle: "afro", hairColor: HAIRS[5], eyes: EYES[1], facialHair: "none",
      makeup: { lip: "#c0392b", shadow: "#e8a13c", blush: "#c97b6a", lashes: true, sparkle: true } },
    m4: { skin: SKINS[1], bodyType: "fem", hairStyle: "pony", hairColor: HAIRS[4], eyes: EYES[3], facialHair: "none",
      makeup: { lip: "#e8714f", blush: "#ef9a9a", lashes: true } },
    m5: { skin: SKINS[3], bodyType: "masc", hairStyle: "quiff", hairColor: HAIRS[0], eyes: EYES[1], facialHair: "beard",
      makeup: { lip: "#b07a6a", blush: "#d98a7a", lashes: false } },
  };
}
function npcFromCast(id, look) {
  const c = Social.CAST[id];
  return { ...look, id, name: look.name || c.name, role: c.role, emoji: c.emoji, color: c.color,
    likes: { ...c.likes }, drink: c.drink, tones: { ...c.tones }, barista: !!c.barista };
}
function customNpc(look, name) {
  const v = Style.VIBE_KEYS.slice().sort(() => rng() - .5);
  const tones = { sweet: 2, funny: 2, deep: 2, bold: 2, chill: 2 };
  const tk = Object.keys(tones).sort(() => rng() - .5); tones[tk[0]] = 6; tones[tk[1]] = 4; tones[tk[4]] = -1;
  return { ...look, id: look.id || uid("npc"), name: name || look.name || "New friend", role: "Regular", emoji: "✨",
    color: pick(["#ff7eb6", "#7b6cff", "#35c9a5", "#ffb13d", "#4fb3ff"]),
    likes: { [v[0]]: 1, [v[1]]: .7, [v[6]]: -.4 }, drink: pick(Object.keys(Social.DRINKS)), tones, custom: true };
}
function defaultPlayer() {
  return { id: "me", name: "Jade", skin: SKINS[1], bodyType: "fem", hairStyle: "wavy", hairColor: "#3b2f2a",
    eyes: EYES[1], facialHair: "none", makeup: { lip: "#e0798f", shadow: "#b06ad4", blush: "#ef9a9a", lashes: true, sparkle: true } };
}
function seedItems() {
  const I = (name, category, subtype, color, pattern, season, fav) =>
    ({ id: uid("it"), name, category, subtype, color, pattern: pattern || "solid",
       season: season || "all", status: "clean", favorite: !!fav, timesWorn: 0, lastWorn: null, photo: null, notes: "" });
  return [
    I("White tee", "top", "tshirt", "#ffffff", "solid", "all", true), I("Green tee", "top", "tshirt", "#7cb083", "solid", "summer"),
    I("Black tank", "top", "tank", "#222222", "solid", "summer"), I("Pink crop top", "top", "tank", "#f48fb1", "solid", "summer", true),
    I("Lilac cami", "top", "cami", "#c3a6e0", "solid", "spring"), I("Striped blouse", "top", "blouse", "#64b5f6", "stripes", "spring"),
    I("White blouse", "top", "blouse", "#fbfbf7", "solid", "all"), I("Red longsleeve", "top", "longsleeve", "#d65a5a", "solid", "all"),
    I("Cream knit sweater", "top", "sweater", "#e0c08a", "solid", "winter", true), I("Mustard sweater", "top", "sweater", "#e0a740", "solid", "fall"),
    I("Blue jeans", "bottom", "jeans", "#5c7aa8", "solid", "all", true), I("Light wash jeans", "bottom", "jeans", "#9db6d4", "solid", "all"),
    I("Black leggings", "bottom", "leggings", "#2b2b2b", "solid", "all"), I("Beige trousers", "bottom", "pants", "#cbb48f", "solid", "all"),
    I("Plaid skirt", "bottom", "skirt", "#c0566a", "plaid", "fall"), I("Black mini skirt", "bottom", "skirt", "#222222", "solid", "all"),
    I("Pleated midi skirt", "bottom", "skirt", "#b6889c", "solid", "spring"), I("Denim shorts", "bottom", "shorts", "#7c9ec9", "solid", "summer"),
    I("Floral sundress", "dress", "dress", "#f06292", "floral", "summer", true), I("Little black dress", "dress", "dress", "#1c1c1c", "solid", "all"),
    I("Polka dot dress", "dress", "dress", "#e57ba0", "dots", "spring"), I("Red gown", "dress", "gown", "#c0392b", "solid", "all", true),
    I("Sage maxi dress", "dress", "maxi", "#a7bf94", "solid", "summer"),
    I("Camel coat", "outerwear", "coat", "#c79a63", "solid", "winter", true), I("Trench coat", "outerwear", "coat", "#cbb48f", "solid", "fall"),
    I("Denim jacket", "outerwear", "jacket", "#6f8fbd", "solid", "spring"), I("Black leather jacket", "outerwear", "jacket", "#2a2a2a", "solid", "all"),
    I("Pink cardigan", "outerwear", "cardigan", "#f3a6c4", "solid", "spring", true),
    I("White sneakers", "shoes", "sneakers", "#f2f2f2", "solid", "all", true), I("Ankle boots", "shoes", "boots", "#5a3a2b", "solid", "fall"),
    I("Combat boots", "shoes", "boots", "#222222", "solid", "all"), I("Strappy heels", "shoes", "heels", "#d4af37", "solid", "all"),
    I("Tan sandals", "shoes", "sandals", "#caa06f", "solid", "summer"), I("Ballet flats", "shoes", "flats", "#f3b8cd", "solid", "spring"),
    I("Wool beanie", "headwear", "beanie", "#9575cd", "solid", "winter"), I("Sun hat", "headwear", "hat", "#e6c98a", "solid", "summer"),
    I("Pink cap", "headwear", "cap", "#f48fb1", "solid", "all"), I("Bow headband", "headwear", "headband", "#e84a7f", "solid", "all"),
    I("Gold necklace", "accessory", "necklace", "#d4af37", "solid", "all", true), I("Tote bag", "accessory", "bag", "#b07d56", "solid", "all"),
    I("Round glasses", "accessory", "glasses", "#3a3a3a", "solid", "all"), I("Silk scarf", "accessory", "scarf", "#e57ba0", "floral", "fall"),
    I("Hoop earrings", "accessory", "earrings", "#d4af37", "solid", "all"), I("Brown belt", "accessory", "belt", "#7a4a2b", "solid", "all"),
  ];
}
const NEW_PACK = [
  ["Sailor collar top", "top", "sailor", "#ffffff", "solid", "all"], ["Navy pleated mini", "bottom", "pleated", "#2f3f6f", "plaid", "all"],
  ["Lilac oversized hoodie", "top", "hoodie", "#b39ddb", "solid", "fall"], ["Wide-leg trousers", "bottom", "wide", "#cbb48f", "solid", "all"],
  ["Sakura wrap top", "top", "wrap", "#f8bbd0", "floral", "spring"], ["Ruffle blouse", "top", "ruffle", "#fff3e0", "solid", "spring"],
  ["Strawberry frill dress", "dress", "frilly", "#f8bbd0", "dots", "spring"], ["Denim pinafore", "dress", "pinafore", "#6f8fbd", "solid", "all"],
  ["Sage kimono jacket", "outerwear", "kimono", "#a7bf94", "floral", "summer"], ["Chunky platforms", "shoes", "platforms", "#222222", "solid", "all"],
  ["Loafers & socks", "shoes", "loafers", "#3a2a2a", "solid", "all"], ["Red beret", "headwear", "beret", "#c0392b", "solid", "fall"],
  ["Bucket hat", "headwear", "bucket", "#f3d9a4", "solid", "summer"], ["Bow clips", "headwear", "clips", "#ff8fbf", "solid", "all"],
  ["Knee socks", "accessory", "socks", "#ffffff", "solid", "all"],
];
const packItems = () => NEW_PACK.map(([name, category, subtype, color, pattern, season]) =>
  ({ id: uid("it"), name, category, subtype, color, pattern, season, status: "clean", favorite: false, timesWorn: 0, lastWorn: null, photo: null, notes: "" }));
function seedLooks(items) {
  const byName = {}; items.forEach(i => { byName[i.name] = i.id; });
  const L = (name, slots) => ({ id: uid("of"), name, preset: true,
    slots: Object.fromEntries(Object.entries(slots).map(([k, v]) => [k, byName[v]]).filter(([, v]) => v)) });
  return [
    L("Coffee run", { top: "White tee", outerwear: "Denim jacket", bottom: "Blue jeans", shoes: "White sneakers", accessory: "Tote bag" }),
    L("Brunch cutie", { dress: "Floral sundress", shoes: "Tan sandals", headwear: "Sun hat" }),
    L("Soirée", { dress: "Little black dress", shoes: "Strappy heels", accessory: "Gold necklace" }),
    L("Cozy day", { top: "Cream knit sweater", bottom: "Beige trousers", shoes: "Ankle boots" }),
    L("Y2K baddie", { top: "Pink crop top", bottom: "Black mini skirt", shoes: "Combat boots", accessory: "Hoop earrings" }),
    L("Matcha walk", { top: "Lilac cami", outerwear: "Pink cardigan", bottom: "Light wash jeans", shoes: "Ballet flats" }),
    L("Red carpet", { dress: "Red gown", shoes: "Strappy heels", accessory: "Gold necklace" }),
    L("Cool girl", { top: "Black tank", outerwear: "Black leather jacket", bottom: "Blue jeans", shoes: "Combat boots", accessory: "Round glasses" }),
    L("Picnic", { dress: "Polka dot dress", shoes: "Ballet flats", headwear: "Bow headband" }),
    L("Autumn stroll", { top: "Mustard sweater", bottom: "Plaid skirt", shoes: "Ankle boots", accessory: "Silk scarf" }),
    L("Beach club", { top: "Green tee", bottom: "Denim shorts", shoes: "Tan sandals", headwear: "Pink cap" }),
    L("Boss mode", { top: "White blouse", outerwear: "Trench coat", bottom: "Beige trousers", shoes: "Strappy heels" }),
    L("Sporty spice", { top: "Black tank", bottom: "Black leggings", shoes: "White sneakers", headwear: "Pink cap" }),
    L("Gallery girl", { top: "Striped blouse", bottom: "Pleated midi skirt", shoes: "Ballet flats", accessory: "Round glasses" }),
    L("After school", { top: "Sailor collar top", bottom: "Navy pleated mini", shoes: "Loafers & socks", headwear: "Bow clips" }),
    L("Harajuku sweet", { dress: "Strawberry frill dress", shoes: "Chunky platforms", accessory: "Knee socks", headwear: "Bow clips" }),
    L("Street cozy", { top: "Lilac oversized hoodie", bottom: "Wide-leg trousers", shoes: "Chunky platforms", headwear: "Bucket hat" }),
    L("Tea house", { top: "Sakura wrap top", bottom: "Wide-leg trousers", shoes: "Ballet flats" }),
    L("Weekend market", { dress: "Denim pinafore", shoes: "Loafers & socks", headwear: "Red beret" }),
  ];
}

/* ===================================================================
 * STATE
 * =================================================================== */
let state = null;
const fx = { equip: false, arrival: null, lastTab: null };   // transient, never saved

function freshRel() { return { aff: 0, ch: 0, met: false, known: { vibes: [], dislikes: [], drink: false, tones: [] }, t: {}, places: [] }; }

function defaultState(old) {
  const items = old && old.items ? old.items.concat(packItems()) : seedItems().concat(packItems());
  const looks = old && old.savedOutfits ? old.savedOutfits : seedLooks(items);
  const seeds = { ...seedAppearances(), ...(window.Villagers ? Villagers.seeds : {}) };
  let npcs;
  if (old && Array.isArray(old.models) && old.models.length) {
    npcs = old.models.map(m => Social.CAST[m.id]
      ? npcFromCast(m.id, { name: m.name, skin: m.skin, bodyType: m.bodyType || "fem", hairStyle: m.hairStyle, hairColor: m.hairColor,
          eyes: m.eyes, facialHair: m.facialHair || "none", makeup: m.makeup || {} })
      : customNpc({ ...m }, m.name));
  } else {
    npcs = Object.keys(Social.CAST).map(id => npcFromCast(id, seeds[id]));
  }
  const rel = {}; npcs.forEach(n => { rel[n.id] = freshRel(); });
  const s = {
    v: 4, player: defaultPlayer(), npcs, rel,
    day: 0, dayVibe: "cozy", present: [], npcLooks: {}, npcDrinks: {}, impressions: {}, gains: {}, visited: false,
    todaySig: null, prevSig: null, memories: [], madeToday: [],
    items, outfit: (old && old.outfit) || {}, locks: {}, looks,
    season: (old && old.season) || "all", filters: { category: "all", status: "all", search: "" },
    tab: "town", closetTab: "items", rackCat: "top", seenIntro: true,
  };
  ensureFields(s);
  return s;
}

/* fill in anything a saved game from an older version is missing */
function ensureFields(s) {
  if (s.petals == null) s.petals = 0;
  if (s.introDone == null) s.introDone = false;
  if (!s.house) s.house = { level: 0, wall: "cream", floor: "wood", placed: [], inv: {}, walls: ["cream"], floors: ["wood"], bought: 0 };
  if (!s.spots) s.spots = {};
  if (!s.playerAt) s.playerAt = "station";
  if (!s.daily) s.daily = { tasks: [], done: [], talked: 0, treated: 0, complimented: 0, visited: [], placedToday: 0, lookSaved: false, outScore: 0, topVibe: null };
  if (!s.starterDone) s.starterDone = [];
  if (!s.boutique) s.boutique = { stock: [], sold: [] };
  if (!s.gifted) s.gifted = [];
  if (!s.critters) s.critters = {};
  if (!s.gotPack2 && s.items) {
    s.gotPack2 = true;
    if (!s.items.some(i => i.name === "Sailor collar top")) { s.items = packItems().concat(s.items); s._packToast = true; }
    const by = {}; s.items.forEach(i => { by[i.name] = i.id; });
    const L = (name, slots) => ({ id: uid("of"), name, preset: true, slots: Object.fromEntries(Object.entries(slots).map(([k, v]) => [k, by[v]]).filter(([, v]) => v)) });
    if (s.looks && !s.looks.some(l => l.name === "After school")) s.looks.push(
      L("After school", { top: "Sailor collar top", bottom: "Navy pleated mini", shoes: "Loafers & socks", headwear: "Bow clips" }),
      L("Harajuku sweet", { dress: "Strawberry frill dress", shoes: "Chunky platforms", accessory: "Knee socks", headwear: "Bow clips" }),
      L("Street cozy", { top: "Lilac oversized hoodie", bottom: "Wide-leg trousers", shoes: "Chunky platforms", headwear: "Bucket hat" }));
  }
  if (!s.pos || !s.posV2) { s.pos = { x: 1180, y: 1915 }; s.posV2 = true; }
  if (!s.weather) s.weather = "sun";
  if (!s.mail) s.mail = [];
  if (s.sound == null) s.sound = true;
  if (s.daily && !s.daily.requests) { s.daily.requests = {}; s.daily.favours = 0; s.daily.follower = null; s.daily.walked = []; }
  if (s.daily && !s.daily.sigs) { s.daily.sigs = s.visited && s.todaySig ? [s.todaySig] : []; s.daily.best = s.daily.outScore || 0; s.daily.patted = 0; s.daily.pats = []; s.daily.mascots = {}; }
  if (s.tab === "me") s.tab = "home";
  if (window.Villagers && s.npcs) {
    Villagers.ids.forEach(id => { if (!s.npcs.some(n => n.id === id)) { s.npcs.push(npcFromCast(id, Villagers.seeds[id])); if (s.rel && !s.rel[id]) s.rel[id] = freshRel(); } });
    s.npcs.forEach(n => { const c = Social.CAST[n.id]; if (c) { n.role = c.role; if (!n.tones) n.tones = { ...c.tones }; if (Villagers.ids.includes(n.id)) n.name = c.name; } });
  }
  if (window.Life) Life.ensure(s);
  if (window.Pets) Pets.ensure(s);
  if (window.Story) Story.ensure(s);
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      state = JSON.parse(raw);
      _seq = state._seq || 500;
      state.npcs.forEach(n => { if (!state.rel[n.id]) state.rel[n.id] = freshRel(); if (!state.rel[n.id].known.tones) state.rel[n.id].known.tones = []; });
      ensureFields(state);
      if (!state.daily.tasks.length) assignDaily();
      const L = window.I18N ? I18N.lang : "en";
      if ((state.lang || "en") !== L) relocalise();
      state.lang = L;
      return;
    }
    for (const k of OLD_KEYS) {
      const o = localStorage.getItem(k);
      if (o) { const old = JSON.parse(o); _seq = (old._seq || 200) + 50; state = defaultState(old); startDay(); save(); return; }
    }
  } catch (e) { console.warn("load failed", e); }
  state = defaultState(null);
  startDay();
  state.lang = window.I18N ? I18N.lang : "en";
  save();
}
function relocalise() {
  state.npcs.forEach(n => { const c = Social.CAST[n.id]; if (c) n.role = c.role; });
  Object.values(state.daily.requests || {}).forEach(r => {
    r.line = r.type === "vibe" ? pick(Social.REQUEST_LINES.vibe).replace(/\{v\}/g, Style.VIBES[r.want].label.toLowerCase())
      : pick(Social.REQUEST_LINES.drink).replace(/\{d\}/g, Social.DRINKS[r.want].label.toLowerCase());
  });
  Object.entries(state.impressions || {}).forEach(([id, imp]) => {
    const n = npcById(id); if (!n) return;
    const b = { love: "love", happy: "like", meh: "meh" }[imp.mood];
    imp.line = b ? pick(Social.contentFor(n).hello[b]) : (window.I18N && I18N.lang === "fr" ? "Euh… elles sont où, tes affaires ?! 🫣" : "Um… where are your clothes?! 🫣");
  });
}
function save() {
  state._seq = _seq;
  const pb = document.querySelector(".petals b"); if (pb) pb.textContent = state.petals;
  if (window.Sfx) Sfx.enabled = state.sound !== false;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  catch (e) { toast("Couldn't save — storage full? (big photos?)"); }
}

/* ---------- derived ---------- */
const itemById = id => state.items.find(i => i.id === id) || null;
const itemsMap = () => Object.fromEntries(state.items.map(i => [i.id, i]));
const npcById = id => state.npcs.find(n => n.id === id) || null;
const rel = id => state.rel[id] || (state.rel[id] = freshRel());
const isClean = i => i.status === "clean";
const matchesSeason = i => state.season === "all" || i.season === "all" || i.season === state.season;
const levelOf = aff => Social.levelOf(aff);
const capFor = ch => [39, 64, 89, 100][Math.min(ch, 3)];
const storyReady = id => { const r = rel(id); const c = Social.contentFor(npcById(id)); return r.ch < Math.min(3, c.story.length) && levelOf(r.aff) >= r.ch + 1; };
const outfitSig = o => SLOT_ORDER.map(s => o[s] || "").join("|");
const baristaId = () => (state.npcs.find(n => n.barista) || state.npcs[0] || {}).id;

/* ===================================================================
 * DAYS
 * =================================================================== */
function startDay() {
  state.day += 1;
  const month = [3, 6, 9, 0][Math.floor((state.day - 1) / 28) % 4];   // the in-game season decides the weather
  const wx = month <= 1 || month === 11 ? ["snow", "snow", "sun", "sun", "rain"]
    : month <= 4 ? ["petals", "petals", "sun", "sun", "rain"] : month <= 7 ? ["sun", "sun", "sun", "rain", "petals"] : ["sun", "rain", "rain", "sun", "petals"];
  state.weather = pick(wx);
  const vibeBias = { snow: ["cozy", "cozy", "chic"], rain: ["cozy", "chic", "edgy"], petals: ["cute", "cute", "boho"], sun: ["sporty", "boho", "glam", "cute"] }[state.weather];
  state.dayVibe = rng() < .6 ? pick(vibeBias) : pick(Style.VIBE_KEYS);
  const b = baristaId();
  const others = state.npcs.filter(n => n.id !== b).map(n => n.id);
  let present = others.filter(() => rng() < (others.length > 8 ? .6 : .72));
  while (present.length < Math.min(2, others.length)) {
    const extra = pick(others.filter(id => !present.includes(id))); if (!extra) break; present.push(extra);
  }
  state.present = (b ? [b] : []).concat(present.sort(() => rng() - .5));
  // everyone picks something to wear that suits them
  const map = itemsMap();
  const pool = state.looks.length ? state.looks : [];
  state.npcLooks = {};
  state.npcs.forEach(n => {
    let best = null, bestS = -99;
    pool.forEach(l => { const s = Style.tasteMatch(n.likes, l.slots, map) + rng() * .55; if (s > bestS) { bestS = s; best = l; } });
    state.npcLooks[n.id] = best ? { ...best.slots } : {};
  });
  // where everyone hangs out today
  state.spots = {};
  state.present.forEach(id => { state.spots[id] = id === b ? "cafe" : pick(["cafe", "plaza", "park", "stroll", "stroll", "lake", "east", "east"]); });
  const inCafe = state.present.filter(id => state.spots[id] === "cafe" && id !== b);
  inCafe.slice(3).forEach(id => { state.spots[id] = "stroll"; });
  ["plaza", "park"].forEach(sp => {                       // open-air spots hold 4 people max
    const at = state.present.filter(id => state.spots[id] === sp);
    at.slice(Town.SPOTS[sp].length).forEach(id => { state.spots[id] = "cafe"; });
  });
  assignDaily();
  state.npcDrinks = {}; state.impressions = {}; state.gains = {}; state.madeToday = [];
  state.npcs.forEach(n => { rel(n.id).t = {}; });
  state.visited = false;
  deliverMail();
  if (window.Pets) Pets.newDay();
  if (window.Routine) Routine.newDay();
}

function assignDaily() {
  const ids = Town.TASKS.map(t => t.id).sort(() => rng() - .5).slice(0, 3);
  const mk = Mascots.keys.slice().sort(() => rng() - .5).slice(0, 3);
  const hangs = Mascots.HANGS.slice().sort(() => rng() - .5);
  const mascots = {}; mk.forEach((k, i) => { mascots[k] = hangs[i]; });
  // one or two neighbours ask for a favour
  const requests = {};
  state.present.slice().sort(() => rng() - .5).slice(0, 2).forEach(id => {
    const n = npcById(id); if (!n) return;
    if (rng() < .55) {
      const liked = Object.entries(n.likes || {}).filter(([, v]) => v > .3).map(([k]) => k);
      const v = pick(liked.length ? liked : Style.VIBE_KEYS);
      requests[id] = { type: "vibe", want: v, done: false, line: pick(Social.REQUEST_LINES.vibe).replace(/\{v\}/g, Style.VIBES[v].label.toLowerCase()) };
    } else {
      const d = pick(Object.keys(Social.DRINKS));
      requests[id] = { type: "drink", want: d, done: false, line: pick(Social.REQUEST_LINES.drink).replace(/\{d\}/g, Social.DRINKS[d].label.toLowerCase()) };
    }
  });
  state.daily = { tasks: ids, done: [], talked: 0, treated: 0, complimented: 0, visited: [], placedToday: 0, lookSaved: false,
    outScore: 0, topVibe: null, sigs: [], best: 0, patted: 0, pats: [], mascots, requests, favours: 0, follower: null, walked: [] };
  if (window.Wardrobe) Wardrobe.restock();
  else { const idx = Town.BOUTIQUE.map((_, k) => k).sort(() => rng() - .5).slice(0, 6); state.boutique = { stock: idx, sold: [] }; }
}

function endDay() {
  const gains = Object.entries(state.gains).filter(([, g]) => g !== 0);
  const lines = gains.map(([id, g]) => {
    const n = npcById(id); if (!n) return "";
    return `<div class="recap-row">${bust(n, state.npcLooks[id], g > 0 ? "happy" : "meh")}
      <div><b>${esc(n.name)}</b><div class="muted">${Life.standLabel(id)}</div></div>
      <div class="recap-g ${g > 0 ? "up" : "down"}">${g > 0 ? "+" : ""}${g} ❤</div></div>`;
  }).join("");
  const mems = state.madeToday.length ? `<p class="recap-mem">📸 ${state.madeToday.length} new memor${state.madeToday.length > 1 ? "ies" : "y"} in your album</p>` : "";
  modal(`<div class="recap">
    <div class="moon">🌙</div>
    <h2>Sweet dreams, ${esc(state.player.name)}</h2><p class="muted">Day ${state.day} in Petalbrook is over</p>
    ${lines || `<p class="muted">A quiet day. Tomorrow, say hi to someone!</p>`}
    ${mems}
    <button class="btn primary big" data-act="next-day">☀️ Start day ${state.day + 1}</button>
  </div>`, { cls: "sheet-center" });
}
function nextDay() {
  state.prevSig = state.todaySig;
  startDay(); state.clock = 7 * 60; state.playerAt = "home"; state.pos = doorPos("home"); save(); closeModal();
  state.tab = "home"; render();
  toast(`☀️ Day ${state.day}: it's a ${Style.VIBES[state.dayVibe].label.toLowerCase()} kind of day`);
}

/* ===================================================================
 * RELATIONSHIPS
 * =================================================================== */
const celebrations = [];
function gain(id, n) {
  const r = rel(id);
  const before = r.aff, lvBefore = levelOf(before);
  r.aff = clampN(r.aff + n, -100, Math.max(capFor(r.ch), before));
  if (window.Life) Life.onGain(id, before, r.aff);
  const real = r.aff - before;
  state.gains[id] = (state.gains[id] || 0) + real;
  const lv = levelOf(r.aff);
  if (lv > lvBefore && before >= 0) {
    celebrations.push({ id, level: lv });
    if (window.Sfx) setTimeout(() => Sfx.play("levelup"), 300);
    state.petals += lv === 4 ? 100 : 40;
    if (lv === 2 && !state.gifted.includes(id)) {
      state.gifted.push(id);
      const g = Town.FURNI["g_" + id] ? "g_" + id : "gift";
      state.house.inv[g] = (state.house.inv[g] || 0) + 1;
    }
  }
  return { real, capped: n > 0 && real < n };
}
function addMemory(npcId, caption, scene, mood = "love") {
  const m = { id: uid("mem"), npcId, day: state.day, caption, scene, mood,
    look: { ...state.outfit }, npcLook: { ...(state.npcLooks[npcId] || {}) }, drink: state.npcDrinks[npcId] || null };
  state.memories.unshift(m); state.madeToday.push(m.id);
}
function toneDelta(npc, tone, scale = .6) {
  const lv = window.Life ? Life.toneValue(npc, tone) : null;
  const v = lv != null ? lv : ((npc.tones || {})[tone] ?? 2);
  return Math.round(v * (v < 0 ? scale * 1.6 : scale));
}

function computeImpressions() {
  const map = itemsMap();
  const sig = outfitSig(state.outfit);
  const sh = Style.vibeShares(Style.outfitVibes(state.outfit, map));
  const topVibe = sh.length ? sh[0][0] : null;
  const { score } = Style.outfitScore(state.outfit, map);
  const empty = !Object.keys(state.outfit).length;
  const vibeMatch = topVibe === state.dayVibe;
  const shown = state.daily.sigs.length;                 // outfits already shown today
  const factor = shown === 0 ? 1 : shown < 3 ? .5 : 0;
  const repeat = shown === 0 && state.prevSig && sig === state.prevSig && !empty;
  const res = {};
  state.present.forEach(id => {
    const n = npcById(id); if (!n) return;
    const c = Social.contentFor(n); const r = rel(id);
    let d, line, mood;
    if (empty) { d = shown ? 0 : -3; mood = "surprised"; line = window.I18N && I18N.lang === "fr" ? "Euh… elles sont où, tes affaires ?! 🫣" : "Um… where are your clothes?! 🫣"; }
    else {
      const m = Style.tasteMatch(n.likes, state.outfit, map);
      d = Math.round(m * 7 + (score - 50) / 20 + (vibeMatch ? 2 : 0) - (repeat ? 1 : 0));
      d = clampN(d, -2, 6);
      const raw = d; d = Math.round(d * factor);
      const bucket = raw >= 4 ? "love" : raw >= 1 ? "like" : "meh";
      mood = bucket === "love" ? "love" : bucket === "like" ? "happy" : "meh";
      line = pick(c.hello[bucket]);
      const fr = window.I18N && I18N.lang === "fr";
      if (repeat && rng() < .6) line = fr ? "Attends… t'avais pas déjà ça hier ? 😅" : "Wait… didn't you wear that yesterday? 😅";
      if (shown > 0 && rng() < .5) line = pick(fr ? ["Ooh, changement de tenue ! ", "Un nouveau look ?! ", "Attends, tu t'es changé·e ! "] : ["Ooh, outfit change! ", "A new look?! ", "Wait, you changed! "]) + line;
      // learn their taste
      if (topVibe && (n.likes[topVibe] || 0) > .3 && bucket !== "meh" && !r.known.vibes.includes(topVibe)) r.known.vibes.push(topVibe);
      if (topVibe && (n.likes[topVibe] || 0) < 0 && bucket === "meh" && !r.known.dislikes.includes(topVibe)) r.known.dislikes.push(topVibe);
    }
    if (r.aff < -30) { line = Life.coldHello(); mood = "meh"; d = Math.min(d, 1); }
    else if (window.Routine && Routine.off(id)) { line = Routine.offHello(); mood = "sad"; d = Math.min(d, 1); }
    if (d < 0 && r.aff >= 0) d = Math.max(d, -r.aff);          // a bad outfit alone never makes enemies
    if (!r.met) { r.met = true; }
    const g = gain(id, d);
    res[id] = { line, mood, d: g.real };
  });
  state.impressions = res;
  state.todaySig = sig;
  state.visited = true;
  state.daily.outScore = Math.max(state.daily.outScore, score);
  if (shown === 0 || topVibe === state.dayVibe) state.daily.topVibe = topVibe;
  const bonus = empty ? 0 : Math.max(0, Math.round((score - state.daily.best) / 5));
  state.daily.best = Math.max(state.daily.best, score);
  state.daily.sigs.push(sig);
  state.petals += bonus;
  return { res, vibeMatch, repeat, empty, bonus, change: shown > 0 };
}

/* ===================================================================
 * OUTFIT LOGIC
 * =================================================================== */
function equip(item) {
  if (!item) return;
  const slot = CATEGORIES[item.category].slot;
  if (state.outfit[slot] === item.id) { delete state.outfit[slot]; }
  else {
    state.outfit[slot] = item.id;
    if (slot === "dress") { delete state.outfit.top; delete state.outfit.bottom; }
    if (slot === "top" || slot === "bottom") delete state.outfit.dress;
    fx.equip = true;
  }
  save(); render();
}
function clearSlot(slot) { delete state.outfit[slot]; save(); render(); }
function undress() {
  const keep = {}; Object.keys(state.locks).forEach(s => { if (state.locks[s] && state.outfit[s]) keep[s] = state.outfit[s]; });
  state.outfit = keep; save(); render();
}
function shuffleOutfit() {
  const pool = cat => state.items.filter(i => i.category === cat && isClean(i) && matchesSeason(i));
  const map = itemsMap();
  let best = null, bestScore = -1;
  for (let attempt = 0; attempt < 14; attempt++) {
    const next = {};
    Object.keys(state.locks).forEach(s => { if (state.locks[s] && state.outfit[s]) next[s] = state.outfit[s]; });
    const useDress = !next.top && !next.bottom && !next.dress && pool("dress").length && rng() < .38;
    if (useDress) { const d = pick(pool("dress")); if (d) next.dress = d.id; }
    else if (!next.dress) {
      if (!next.top) { const t = pick(pool("top")); if (t) next.top = t.id; }
      if (!next.bottom) { const b = pick(pool("bottom")); if (b) next.bottom = b.id; }
    }
    if (!next.shoes) { const s = pick(pool("shoes")); if (s) next.shoes = s.id; }
    const cold = ["fall", "winter"].includes(state.season);
    if (!next.outerwear && rng() < (cold ? .8 : .35)) { const o = pick(pool("outerwear")); if (o) next.outerwear = o.id; }
    if (!next.accessory && rng() < .6) { const a = pick(pool("accessory")); if (a) next.accessory = a.id; }
    if (!next.headwear && rng() < .25) { const h = pick(pool("headwear")); if (h) next.headwear = h.id; }
    const sc = Style.outfitScore(next, map).score + rng() * 18;
    if (sc > bestScore) { bestScore = sc; best = next; }
  }
  state.outfit = best || {};
  fx.equip = true;
  save(); render();
  if (!Object.keys(state.outfit).length) toast("No clean clothes match — laundry time? 🧺");
}
function wearToday() {
  const ids = Object.values(state.outfit).filter(Boolean);
  if (!ids.length) return toast("Nothing on yet!");
  const today = new Date().toISOString().slice(0, 10);
  ids.forEach(id => { const it = itemById(id); if (it) { it.status = "dirty"; it.timesWorn = (it.timesWorn || 0) + 1; it.lastWorn = today; } });
  save(); render();
  toast(`Logged ${ids.length} piece${ids.length > 1 ? "s" : ""} as worn → laundry 🧺`);
}
function saveLook() {
  if (!Object.keys(state.outfit).length) return toast("Put something on first ✨");
  const map = itemsMap();
  const sh = Style.vibeShares(Style.outfitVibes(state.outfit, map));
  const sugg = sh.length ? `${Style.VIBES[sh[0][0]].label} look ${state.looks.filter(l => !l.preset).length + 1}` : "My look";
  modal(`<h2>💾 Save this look</h2>
    <div class="save-prev">${Avatar.renderAvatar(state.player, state.outfit, map, { flat: true, mood: "happy" })}</div>
    <label>Name it<input id="look-name" value="${esc(sugg)}" maxlength="40"/></label>
    <div class="modal-actions"><span></span><div>
      <button class="btn ghost" data-close>Cancel</button>
      <button class="btn primary" id="look-save">Save ✨</button></div></div>`);
  const inp = document.getElementById("look-name"); inp.focus(); inp.select();
  const done = () => {
    state.looks.unshift({ id: uid("of"), name: inp.value.trim() || "Untitled", slots: { ...state.outfit } });
    state.daily.lookSaved = true;
    save(); closeModal(); render(); toast("Saved to your Looks ✨");
  };
  document.getElementById("look-save").onclick = done;
  inp.onkeydown = e => { if (e.key === "Enter") done(); };
}
function loadLook(id) {
  const l = state.looks.find(o => o.id === id); if (!l) return;
  state.outfit = { ...l.slots }; state.tab = "studio"; fx.equip = true; save(); render();
}

/* ---------- items ---------- */
function addOrUpdateItem(data, id) {
  if (id) { const it = itemById(id); if (it) Object.assign(it, data); }
  else state.items.unshift({ id: uid("it"), status: "clean", favorite: false, timesWorn: 0, lastWorn: null, notes: "", ...data });
  save(); render();
}
function deleteItem(id) {
  state.items = state.items.filter(i => i.id !== id);
  for (const s of Object.keys(state.outfit)) if (state.outfit[s] === id) delete state.outfit[s];
  state.looks.forEach(o => { for (const s of Object.keys(o.slots)) if (o.slots[s] === id) delete o.slots[s]; });
  save(); render();
}
function washAll() {
  let n = 0; state.items.forEach(i => { if (!isClean(i)) { i.status = "clean"; n++; } });
  save(); render(); toast(n ? `Washed ${n} piece${n > 1 ? "s" : ""} ✨🫧` : "Everything's already clean!");
}

/* ===================================================================
 * RENDER
 * =================================================================== */
const app = () => document.getElementById("app");
const TABS = [["town", "Town", "🗺️"], ["friends", "Friends", "💞"], ["studio", "Dress up", "👗"], ["home", "Home", "🏠"], ["closet", "Closet", "👚"]];

function render() {
  if (window.World) World.destroy();
  if (window.OpenWorld) OpenWorld.destroy();
  clearInterval(fx.chatT);
  const root = app();
  const changed = fx.lastTab !== state.tab; fx.lastTab = state.tab;
  let arrival = null;
  if ((state.tab === "cafe" || state.tab === "town") && state.introDone && !state.daily.sigs.includes(outfitSig(state.outfit))) { arrival = computeImpressions(); save(); }
  checkTasks();
  const views = { town: townView, studio: studioView, cafe: cafeView, home: homeView, friends: friendsView, closet: closetView, world: worldView };
  root.innerHTML = `${header()}<main class="screen ${changed ? "enter" : ""} screen-${state.tab}">${(views[state.tab] || townView)()}</main>${nav()}`;
  if (state.tab === "world" && window.World) {
    const looks = { ...state.npcLooks, me: state.outfit };
    World.mount(document.getElementById("world-mount"),
      { models: [state.player, ...state.npcs], activeModelId: "me", looks, items: itemsMap() });
  }
  if (state.tab === "town") mountTown();
  if (fx.equip) { fx.equip = false; const f = document.querySelector(".stage-fig"); if (f) { f.classList.add("pop"); sparkleBurst(f); if (window.Sfx) Sfx.play("pop"); } }
  if (arrival) arrivalFx(arrival);
  wire();
  if (!state.introDone) { if (!document.querySelector(".vn")) runIntro(); return; }
  flushCelebrations();
}

function header() {
  const v = Style.VIBES[state.dayVibe];
  return `<header class="topbar">
    <div class="brand"><span class="logo">🌸</span><h1>Jade's Closet</h1></div>
    <div class="petals" title="Petals — Petalbrook's currency">🌸 <b>${state.petals}</b></div>
    <button class="daypill" data-act="calendar" title="Calendar">
      <span class="dp-wx">${WEATHER[state.weather].emoji}</span>
      <span class="dp-day">📅 ${window.Life ? Life.dateStr() : "Day " + state.day}</span><span class="dp-time js-clock">${clockStr()}</span><span class="dp-vibe" style="--vc:${v.color}">${v.emoji} ${v.label} day</span>
    </button>
  </header>`;
}
function nav() {
  const anyStory = state.npcs.some(n => storyReady(n.id));
  const active = state.tab === "world" ? "home" : state.tab === "cafe" ? "town" : state.tab;
  return `<nav class="bottomnav">${TABS.map(([id, l, e]) =>
    `<button class="navbtn ${active === id ? "on" : ""} ${id === "studio" ? "center" : ""}" data-tab="${id}">
      <span class="ne">${e}</span><span class="nl">${l}</span>
      ${id === "friends" && anyStory ? `<span class="dot"></span>` : ""}
      ${id === "closet" && state.items.some(i => !isClean(i)) ? `<span class="dot soft"></span>` : ""}
    </button>`).join("")}</nav>`;
}

/* ---------- little shared renderers ---------- */
function bust(person, look, mood, extra = {}) {
  return `<div class="bust">${Avatar.renderAvatar(person, look || {}, itemsMap(), { crop: "bust", mood, blink: false, ...extra })}</div>`;
}
function heartBar(id, compact) {
  const r = rel(id), lv = levelOf(r.aff), L = Social.LEVELS;
  if (r.aff < 0) return `<div class="hbar neg ${compact ? "compact" : ""}" title="${r.aff}/100"><div class="hfill" style="width:${Math.min(100, -r.aff)}%"></div></div>`;
  const lo = L[lv].min, hi = lv < L.length - 1 ? L[lv + 1].min : 100;
  const pct = lv === L.length - 1 ? 100 : Math.round(((r.aff - lo) / (hi - lo)) * 100);
  const capped = r.aff >= capFor(r.ch) && r.ch < 3;
  return `<div class="hbar ${compact ? "compact" : ""} ${capped ? "capped" : ""}" title="${r.aff}/100">
    <div class="hfill" style="width:${pct}%"></div></div>`;
}
function vibeChip(k, extra = "") {
  const v = Style.VIBES[k];
  return `<span class="vchip ${extra}" style="--vc:${v.color}">${v.emoji} ${v.label}</span>`;
}

/* ---------- DRESS UP ---------- */
function studioView() {
  const map = itemsMap();
  const sc = Style.outfitScore(state.outfit, map).score;
  const gr = Style.grade(sc);
  const sh = Style.vibeShares(Style.outfitVibes(state.outfit, map)).slice(0, 3);
  const empty = !Object.keys(state.outfit).length;
  const mood = empty ? "shy" : sc >= 90 ? "love" : sc >= 70 ? "happy" : sc >= 40 ? "neutral" : "meh";
  const svg = Avatar.renderAvatar(state.player, state.outfit, map, { flat: true, mood });
  const matchDay = sh.length && sh[0][0] === state.dayVibe;
  const ring = 2 * Math.PI * 26;

  const wearing = SLOT_ORDER.filter(s => state.outfit[s] && map[state.outfit[s]]).map(s => {
    const it = map[state.outfit[s]];
    return `<span class="wchip"><span class="wico" style="--c:${it.color}">${Avatar.renderItemIcon(it)}</span>
      <button class="wlock ${state.locks[s] ? "on" : ""}" data-act="lock" data-slot="${s}" title="Lock for Surprise me">${state.locks[s] ? "🔒" : "🔓"}</button>
      <span class="wname">${esc(it.name)}</span>
      <button class="wx" data-act="clearslot" data-slot="${s}" aria-label="Take off">✕</button></span>`;
  }).join("");

  const cat = state.rackCat;
  const rackItems = state.items.filter(i => i.category === cat)
    .sort((a, b) => (isClean(b) - isClean(a)) || (b.favorite - a.favorite) || a.name.localeCompare(b.name));
  const rack = rackItems.map(i => {
    const on = state.outfit[CATEGORIES[i.category].slot] === i.id;
    return `<button class="rtile ${on ? "on" : ""} ${isClean(i) ? "" : "dirty"}" data-act="equip" data-id="${i.id}" title="${esc(i.name)}">
      <span class="rimg" style="--c:${i.color}">${i.photo ? `<img src="${i.photo}" alt=""/>` : Avatar.renderItemIcon(i)}</span>
      <span class="rname">${esc(i.name)}</span>
      ${i.favorite ? `<span class="rfav">★</span>` : ""}${isClean(i) ? "" : `<span class="rwash">🧺</span>`}
      ${on ? `<span class="ron">✓</span>` : ""}
    </button>`;
  }).join("") + `<button class="rtile add" data-act="additem" data-cat="${cat}"><span class="rimg">＋</span><span class="rname">Add ${CATEGORIES[cat].label.toLowerCase().replace(/s$/, "")}</span></button>`;

  const preds = state.present.filter(id => npcById(id)).map(id => {
    const n = npcById(id), r = rel(id);
    let face = "❔";
    if (!n) return "";
    if (r.met && !empty) { const m = Style.tasteMatch(n.likes, state.outfit, map); face = m > .45 ? "😍" : m > .1 ? "🙂" : m > -.1 ? "😐" : "😬"; }
    else if (r.met) face = "🫣";
    return `<div class="pred" title="${esc(n.name)}">${bust(n, state.npcLooks[id], "neutral")}<span class="pface">${face}</span></div>`;
  }).join("");

  return `<section class="studio">
    <div class="stage-card">
      <div class="stage-bg"><div class="mirror"></div><div class="bulbs">${"<i></i>".repeat(9)}</div><div class="floor"></div></div>
      <div class="score" title="Style score">
        <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" class="sc-track"/>
          <circle cx="32" cy="32" r="26" class="sc-fill" stroke-dasharray="${ring}" stroke-dashoffset="${ring * (1 - sc / 100)}"/></svg>
        <div class="sc-num">${sc}</div>
      </div>
      <div class="grade"><span>${gr.emoji}</span> ${gr.label}</div>
      <div class="vibes">${sh.map(([k]) => vibeChip(k, k === state.dayVibe ? "match" : "")).join("") || `<span class="vchip ghost">no vibe yet</span>`}</div>
      <div class="stage-fig">${svg}</div>
      <div class="nameplate">${esc(state.player.name)}</div>
      ${matchDay ? `<div class="daymatch">✨ Matches today's vibe!</div>` : ""}
    </div>

    <div class="studio-side">
      <div class="actions">
        <button class="btn" data-act="shuffle">🎲 Surprise me</button>
        <button class="btn" data-act="savelook">💾 Save look</button>
        <button class="btn ghost icon" data-act="undress" title="Take everything off">🧽</button>
      </div>
      ${wearing ? `<div class="wearing">${wearing}</div>` : `<p class="hint">Pick pieces below to try them on 👇</p>`}

      <div class="rack-card">
        <div class="cats">${Object.entries(CATEGORIES).map(([k, c]) =>
          `<button class="cat ${cat === k ? "on" : ""}" data-act="rackcat" data-cat="${k}"><span>${c.icon}</span>${c.label}</button>`).join("")}</div>
        <div class="rack">${rack}</div>
        <div class="season-row">
          <span class="muted">Surprise me uses clean clothes for</span>
          <div class="seg">${SEASONS.map(s => `<button class="${state.season === s ? "on" : ""}" data-act="season" data-season="${s}" title="${s}">${SEASON_EMOJI[s]}</button>`).join("")}</div>
        </div>
      </div>

      <div class="go-card">
        <div class="go-preds">${preds}</div>
        ${(() => { const fresh = !state.daily.sigs.includes(outfitSig(state.outfit)); const first = !state.daily.sigs.length;
          return `<div class="go-text"><b>${first ? "Ready? Head out!" : fresh ? "New look! Show it off" : "Back to town"}</b><span class="muted">${first
            ? `${Style.VIBES[state.dayVibe].emoji} ${Style.VIBES[state.dayVibe].label} day · everyone will see your fit`
            : fresh ? "Fresh reactions + petals if it beats your best score today" : "They've already seen this outfit today"}</span></div>`; })()}
        <button class="btn primary big" data-tab="town">🚪 Out</button>
      </div>
    </div>
  </section>`;
}

/* ---------- CAFÉ ---------- */
function cafeView() {
  const map = itemsMap();
  const present = state.present.filter(id => state.spots[id] === "cafe" || id === state.daily.follower).map(npcById).filter(Boolean);
  const absent = [];
  const b = baristaId();
  const people = present.map(n => {
    const r = rel(n.id), t = r.t, imp = state.impressions[n.id];
    const mood = t.talk ? "happy" : imp ? imp.mood : "neutral";
    const bubble = !t.talk && imp ? `<div class="bubble">${esc(imp.line)}</div>` : "";
    const ready = storyReady(n.id) && !t.talk;
    return `<button class="person ${n.id === b ? "barista" : ""}" data-act="npc" data-id="${n.id}" style="--pc:${n.color}">
      ${bubble}
      ${ready ? `<span class="excl" title="Has something to tell you">!</span>` : ""}
      <div class="pfig">${Avatar.renderAvatar(n, state.npcLooks[n.id], map, { flat: true, mood, drink: state.npcDrinks[n.id] })}</div>
      <div class="ptag"><span class="pname">${n.emoji} ${esc(n.name)}</span>${heartBar(n.id, true)}
        <span class="pdone">${t.talk ? "💬" : ""}${t.treat ? "🎁" : ""}${t.comp ? "💖" : ""}${t.hang ? "🎉" : ""}</span></div>
      ${n.id === b ? `<div class="counter"></div>` : ""}
    </button>`;
  }).join("");
  const me = `<div class="person me">
      <div class="pfig">${Avatar.renderAvatar(state.player, state.outfit, map, { flat: true, mood: "happy" })}</div>
      <div class="ptag"><span class="pname">⭐ ${window.I18N && I18N.lang === "fr" ? "Toi" : "You"}</span></div></div>`;
  const barista = npcById(b);
  const vibeLine = barista ? `<b>${esc(barista.name)}:</b> “${esc(Social.DAY_VIBE_LINES[state.dayVibe])}”` : esc(Social.DAY_VIBE_LINES[state.dayVibe]);

  return `<section class="cafe">
    <div class="cafe-head">
      <div><h2>Café Lumière</h2><p class="muted small">${vibeLine}</p></div>
      <button class="btn ghost" data-act="leave" data-place="cafe">🚪 Outside</button>
    </div>
    <div class="cafe-scene">
      <div class="cafe-track">
        <div class="cafe-deco">
          <div class="cd-lights">${"<i></i>".repeat(14)}</div>
          <div class="cd-window"><span class="cd-sun"></span></div>
          <div class="cd-sign">café ♡</div>
          <div class="cd-menu"><b>MENU</b>${Object.values(Social.DRINKS).map(d => `<span>${d.emoji} ${d.label}</span>`).join("")}</div>
          <div class="cd-plant">🪴</div><div class="cd-plant r">🌿</div>
        </div>
        <div class="cafe-row">${me}${people}</div>
        <div class="cafe-floor"></div>
      </div>
    </div>
    <div class="shift-card"><span>🧑‍🍳</span><div class="grow"><b>${window.I18N && I18N.lang === "fr" ? "Faire un service avec Théo" : "Work a shift with Théo"}</b><small>${window.I18N && I18N.lang === "fr" ? `Cuisine niv. ${Life.skillLv("cooking")} · salaire + pourboires + XP` : `Cooking Lv ${Life.skillLv("cooking")} · wages + tips + XP`}</small></div><button class="btn primary sm" data-act="shift">${window.I18N && I18N.lang === "fr" ? "Go" : "Start"}</button></div>
    <p class="hint center">Tap someone to talk, treat them to a drink or pay them a compliment.</p>
    ${absent.length ? `<div class="away">${absent.map(n => `<span class="awaychip">${bust(n, state.npcLooks[n.id], "neutral")}<span><b>${esc(n.name)}</b> is ${esc(AWAY[n.id] || "busy today")}</span></span>`).join("")}</div>` : ""}
  </section>`;
}

function arrivalFx({ res, vibeMatch, repeat, empty, bonus, change }) {
  setTimeout(() => {
    Object.entries(res).forEach(([id, r], k) => {
      const el = document.querySelector(`.person[data-id="${id}"] .pfig, .tnpc[data-id="${id}"] .tfig`);
      if (el && r.d) setTimeout(() => floatText(el, (r.d > 0 ? "+" : "") + r.d + " ❤", r.d > 0 ? "up" : "down"), k * 220);
    });
    if (empty) toast("Everyone stares. Maybe… get dressed? 🫣");
    else if (vibeMatch) toast(`✨ You matched today's vibe! Style bonus +${bonus} 🌸`);
    else if (repeat) toast("Same outfit as yesterday… they noticed 👀");
    else if (change) toast(bonus ? `👗 New look! Better score → +${bonus} 🌸` : "👗 Outfit change! Everyone takes a second look");
    else if (bonus) toast(`👗 Style bonus: +${bonus} 🌸`);
  }, 350);
}

/* bottom sheet for one regular */
function openNpcSheet(id) {
  const n = npcById(id); if (!n) return;
  const rq = state.daily.requests[id];
  if (rq && !rq.done && rq.type === "vibe" && currentTopVibe() === rq.want) return completeRequest(id);
  if (window.Sfx) Sfx.play("blip");
  const r = rel(id), t = r.t, lv = levelOf(r.aff), L = Social.LEVELS;
  const ready = storyReady(id);
  const capped = r.aff >= capFor(r.ch) && r.ch < 3;
  const canHang = lv >= 2;
  const imp = state.impressions[id];
  modal(`<div class="npc-sheet" style="--pc:${n.color}">
    <div class="ns-head">
      ${bust(n, state.npcLooks[id], imp ? imp.mood : "happy")}
      <div class="ns-info">
        <div class="ns-name">${n.emoji} ${esc(n.name)} <span class="muted">· ${esc(n.role)}</span></div>
        <div class="ns-level">${Life.standLabel(id)} <span class="pchip">${Life.persLabel(id)}</span></div>
        ${heartBar(id)}
        ${capped ? `<div class="ns-note">🔒 ${esc(n.name)} has something to tell you — talk to grow closer</div>` : ""}
      </div>
    </div>
    ${favourCard(id)}
    <div class="ns-actions">
      <button class="act ${ready ? "story" : ""}" data-act="talk" data-id="${id}" ${t.talk ? "disabled" : ""}>
        <span class="ai">${ready ? "📖" : "💬"}</span><b>${ready ? "Their story" : "Talk"}</b><small>${t.talk ? "Talked today" : ready ? `Chapter ${r.ch + 1}` : "Small talk"}</small></button>
      <button class="act" data-act="treat" data-id="${id}" ${t.treat ? "disabled" : ""}>
        <span class="ai">🎁</span><b>Treat</b><small>${t.treat ? "Treated today" : `Drink · ${TREAT_COST} 🌸`}</small></button>
      <button class="act" data-act="compliment" data-id="${id}" ${t.comp ? "disabled" : ""}>
        <span class="ai">💖</span><b>Compliment</b><small>${t.comp ? "Done today" : "Their look"}</small></button>
      <button class="act" data-act="hangout" data-id="${id}" ${!canHang || t.hang ? "disabled" : ""}>
        <span class="ai">${canHang ? "🎉" : "🔒"}</span><b>Hang out</b><small>${!canHang ? "At Friend level" : t.hang ? "Done today" : "Go somewhere"}</small></button>
    </div>
    ${Life.sheetExtras(id)}
    ${r.aff >= 0 ? walkButton(id, lv) : ""}
    <button class="linkbtn" data-act="profile" data-id="${id}">See ${esc(n.name)}'s profile →</button>
  </div>`, { cls: "sheet" });
}

function openTreat(id) {
  const n = npcById(id);
  modal(`<h2>🎁 Treat ${esc(n.name)}</h2><p class="muted">What are they having? <b>${TREAT_COST} 🌸</b> each · you have ${state.petals} 🌸</p>
    <div class="drinks">${Object.entries(Social.DRINKS).map(([k, d]) =>
      `<button class="drink" data-act="give" data-id="${id}" data-drink="${k}"><span>${d.emoji}</span>${d.label}</button>`).join("")}</div>`, { cls: "sheet" });
}
const TREAT_COST = 6;
function giveDrink(id, drink) {
  const n = npcById(id), r = rel(id);
  if (state.petals < TREAT_COST) { closeModal(true); return toast(`You need ${TREAT_COST} 🌸 for a drink`); }
  state.petals -= TREAT_COST; state.daily.treated += 1;
  closeModal();
  const fav = n.drink === drink;
  r.t.treat = true; state.npcDrinks[id] = drink;
  const rq = state.daily.requests[id];
  if (rq && !rq.done && rq.type === "drink" && rq.want === drink) { save(); return completeRequest(id, true); }
  const g = gain(id, fav ? 6 : 2);
  if (fav) r.known.drink = true;
  save();
  const line = fav ? pick(["My FAVOURITE?! How did you know?! 🥹", "You remembered! Okay, I'm emotional.", "This is exactly what I wanted!"])
                   : pick(["Ooh, thank you! 💛", "Aw, that's sweet of you!", "For me? Thanks!"]);
  miniScene(id, fav ? "love" : "happy", line, g.real);
}
function doCompliment(id) {
  const n = npcById(id), r = rel(id), c = Social.contentFor(n);
  closeModal();
  r.t.comp = true; state.daily.complimented += 1; state.petals += 3;
  const g = gain(id, (n.tones.sweet ?? 2) < 0 ? 1 : 3);
  save();
  miniScene(id, (n.tones.sweet ?? 2) < 0 ? "happy" : "shy", pick(c.compliment), g.real, `You: “I love your look today.”`);
}
function doTalk(id) {
  const n = npcById(id), r = rel(id), c = Social.contentFor(n);
  closeModal();
  r.t.talk = true; state.daily.talked += 1; state.petals += 8; save();
  if (storyReady(id)) {
    const ch = c.story[r.ch];
    runScene({ npc: n, beats: ch.beats, scene: ch.scene, title: `${n.name} · ${ch.title}`, story: true,
      onDone: () => {
        r.ch += 1;
        gain(id, 4); state.petals += 30;
        addMemory(id, ch.memory, ch.scene);
        save();
        setTimeout(() => toast(`📸 New memory: ${ch.memory}`), 400);
      } });
  } else {
    const lv = levelOf(r.aff);
    const isOff = Routine.off(id);
    const greet = r.aff < -20 ? Life.coldGreet() : isOff ? Routine.offHello() : rng() < .5 ? Routine.opener() : pick(Social.GREET[lv]).replace(/\{name\}/g, n.name);
    const pool = c.small.concat(Social.SHARED_SMALL);
    let a = rng() < .65 ? Routine.topicBeat(n) : pick(pool); let b = pick(pool.filter(x => x !== a));
    if (isOff) { a = Routine.offBeat(); b = null; }
    else if (rng() < .45) b = Life.gossipBeat(n) || b;
    let beats = Life.decorateTalk(n, [{ m: r.aff < -20 ? "meh" : lv >= 3 ? "happy" : "neutral", s: greet }, a, b]);
    const asking = Life.wantsToAsk(id);
    if (asking) beats = beats.concat(Life.dateAsk(n));
    beats.push({ m: r.aff < -20 ? "meh" : "happy", s: r.aff < -20 ? (window.I18N && I18N.lang === "fr" ? "Bon. C'est tout ?" : "Right. Is that all?") : pick(Social.BYE) });
    runScene({ npc: n, beats: beats.filter(Boolean), scene: "window", title: n.name,
      onDone: () => { if (r._goDate) { const k = r._goDate; delete r._goDate; setTimeout(() => Life.goOnDate(n, k), 350); } } });
  }
}
function openHangout(id) {
  const n = npcById(id);
  modal(`<h2>🎉 Hang out with ${esc(n.name)}</h2><p class="muted">Where to?</p>
    <div class="drinks">${Object.entries(Social.HANGOUTS).map(([k, h]) =>
      `<button class="drink" data-act="hang" data-id="${id}" data-place="${k}"><span>${h.emoji}</span>${h.label}</button>`).join("")}</div>`, { cls: "sheet" });
}
function doHangout(id, place) {
  const n = npcById(id), r = rel(id), h = Social.HANGOUTS[place];
  closeModal();
  r.t.hang = true; save();
  runScene({ npc: n, beats: h.beats, scene: h.scene, title: `${h.emoji} ${h.label} with ${n.name}`, hangout: true,
    onDone: () => {
      gain(id, 3); state.petals += 15;
      if (!r.places.includes(place)) { r.places.push(place); addMemory(id, `${h.label} with ${n.name} ${h.emoji}`, h.scene); setTimeout(() => toast("📸 New memory saved!"), 400); }
      save();
    } });
}

/* a one-liner reaction popup (treat / compliment) */
function miniScene(id, mood, line, d, preface) {
  const n = npcById(id);
  modal(`<div class="mini-scene" style="--pc:${n.color}">
    <div class="ms-fig">${Avatar.renderAvatar(n, state.npcLooks[id], itemsMap(), { flat: true, mood, drink: state.npcDrinks[id] })}</div>
    <div class="ms-bubble">${preface ? `<div class="ms-you">${esc(preface)}</div>` : ""}<b>${esc(n.name)}</b>${esc(line)}</div>
    ${d ? `<div class="ms-gain ${d > 0 ? "up" : "down"}">${d > 0 ? "+" : ""}${d} ❤</div>` : `<div class="ms-gain muted">❤ maxed for now — try talking</div>`}
    <button class="btn primary" data-close>Aww 💛</button>
  </div>`, { cls: "sheet-center", onClose: () => render() });
  if (mood === "love") hearts(document.querySelector(".ms-fig"));
}

/* ===================================================================
 * SCENE PLAYER (visual-novel style)
 * =================================================================== */
function runScene({ npc, beats, scene, title, onDone, story, hangout, guide, look, items, fns }) {
  const c = guide ? { react: { good: ["Wonderful!"], ok: ["Ha, fair."], bad: ["Oh!"] } } : Social.contentFor(npc);
  const map = items || itemsMap();
  const npcLook = look || state.npcLooks[npc.id];
  const queue = beats.map(b => ({ ...b }));
  const ov = document.createElement("div");
  ov.className = `vn scene-${scene || "window"}`;
  ov.innerHTML = `
    <div class="vn-bg"><div class="vn-deco"></div></div>
    <div class="vn-top">
      <div class="vn-title">${esc(title || npc.name)}${story ? ` <span class="tagstory">story</span>` : ""}</div>
      ${guide && window.I18N ? `<button class="vn-lang" type="button">${I18N.lang === "fr" ? "🇬🇧 English" : "🇫🇷 Français"}</button>` : ""}
      <div class="vn-meter"><span class="vn-lv"></span><div class="vn-bar">${heartBar(npc.id)}</div></div>
    </div>
    <div class="vn-stage">
      <div class="vn-npc"></div>
      <div class="vn-me">${Avatar.renderAvatar(state.player, state.outfit, itemsMap(), { flat: true, mood: "happy" })}</div>
    </div>
    <div class="vn-box">
      <div class="vn-name"></div>
      <div class="vn-text"></div>
      <div class="vn-choices"></div>
      <div class="vn-next">tap ▸</div>
    </div>`;
  document.body.appendChild(ov);
  requestAnimationFrame(() => ov.classList.add("in"));
  const $ = s => ov.querySelector(s);
  let typing = null, full = "", waitingChoice = false, cur = null;

  const setNpc = mood => { $(".vn-npc").innerHTML = Avatar.renderAvatar(npc, npcLook, map, { flat: true, mood, drink: state.npcDrinks[npc.id] }); };
  const setMeter = () => {
    if (guide) { ov.querySelector(".vn-meter").style.display = "none"; return; }
    const r = rel(npc.id), lv = levelOf(r.aff);
    $(".vn-lv").textContent = Life.standLabel(npc.id);
    $(".vn-bar").innerHTML = heartBar(npc.id);
  };
  const say = (who, text, cls) => {
    const box = $(".vn-box");
    box.classList.toggle("narr", cls === "narr");
    box.classList.toggle("you", cls === "you");
    $(".vn-name").textContent = who;
    const segs = String(text).split(/(\*[^*]+\*)/).filter(Boolean).map(s => s.startsWith("*") ? { t: s.slice(1, -1), em: true } : { t: s, em: false });
    full = segs.map(s => s.em ? `<em>${esc(s.t)}</em>` : esc(s.t)).join("");
    const total = segs.reduce((a, s) => a + s.t.length, 0);
    let n = 0;
    clearInterval(typing);
    const draw = () => {
      let left = n;
      $(".vn-text").innerHTML = segs.map(s => { const part = s.t.slice(0, Math.max(0, left)); left -= s.t.length; return s.em ? `<em>${esc(part)}</em>` : esc(part); }).join("");
    };
    typing = setInterval(() => { n += 2; draw(); if (n >= total) { clearInterval(typing); typing = null; afterType(); } }, 22);
    draw();
  };
  const finishTyping = () => { if (typing) { clearInterval(typing); typing = null; $(".vn-text").innerHTML = full; afterType(); } };
  const afterType = () => {
    if (cur && cur.c && !cur._answered) {
      waitingChoice = true;
      $(".vn-next").style.visibility = "hidden";
      $(".vn-choices").innerHTML = cur.c.map((ch, k) => {
        const tn = Social.TONES[ch.tone] || { emoji: "💬" };
        const liked = !guide && (rel(npc.id).known.tones || []).includes(ch.tone);
        return `<button class="vn-choice ${liked ? "liked" : ""}" data-k="${k}" style="--d:${k * 60}ms"><span class="tone">${tn.emoji}</span>${esc(ch.t)}${liked ? `<span class="likes" title="${esc(npc.name)} loves this kind of answer">★</span>` : ""}</button>`;
      }).join("");
    } else { $(".vn-next").style.visibility = "visible"; }
  };
  const next = () => {
    $(".vn-choices").innerHTML = "";
    cur = queue.shift();
    if (!cur) return finish();
    if (cur.fn) {
      ov.classList.add("paused");
      const resume = () => { ov.classList.remove("paused"); ov.querySelector(".vn-me").innerHTML = Avatar.renderAvatar(state.player, state.outfit, itemsMap(), { flat: true, mood: "happy" }); next(); };
      return fns[cur.fn](resume);
    }
    cur = { ...cur, s: String(cur.s).replace(/\{me\}/g, state.player.name) };
    const narr = /^\*[^*]+\*$/.test(cur.s.trim());
    if (cur.who === "you") { say(state.player.name, cur.s, "you"); return; }
    setNpc(cur.m || "neutral");
    say(narr ? "" : npc.name, cur.s, narr ? "narr" : "");
  };
  const choose = k => {
    const ch = cur.c[k];
    cur._answered = true; waitingChoice = false;
    $(".vn-choices").innerHTML = "";
    let d = ch.d != null ? ch.d : toneDelta(npc, ch.tone) + (hangout ? 2 : 0);
    const q = d >= 3 ? "good" : d >= 1 ? "ok" : "bad";
    const reply = ch.r || (d <= -3 && !guide ? Life.hurtLine() : pick(c.react[q]));
    const rmood = ch.rm || (q === "good" ? (ch.tone === "funny" ? "laugh" : ch.tone === "flirty" ? "shy" : rng() < .5 ? "love" : "happy") : q === "ok" ? "happy" : d <= -3 ? "sad" : "meh");
    const g = guide ? { real: 0 } : gain(npc.id, d);
    if (!guide) { Life.onChoice(npc, ch, d); if (ch.after) ch.after(); }
    if (!guide && q === "good" && ch.tone) { const kt = rel(npc.id).known.tones || (rel(npc.id).known.tones = []); if (!kt.includes(ch.tone)) kt.push(ch.tone); }
    if (window.Sfx) Sfx.play(q === "bad" ? "sad" : "blip");
    save();
    queue.unshift({ m: rmood, s: reply, _gain: g.real, _capped: g.capped });
    queue.unshift({ who: "you", s: ch.t });
    next();
  };
  const origNext = next;
  const step = () => {
    if (typing) return finishTyping();
    if (waitingChoice || ov.classList.contains("paused")) return;
    origNext();
    if (cur && cur._gain) {
      floatText(ov.querySelector(".vn-npc"), (cur._gain > 0 ? "+" : "") + cur._gain + " ❤", cur._gain > 0 ? "up" : "down");
      if (cur._gain >= 6) hearts(ov.querySelector(".vn-npc"));
      setMeter();
    }
  };
  let finished = false;
  const finish = () => {
    if (finished) return; finished = true;
    clearInterval(typing);
    ov.classList.remove("in"); ov.classList.add("out");
    setTimeout(() => { ov.remove(); if (onDone) onDone(); save(); render(); }, 260);
  };
  ov.addEventListener("click", e => {
    if (finished) return;
    if (e.target.closest(".vn-lang")) { e.stopPropagation(); return I18N.set(I18N.lang === "fr" ? "en" : "fr"); }
    const b = e.target.closest(".vn-choice");
    if (b) { e.stopPropagation(); return choose(+b.dataset.k); }
    step();
  });
  setMeter();
  next();
}

/* ---------- FRIENDS ---------- */
function friendsView() {
  const L = Social.LEVELS;
  const besties = state.npcs.filter(n => levelOf(rel(n.id).aff) >= 4).length;
  const friends = state.npcs.filter(n => levelOf(rel(n.id).aff) >= 2).length;
  const cards = state.npcs.slice().sort((a, b) => rel(b.id).aff - rel(a.id).aff).map(n => {
    const r = rel(n.id), lv = levelOf(r.aff), ready = storyReady(n.id);
    const known = r.known.vibes.map(k => vibeChip(k)).join("");
    const unknownCount = Object.values(n.likes).filter(v => v > .3).length - r.known.vibes.length;
    return `<button class="fcard" data-act="profile" data-id="${n.id}" style="--pc:${n.color}">
      ${ready ? `<span class="excl">!</span>` : ""}
      ${bust(n, state.npcLooks[n.id], lv >= 3 ? "love" : lv >= 1 ? "happy" : "neutral")}
      <div class="fbody">
        <div class="fname">${n.emoji} ${esc(n.name)} <span class="muted">· ${esc(n.role)}</span></div>
        <div class="flevel">${Life.standLabel(n.id)}${!r.met ? ` <span class="muted">· not met yet</span>` : ""}</div>
        ${heartBar(n.id)}
        <div class="flikes"><span class="muted">Loves</span> ${known}${unknownCount > 0 ? `<span class="vchip ghost">${"?".repeat(Math.min(3, unknownCount))}</span>` : ""}
          <span class="muted">· drinks</span> ${r.known.drink ? Social.DRINKS[n.drink].emoji : "❔"}</div>
        <div class="fstory">${[0, 1, 2].map(k => `<i class="${r.ch > k ? "done" : ready && r.ch === k ? "ready" : ""}"></i>`).join("")}<span class="crown ${lv >= 4 ? "on" : ""}">👑</span></div>
      </div>
    </button>`;
  }).join("");
  const album = state.memories.length
    ? `<div class="album">${state.memories.map(polaroid).join("")}</div>`
    : `<p class="empty">📸 No memories yet. Finish someone's story chapter or hang out to fill your album.</p>`;
  return `<section class="friends">
    <div class="stats">
      <div class="stat"><b>${friends}</b><span>friends</span></div>
      <div class="stat"><b>${besties}</b><span>besties 👑</span></div>
      <div class="stat"><b>${state.memories.length}</b><span>memories</span></div>
      <div class="stat"><b>${state.day}</b><span>days</span></div>
    </div>
    <h2 class="sec">💞 Your people</h2>
    <div class="fgrid">${cards}<button class="fcard add" data-act="addnpc"><span class="plus">＋</span><div class="fbody"><div class="fname">New neighbour</div><div class="muted">Someone new moves into Petalbrook</div></div></button></div>
    <h2 class="sec">🌱 Little townsfolk</h2>
    <div class="critters">${Mascots.keys.map(k => { const m = Mascots.MASCOTS[k], n = state.critters[k] || 0;
      return `<div class="crcard" style="--pc:${m.color}">${Mascots.svg(k)}<b>${m.name}</b><small>${m.blurb}</small>
        <span class="cr-hearts">${[0, 1, 2].map(i => `<span class="${n > i ? "on" : ""}">♥</span>`).join("")}</span></div>`; }).join("")}</div>
    <h2 class="sec">📸 Memories</h2>
    ${album}
  </section>`;
}
function polaroid(m, small) {
  const n = npcById(m.npcId); const map = itemsMap();
  if (!n) return "";
  return `<div class="polaroid ${small ? "sm" : ""}" style="--rot:${((m.id.length * 7 + m.day * 13) % 9) - 4}deg">
    <div class="pphoto scene-${m.scene || "window"}">
      <div class="pp-me">${Avatar.renderAvatar(state.player, m.look, map, { flat: true, mood: "happy", blink: false })}</div>
      <div class="pp-them">${Avatar.renderAvatar(n, m.npcLook, map, { flat: true, mood: m.mood || "love", drink: m.drink, blink: false })}</div>
    </div>
    <div class="pcap">${esc(m.caption)}<span>Day ${m.day}</span></div>
  </div>`;
}
function openProfile(id) {
  const n = npcById(id); if (!n) return;
  const r = rel(id), lv = levelOf(r.aff), c = Social.contentFor(n), L = Social.LEVELS;
  const mems = state.memories.filter(m => m.npcId === id);
  const chapters = c.story.slice(0, 3).map((s, k) => {
    const done = r.ch > k, ready = r.ch === k && lv >= k + 1;
    return `<div class="chap ${done ? "done" : ready ? "ready" : "locked"}">
      <span>${done ? "✅" : ready ? "📖" : "🔒"}</span>
      <b>${done || ready ? esc(s.title) : "???"}</b>
      <small>${done ? "Done" : ready ? "Ready — talk to them!" : `Unlocks at ${STORY_GATE[k]}`}</small></div>`;
  }).join("");
  modal(`<div class="profile" style="--pc:${n.color}">
    <div class="pf-head">
      <div class="pf-fig">${Avatar.renderAvatar(n, state.npcLooks[id], itemsMap(), { flat: true, mood: lv >= 2 ? "happy" : "neutral" })}</div>
      <div class="pf-info">
        <h2>${n.emoji} ${esc(n.name)}</h2>
        <div class="muted">${esc(n.role)}</div>
        <div class="pf-level">${Life.standLabel(id)} · ${Life.persLabel(id)} <span class="muted">· ${r.aff}/100</span></div>
        ${heartBar(id)}
        <p class="pf-bio">${esc(c.bio || n.bio || "")}</p>
      </div>
    </div>
    <div class="pf-grid">
      <div><h3>Loves</h3>${r.known.vibes.map(k => vibeChip(k)).join("") || `<span class="muted">Wear different vibes to find out</span>`}</div>
      <div><h3>Not a fan of</h3>${r.known.dislikes.map(k => vibeChip(k, "dis")).join("") || `<span class="muted">???</span>`}</div>
      <div><h3>Favourite drink</h3>${r.known.drink ? `${Social.DRINKS[n.drink].emoji} ${Social.DRINKS[n.drink].label}` : `<span class="muted">Treat them to find out</span>`}</div>
      <div><h3>Loves talking</h3>${(r.known.tones || []).map(t => `<span class="vchip" style="--vc:#9b7bff">${Social.TONES[t].emoji} ${Social.TONES[t].label}</span>`).join("") || `<span class="muted">Chat to find out</span>`}</div>
    </div>
    <h3>Friendship perks</h3>
    <div class="perks">${[[2, "🌸", "Hang out, walk around town together, a gift for your home"], [3, "💞", "Letters with presents in your mailbox"], [4, "👑", "A present every single morning"]].map(([l, e, t]) =>
      `<div class="perk ${lv >= l ? "on" : ""}"><span>${lv >= l ? e : "🔒"}</span><b>${Social.LEVELS[l].name}</b><small>${t}</small></div>`).join("")}</div>
    <h3>Story</h3><div class="chaps">${chapters}
      <div class="chap ${lv >= 4 ? "done" : "locked"}"><span>👑</span><b>Besties</b><small>${lv >= 4 ? "Forever 💛" : "Reach 90 ❤"}</small></div></div>
    ${mems.length ? `<h3>Memories together</h3><div class="album mini">${mems.map(m => polaroid(m, true)).join("")}</div>` : ""}
    <div class="modal-actions"><button class="btn ghost" data-act="editnpc" data-id="${id}">✏️ Edit look</button><button class="btn primary" data-close>Close</button></div>
  </div>`, { cls: "wide" });
}

const homeName = (lvl = state.house.level) => window.I18N && I18N.lang === "fr"
  ? `${["La tente", "La cabane", "Le chalet", "La maison de rêve"][lvl]} de ${state.player.name}`
  : `${state.player.name}'s ${Town.HOUSE[lvl].name.toLowerCase()}`;
const plural = name => window.I18N && I18N.lang === "fr" ? name.split(" ").map(w => w + "s").join(" ") : name + "s";
function flushCelebrations() {
  if (!celebrations.length || document.querySelector(".modal-back, .vn")) return;
  const { id, level } = celebrations.shift();
  const n = npcById(id); if (!n) return flushCelebrations();
  const L = Social.LEVELS[level];
  const gift = level === 2 ? Town.FURNI[Town.FURNI["g_" + id] ? "g_" + id : "gift"] : null;
  const unlock = level === 2 ? `🎉 Hangouts unlocked! They gave you a gift for your home: <b>${gift.e} ${esc(gift.name)}</b>` :
    level === 4 ? "👑 Bestie crown earned. They'd do anything for you." :
    storyReady(id) ? "📖 A new story chapter is waiting." : "";
  modal(`<div class="levelup" style="--pc:${n.color}">
    <div class="lu-burst"></div>
    <div class="lu-fig">${Avatar.renderAvatar(n, state.npcLooks[id], itemsMap(), { flat: true, mood: "love" })}</div>
    <div class="lu-kicker">Level up!</div>
    <h2>You & ${esc(n.name)} are now<br><span>${L.emoji} ${plural(L.name)}</span></h2>
    ${unlock ? `<p>${unlock}</p>` : ""}<p class="lu-petals">+${level === 4 ? 100 : 40} 🌸</p>
    <button class="btn primary big" data-close>Yay! 💛</button>
  </div>`, { cls: "sheet-center", onClose: () => setTimeout(flushCelebrations, 200) });
  confetti();
}

/* ---------- CLOSET ---------- */
function closetView() {
  const sub = state.closetTab;
  const dirty = state.items.filter(i => !isClean(i)).length;
  const tabs = `<div class="subtabs">
    <button class="${sub === "items" ? "on" : ""}" data-act="closettab" data-sub="items">👚 Clothes <small>${state.items.length}</small></button>
    <button class="${sub === "looks" ? "on" : ""}" data-act="closettab" data-sub="looks">✨ Looks <small>${state.looks.length}</small></button>
    <button class="${sub === "laundry" ? "on" : ""}" data-act="closettab" data-sub="laundry">🧺 Laundry ${dirty ? `<small class="hot">${dirty}</small>` : ""}</button>
  </div>`;
  return `<section class="closet">${tabs}${sub === "looks" ? looksView() : sub === "laundry" ? laundryView() : itemsView()}</section>`;
}
function filteredItems() {
  const f = state.filters;
  let list = state.items.slice();
  if (f.category !== "all") list = list.filter(i => i.category === f.category);
  if (f.status !== "all") list = list.filter(i => f.status === "clean" ? isClean(i) : !isClean(i));
  if (f.search) { const q = f.search.toLowerCase(); list = list.filter(i => i.name.toLowerCase().includes(q)); }
  return list.sort((a, b) => (b.favorite - a.favorite) || a.name.localeCompare(b.name));
}
function itemsView() {
  const f = state.filters;
  const cards = filteredItems().map(itemCard).join("") || `<p class="empty">Nothing here. Tap <b>+ Add</b> to add a piece.</p>`;
  return `<div class="toolbar">
      <input id="search" class="search" placeholder="🔍 Search your closet…" value="${esc(f.search)}"/>
      <button class="btn primary" data-act="additem">＋ Add</button>
    </div>
    <div class="filters">
      ${["all", ...Object.keys(CATEGORIES)].map(c => `<button class="chip ${f.category === c ? "on" : ""}" data-act="fcat" data-cat="${c}">${c === "all" ? "All" : CATEGORIES[c].icon + " " + CATEGORIES[c].label}</button>`).join("")}
      <span class="sep"></span>
      ${["all", "clean", "dirty"].map(s => `<button class="chip ${f.status === s ? "on" : ""}" data-act="fstatus" data-status="${s}">${s === "dirty" ? "🧺 in wash" : s === "clean" ? "✨ clean" : "any"}</button>`).join("")}
    </div>
    <div class="grid">${cards}</div>`;
}
function itemCard(i) {
  const on = Object.values(state.outfit).includes(i.id);
  const vib = Style.vibeShares(Style.itemVibes(i))[0];
  return `<div class="card ${on ? "equipped" : ""} ${isClean(i) ? "" : "dirty"}" data-act="edit" data-id="${i.id}">
    <button class="fav ${i.favorite ? "on" : ""}" data-act="fav" data-id="${i.id}" aria-label="favourite">${i.favorite ? "★" : "☆"}</button>
    <div class="thumb" style="--c:${i.color}">${i.photo ? `<img src="${i.photo}" alt=""/>` : Avatar.renderItemIcon(i)}</div>
    <div class="cardbody">
      <div class="cardname">${esc(i.name)}</div>
      <div class="cardmeta">${vib ? Style.VIBES[vib[0]].emoji + " " : ""}${esc(i.subtype)}${i.season !== "all" ? " · " + SEASON_EMOJI[i.season] : ""}${i.timesWorn ? ` · worn ${i.timesWorn}×` : ""}</div>
    </div>
    <div class="cardfoot">
      <button class="mini ${on ? "on" : ""}" data-act="equip-card" data-id="${i.id}">${on ? "✓ wearing" : "try on"}</button>
      <button class="mini" data-act="setstatus" data-id="${i.id}" data-status="${isClean(i) ? "dirty" : "clean"}" title="${isClean(i) ? "Send to laundry" : "Mark clean"}">${isClean(i) ? "🧺" : "✨"}</button>
    </div>
    ${isClean(i) ? "" : `<span class="badge">in wash</span>`}
  </div>`;
}
function looksView() {
  if (!state.looks.length) return `<p class="empty">No saved looks yet. Build one in <b>Dress up</b> and hit 💾.</p>`;
  const map = itemsMap();
  return `<div class="ogrid">${state.looks.map(of => {
    const sc = Style.outfitScore(of.slots, map).score;
    const sh = Style.vibeShares(Style.outfitVibes(of.slots, map));
    return `<div class="ocard">
      <div class="opreview">${Avatar.renderAvatar(state.player, of.slots, map, { flat: true, mood: "happy", blink: false })}</div>
      <div class="obody">
        <div class="cardname">${esc(of.name)}</div>
        <div class="cardmeta">${sh.length ? Style.VIBES[sh[0][0]].emoji + " " + Style.VIBES[sh[0][0]].label : ""} · ${sc} pts</div>
        <div class="cardfoot">
          <button class="mini on" data-act="loadlook" data-id="${of.id}">Try on</button>
          <button class="mini" data-act="dellook" data-id="${of.id}" aria-label="delete">🗑</button>
        </div>
      </div>
    </div>`;
  }).join("")}</div>`;
}
function laundryView() {
  const dirty = state.items.filter(i => !isClean(i));
  return `<div class="laundry-hero">
      <div class="washer ${dirty.length ? "full" : ""}"><div class="drum">${dirty.length ? "🫧" : "✨"}</div></div>
      <div><b>${dirty.length} piece${dirty.length !== 1 ? "s" : ""} waiting</b>
        <p class="muted">Use <b>Log as worn</b> in Dress up to track what you really wore.</p>
        ${dirty.length ? `<button class="btn primary" data-act="washall">🫧 Wash everything</button>` : ""}
      </div>
    </div>
    ${dirty.length ? `<div class="grid">${dirty.map(itemCard).join("")}</div>` : `<p class="empty">Basket's empty — everything is fresh ✨</p>`}`;
}

function worldView() {
  return `<section class="world"><button class="btn ghost back" data-tab="home">← Back home</button><div id="world-mount"></div></section>`;
}

/* ===================================================================
 * MODALS
 * =================================================================== */
function openItemModal(id, presetCat) {
  const it = id ? itemById(id) : null;
  const cat0 = presetCat || "top";
  const data = it || { category: cat0, subtype: CATEGORIES[cat0].subtypes[0], color: SWATCHES[1], pattern: "solid", season: "all", name: "" };
  const subOpts = cat => CATEGORIES[cat].subtypes.map(s => `<option value="${s}" ${data.subtype === s ? "selected" : ""}>${s}</option>`).join("");
  modal(`
    <h2>${it ? "✏️ Edit piece" : "✨ New piece"}</h2>
    <div class="item-edit">
      <div class="preview-mini" id="f-preview"></div>
      <div class="ie-fields">
        <label>Name<input id="f-name" value="${esc(data.name)}" placeholder="e.g. Blue linen blouse" maxlength="40"/></label>
        <div class="row2">
          <label>Category<select id="f-cat">${Object.entries(CATEGORIES).map(([k, v]) => `<option value="${k}" ${data.category === k ? "selected" : ""}>${v.icon} ${v.label}</option>`).join("")}</select></label>
          <label>Type<select id="f-sub">${subOpts(data.category)}</select></label>
        </div>
      </div>
    </div>
    <label>Colour</label>
    <div class="swatches" id="f-swatches">
      ${SWATCHES.map(c => `<button type="button" class="sw ${data.color === c ? "on" : ""}" style="background:${c}" data-sw="${c}"></button>`).join("")}
      <input type="color" id="f-color" value="${data.color}" class="sw custom" title="Any colour"/>
    </div>
    <div class="row2">
      <label>Pattern<select id="f-pattern">${PATTERNS.map(p => `<option value="${p}" ${data.pattern === p ? "selected" : ""}>${p}</option>`).join("")}</select></label>
      <label>Season<select id="f-season">${SEASONS.map(s => `<option value="${s}" ${data.season === s ? "selected" : ""}>${SEASON_EMOJI[s]} ${s}</option>`).join("")}</select></label>
    </div>
    <label>Photo (optional)<input type="file" id="f-photo" accept="image/*"/></label>
    <div id="f-vibes" class="vibe-line"></div>
    <div class="modal-actions">
      ${it ? `<button class="btn danger" id="f-delete">Delete</button>` : "<span></span>"}
      <div><button class="btn ghost" data-close>Cancel</button>
        <button class="btn primary" id="f-save">${it ? "Save" : "Add to closet"}</button></div>
    </div>`);
  const $ = s => document.querySelector(".modal " + s);
  let chosen = data.color, photo = data.photo || null;
  const pv = () => ({ id: it ? it.id : "preview", name: $("#f-name").value, category: $("#f-cat").value,
    subtype: $("#f-sub").value, color: chosen, pattern: $("#f-pattern").value });
  const draw = () => {
    const p = pv();
    $("#f-preview").innerHTML = photo ? `<img src="${photo}" alt=""/>` : `<div class="thumb" style="--c:${chosen}">${Avatar.renderItemIcon(p)}</div>`;
    $("#f-vibes").innerHTML = Style.vibeShares(Style.itemVibes(p)).slice(0, 3).map(([k]) => vibeChip(k)).join("");
  };
  $("#f-cat").addEventListener("change", () => { $("#f-sub").innerHTML = subOpts($("#f-cat").value); draw(); });
  ["#f-sub", "#f-pattern"].forEach(s => $(s).addEventListener("change", draw));
  $("#f-name").addEventListener("input", draw);
  $("#f-swatches").addEventListener("click", e => {
    const b = e.target.closest("[data-sw]"); if (!b) return;
    chosen = b.dataset.sw; $("#f-color").value = chosen; markOne("[data-sw]", b); draw();
  });
  $("#f-color").addEventListener("input", e => { chosen = e.target.value; document.querySelectorAll("[data-sw]").forEach(s => s.classList.remove("on")); draw(); });
  $("#f-photo").addEventListener("change", e => {
    const file = e.target.files[0]; if (!file) return;
    shrinkImage(file, 420).then(url => { photo = url; draw(); });
  });
  if (it) $("#f-delete").addEventListener("click", () => {
    confirmBox(`Delete “${esc(it.name)}”?`, "It'll be removed from your looks too.", "Delete", () => deleteItem(it.id));
  });
  $("#f-save").addEventListener("click", () => {
    const name = $("#f-name").value.trim();
    if (!name) { $("#f-name").focus(); $("#f-name").classList.add("shake"); return; }
    addOrUpdateItem({ name, category: $("#f-cat").value, subtype: $("#f-sub").value, color: chosen,
      pattern: $("#f-pattern").value, season: $("#f-season").value, photo }, it ? it.id : null);
    closeModal();
    if (!it) toast("Added to your closet ✨");
  });
  draw();
}
function shrinkImage(file, max) {
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement("canvas"); cv.width = img.width * k; cv.height = img.height * k;
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        res(cv.toDataURL("image/jpeg", .82));
      };
      img.onerror = () => res(r.result);
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

/* character editor — for you (id "me") or a regular */
function openCharModal(id, hooks = {}) {
  const isMe = id === "me";
  const isNew = id === "new";
  const target = isMe ? state.player : isNew ? null : npcById(id);
  const base = target || customNpc({ skin: pick(SKINS), bodyType: rng() < .7 ? "fem" : "masc", hairStyle: pick(HAIR_STYLES.slice(0, 30)),
    hairColor: pick(HAIRS), eyes: pick(EYES), facialHair: "none", makeup: { lip: pick(LIP_COLORS), lashes: true } }, "");
  const draft = JSON.parse(JSON.stringify(base));
  draft.makeup = draft.makeup || {};
  const mk = draft.makeup;
  let tasteDirty = false;
  const sw = (val, sel, attr) => `<button type="button" class="sw ${sel ? "on" : ""}" style="background:${val === "none" ? "#fff" : val}" data-${attr}="${val}">${val === "none" ? '<span class="noh">∅</span>' : ""}</button>`;
  const likesOn = k => (draft.likes || {})[k] > .3;
  const tonesOn = k => (draft.tones || {})[k] >= 4;
  modal(`
    <h2>${isMe ? "💄 Your look" : isNew ? "☕ New regular" : `✏️ ${esc(base.name)}`}</h2>
    <div class="char-edit">
      <div class="ce-preview" id="m-preview"></div>
      <div class="ce-fields">
        <label>Name<input id="m-name" value="${esc(base.name)}" placeholder="Name" maxlength="20"/></label>
        ${!isMe ? `<label>What they do<input id="m-role" value="${esc(base.role || "")}" placeholder="e.g. Florist" maxlength="24"/></label>` : ""}
        <label>Body</label>
        <div class="chips">${BODY_TYPES.map(b => `<button type="button" class="chip ${draft.bodyType === b ? "on" : ""}" data-bt="${b}">${b === "fem" ? "femme" : "masc"}</button>`).join("")}</div>
        <label>Skin</label>
        <div class="swatches">${SKINS.map(c => sw(c, draft.skin === c, "skin")).join("")}</div>
      </div>
    </div>
    <label>Hair style <span class="muted">· ${HAIR_STYLES.length}</span></label>
    <div class="hairgroups">${(Avatar.HAIR_GROUPS || [["All", "Tous", HAIR_STYLES]]).map(([en, frn, keys]) => `<div class="hg"><small>${window.I18N && I18N.lang === "fr" ? frn : en}</small>
      <div class="chips">${keys.map(s => `<button type="button" class="chip ${draft.hairStyle === s ? "on" : ""}" data-hs="${s}">${Avatar.hairLabel ? Avatar.hairLabel(s, window.I18N && I18N.lang === "fr") : s}</button>`).join("")}</div></div>`).join("")}</div>
    <label>Hair colour</label>
    <div class="swatches">${HAIRS.map(c => sw(c, draft.hairColor === c, "hair")).join("")}</div>
    <div class="row2">
      <div><label>Dip-dye ends</label><div class="swatches">${HAIR_TIPS.map(c => sw(c, (draft.hairTip || "none") === c, "tip")).join("")}</div></div>
      <div><label>Front streak</label><div class="swatches">${HAIR_TIPS.map(c => sw(c, (draft.hairStreak || "none") === c, "streak")).join("")}</div></div>
    </div>
    <label>Eye shape</label>
    <div class="chips">${(Avatar.EYE_SHAPES || ["round"]).map(e => `<button type="button" class="chip ${(draft.eyeShape || "round") === e ? "on" : ""}" data-es="${e}">${{ round: "◕ round", doe: "🦌 doe", cat: "🐱 cat-eye", sleepy: "😌 sleepy" }[e]}</button>`).join("")}
      <button type="button" class="chip ${draft.freckles ? "on" : ""}" data-fx="freckles">freckles</button>
      <button type="button" class="chip ${draft.mole ? "on" : ""}" data-fx="mole">beauty mark</button></div>
    <div class="row2">
      <div><label>Eyes</label><div class="swatches">${EYES.map(c => sw(c, draft.eyes === c, "eyes")).join("")}</div></div>
      <div><label>Facial hair</label><div class="chips">${FACIAL_HAIR.map(f => `<button type="button" class="chip ${(draft.facialHair || "none") === f ? "on" : ""}" data-fh="${f}">${f}</button>`).join("")}</div></div>
    </div>
    <div class="makeup-box">
      <div class="makeup-title">💄 Makeup</div>
      <label>Lipstick</label>
      <div class="swatches">${LIP_COLORS.map(c => sw(c, mk.lip === c, "lip")).join("")}</div>
      <label>Eyeshadow</label>
      <div class="swatches">${SHADOW_COLORS.map(c => sw(c, (mk.shadow || "none") === c, "shadow")).join("")}</div>
      <div class="chips">
        <button type="button" class="chip ${mk.lashes !== false ? "on" : ""}" data-mk="lashes">lashes</button>
        <button type="button" class="chip ${mk.sparkle ? "on" : ""}" data-mk="sparkle">sparkle ✨</button>
        <button type="button" class="chip ${mk.brow ? "on" : ""}" data-mk="brow">bold brows</button>
        <button type="button" class="chip ${mk.blush ? "on" : ""}" data-mk="blush">extra blush</button>
      </div>
    </div>
    ${!isMe ? `<div class="taste-box">
      <div class="makeup-title">💭 Personality</div>
      <label>Style they love</label>
      <div class="chips">${Style.VIBE_KEYS.map(k => `<button type="button" class="chip ${likesOn(k) ? "on" : ""}" data-like="${k}">${Style.VIBES[k].emoji} ${Style.VIBES[k].label}</button>`).join("")}</div>
      <label>Favourite drink</label>
      <div class="chips">${Object.entries(Social.DRINKS).map(([k, d]) => `<button type="button" class="chip ${draft.drink === k ? "on" : ""}" data-drk="${k}">${d.emoji} ${d.label}</button>`).join("")}</div>
      <label>Talks they enjoy</label>
      <div class="chips">${Object.entries(Social.TONES).map(([k, t]) => `<button type="button" class="chip ${tonesOn(k) ? "on" : ""}" data-tone="${k}">${t.emoji} ${t.label}</button>`).join("")}</div>
    </div>` : ""}
    <div class="modal-actions">
      ${!isMe && !isNew ? `<button class="btn danger" id="m-delete">Remove</button>` : "<span></span>"}
      <div><button class="btn ghost" data-close>Cancel</button>
        <button class="btn primary" id="m-save">${isNew ? "Add to café" : "Save"}</button></div>
    </div>`, { cls: "wide" });
  const $ = s => document.querySelector(".modal " + s);
  const look = isMe ? state.outfit : (state.npcLooks[id] || {});
  const draw = () => { $("#m-preview").innerHTML = Avatar.renderAvatar(draft, look, itemsMap(), { flat: true, mood: "happy" }); };
  const bind = (sel, set) => document.querySelectorAll(".modal " + sel).forEach(b =>
    b.addEventListener("click", () => { set(b); markOne(sel, b); draw(); }));
  bind("[data-bt]", b => draft.bodyType = b.dataset.bt);
  bind("[data-skin]", b => draft.skin = b.dataset.skin);
  bind("[data-hs]", b => draft.hairStyle = b.dataset.hs);
  bind("[data-hair]", b => draft.hairColor = b.dataset.hair);
  bind("[data-tip]", b => draft.hairTip = b.dataset.tip === "none" ? null : b.dataset.tip);
  bind("[data-streak]", b => draft.hairStreak = b.dataset.streak === "none" ? null : b.dataset.streak);
  bind("[data-es]", b => draft.eyeShape = b.dataset.es);
  document.querySelectorAll(".modal [data-fx]").forEach(b => b.addEventListener("click", () => { const k = b.dataset.fx; draft[k] = !draft[k]; b.classList.toggle("on"); draw(); }));
  bind("[data-eyes]", b => draft.eyes = b.dataset.eyes);
  bind("[data-fh]", b => draft.facialHair = b.dataset.fh);
  bind("[data-lip]", b => mk.lip = b.dataset.lip);
  bind("[data-shadow]", b => mk.shadow = b.dataset.shadow === "none" ? null : b.dataset.shadow);
  bind("[data-drk]", b => draft.drink = b.dataset.drk);
  document.querySelectorAll(".modal [data-mk]").forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.mk;
    if (k === "lashes") mk.lashes = mk.lashes === false;
    else if (k === "blush") mk.blush = mk.blush ? null : "#ef9a9a";
    else mk[k] = !mk[k];
    b.classList.toggle("on"); draw();
  }));
  document.querySelectorAll(".modal [data-like]").forEach(b => b.addEventListener("click", () => { b.classList.toggle("on"); tasteDirty = true; }));
  document.querySelectorAll(".modal [data-tone]").forEach(b => b.addEventListener("click", () => { b.classList.toggle("on"); tasteDirty = true; }));
  if ($("#m-delete")) $("#m-delete").addEventListener("click", () => confirmBox(`Remove ${esc(base.name)}?`,
    "They'll leave the café, along with your friendship and memories together.", "Remove", () => {
      state.npcs = state.npcs.filter(x => x.id !== id); delete state.rel[id];
      state.present = state.present.filter(x => x !== id); state.memories = state.memories.filter(m => m.npcId !== id);
      save(); render();
    }));
  $("#m-save").addEventListener("click", () => {
    const name = $("#m-name").value.trim() || (isMe ? "Jade" : "New friend");
    if (!isMe) {
      draft.role = ($("#m-role").value || "").trim() || "Regular";
      if (tasteDirty || isNew) {
        const likes = {}; document.querySelectorAll(".modal [data-like].on").forEach(b => { likes[b.dataset.like] = 1; });
        Object.entries(base.likes || {}).forEach(([k, v]) => { if (v < 0 && !likes[k]) likes[k] = v; });
        draft.likes = likes;
        const tones = { sweet: 1, funny: 1, deep: 1, bold: 1, chill: 1 };
        document.querySelectorAll(".modal [data-tone].on").forEach(b => { tones[b.dataset.tone] = 6; });
        draft.tones = tones;
      }
    }
    if (isMe) Object.assign(state.player, draft, { name });
    else if (isNew) {
      const n = { ...draft, name, id: uid("npc"), custom: true };
      state.npcs.push(n); state.rel[n.id] = freshRel(); state.present.push(n.id);
      const best = state.looks[Math.floor(rng() * state.looks.length)]; state.npcLooks[n.id] = best ? { ...best.slots } : {};
      toast(`${name} just walked into the café ☕`);
    } else Object.assign(target, draft, { name });
    save();
    if (hooks.onSave) { closeModal(true); hooks.onSave(); } else { closeModal(); render(); }
  });
  if (hooks.onSave) _onClose = () => hooks.onSave();
  draw();
}
function markOne(sel, btn) { document.querySelectorAll(".modal " + sel).forEach(x => x.classList.remove("on")); btn.classList.add("on"); }

function showIntro() {
  modal(`<div class="intro">
    <div class="intro-figs">${state.npcs.slice(0, 5).map((n, k) => `<div style="--k:${k}">${bust(n, state.npcLooks[n.id], "happy")}</div>`).join("")}</div>
    ${window.I18N && I18N.lang === "fr" ? `<h2>La vie à Petalbrook 🌸</h2>
    <ol>
      <li><b>👗 S'habiller</b> — essaie des vêtements et regarde ton score de style. Colle à l'ambiance du jour !</li>
      <li><b>🗺️ Va au village</b> — glisse pour marcher. Tout le monde voit ta tenue. Un beau look rapporte des 🌸 pétales.</li>
      <li><b>💬 Parle, offre, complimente</b> — passe d'Inconnu·e à <b>Meilleur·e ami·e 👑</b> et débloque leurs histoires.</li>
      <li><b>💭 Rends service</b> aux habitant·es et lis tes lettres 📬.</li>
      <li><b>🏠 Décore et agrandis</b> ta maison avec des pétales. Tes ami·es t'offrent aussi des cadeaux.</li>
      <li><b>🛏️ Dors</b> pour commencer un nouveau jour : nouvelle météo, nouvelles tâches, nouvelles têtes.</li>
    </ol>` : `<h2>Life in Petalbrook 🌸</h2>
    <ol>
      <li><b>🪞 Dress up</b> — try on clothes and watch your style score. Match the day's vibe!</li>
      <li><b>🗺️ Head into town</b> — drag to walk. Everyone sees your outfit. Good looks earn 🌸 petals.</li>
      <li><b>💭 Do favours</b> for neighbours and read your letters 📬.</li>
      <li><b>💬 Talk, treat, compliment</b> — grow from Stranger to <b>Bestie 👑</b> and unlock their stories.</li>
      <li><b>🏠 Decorate & upgrade</b> your home with petals. Friends give you gifts too.</li>
      <li><b>🛏️ Sleep</b> to start a new day: new vibe, new tasks, new faces around town.</li>
    </ol>`}
    <button class="btn primary big" data-close>Let's go ✨</button>
  </div>`, { cls: "sheet-center" });
}
function confirmBox(title, text, okLabel, onOk) {
  modal(`<h2>${title}</h2><p class="muted">${text}</p>
    <div class="modal-actions"><span></span><div><button class="btn ghost" data-close>Cancel</button>
    <button class="btn danger" id="cb-ok">${okLabel}</button></div></div>`, { cls: "sheet-center" });
  document.getElementById("cb-ok").onclick = () => { closeModal(); onOk(); };
}

/* ---------- modal plumbing ---------- */
let _onClose = null;
function modal(inner, opts = {}) {
  closeModal(true);
  const wrap = document.createElement("div");
  wrap.className = "modal-back " + (opts.cls || "");
  const closable = !/nodismiss/.test(opts.cls || "");
  wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${/sheet|wide/.test(opts.cls || "") ? `<div class="m-handle"></div>` : ""}${closable ? `<button class="m-close" data-close aria-label="Close">✕</button>` : ""}${inner}</div>`;
  wrap.addEventListener("click", e => {
    if ((e.target === wrap && !wrap.classList.contains("nodismiss")) || e.target.closest("[data-close]")) return closeModal();
    const a = e.target.closest("[data-act]");
    if (a) act(a, e);
  });
  document.body.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add("in"));
  _onClose = opts.onClose || null;
}
function closeModal(silent) {
  document.querySelectorAll(".modal-back").forEach(m => m.remove());
  const cb = _onClose; _onClose = null;
  if (!silent && cb) cb();
  if (!silent) setTimeout(flushCelebrations, 120);
}

/* ---------- effects ---------- */
const _toasts = [];
function toast(msg) {
  if (!msg) return;
  _toasts.push(msg);
  if (_toasts.length === 1) showToast();
}
function showToast() {
  const msg = _toasts[0]; if (msg == null) return;
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg; t.classList.remove("show"); void t.offsetWidth; t.classList.add("show");
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => { _toasts.shift(); showToast(); }, 260); }, Math.min(4200, 1800 + msg.length * 28));
}
function floatText(el, text, kind) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const f = document.createElement("div");
  f.className = "floaty " + (kind || "");
  f.textContent = text;
  f.style.left = (r.left + r.width / 2) + "px"; f.style.top = (r.top + r.height * .25) + "px";
  document.body.appendChild(f); setTimeout(() => f.remove(), 1500);
}
function hearts(el) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 9; i++) {
    const h = document.createElement("div");
    h.className = "heart-fx"; h.textContent = pick(["💖", "💗", "💕", "✨"]);
    h.style.left = (r.left + r.width * (.25 + rng() * .5)) + "px"; h.style.top = (r.top + r.height * (.2 + rng() * .3)) + "px";
    h.style.setProperty("--dx", (rng() * 80 - 40) + "px"); h.style.animationDelay = (i * 70) + "ms";
    document.body.appendChild(h); setTimeout(() => h.remove(), 1800);
  }
}
function sparkleBurst(el) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 10; i++) {
    const s = document.createElement("div");
    s.className = "spark"; s.textContent = pick(["✦", "✧", "⋆", "✨"]);
    const a = (i / 10) * Math.PI * 2;
    s.style.left = (r.left + r.width / 2) + "px"; s.style.top = (r.top + r.height * .42) + "px";
    s.style.setProperty("--x", Math.cos(a) * (70 + rng() * 50) + "px"); s.style.setProperty("--y", Math.sin(a) * (90 + rng() * 60) + "px");
    document.body.appendChild(s); setTimeout(() => s.remove(), 900);
  }
}
function confetti() {
  const cols = ["#ff5fa2", "#9b7bff", "#ffd66b", "#4fd1b5", "#ffb38a", "#6ec6ff"];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = (rng() * 100) + "vw"; c.style.background = pick(cols);
    c.style.setProperty("--dx", (rng() * 160 - 80) + "px"); c.style.setProperty("--r", (rng() * 720 - 360) + "deg");
    c.style.animationDelay = (rng() * 400) + "ms"; c.style.width = (6 + rng() * 6) + "px";
    document.body.appendChild(c); setTimeout(() => c.remove(), 3200);
  }
}

/* ===================================================================
 * TOWN — the Petalbrook map
 * =================================================================== */
function mapSVG(opt = {}) {
  // viewBox 100 × 125 matches the 4:5 map, so y% of the map = y * 1.25 here
  const Y = y => (y * 1.25).toFixed(1);
  const P = Town.PLACES;
  const door = k => [P[k].x, Y(P[k].y + (P[k].kind === "spot" ? 0 : 7))];
  const pz = [50, Y(47)];
  const paths = ["hall", "boutique", "cafe", "home", "nest", "park", "station"].map(k => {
    const [x, y] = door(k);
    const mx = (pz[0] + x) / 2, my = (+pz[1] + +y) / 2;
    return `M${pz[0]},${pz[1]} Q${mx + (x < 50 ? 6 : -6)},${my} ${x},${y}`;
  }).join(" ");
  const tree = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">
      <ellipse cx="0" cy="6.5" rx="5" ry="1.6" fill="#3f8a4a" opacity=".25"/>
      <rect x="-1" y="1" width="2" height="5" rx="1" fill="#a0704a"/>
      <circle cx="0" cy="-1" r="5" fill="#5fb565"/><circle cx="-2" cy="-3" r="3.2" fill="#7fd07a"/><circle cx="1.5" cy="-3.8" r="1.6" fill="#a8e6a0"/></g>`;
  const flower = (x, y, c) => `<g transform="translate(${x},${y})"><circle r=".9" cx="-1" fill="${c}"/><circle r=".9" cx="1" fill="${c}"/><circle r=".9" cy="-1" fill="${c}"/><circle r=".9" cy="1" fill="${c}"/><circle r=".7" fill="#ffe27a"/></g>`;
  const trees = [[4, 8], [10, 4], [30, 6], [70, 5], [92, 6], [97, 16], [3, 30], [4, 50], [33, 58], [3, 72], [6, 98], [10, 106], [40, 110],
    [94, 104], [97, 80], [66, 98], [92, 92], [30, 88], [64, 64], [36, 40], [93, 52]].map(([x, y], i) => tree(x, y, .8 + (i % 3) * .15)).join("");
  const flowers = [[26, 50, "#ff8fbf"], [28, 52, "#fff"], [72, 50, "#ffd34f"], [74, 52, "#ff8fbf"], [12, 92, "#c9b4ff"], [44, 96, "#ff8fbf"],
    [60, 70, "#fff"], [88, 112, "#ffd34f"], [8, 62, "#ff8fbf"], [58, 32, "#c9b4ff"], [42, 30, "#ffd34f"], [85, 84, "#fff"]].map(f => flower(...f)).join("");
  return `<svg class="map-svg" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3ef9f"/><stop offset="1" stop-color="#9fdb86"/></linearGradient>
      <pattern id="tufts" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M2,6 l1,-2 1,2 M6,3 l1,-2 1,2" stroke="#86c96c" stroke-width=".5" fill="none"/></pattern>
      <radialGradient id="pondG"><stop offset="0" stop-color="#bff0ff"/><stop offset="1" stop-color="#7fd0f2"/></radialGradient>
    </defs>
    <rect width="100" height="125" fill="url(#grass)"/><rect width="100" height="125" fill="url(#tufts)"/>
    <path d="M104,52 C92,58 96,70 88,78 C84,84 86,88 82,90" fill="none" stroke="#7fd0f2" stroke-width="7" stroke-linecap="round"/>
    <path d="M104,52 C92,58 96,70 88,78 C84,84 86,88 82,90" fill="none" stroke="#bff0ff" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 5"/>
    <path d="${paths}" fill="none" stroke="#e8d3a6" stroke-width="6" stroke-linecap="round"/>
    <path d="${paths}" fill="none" stroke="#f7e8c8" stroke-width="4.4" stroke-linecap="round"/>
    <circle cx="${pz[0]}" cy="${pz[1]}" r="12" fill="#f1e2c6" stroke="#e3cfa5" stroke-width="1"/>
    <circle cx="${pz[0]}" cy="${pz[1]}" r="8" fill="none" stroke="#e8d6b2" stroke-width=".8" stroke-dasharray="2 1.5"/>
    <circle cx="${pz[0]}" cy="${pz[1]}" r="4.6" fill="#cfeefd" stroke="#9fc7da" stroke-width="1"/>
    <circle cx="${pz[0]}" cy="${pz[1]}" r="1.6" fill="#fff"/>
    <g class="spray"><circle cx="${pz[0] - 1.6}" cy="${+pz[1] - 2}" r=".6" fill="#fff"/><circle cx="${pz[0] + 1.8}" cy="${+pz[1] - 1.4}" r=".5" fill="#fff"/></g>
    <ellipse cx="82" cy="92" rx="10" ry="6.4" fill="url(#pondG)" stroke="#7fc3df" stroke-width=".8"/>
    <ellipse cx="79" cy="91" rx="2" ry=".9" fill="#7ed6a0"/><circle cx="85" cy="93" r=".9" fill="#ff8fbf"/>
    <rect x="62" y="85" width="8" height="1.6" rx=".6" fill="#c98a5a"/><rect x="62.5" y="86.6" width=".8" height="2" fill="#a0704a"/><rect x="68.7" y="86.6" width=".8" height="2" fill="#a0704a"/>
    <rect x="0" y="119" width="100" height="6" fill="#d8c7b0"/>
    <g stroke="#a58c70" stroke-width=".6">${Array.from({ length: 26 }, (_, i) => `<line x1="${i * 4}" y1="120.4" x2="${i * 4}" y2="124"/>`).join("")}</g>
    <line x1="0" y1="121" x2="100" y2="121" stroke="#8a7a6a" stroke-width=".5"/><line x1="0" y1="123.4" x2="100" y2="123.4" stroke="#8a7a6a" stroke-width=".5"/>
    <rect x="46" y="113.5" width="16" height="5" rx="1" fill="#f3e2c6" stroke="#d9c39c" stroke-width=".5"/>
    <g transform="translate(14,116)"><rect x="0" y="0" width="20" height="5.5" rx="2" fill="#ff8fbf" stroke="#c4527f" stroke-width=".5"/>
      <rect x="2" y="1.2" width="3" height="2" rx=".5" fill="#dff6ff"/><rect x="7" y="1.2" width="3" height="2" rx=".5" fill="#dff6ff"/><rect x="12" y="1.2" width="3" height="2" rx=".5" fill="#dff6ff"/>
      <circle cx="4" cy="6" r="1" fill="#5a3a4e"/><circle cx="16" cy="6" r="1" fill="#5a3a4e"/></g>
    ${flowers}${opt.trees === false ? "" : trees}
  </svg>`;
}

function buildingSVG(p, k) {
  const sh = Avatar.shade;
  const O = "#6b4a5a";
  const sign = `<circle cx="50" cy="30" r="9" fill="#fff" stroke="${O}" stroke-width="2"/><text x="50" y="34.5" font-size="12" text-anchor="middle">${p.emoji}</text>`;
  const roof = k === "hall"
    ? `<path d="M8,44 Q50,0 92,44 Z" fill="${p.roof}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>`
    : k === "cafe" ? `<path d="M6,44 L16,18 L84,18 L94,44 Z" fill="${p.roof}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M8,44 L92,44 L92,52 L8,52 Z" fill="#fff"/><g fill="#ff8fbf">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${8 + i * 14},44 h7 v8 q-3.5,4 -7,0 Z"/>`).join("")}</g>`
    : `<path d="M4,46 L50,10 L96,46 Z" fill="${p.roof}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const cols = k === "hall" ? `<g fill="#fff" stroke="${O}" stroke-width="1.5"><rect x="18" y="48" width="6" height="34"/><rect x="76" y="48" width="6" height="34"/></g>` : "";
  return `<svg viewBox="0 0 100 92" aria-hidden="true">
    <ellipse cx="50" cy="88" rx="44" ry="5" fill="#2b5a2b" opacity=".18"/>
    <rect x="10" y="40" width="80" height="46" rx="4" fill="${p.color}" stroke="${O}" stroke-width="2.5"/>
    <rect x="10" y="40" width="80" height="46" rx="4" fill="url(#gShadeFull)" opacity=".6"/>
    ${roof}${cols}
    <rect x="41" y="58" width="18" height="28" rx="9" fill="${sh(p.roof, -0.15)}" stroke="${O}" stroke-width="2"/>
    <circle cx="55" cy="73" r="1.4" fill="#ffe27a"/>
    <rect x="18" y="56" width="16" height="14" rx="3" fill="#dff6ff" stroke="${O}" stroke-width="2"/>
    <rect x="66" y="56" width="16" height="14" rx="3" fill="#dff6ff" stroke="${O}" stroke-width="2"/>
    <path d="M18,63 h16 M26,56 v14 M66,63 h16 M74,56 v14" stroke="${O}" stroke-width="1.2"/>
    <rect x="16" y="70" width="20" height="5" rx="2" fill="#ff8fbf" stroke="${O}" stroke-width="1.4"/>
    <rect x="64" y="70" width="20" height="5" rx="2" fill="#ff8fbf" stroke="${O}" stroke-width="1.4"/>
    ${sign}
  </svg>`;
}
function homeSVG(level) {
  const O = "#6b4a5a";
  if (level === 0) return `<svg viewBox="0 0 100 92" aria-hidden="true">
    <ellipse cx="50" cy="88" rx="40" ry="5" fill="#2b5a2b" opacity=".18"/>
    <path d="M10,86 L50,20 L90,86 Z" fill="#ffd3e6" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M30,86 L50,20 L44,86 Z M56,86 L50,20 L70,86 Z" fill="#ff8fbf" opacity=".8"/>
    <path d="M40,86 L50,52 L60,86 Z" fill="#6b4a5a"/><path d="M50,20 L50,12 L60,15 L50,18" fill="#ffd34f" stroke="${O}" stroke-width="1.5"/>
    <circle cx="80" cy="84" r="4" fill="#ff8fbf"/><circle cx="20" cy="84" r="4" fill="#ffd34f"/></svg>`;
  const c = [null, { wall: "#c98a5a", roof: "#8a5a3a" }, { wall: "#fff6ea", roof: "#ff7eb6" }, { wall: "#e8e0ff", roof: "#7b6cff" }][level];
  const tower = level === 3 ? `<rect x="70" y="18" width="20" height="40" fill="${c.wall}" stroke="${O}" stroke-width="2.5"/>
    <path d="M66,20 L80,2 L94,20 Z" fill="${c.roof}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="80" cy="32" r="4" fill="#ffe27a" stroke="${O}" stroke-width="1.5"/>` : "";
  const logs = level === 1 ? `<g stroke="#8a5a3a" stroke-width="1.4">${[48, 56, 64, 72, 80].map(y => `<line x1="12" y1="${y}" x2="88" y2="${y}"/>`).join("")}</g>` : "";
  const chimney = level >= 2 ? `<rect x="68" y="16" width="9" height="18" fill="#d98a6a" stroke="${O}" stroke-width="2"/>` : "";
  const flowers = level >= 2 ? `<g>${[16, 24, 76, 84].map(x => `<circle cx="${x}" cy="84" r="3.5" fill="${x < 50 ? "#ff8fbf" : "#ffd34f"}"/>`).join("")}</g>` : "";
  return `<svg viewBox="0 0 100 92" aria-hidden="true">
    <ellipse cx="50" cy="88" rx="44" ry="5" fill="#2b5a2b" opacity=".18"/>
    ${chimney}${tower}
    <rect x="10" y="${level === 3 ? 36 : 40}" width="80" height="${level === 3 ? 50 : 46}" rx="4" fill="${c.wall}" stroke="${O}" stroke-width="2.5"/>${logs}
    <path d="M2,${level === 3 ? 42 : 46} L50,${level === 3 ? 6 : 12} L98,${level === 3 ? 42 : 46} Z" fill="${c.roof}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="41" y="58" width="18" height="28" rx="9" fill="#ff8fbf" stroke="${O}" stroke-width="2"/>
    <path d="M47,66 c-2,-2 -2,-5 1,-5 c1.4,0 2,1 2,1 c0,0 .6,-1 2,-1 c3,0 3,3 1,5 l-3,3 Z" fill="#fff"/>
    <rect x="18" y="56" width="16" height="14" rx="3" fill="#fff3b8" stroke="${O}" stroke-width="2"/>
    <rect x="66" y="56" width="16" height="14" rx="3" fill="#fff3b8" stroke="${O}" stroke-width="2"/>
    ${flowers}
  </svg>`;
}
const placePos = k => { const p = Town.PLACES[k]; return { x: p.x, y: p.y + (p.kind === "spot" ? 3 : 7) }; };

const WEATHER = {
  sun:    { emoji: "☀️", label: "Sunny" },
  rain:   { emoji: "🌧️", label: "Rainy" },
  snow:   { emoji: "❄️", label: "Snowy" },
  petals: { emoji: "🌸", label: "Petal breeze" },
};
const WORLD = { w: TownMap.W, h: TownMap.H };
const doorPos = k => { const p = TownMap.PLACES[k]; return { x: p.door.x, y: p.door.y + (p.kind === "spot" ? 0 : 34) }; };
/* game clock: a full day-night cycle lasts 20 real minutes (1.2 game-minutes per second) */
const gameMin = () => ((state.clock == null ? 480 : state.clock) % 1440 + 1440) % 1440;
const timeOfDay = () => { const h = gameMin() / 60; return h >= 20 || h < 6 ? "night" : h >= 17.5 ? "dusk" : h < 8 ? "morning" : "day"; };
const clockStr = () => { const m = Math.floor(gameMin()); return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60 - m % 60 % 10).padStart(2, "0")}`; };
let _clockReal = Date.now(), _clockPhase = null;
setInterval(() => {
  if (typeof state === "undefined" || !state || !state.introDone) { _clockReal = Date.now(); return; }
  const now = Date.now(), dt = Math.min(30, (now - _clockReal) / 1000); _clockReal = now;
  if (document.hidden || document.querySelector(".vn, .mg, .jail")) return;        // time pauses during scenes & mini-games
  state.clock = (gameMin() + dt * 1.2) % 1440;
  document.querySelectorAll(".js-clock").forEach(e => { e.textContent = clockStr(); });
  const ph = timeOfDay();
  if (_clockPhase && ph !== _clockPhase) {
    const l = document.querySelector(".ow-light"); if (l) l.className = "ow-light " + ph;
    if (window.Wardrobe && (ph === "day" || ph === "dusk")) Wardrobe.drop();
    if (window.Routine) { Routine.apply(); if ((state.tab === "town" || state.tab === "cafe") && !document.querySelector(".modal-back")) setTimeout(render, 50); }
    const fr = window.I18N && I18N.lang === "fr";
    toast({ night: fr ? "🌙 La nuit tombe sur Petalbrook." : "🌙 Night falls over Petalbrook.", dusk: fr ? "🌇 Le soleil se couche." : "🌇 The sun is setting.", morning: fr ? "🌅 Un nouveau matin." : "🌅 A new morning.", day: fr ? "☀️ La journée commence." : "☀️ The day is in full swing." }[ph]);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  _clockPhase = ph;
}, 2000);
const currentTopVibe = () => { const sh = Style.vibeShares(Style.outfitVibes(state.outfit, itemsMap())); return sh.length ? sh[0][0] : null; };
const unread = () => state.mail.filter(m => !m.read).length;

function townView() {
  const left = state.daily.tasks.filter(id => !state.daily.done.includes(id)).length;
  const fav = Object.entries(state.daily.requests).filter(([id, r]) => !r.done && state.present.includes(id)).length;
  return `<section class="town-ow">
    <div id="ow-root" class="ow"></div>
    <div class="ow-hud">
      <div class="hud-l">
        <span class="hud-chip clockchip">${{ night: "🌙", dusk: "🌇", morning: "🌅", day: "☀️" }[timeOfDay()]} <span class="js-clock">${clockStr()}</span><i></i>${WEATHER[state.weather].emoji}</span>
        ${window.Story ? Story.hudChip() : ""}
      </div>
      <div class="hud-r">
        <button class="hud-btn" data-act="tasks" aria-label="Tasks">📋${left + fav ? `<b>${left + fav}</b>` : ""}</button>
        <button class="hud-btn" data-act="bag" aria-label="Bag">🎒</button>
        <button class="hud-btn" data-act="map" aria-label="Map">🗺️</button>
        <button class="hud-btn hot" data-tab="studio" aria-label="Change outfit">👗</button>
        <div class="hud-morewrap">
          <button class="hud-btn more" data-act="hudmore" aria-label="More">⋯${unread() ? `<b>${unread()}</b>` : ""}</button>
          <div class="hud-tray">
            <button class="hud-btn sm" data-act="zoom" aria-label="Zoom">🔍</button>
            <button class="hud-btn sm" data-act="mail" aria-label="Mail">📬${unread() ? `<b>${unread()}</b>` : ""}</button>
            <button class="hud-btn sm" data-act="quest" aria-label="Story">📜</button>
            ${state.pets && state.pets.length ? `<button class="hud-btn sm" data-act="pets" aria-label="Pets">🐾</button>` : ""}
            <button class="hud-btn sm ${document.querySelector(".music-btn.playing") ? "on" : ""}" data-act="music" aria-label="Music">🎵</button>
            <button class="hud-btn sm ${state.sound !== false ? "on" : ""}" data-act="sound" aria-label="Sound">${state.sound !== false ? "🔊" : "🔇"}</button>
          </div>
        </div>
      </div>
      ${state.day <= 2 ? `<div class="hud-hint">Drag anywhere to walk · tap a place to go there</div>` : ""}
    </div>
  </section>`;
}

function npcMark(id) {
  const t = rel(id).t, rq = state.daily.requests[id];
  if (storyReady(id) && !t.talk) return "❗ ";
  if (rq && !rq.done) return "💭 ";
  return "";
}
function mountTown() {
  const root = document.getElementById("ow-root"); if (!root || !window.OpenWorld) return;
  const map = itemsMap(), P = Town.PLACES, TP = TownMap.PLACES, lvl = state.house.level;
  const statics = [];
  const shopLook = {
    boutique: { color: "#ffd6e8", roof: "#ff5fa2", awning: "#ff8fbf", sign: P.boutique.label, emoji: "👗", winA: "👚", winB: "👠", door: "#ff8fbf" },
    cafe: { color: "#ffe9cf", roof: "#a8683e", awning: "#7ed6a0", sign: P.cafe.label, emoji: "☕", winA: "🥐", winB: "🍰", door: "#7a4a2b" },
    hall: { color: "#dff3ea", roof: "#3f9f7c", sign: P.hall.label, emoji: "🏛️", floors: 2, style: "hall", door: "#3f7f62" },
    nest: { color: "#e3ecff", roof: "#5b7cf0", awning: "#6c8cff", sign: P.nest.label, emoji: "🛋️", winA: "🛋️", winB: "🪴", floors: 1, door: "#5b7cf0" },
  };
  ["boutique", "cafe", "hall", "nest", "home"].forEach(k => {
    const d = TP[k].door, home = k === "home";
    const w = home ? 250 : 270, h = w * (home ? 270 / 248 : 284 / 256);
    const inCafe = state.present.filter(id => state.spots[id] === "cafe").length;
    const badge = k === "cafe" && inCafe ? `<span class="tbadge">${inCafe} inside</span>` : k === "hall" && canUpgrade() ? `<span class="tbadge hot">⬆︎ upgrade!</span>` : "";
    const label = home ? `${Town.HOUSE[lvl].emoji} ${esc(homeName(lvl))}` : `${P[k].emoji} ${P[k].label}`;
    statics.push({ id: "b-" + k, x: d.x, y: d.y + 8, w, h, cls: "bld", html: `${home ? TownMap.tentHome(lvl) : TownMap.shop(shopLook[k])}${home ? `<span class="blabel">${label}</span>` : ""}${badge}`,
      collider: { x: d.x - w * .45, y: d.y - h * .5, w: w * .9, h: h * .5 - 4 }, door: doorPos(k), reach: 58,
      prompt: home ? "🚪 Go inside" : `🚪 Enter ${P[k].label}`, onEnter: () => enterPlace(k) });
  });
  TownMap.HOUSES.forEach(hs => {
    const n = npcById(hs.owner); const fr = window.I18N && I18N.lang === "fr";
    const name = n ? (fr ? `Chez ${n.name}` : `${n.name}'s house`) : "";
    statics.push({ id: hs.id, x: hs.x, y: hs.y + 8, w: 240, h: 240 * 270 / 248, cls: "bld", html: TownMap.house({ ...hs, name: esc(name) }),
      collider: { x: hs.x - 110, y: hs.y - 130, w: 220, h: 126 }, reach: 60, door: { x: hs.x, y: hs.y + 40 },
      prompt: n ? `🔔 ${esc(n.name)}` : "🔔", onTap: () => knockDoor(hs.owner) });
  });
  TownMap.props().forEach(pr => statics.push({ ...pr, cls: pr.cls || "prop" }));
  Life.statics(TP).forEach(x => statics.push(x));
  if (window.Story) Story.statics().forEach(x => statics.push(x));
  statics.push({ id: "fountain", x: 730, y: 940, w: 200, h: 170, cls: "prop", html: TownMap.fountain() });
  const hd = doorPos("home");
  statics.push({ id: "mailbox", x: hd.x - 105, y: hd.y - 12, w: 46, h: 70, cls: "mailbox", html: mailboxSVG(unread() > 0), reach: 60,
    collider: { cx: hd.x - 105, cy: hd.y - 16, r: 9 }, prompt: `📬 Mailbox${unread() ? ` (${unread()})` : ""}`, onTap: openMail });
  statics.push({ id: "board", x: 730, y: 700, w: 86, h: 84, cls: "board", html: boardSVG(), reach: 64,
    collider: { x: 696, y: 684, w: 68, h: 12 }, prompt: "📋 Notice board", onTap: openTasks });
  const stn = TP.station.door;
  statics.push({ id: "station", x: stn.x, y: stn.y, w: 1, h: 1, cls: "ghost", html: "", reach: 90, prompt: "🚉 Station",
    onTap: () => { toast("🚉 The little train toots hello. Next stop: anywhere."); markVisit("station"); } });

  const actors = [];
  const roam = TownMap.ROAM.map(([x, y]) => ({ x, y }));
  state.present.forEach(id => {
    const sp = state.spots[id], n = npcById(id);
    if (!n || id === state.daily.follower) return;
    const atSpot = state.present.filter(x => state.spots[x] === sp);
    const i = atSpot.indexOf(id);
    const rp = Routine.posFor(id, i); if (!rp) return;
    const pos = rp.stroll ? pick(roam) : rp;
    const imp = state.impressions[id], t = rel(id).t;
    actors.push({ id, kind: "npc", x: pos.x, y: pos.y, color: n.color, name: npcMark(id) + (Routine.off(id) ? "🌧️ " : "") + esc(n.name),
      html: Avatar.renderAvatar(n, state.npcLooks[id], map, { flat: true, mood: t.talk ? "happy" : imp ? imp.mood : "neutral", drink: state.npcDrinks[id] }),
      wander: rp.stroll ? { points: roam } : { x: pos.x, y: pos.y, r: rp.r }, speed: rp.stroll ? 66 : rp.speed,
      prompt: `💬 ${esc(n.name)}`, onTap: () => openNpcSheet(id) });
  });
  actors.push({ id: "mayor", kind: "mayor", x: 1000, y: 458, color: Town.MAYOR.color, name: esc(Town.MAYOR.model.name),
    html: Avatar.renderAvatar(Town.MAYOR.model, Town.MAYOR.look, Town.MAYOR.items, { flat: true, mood: "happy" }),
    wander: { x: 1000, y: 458, r: 40 }, speed: 30, prompt: `💬 ${esc(Town.MAYOR.model.name)}`, onTap: openHall });
  Routine.actors().forEach(a => actors.push(a));
  const hangs = TownMap.MASCOT_HANGS;
  Object.keys(state.daily.mascots || {}).forEach((k, i) => {
    const [x, y] = hangs[(Mascots.keys.indexOf(k) * 2 + state.day) % hangs.length], m = Mascots.MASCOTS[k];
    actors.push({ id: "c-" + k, kind: "critter", cls: "critter-a", x, y, color: m.color, name: (state.daily.pats.includes(k) ? "💛 " : "") + m.name,
      html: Mascots.svg(k), wander: { x, y, r: 60 }, speed: k === "pebble" ? 6 : k === "chamomile" ? 10 : 26,
      prompt: `👋 ${m.name}`, onTap: () => openMascot(k) });
  });
  TownMap.CARS.forEach(c => actors.push({ id: c.id, kind: "car", cls: "car-a", x: Math.min(c.path[0][0], c.path[1][0]) + Math.random() * Math.abs(c.path[1][0] - c.path[0][0]), y: c.path[0][1], keepPos: true,
    html: TownMap.carSVG(c.color), wander: { path: c.path }, speed: c.speed, name: "" }));
  const fid = state.daily.follower, fn = fid && npcById(fid);
  fx.ow = OpenWorld.mount(root, {
    size: WORLD, groundHTML: TownMap.ground(state.weather), statics, colliders: TownMap.COLLIDERS, actors,
    player: { x: state.pos.x, y: state.pos.y, name: esc(state.player.name), html: Avatar.renderAvatar(state.player, state.outfit, map, { flat: true, mood: "happy" }) },
    zoom: state.zoom || 1, pet: window.Pets ? Pets.followerSpec() : null,
    onPet: () => { const t = Pets.petTap(); if (t && fx.ow) { const p = fx.ow.player(); fx.ow.pop(p.x + 50, p.y - 40, t, 1800); } if (window.Sfx) Sfx.play("squeak"); },
    follower: fn ? { id: fid, name: esc(fn.name), color: fn.color, prompt: `💬 ${esc(fn.name)}`,
      html: Avatar.renderAvatar(fn, state.npcLooks[fid], map, { flat: true, mood: "happy", drink: state.npcDrinks[fid] }) } : null,
    onActor: openNpcSheet,
    light: timeOfDay(), weather: state.weather,
    onMove: (x, y) => {
      state.pos = { x, y };
      if (window.Story) Story.onMove(x, y);
      ["plaza", "park"].forEach(k => { const c = TP[k].c; if (Math.hypot(x - c.x, y - c.y) < TP[k].r) markVisit(k); });
    },
  });
  startChatter();
}
function knockDoor(owner) {
  const n = npcById(owner); if (!n) return;
  if (window.Sfx) Sfx.play("door");
  const here = state.present.includes(owner);
  const fr = window.I18N && I18N.lang === "fr";
  const hs = TownMap.HOUSES.find(h => h.owner === owner);
  const say = t => fx.ow && hs ? fx.ow.pop(hs.x + 62, hs.y - 96, t, 3200) : toast(t);
  const parcel = state.errands && state.errands.list.find(e => e.type === "parcel" && e.to === owner && e.accepted && !e.done);
  if (parcel && Life.takeBag("p:" + owner)) {
    Life.event("noop", {}); parcel.done = false;
    say(fr ? "📦 Colis déposé sur le paillasson !" : "📦 Parcel left on the doormat!");
    setTimeout(() => { const e = parcel; e.done = true; state.petals += e.reward; if (e.from) gain(e.from, 6); gain(owner, 2); save(); toast(fr ? `✅ Course terminée ! +${e.reward} 🌸` : `✅ Errand done! +${e.reward} 🌸`); }, 600);
    return;
  }
  const where = Routine.where(owner);
  if (here && state.spots[owner] === "home" && rel(owner).aff >= -30) { say(fr ? "🔔 « J'arrive ! »" : "🔔 “Coming!”"); return setTimeout(() => openNpcSheet(owner), 700); }
  if (rel(owner).aff < -30 && (!here || state.spots[owner] === "home")) return say(fr ? `😤 ${n.name} te voit… et tire les rideaux.` : `😤 ${n.name} sees it's you… and shuts the curtains.`);
  say(here ? (fr ? `🔔 Personne… ${n.name} est ${where}.` : `🔔 No one's home… ${n.name} is ${where}.`)
    : (fr ? `🔔 « Pas aujourd'hui, je suis occupé·e ! »` : `🔔 “Not today, I'm busy!”`));
}
function markVisit(k) {
  if (state.daily.visited.includes(k)) return;
  state.daily.visited.push(k); checkTasks(); save();
}
/* neighbours greet you and chat with each other */
function startChatter() {
  clearInterval(fx.chatT);
  const greeted = new Set();
  let n = 0;
  fx.chatT = setInterval(() => {
    const w = OpenWorld.current; if (!w || document.querySelector(".modal-back, .vn")) return;
    const me = w.player(), acts = w.actors().filter(a => a.kind === "npc");
    acts.forEach(a => {
      if (greeted.has(a.id) || Math.hypot(a.x - me.x, a.y - me.y) > 120) return;
      greeted.add(a.id);
      const rq = state.daily.requests[a.id], imp = state.impressions[a.id];
      w.bubble(a.id, rq && !rq.done ? rq.line : imp && !rel(a.id).t.talk ? imp.line : pick(Social.OUTDOOR_HI), 3400);
    });
    if (++n % 3) return;
    const pairs = [];
    acts.forEach((a, i) => acts.slice(i + 1).forEach(b => { if (Math.hypot(a.x - b.x, a.y - b.y) < 190) pairs.push([a, b]); }));
    const pr = pick(pairs); if (!pr) return;
    const [l1, l2] = pick(Social.CHATTER);
    w.bubble(pr[0].id, l1, 2600);
    setTimeout(() => { if (OpenWorld.current === w) w.bubble(pr[1].id, l2, 2600); }, 2300);
  }, 2000);
}

function treeSVG(i) {
  const c = i % 4 === 3 ? ["#f7a8c8", "#ffc6dd", "#ffe3ef"] : ["#5fb565", "#7fd07a", "#a8e6a0"];
  return `<svg viewBox="-7 -10 14 17.5" aria-hidden="true"><ellipse cx="0" cy="6.6" rx="5.2" ry="1.4" fill="#2b5a2b" opacity=".22"/>
    <rect x="-1" y="0" width="2" height="6.4" rx="1" fill="#a0704a"/>
    <circle cx="0" cy="-2.4" r="5.4" fill="${c[0]}"/><circle cx="-2" cy="-4.2" r="3.4" fill="${c[1]}"/><circle cx="1.6" cy="-5.2" r="1.7" fill="${c[2]}"/>
    <g class="snowcap"><path d="M-4.6,-5 q4.6,-5.2 9.2,0 q-2.2,-1 -4.6,0 q-2.4,-1 -4.6,0 Z" fill="#fff"/></g></svg>`;
}
function lampSVG() {
  return `<svg viewBox="0 0 30 96" aria-hidden="true"><ellipse cx="15" cy="93" rx="9" ry="3" fill="#2b5a2b" opacity=".2"/>
    <rect x="13" y="22" width="4" height="70" rx="2" fill="#5a4a6a"/><rect x="9" y="86" width="12" height="6" rx="2" fill="#5a4a6a"/>
    <path d="M6,24 L24,24 L20,8 L10,8 Z" fill="#fff6c8" stroke="#5a4a6a" stroke-width="2"/><path d="M8,8 L22,8 L15,1 Z" fill="#5a4a6a"/>
    <circle class="glow" cx="15" cy="16" r="26" fill="url(#lampGlow)"/>
    <defs><radialGradient id="lampGlow"><stop offset="0" stop-color="#fff2a8" stop-opacity=".9"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient></defs></svg>`;
}
function mailboxSVG(flag) {
  return `<svg viewBox="0 0 46 70" aria-hidden="true"><ellipse cx="23" cy="67" rx="12" ry="3" fill="#2b5a2b" opacity=".2"/>
    <rect x="20" y="30" width="6" height="36" fill="#a0704a"/>
    <path d="M6,34 L6,18 C6,8 40,8 40,18 L40,34 Z" fill="#ff8fbf" stroke="#6b4a5a" stroke-width="2.4"/>
    <rect x="13" y="22" width="20" height="4" rx="2" fill="#6b4a5a"/>
    <g class="${flag ? "flag up" : "flag"}"><rect x="38" y="${flag ? 6 : 18}" width="3" height="${flag ? 18 : 14}" fill="#6b4a5a"/><rect x="38" y="${flag ? 6 : 18}" width="9" height="6" fill="#ff4f6b"/></g></svg>`;
}
function boardSVG() {
  return `<svg viewBox="0 0 86 84" aria-hidden="true"><ellipse cx="43" cy="81" rx="30" ry="3" fill="#2b5a2b" opacity=".2"/>
    <rect x="14" y="40" width="5" height="42" fill="#8a5a3a"/><rect x="67" y="40" width="5" height="42" fill="#8a5a3a"/>
    <rect x="4" y="6" width="78" height="46" rx="6" fill="#d9a46a" stroke="#6b4a5a" stroke-width="2.4"/>
    <rect x="12" y="12" width="26" height="18" fill="#fffdf5" transform="rotate(-4 25 21)"/><rect x="44" y="14" width="30" height="22" fill="#ffe3ef" transform="rotate(3 59 25)"/>
    <rect x="18" y="32" width="22" height="14" fill="#e6f7ff" transform="rotate(2 29 39)"/><circle cx="25" cy="13" r="2" fill="#ff4f6b"/><circle cx="59" cy="15" r="2" fill="#7b6cff"/></svg>`;
}

function enterPlace(k) {
  if (window.Sfx) Sfx.play("door");
  state.playerAt = k; state.pos = doorPos(k);
  if (!state.daily.visited.includes(k)) state.daily.visited.push(k);
  const f = state.daily.follower && npcById(state.daily.follower);
  if (f && Social.FOLLOW_LINES[k]) setTimeout(() => toast(`${f.name}: “${pick(Social.FOLLOW_LINES[k])}”`), 700);
  save();
  if (k === "cafe") { state.tab = "cafe"; return render(); }
  if (k === "home") { state.tab = "home"; return render(); }
  if (k === "boutique") return openBoutique();
  if (k === "nest") return openNest();
  if (k === "hall") return openHall();
}
function leavePlace(k) {
  if (window.Sfx) Sfx.play("door");
  state.pos = doorPos(k); state.playerAt = k; state.tab = "town"; save(); render();
}
// buttons elsewhere that say "go to X": jump straight there
function goTo(k) {
  if (Town.PLACES[k] && Town.PLACES[k].kind === "spot") { state.pos = doorPos(k); state.tab = "town"; save(); return render(); }
  enterPlace(k);
}

function openTasks() {
  modal(`<div class="tasks-sheet">
    <div class="notice">
      <div class="notice-pin">📌</div>
      <div class="notice-head">${bust(Town.MAYOR.model, Town.MAYOR.look, "happy")}<div><b>Petalbrook News</b><span class="muted">Day ${state.day} · ${WEATHER[state.weather].emoji} ${WEATHER[state.weather].label}</span></div></div>
      <p>${esc(Social.DAY_VIBE_LINES[state.dayVibe])} <b>${Style.VIBES[state.dayVibe].emoji} ${Style.VIBES[state.dayVibe].label}</b> outfits earn bonus love today.</p>
    </div>
    ${favoursList()}
    ${Life.errandsHTML(false)}
    ${tasksCard()}
    <button class="btn ghost" data-close>Close</button>
  </div>`, { cls: "sheet" });
  Life.wireErrands(document.querySelector(".modal"));
}
function tasksCard() {
  const v = Style.VIBES[state.dayVibe];
  const daily = state.daily.tasks.map(id => Town.TASKS.find(t => t.id === id)).filter(Boolean).map(t => {
    const done = state.daily.done.includes(t.id);
    return `<li class="${done ? "done" : ""}"><span class="tick">${done ? "✓" : ""}</span>${esc(t.text(v))}<b>+${t.reward} 🌸</b></li>`;
  }).join("");
  const starters = Town.STARTER.filter(t => !state.starterDone.includes(t.id)).slice(0, 2).map(t =>
    `<li><span class="tick star">★</span>${esc(t.text)}<b>+${t.reward} 🌸</b></li>`).join("");
  return `<div class="tasks"><h3>📋 Today's town tasks</h3><ul>${daily}</ul>${starters ? `<h3>🌱 Settling in</h3><ul>${starters}</ul>` : ""}</div>`;
}
function favoursList() {
  const rows = Object.entries(state.daily.requests).filter(([id]) => npcById(id)).map(([id, r]) => {
    const n = npcById(id);
    const where = state.present.includes(id) ? Routine.where(id) : (window.I18N && I18N.lang === "fr" ? "absent·e aujourd'hui" : "not around today");
    return `<li class="${r.done ? "done" : ""}">${bust(n, state.npcLooks[id], r.done ? "love" : "neutral")}<div><b>${esc(n.name)}</b> <small class="muted">${where}</small><div class="fq">“${esc(r.line)}”</div></div><b>${r.done ? "✓" : "+8 ❤ +20 🌸"}</b></li>`;
  }).join("");
  return rows ? `<div class="tasks favours"><h3>💭 Favours</h3><ul>${rows}</ul></div>` : "";
}
function favourCard(id) {
  const r = state.daily.requests[id]; if (!r) return "";
  if (r.done) return `<div class="favour done">💖 Favour done today. They won't forget it.</div>`;
  const how = r.type === "vibe"
    ? (currentTopVibe() === r.want ? "" : `Your look right now is ${currentTopVibe() ? Style.VIBES[currentTopVibe()].label : "…nothing"}. Change into something ${Style.VIBES[r.want].emoji} ${Style.VIBES[r.want].label}.`)
    : `Treat them to a ${Social.DRINKS[r.want].emoji} ${Social.DRINKS[r.want].label}.`;
  return `<div class="favour"><b>💭 “${esc(r.line)}”</b>${how ? `<small>${how}</small>` : ""}${r.type === "vibe" ? `<button class="btn sm" data-tab="studio">👗 Change outfit</button>` : ""}</div>`;
}
function completeRequest(id, viaDrink) {
  const n = npcById(id), r = state.daily.requests[id];
  r.done = true; state.daily.favours = (state.daily.favours || 0) + 1;
  const g = gain(id, 8); state.petals += 20;
  if (r.type === "vibe" && !rel(id).known.vibes.includes(r.want) && (n.likes[r.want] || 0) > .3) rel(id).known.vibes.push(r.want);
  save(); checkTasks();
  if (window.Sfx) Sfx.play("chime");
  miniScene(id, "love", pick(Social.REQUEST_DONE), g.real, viaDrink ? `You hand over exactly what they wanted.` : `You show off your ${Style.VIBES[r.want].label.toLowerCase()} look.`);
  setTimeout(() => toast("💭 Favour done! +20 🌸"), 400);
}

function walkButton(id, lv) {
  if (state.daily.follower === id) return `<button class="btn ghost walkbtn" data-act="bye" data-id="${id}">👋 Say bye for now</button>`;
  if (lv < 2) return "";
  if (state.daily.walked.includes(id)) return `<button class="btn ghost walkbtn" disabled>🚶 Walked together today</button>`;
  return `<button class="btn walkbtn" data-act="walk" data-id="${id}">🚶 Walk around town together</button>`;
}
function startWalk(id) {
  const prev = state.daily.follower;
  state.daily.follower = id; state.daily.walked.push(id);
  gain(id, 4); save(); closeModal(true);
  if (prev && prev !== id) toast(`${npcById(prev).name} heads off. ${npcById(id).name} joins you! 💛`);
  else toast(`🚶 ${npcById(id).name} is walking with you! Show them around.`);
  if (state.tab !== "town") { state.tab = "town"; state.pos = doorPos(state.playerAt || "plaza"); }
  render();
}
function endWalk(id) {
  state.daily.follower = null; state.spots[id] = "plaza"; OpenWorld.forget(id);
  save(); closeModal(true); render(); toast(`👋 ${npcById(id).name} waves and heads to the plaza.`);
}

/* ---------------- mail ---------------- */
function deliverMail() {
  if (state.day <= 1) return;
  const me = state.player.name;
  if (state.day === 2 && !state.mail.some(m => m.kind === "welcome"))
    state.mail.unshift({ id: uid("mail"), from: "mayor", kind: "welcome", day: state.day, text: Social.MAYOR_LETTERS.welcome.replace(/\{me\}/g, me), gift: { petals: 30 }, read: false, claimed: false });
  state.npcs.forEach(n => {
    const lv = levelOf(rel(n.id).aff);
    if (lv < 1 || rng() > [0, .2, .35, .5, 1][lv]) return;
    const pool = Social.LETTERS[n.id] || Social.LETTERS.generic;
    const text = pick(pool).replace(/\{me\}/g, me).replace(/\{name\}/g, n.name);
    const gift = lv >= 3 || rng() < .35 ? (rng() < .55 ? { petals: 10 + Math.round(rng() * 4) * 5 } : { furni: pick(Town.NEST_STOCK.filter(f => Town.FURNI[f].price <= 60)) }) : null;
    state.mail.unshift({ id: uid("mail"), from: n.id, day: state.day, text, gift, read: false, claimed: false });
  });
  state.mail = state.mail.slice(0, 30);
}
function openMail() {
  if (window.Sfx) Sfx.play("paper");
  const rows = state.mail.map(m => {
    const n = m.from === "mayor" ? null : npcById(m.from);
    const who = n ? n.name : "Mayor Odile";
    const face = n ? bust(n, state.npcLooks[n.id], "happy") : bust(Town.MAYOR.model, Town.MAYOR.look, "happy");
    return `<button class="letter-row ${m.read ? "" : "new"}" data-act="letter" data-id="${m.id}">${face}
      <div><b>${esc(who)}</b><small>${esc(m.text.split("\n")[1] || m.text).slice(0, 56)}…</small></div>
      <span>${m.gift && !m.claimed ? "🎁" : ""}${m.read ? "" : "●"}</span></button>`;
  }).join("");
  modal(`<div class="mailbox-sheet"><h2>📬 Mailbox</h2>
    ${rows ? `<div class="letters">${rows}</div>` : `<p class="empty">No letters yet. Friends write to you once you get closer!</p>`}
    <button class="btn ghost" data-close>Close</button></div>`, { cls: "sheet", onClose: () => { if (state.tab !== "town") render(); else render(); } });
}
function openLetter(id) {
  const m = state.mail.find(x => x.id === id); if (!m) return;
  m.read = true; save();
  if (window.Sfx) Sfx.play("paper");
  const n = m.from === "mayor" ? null : npcById(m.from);
  const g = m.gift;
  const giftTxt = g ? (g.petals ? `${g.petals} 🌸` : `${Town.FURNI[g.furni].svg ? "🧸" : Town.FURNI[g.furni].e} ${Town.FURNI[g.furni].name}`) : "";
  modal(`<div class="letter" style="--pc:${n ? n.color : Town.MAYOR.color}">
    <div class="stamp">${n ? n.emoji : "🌿"}</div>
    <div class="paper">${esc(m.text).replace(/\n/g, "<br>")}</div>
    ${g ? `<button class="btn primary big" data-act="claim" data-id="${m.id}" ${m.claimed ? "disabled" : ""}>${m.claimed ? "Gift collected ✓" : `🎁 Open the gift: ${giftTxt}`}</button>` : ""}
    <button class="btn ghost" data-act="mail">← All letters</button>
  </div>`, { cls: "sheet-center" });
}
function claimLetter(id) {
  const m = state.mail.find(x => x.id === id); if (!m || m.claimed || !m.gift) return;
  m.claimed = true;
  if (m.gift.petals) state.petals += m.gift.petals;
  if (m.gift.furni) state.house.inv[m.gift.furni] = (state.house.inv[m.gift.furni] || 0) + 1;
  save(); if (window.Sfx) Sfx.play("coin");
  toast(m.gift.petals ? `+${m.gift.petals} 🌸` : `🎁 ${Town.FURNI[m.gift.furni].name} sent to your home storage!`);
  openLetter(id);
}

/* ---------------- mascots ---------------- */
function openMascot(k) {
  const m = Mascots.MASCOTS[k];
  const patted = state.daily.pats.includes(k);
  const count = state.critters[k] || 0;
  modal(`<div class="critter" style="--pc:${m.color}">
    <div class="cr-fig">${Mascots.svg(k, "bob")}</div>
    <h2>${m.name}</h2>
    <p class="muted">${m.blurb}</p>
    <p class="cr-line"><em>${esc(pick(m.lines).replace(/\*/g, ""))}</em></p>
    <div class="cr-hearts">${[0, 1, 2].map(i => `<span class="${count > i ? "on" : ""}">♥</span>`).join("")}<small>${count >= 3 ? "Best buds! Plush gifted 🧸" : "Say hi 3 days to get a plush"}</small></div>
    <button class="btn primary big" data-act="pat" data-k="${k}" ${patted ? "disabled" : ""}>${patted ? "Already said hi today 💛" : "👋 Say hi (+5 🌸)"}</button>
  </div>`, { cls: "sheet-center" });
}
function patMascot(k) {
  if (state.daily.pats.includes(k)) return;
  state.daily.pats.push(k); state.daily.patted += 1;
  state.critters[k] = (state.critters[k] || 0) + 1;
  state.petals += 5;
  let gift = "";
  if (state.critters[k] === 3) { const f = "plush_" + k; state.house.inv[f] = (state.house.inv[f] || 0) + 1; gift = ` ${Mascots.MASCOTS[k].name} gave you a plush of itself! 🧸`; }
  save();
  const fig = document.querySelector(".cr-fig"); if (fig) hearts(fig);
  setTimeout(() => { closeModal(); render(); toast(`+5 🌸${gift}`); }, 650);
}

/* ===================================================================
 * HOME
 * =================================================================== */
function furniIcon(fid) {
  const f = Town.FURNI[fid]; if (!f) return "";
  if (f.svg) return Mascots.svg(f.svg);
  if (window.Furniture && Furniture.has(fid)) return Furniture.draw(fid);
  return `<span class="fe">${f.e}</span>`;
}
function canUpgrade() { const n = Town.HOUSE[state.house.level + 1]; return n && state.petals >= n.cost; }
function homeView() {
  const H = state.house, L = Town.HOUSE[H.level], map = itemsMap();
  const at = {}; H.placed.forEach(p => { at[p.at] = p.fid; });
  const decor = !!fx.decor;
  const wall = Array.from({ length: L.wall }, (_, i) => {
    const c = "w:" + i, f = at[c];
    return `<button class="wslot ${f ? "full" : ""}" data-act="cell" data-cell="${c}" ${!decor && !f ? "tabindex=-1" : ""}>${f ? furniIcon(f) : ""}</button>`;
  }).join("");
  const floor = [];
  const wideOf = f => (window.Furniture && Furniture.WIDE[f]) || 1;
  for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) {
    const id = `f:${r}:${c}`, f = at[id];
    const prev = at[`f:${r}:${c - 1}`];
    if (prev && wideOf(prev) === 2) continue;                       // covered by a wide piece to the left
    const span = f && wideOf(f) === 2 ? 2 : 1;
    floor.push(`<button class="fcell ${f ? "full" : ""} ${span === 2 ? "wide" : ""}" style="${span === 2 ? "grid-column: span 2" : ""}" data-act="cell" data-cell="${id}">${f ? furniIcon(f) : ""}</button>`);
  }
  const inv = Object.entries(H.inv).filter(([, n]) => n > 0);
  const tray = decor ? `<div class="tray">
      <div class="tray-row">${inv.length ? inv.map(([f, n]) => `<button class="titem ${fx.sel === f ? "on" : ""}" data-act="pickinv" data-f="${f}" title="${esc(Town.FURNI[f].name)}">
        ${furniIcon(f)}<small>×${n}</small></button>`).join("") : `<span class="muted">No furniture in storage. Visit <b>Nest Furniture</b> in town!</span>`}</div>
      <div class="surf"><span class="muted">Walls</span>${H.walls.map(k => `<button class="sw ${H.wall === k ? "on" : ""}" style="background:${Town.WALLS[k].css}" data-act="setwall" data-k="${k}" title="${Town.WALLS[k].name}"></button>`).join("")}
        <span class="muted">Floor</span>${H.floors.map(k => `<button class="sw ${H.floor === k ? "on" : ""}" style="background:${Town.FLOORS[k].css}" data-act="setfloor" data-k="${k}" title="${Town.FLOORS[k].name}"></button>`).join("")}</div>
      <p class="hint">${fx.sel ? `Tap a ${Town.FURNI[fx.sel].w ? "spot on the wall" : "floor tile"} to place <b>${esc(Town.FURNI[fx.sel].name)}</b>.` : "Pick something above, then tap the room. Tap placed furniture to put it back in storage."}</p>
    </div>` : "";
  const next = Town.HOUSE[H.level + 1];
  return `<section class="home">
    <div class="home-head">
      <div><div class="kicker">${L.emoji} ${esc(homeName())}</div>
        <h2>Home sweet home</h2></div>
      <div class="home-btns">
        <button class="btn primary" data-act="leave" data-place="home">🚪 Outside</button>
        <button class="btn" data-act="mail">📬${unread() ? ` <b class="cnt">${unread()}</b>` : ""}</button>
        <button class="btn ${decor ? "primary" : ""}" data-act="decor">${decor ? "✓ Done" : "🎨 Decorate"}</button>
        ${state.pets && state.pets.length ? `<button class="btn" data-act="pets">🐾</button>` : ""}
        <button class="btn" data-act="sleep">🛏️ ${window.I18N && I18N.lang === "fr" ? "Dormir" : "Sleep"}</button>
      </div>
    </div>
    <div class="room ${decor ? "decor" : ""} lvl-${H.level}" style="--wall:${Town.WALLS[H.wall].css};--floor:${Town.FLOORS[H.floor].css};--cols:${L.cols};--rows:${L.rows};--wslots:${L.wall}">
      <div class="r-wall"><div class="r-wslots">${wall}</div><div class="r-base"></div></div>
      <div class="r-floor"><div class="r-grid">${floor.join("")}</div></div>
      <button class="r-wardrobe" data-tab="studio" title="Wardrobe — change outfit"><span>🚪</span><b>Wardrobe</b></button>
      ${window.Pets ? Pets.roomHTML() : ""}
      <div class="r-me">${Avatar.renderAvatar(state.player, state.outfit, map, { flat: true, mood: "happy" })}</div>
    </div>
    ${tray}
    ${next ? `<div class="upg"><div><b>Next: ${next.emoji} ${next.name}</b><span class="muted">Bigger room (${next.cols}×${next.rows}) · ${next.cost} 🌸 at the Town Hall</span></div>
      <div class="upg-bar"><i style="width:${Math.min(100, Math.round(state.petals / next.cost * 100))}%"></i></div></div>` : `<div class="upg"><b>🏰 You live in the dream house!</b></div>`}
    <div class="me-hero">
      <div class="me-fig">${Avatar.renderAvatar(state.player, state.outfit, map, { flat: true, mood: "happy" })}</div>
      <div class="me-info">
        <div class="kicker">That's you!</div>
        <h2>${esc(state.player.name)}</h2>
        <p class="muted">Hair, skin, makeup — make your character look just like you.</p>
        <div class="row-btns"><button class="btn primary" data-act="editme">💄 Edit my look</button>
          <button class="btn" data-tab="studio">👗 Change outfit</button></div>
        <button class="linkbtn" data-act="wear">✅ Log today's outfit as worn (real-life laundry tracker)</button>
      </div>
    </div>
    <h2 class="sec">🎮 Extras</h2>
    <div class="extras">
      <button class="xcard xmonster" data-act="world"><span>👹</span><b>Monster mode</b><small>Walk around… then unleash the beast</small></button>
      <button class="xcard" data-act="help"><span>💡</span><b>How to play</b><small>Quick guide</small></button>
      <button class="xcard" data-act="replayintro"><span>🚉</span><b>Replay arrival</b><small>Watch the intro again</small></button>
      <button class="xcard" data-act="lang"><span>${window.I18N && I18N.lang === "fr" ? "🇫🇷" : "🇬🇧"}</span><b>Language</b><small>${window.I18N && I18N.lang === "fr" ? "Français — tap for English" : "English — tap for French"}</small></button>
      <button class="xcard" data-act="music"><span>🎵</span><b>Music</b><small>Cozy background tune</small></button>
      <button class="xcard" data-act="sound"><span>${state.sound !== false ? "🔊" : "🔇"}</span><b>Sound effects</b><small>${state.sound !== false ? "On — tap to mute" : "Off — tap to turn on"}</small></button>
      <button class="xcard danger" data-act="resetfriends"><span>🔄</span><b>Restart friendships</b><small>Keeps clothes, house & petals</small></button>
    </div>
  </section>`;
}
function clickCell(cell) {
  const H = state.house;
  const idx = H.placed.findIndex(p => p.at === cell);
  if (!fx.decor) {
    if (idx >= 0) { const f = Town.FURNI[H.placed[idx].fid]; toast(`${f.svg ? "🧸" : f.e} ${f.name}`); }
    return;
  }
  if (idx >= 0) {
    const f = H.placed[idx].fid; H.placed.splice(idx, 1); H.inv[f] = (H.inv[f] || 0) + 1;
    save(); return render();
  }
  if (!fx.sel) return toast("Pick something from your storage first 👇");
  const F = Town.FURNI[fx.sel];
  if (!!F.w !== cell.startsWith("w:")) return toast(F.w ? "That one goes on the wall 🖼️" : "That one goes on the floor 🪴");
  if (window.Furniture && Furniture.WIDE[fx.sel] === 2) {
    const [, r, c] = cell.split(":").map(Number), L = Town.HOUSE[H.level];
    const right = `f:${r}:${c + 1}`, left = H.placed.find(p => p.at === `f:${r}:${c - 1}` && Furniture.WIDE[p.fid] === 2);
    if (c + 1 >= L.cols || H.placed.some(p => p.at === right) || left) return toast("Not enough room — that one needs two tiles side by side ↔️");
  }
  if (cell.startsWith("f:")) {
    const [, r, c] = cell.split(":").map(Number);
    if (H.placed.some(p => p.at === `f:${r}:${c - 1}` && window.Furniture && Furniture.WIDE[p.fid] === 2)) return toast("Something big is already there ↔️");
  }
  H.placed.push({ fid: fx.sel, at: cell });
  H.inv[fx.sel] -= 1; if (H.inv[fx.sel] <= 0) { delete H.inv[fx.sel]; fx.sel = null; }
  state.daily.placedToday += 1;
  save(); render();
}

/* ===================================================================
 * TOWN HALL, SHOPS
 * =================================================================== */
function openHall() {
  if (window.Story && Story.onHall()) return;
  const H = state.house, L = Town.HOUSE[H.level], next = Town.HOUSE[H.level + 1];
  const st = Town.STARTER.map(t => `<li class="${state.starterDone.includes(t.id) ? "done" : ""}"><span class="tick">${state.starterDone.includes(t.id) ? "✓" : ""}</span>${esc(t.text)}<b>+${t.reward} 🌸</b></li>`).join("");
  modal(`<div class="hall">
    <div class="hall-head">${bust(Town.MAYOR.model, Town.MAYOR.look, "happy")}
      <div><h2>Town Hall</h2><p class="muted">“${esc(pick(Town.MAYOR_LINES))}” — Mayor Odile</p></div></div>
    <div class="upgcard">
      <div class="uc-now"><span>${L.emoji}</span><b>${L.name}</b><small>${L.cols}×${L.rows} room</small></div>
      ${next ? `<div class="uc-arrow">→</div>
      <div class="uc-next"><span>${next.emoji}</span><b>${next.name}</b><small>${next.cols}×${next.rows} room · ${next.wall} wall spots</small></div>` : ""}
    </div>
    ${next ? `<button class="btn primary big" data-act="upgrade" ${state.petals < next.cost ? "disabled" : ""}>🔨 Build the ${next.name.toLowerCase()} · ${next.cost} 🌸</button>
      ${state.petals < next.cost ? `<p class="muted center">You have ${state.petals} 🌸 — ${next.cost - state.petals} to go. Make friends & finish tasks!</p>` : ""}`
      : `<p class="center">🏰 The builders salute you. It doesn't get dreamier than this.</p>`}
    ${window.Story ? Story.bundleHTML() : ""}
    <div class="tasks"><h3>🌱 Settling in</h3><ul>${st}</ul></div>
    <button class="btn ghost" data-close>Bye, Mayor!</button>
  </div>`, { cls: "sheet" });
  if (window.Story) Story.wireHall(document.querySelector(".modal"));
}
function upgradeHouse() {
  const next = Town.HOUSE[state.house.level + 1];
  if (!next || state.petals < next.cost) return;
  state.petals -= next.cost; state.house.level += 1;
  save(); closeModal(true); state.tab = "home"; state.playerAt = "home"; render();
  confetti(); toast(`🔨 The builders worked all night… welcome to your ${next.name.toLowerCase()}! ${next.emoji}`);
}

function boutiqueItem(k) {
  const [name, category, subtype, color, pattern, season] = Town.BOUTIQUE[k];
  return { id: "shop-" + k, name, category, subtype, color, pattern, season };
}
function openBoutique() {
  if (window.Wardrobe) return Wardrobe.openBoutique();
  const tiles = state.boutique.stock.map(k => {
    const it = boutiqueItem(k), price = Town.clothPrice(it.category), sold = state.boutique.sold.includes(k);
    const owned = state.items.some(i => i.name === it.name);
    const v = Style.vibeShares(Style.itemVibes(it))[0];
    return `<div class="shopitem ${sold ? "sold" : ""}">
      <div class="thumb" style="--c:${it.color}">${Avatar.renderItemIcon(it)}</div>
      <b>${esc(it.name)}</b><small>${v ? Style.VIBES[v[0]].emoji + " " + Style.VIBES[v[0]].label : ""}${owned ? " · you have one" : ""}</small>
      <button class="btn ${sold ? "ghost" : "primary"} sm" data-act="buycloth" data-k="${k}" ${sold || state.petals < price ? "disabled" : ""}>${sold ? "Sold ✓" : `${price} 🌸`}</button>
    </div>`;
  }).join("");
  modal(`<div class="shop boutique-shop">
    <div class="shop-head"><span class="shop-ico">👗</span><div><h2>Petal & Thread</h2><p class="muted">New pieces every morning · you have <b>${state.petals} 🌸</b></p></div></div>
    <div class="shopgrid">${tiles}</div>
    <button class="btn ghost" data-close>Leave the shop</button>
  </div>`, { cls: "wide" });
}
function buyCloth(k) {
  const it = boutiqueItem(k), price = window.Wardrobe ? Wardrobe.price(k) : Town.clothPrice(it.category);
  if (state.petals < price || state.boutique.sold.includes(k)) return;
  state.petals -= price; state.boutique.sold.push(k);
  const item = { ...it, id: uid("it"), status: "clean", favorite: false, timesWorn: 0, lastWorn: null, photo: null, notes: "" };
  state.items.unshift(item);
  save();
  const preview = { ...state.outfit, [CATEGORIES[item.category].slot]: item.id };
  if (item.category === "dress") { delete preview.top; delete preview.bottom; }
  if (item.category === "top" || item.category === "bottom") delete preview.dress;
  modal(`<div class="bought">
    <div class="kicker">New in your closet!</div><h2>${esc(item.name)}</h2>
    <div class="bought-fig">${Avatar.renderAvatar(state.player, preview, itemsMap(), { flat: true, mood: "love" })}</div>
    <div class="modal-actions"><button class="btn ghost" data-act="backshop">Keep shopping</button>
      <button class="btn primary" data-act="trynew" data-id="${item.id}">👗 Wear it now</button></div>
  </div>`, { cls: "sheet-center" });
  hearts(document.querySelector(".bought-fig"));
}

function openNest() {
  const tab = fx.nestTab || "furni";
  const H = state.house;
  let body;
  if (tab === "furni") body = `<div class="shopgrid furni">${Town.NEST_STOCK.map(f => {
    const F = Town.FURNI[f]; const have = (H.inv[f] || 0) + H.placed.filter(p => p.fid === f).length;
    return `<div class="shopitem"><div class="ficon">${furniIcon(f)}</div><b>${esc(F.name)}</b><small>${F.w ? "wall" : "floor"}${have ? ` · own ${have}` : ""}</small>
      <button class="btn primary sm" data-act="buyfurni" data-f="${f}" ${state.petals < F.price ? "disabled" : ""}>${F.price} 🌸</button></div>`;
  }).join("")}</div>`;
  else {
    const isWall = tab === "walls", list = isWall ? Town.WALLS : Town.FLOORS, owned = isWall ? H.walls : H.floors;
    body = `<div class="shopgrid surfaces">${Object.entries(list).map(([k, w]) => {
      const own = owned.includes(k), using = (isWall ? H.wall : H.floor) === k;
      return `<div class="shopitem"><div class="surface" style="background:${w.css}"></div><b>${w.name}</b>
        <button class="btn ${own ? "" : "primary"} sm" data-act="${isWall ? "buywall" : "buyfloor"}" data-k="${k}" ${!own && state.petals < w.price ? "disabled" : ""}>${using ? "✓ Using" : own ? "Use" : `${w.price} 🌸`}</button></div>`;
    }).join("")}</div>`;
  }
  modal(`<div class="shop nest-shop">
    <div class="shop-head"><span class="shop-ico">🛋️</span><div><h2>Nest Furniture</h2><p class="muted">You have <b>${state.petals} 🌸</b> · bought items go to your home storage</p></div></div>
    <div class="subtabs">${[["furni", "🪑 Furniture"], ["walls", "🧱 Wallpaper"], ["floors", "🟫 Flooring"]].map(([k, l]) =>
      `<button class="${tab === k ? "on" : ""}" data-act="nesttab" data-k="${k}">${l}</button>`).join("")}</div>
    ${body}
    <div class="modal-actions"><button class="btn ghost" data-close>Leave</button><button class="btn" data-act="gohome">🏠 Go decorate</button></div>
  </div>`, { cls: "wide" });
}
function buyFurni(f) {
  const F = Town.FURNI[f]; if (state.petals < F.price) return;
  state.petals -= F.price; state.house.inv[f] = (state.house.inv[f] || 0) + 1; state.house.bought += 1;
  save(); openNest(); toast(`${F.svg ? "🧸" : F.e} ${F.name} sent to your home!`);
}
function buySurface(listKey, prop, k) {
  const H = state.house, list = prop === "wall" ? Town.WALLS : Town.FLOORS;
  if (!H[listKey].includes(k)) {
    if (state.petals < list[k].price) return;
    state.petals -= list[k].price; H[listKey].push(k); H.bought += 1; toast(`Bought ${list[k].name}!`);
  }
  H[prop] = k; save(); openNest();
}

/* ===================================================================
 * TASKS
 * =================================================================== */
function checkTasks() {
  if (!state.introDone) return;
  const d = state.daily;
  const ctx = {
    dayVibe: state.dayVibe, topVibe: d.topVibe, talked: d.talked, treated: d.treated, complimented: d.complimented,
    outScore: d.outScore, visited: d.visited, placedToday: d.placedToday, lookSaved: d.lookSaved,
    outfitsShown: (d.sigs || []).length, patted: d.patted || 0, favours: d.favours || 0,
    met: state.npcs.filter(n => rel(n.id).met).length, chapters: state.npcs.reduce((a, n) => a + rel(n.id).ch, 0),
    furniOwned: state.house.bought, houseLevel: state.house.level,
  };
  const msgs = [];
  d.tasks.forEach(id => {
    const t = Town.TASKS.find(x => x.id === id);
    if (t && !d.done.includes(id) && t.check(ctx)) { d.done.push(id); state.petals += t.reward; msgs.push(`${t.text(Style.VIBES[state.dayVibe])} +${t.reward} 🌸`); }
  });
  Town.STARTER.forEach(t => {
    if (!state.starterDone.includes(t.id) && t.check(ctx)) { state.starterDone.push(t.id); state.petals += t.reward; msgs.push(`${t.text} +${t.reward} 🌸`); }
  });
  if (msgs.length) { save(); setTimeout(() => msgs.forEach(m => toast("✅ " + m)), 900); if (window.Sfx) Sfx.play("coin"); }
}

/* ===================================================================
 * ARRIVAL STORY
 * =================================================================== */
function runIntro() {
  state.tab = "town"; state.playerAt = "station";
  runScene({
    npc: Town.MAYOR.model, look: Town.MAYOR.look, items: Town.MAYOR.items, guide: true,
    beats: Town.INTRO, scene: "station", title: "Welcome to Petalbrook",
    fns: {
      name: resume => {
        modal(`<h2>What's your name?</h2>
          <input id="intro-name" value="${esc(state.player.name || "Jade")}" maxlength="20" placeholder="Your name"/>
          <div class="modal-actions"><span></span><button class="btn primary" id="intro-ok">That's me ✨</button></div>`, { cls: "sheet-center nodismiss" });
        const inp = document.getElementById("intro-name"); inp.focus(); inp.select();
        const ok = () => { state.player.name = inp.value.trim() || "Jade"; save(); closeModal(true); resume(); };
        document.getElementById("intro-ok").onclick = ok;
        inp.onkeydown = e => { if (e.key === "Enter") ok(); };
      },
      look: resume => {
        let done = false;
        openCharModal("me", { onSave: () => { if (!done) { done = true; resume(); } } });
      },
    },
    onDone: () => {
      state.introDone = true; state.pos = { x: 1180, y: 1915 };
      if (!state.introPaid) { state.introPaid = true; state.petals += 150; }
      state.tab = "town"; save();
      setTimeout(() => toast("🌸 +150 petals from the Mayor! Drag to walk, tap to go somewhere."), 500);
    },
  });
}

/* ===================================================================
 * EVENTS
 * =================================================================== */
function act(el, e) {
  const a = el.dataset.act, id = el.dataset.id;
  switch (a) {
    case "equip": return equip(itemById(id));
    case "equip-card": e.stopPropagation(); return equip(itemById(id));
    case "rackcat": state.rackCat = el.dataset.cat; save(); return render();
    case "lock": state.locks[el.dataset.slot] = !state.locks[el.dataset.slot]; save(); return render();
    case "clearslot": return clearSlot(el.dataset.slot);
    case "shuffle": return shuffleOutfit();
    case "undress": return undress();
    case "savelook": return saveLook();
    case "season": state.season = el.dataset.season; save(); render(); return toast(`${SEASON_EMOJI[state.season]} Surprise me now picks ${state.season === "all" ? "any season" : state.season + " clothes"}`);
    case "wear": return wearToday();
    case "additem": return openItemModal(null, el.dataset.cat);
    case "edit": if (e.target.closest("button")) return; return openItemModal(id);
    case "fav": { e.stopPropagation(); const it = itemById(id); it.favorite = !it.favorite; save(); return render(); }
    case "setstatus": { e.stopPropagation(); const it = itemById(id); it.status = el.dataset.status; save(); return render(); }
    case "washall": return washAll();
    case "fcat": state.filters.category = el.dataset.cat; save(); return render();
    case "fstatus": state.filters.status = el.dataset.status; save(); return render();
    case "closettab": state.closetTab = el.dataset.sub; save(); return render();
    case "loadlook": return loadLook(id);
    case "dellook": return confirmBox("Delete this look?", "The clothes stay in your closet.", "Delete", () => { state.looks = state.looks.filter(o => o.id !== id); save(); render(); });
    case "npc": return openNpcSheet(id);
    case "talk": return doTalk(id);
    case "treat": return openTreat(id);
    case "give": return giveDrink(id, el.dataset.drink);
    case "compliment": return doCompliment(id);
    case "hangout": return openHangout(id);
    case "hang": return doHangout(id, el.dataset.place);
    case "profile": closeModal(true); return openProfile(id);
    case "endday": return endDay();
    case "go": return goTo(el.dataset.place);
    case "leave": return leavePlace(el.dataset.place);
    case "tasks": return openTasks();
    case "mail": return openMail();
    case "letter": return openLetter(id);
    case "claim": return claimLetter(id);
    case "walk": return startWalk(id);
    case "bye": return endWalk(id);
    case "lang": save(); return I18N.set(I18N.lang === "fr" ? "en" : "fr");
    case "music": { const b = document.querySelector(".music-btn"); if (b) b.click(); if (el.closest(".hud-tray")) el.classList.toggle("on", !!document.querySelector(".music-btn.playing")); return; }
    case "sound": state.sound = state.sound === false; save(); if (el.closest(".hud-tray")) { el.classList.toggle("on", state.sound !== false); el.textContent = state.sound !== false ? "🔊" : "🔇"; return; } return render();
    case "hudmore": { const h = el.closest(".ow-hud"); if (h) h.classList.toggle("more"); return; }
    case "mayor": return openHall();
    case "buycloth": return buyCloth(+el.dataset.k);
    case "buyfurni": return buyFurni(el.dataset.f);
    case "buywall": return buySurface("walls", "wall", el.dataset.k);
    case "buyfloor": return buySurface("floors", "floor", el.dataset.k);
    case "nesttab": fx.nestTab = el.dataset.k; return openNest();
    case "upgrade": return upgradeHouse();
    case "decor": fx.decor = !fx.decor; fx.sel = null; return render();
    case "pickinv": fx.sel = fx.sel === el.dataset.f ? null : el.dataset.f; return render();
    case "cell": return clickCell(el.dataset.cell);
    case "setwall": state.house.wall = el.dataset.k; save(); return render();
    case "setfloor": state.house.floor = el.dataset.k; save(); return render();
    case "sleep": return endDay();
    case "nest": return openNest();
    case "boutique": return openBoutique();
    case "backshop": return openBoutique();
    case "gohome": closeModal(true); state.tab = "home"; state.playerAt = "home"; fx.decor = true; save(); return render();
    case "next-day": return nextDay();
    case "editme": return openCharModal("me");
    case "mascot": return openMascot(el.dataset.k);
    case "pat": return patMascot(el.dataset.k);
    case "trynew": closeModal(true); { const it = itemById(id); if (it) { state.outfit[CATEGORIES[it.category].slot] = it.id; if (it.category === "dress") { delete state.outfit.top; delete state.outfit.bottom; } if (it.category === "top" || it.category === "bottom") delete state.outfit.dress; } } state.tab = "studio"; fx.equip = true; save(); return render();
    case "editnpc": closeModal(true); return openCharModal(id);
    case "addnpc": return openCharModal("new");
    case "world": state.tab = "world"; save(); return render();
    case "help": return showIntro();
    case "replayintro": state.introDone = false; save(); return render();
    case "shift": return MiniGames.startShift();
    case "resetfriends": return confirmBox("Restart all friendships?", "Hearts, stories, memories and days reset. Your clothes and looks stay.", "Restart", () => {
      state.npcs.forEach(n => { state.rel[n.id] = freshRel(); });
      state.memories = []; state.day = 0; state.prevSig = null; startDay(); save(); render(); toast("Fresh start ☀️");
    });
    default: if (window.Story && Story.act(a, el)) return; if (window.Life) Life.act(a, el, e);
  }
}
function wire() {
  const root = app();
  root.onclick = e => {
    const tab = e.target.closest("[data-tab]");
    if (tab) { state.tab = tab.dataset.tab; save(); render(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    const a = e.target.closest("[data-act]");
    if (a) act(a, e);
  };
  const search = document.getElementById("search");
  if (search) search.oninput = e => {
    state.filters.search = e.target.value;
    const grid = document.querySelector(".grid");
    if (grid) grid.innerHTML = filteredItems().map(itemCard).join("") || `<p class="empty">No matches.</p>`;
    save();
  };
}
document.addEventListener("keydown", e => { const m = document.querySelector(".modal-back"); if (e.key === "Escape" && m && !m.classList.contains("nodismiss")) closeModal(); });

/* ---------- utils ---------- */
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

/* ---------- boot ---------- */
load();
if (window.I18N) I18N.start();
render();
if (Life.inJail()) Life.showJail();
if (state._packToast) { delete state._packToast; save(); setTimeout(() => toast("📦 A parcel from Petal & Thread! 15 new pieces are in your closet."), 1200); }
window._jc = { get state() { return state; }, save, render, reset: () => { localStorage.removeItem(STORE_KEY); location.reload(); } };
