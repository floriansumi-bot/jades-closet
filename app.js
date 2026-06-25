/* app.js — state, persistence and UI for the Dressing Room.
 * Vanilla JS, no build step. Data lives in localStorage. */

const STORE_KEY = "dressingRoom.v3";

/* ---------- catalogue of categories / subtypes ---------- */
const CATEGORIES = {
  top:       { label: "Top",       slot: "top",       subtypes: ["tshirt", "tank", "cami", "blouse", "longsleeve", "sweater"] },
  bottom:    { label: "Bottom",    slot: "bottom",    subtypes: ["pants", "jeans", "leggings", "skirt", "shorts"] },
  dress:     { label: "Dress",     slot: "dress",     subtypes: ["dress", "maxi", "gown"] },
  outerwear: { label: "Outerwear", slot: "outerwear", subtypes: ["jacket", "cardigan", "coat"] },
  shoes:     { label: "Shoes",     slot: "shoes",     subtypes: ["sneakers", "flats", "boots", "heels", "sandals"] },
  headwear:  { label: "Headwear",  slot: "headwear",  subtypes: ["hat", "beanie", "cap", "headband", "headscarf"] },
  accessory: { label: "Accessory", slot: "accessory", subtypes: ["necklace", "earrings", "scarf", "glasses", "belt", "bag"] },
};
const SLOT_ORDER = ["headwear", "top", "outerwear", "dress", "bottom", "shoes", "accessory"];
const SEASONS = ["all", "spring", "summer", "fall", "winter"];
const PATTERNS = ["solid", "stripes", "dots", "plaid", "floral"];

const SWATCHES = ["#e57373", "#f06292", "#ba68c8", "#9575cd", "#7986cb", "#64b5f6",
  "#4dd0e1", "#4db6ac", "#81c784", "#aed581", "#fff176", "#ffb74d", "#ff8a65",
  "#a1887f", "#90a4ae", "#ffffff", "#cfd8dc", "#546e7a", "#37474f", "#212121"];

const SKINS = ["#ffe0c4", "#f3c9a0", "#e0ac80", "#c68863", "#a06a44", "#7a4a2b"];
const HAIRS = ["#3b2f2a", "#5b3a29", "#8a5a2b", "#c69a4c", "#e0c08a", "#222222",
  "#7a3b2e", "#b8554a", "#9b8579", "#d98ab0", "#8e7cc3", "#cfcfcf"];
/* girly + masc hairstyles all in one picker — wear whatever you want 💅 */
const HAIR_STYLES = ["long", "wavy", "curtain", "halfup", "bob", "pixie", "bun", "pony",
  "spacebuns", "braids", "curly", "afro", "headscarf",
  "shortmasc", "fade", "quiff", "curlymasc", "manbun", "buzz"];
const EYES = ["#4a3b42", "#5b3a29", "#3b5a3b", "#3b5a7a", "#6b6b6b"];
const BODY_TYPES = ["fem", "masc"];
const FACIAL_HAIR = ["none", "stubble", "moustache", "beard"];
const LIP_COLORS = ["#d98a82", "#e0798f", "#e84a7f", "#c0392b", "#9b3b5a", "#e8714f", "#8a5a4a", "#7a3b6a"];
const SHADOW_COLORS = ["none", "#b06ad4", "#64b5f6", "#e8a13c", "#4db6ac", "#ef9a9a", "#9575cd", "#5a5a5a"];

const CAFE_LINES = [
  "trop chou ton outfit 💅", "SLAAAY ma go 🔥", "vas-y t'es magnifique 😻", "ce matcha >>> tout 🍵",
  "on est des icônes 💖", "j'obsède sur tes chaussures 👠", "la serve du jour c'est TOI ✨",
  "menteuse, t'es CANON", "okay miss thing 😌", "cette coiffure te va de ouf 😩",
  "périodt. 💁‍♀️", "tu manges ça, toujours 🔥", "c'est giving icône", "bestie t'as TOUT compris",
  "je te vole ce look 😩", "mère a parlé 👑", "c'est la fashion week ou quoi", "not you serving 😭✨",
  "ta peau brille j'adore 💫", "on en reprend un ? ☕", "yasss reine 👑", "t'es LE moment 💖",
];

/* ---------- id helper (no Date.now / random needed for determinism) ---------- */
let _seq = 0;
function uid(prefix) { _seq += 1; return `${prefix}-${_seq}-${(performance.now() | 0).toString(36)}`; }

/* ===================================================================
 * STATE
 * =================================================================== */
let state = null;

function defaultState() {
  const models = [
    { id: "m1", name: "Mara",  skin: SKINS[0], bodyType: "fem", hairStyle: "long",  hairColor: HAIRS[1], eyes: EYES[1],
      facialHair: "none", makeup: { lip: "#e0798f", shadow: "#b06ad4", blush: "#ef9a9a", lashes: true, sparkle: true } },
    { id: "m2", name: "Yuki",  skin: SKINS[1], bodyType: "fem", hairStyle: "bob",   hairColor: HAIRS[5], eyes: EYES[0],
      facialHair: "none", makeup: { lip: "#e84a7f", shadow: "#64b5f6", blush: "#ef9a9a", lashes: true } },
    { id: "m3", name: "Aïsha", skin: SKINS[4], bodyType: "fem", hairStyle: "afro",  hairColor: HAIRS[5], eyes: EYES[1],
      facialHair: "none", makeup: { lip: "#c0392b", shadow: "#e8a13c", blush: "#c97b6a", lashes: true, sparkle: true } },
    { id: "m4", name: "Lena",  skin: SKINS[1], bodyType: "fem", hairStyle: "pony",  hairColor: HAIRS[4], eyes: EYES[3],
      facialHair: "none", makeup: { lip: "#e8714f", blush: "#ef9a9a", lashes: true } },
    { id: "m5", name: "Théo",  skin: SKINS[3], bodyType: "masc", hairStyle: "quiff", hairColor: HAIRS[0], eyes: EYES[1],
      facialHair: "beard", makeup: { lip: "#b07a6a", blush: "#d98a7a", lashes: false } },
  ];
  const I = (name, category, subtype, color, pattern, season, fav) =>
    ({ id: uid("it"), name, category, subtype, color, pattern: pattern || "solid",
       season: season || "all", status: "clean", favorite: !!fav, timesWorn: 0, lastWorn: null, photo: null, notes: "" });
  const items = [
    // tops
    I("White tee",          "top", "tshirt", "#ffffff", "solid", "all", true),
    I("Green tee",          "top", "tshirt", "#7cb083", "solid", "summer"),
    I("Black tank",         "top", "tank", "#222222", "solid", "summer"),
    I("Pink crop top",      "top", "tank", "#f48fb1", "solid", "summer", true),
    I("Lilac cami",         "top", "cami", "#c3a6e0", "solid", "spring"),
    I("Striped blouse",     "top", "blouse", "#64b5f6", "stripes", "spring"),
    I("White blouse",       "top", "blouse", "#fbfbf7", "solid", "all"),
    I("Red longsleeve",     "top", "longsleeve", "#d65a5a", "solid", "all"),
    I("Cream knit sweater", "top", "sweater", "#e0c08a", "solid", "winter", true),
    I("Mustard sweater",    "top", "sweater", "#e0a740", "solid", "fall"),
    // bottoms
    I("Blue jeans",         "bottom", "jeans", "#5c7aa8", "solid", "all", true),
    I("Light wash jeans",   "bottom", "jeans", "#9db6d4", "solid", "all"),
    I("Black leggings",     "bottom", "leggings", "#2b2b2b", "solid", "all"),
    I("Beige trousers",     "bottom", "pants", "#cbb48f", "solid", "all"),
    I("Plaid skirt",        "bottom", "skirt", "#c0566a", "plaid", "fall"),
    I("Black mini skirt",   "bottom", "skirt", "#222222", "solid", "all"),
    I("Pleated midi skirt", "bottom", "skirt", "#b6889c", "solid", "spring"),
    I("Denim shorts",       "bottom", "shorts", "#7c9ec9", "solid", "summer"),
    // dresses
    I("Floral sundress",    "dress", "dress", "#f06292", "floral", "summer", true),
    I("Little black dress", "dress", "dress", "#1c1c1c", "solid", "all"),
    I("Polka dot dress",    "dress", "dress", "#e57ba0", "dots", "spring"),
    I("Red gown",           "dress", "gown", "#c0392b", "solid", "all", true),
    I("Sage maxi dress",    "dress", "maxi", "#a7bf94", "solid", "summer"),
    // outerwear
    I("Camel coat",         "outerwear", "coat", "#c79a63", "solid", "winter", true),
    I("Trench coat",        "outerwear", "coat", "#cbb48f", "solid", "fall"),
    I("Denim jacket",       "outerwear", "jacket", "#6f8fbd", "solid", "spring"),
    I("Black leather jacket","outerwear", "jacket", "#2a2a2a", "solid", "all"),
    I("Pink cardigan",      "outerwear", "cardigan", "#f3a6c4", "solid", "spring", true),
    // shoes
    I("White sneakers",     "shoes", "sneakers", "#f2f2f2", "solid", "all", true),
    I("Ankle boots",        "shoes", "boots", "#5a3a2b", "solid", "fall"),
    I("Combat boots",       "shoes", "boots", "#222222", "solid", "all"),
    I("Strappy heels",      "shoes", "heels", "#d4af37", "solid", "all"),
    I("Tan sandals",        "shoes", "sandals", "#caa06f", "solid", "summer"),
    I("Ballet flats",       "shoes", "flats", "#f3b8cd", "solid", "spring"),
    // headwear
    I("Wool beanie",        "headwear", "beanie", "#9575cd", "solid", "winter"),
    I("Sun hat",            "headwear", "hat", "#e6c98a", "solid", "summer"),
    I("Pink cap",           "headwear", "cap", "#f48fb1", "solid", "all"),
    I("Bow headband",       "headwear", "headband", "#e84a7f", "solid", "all"),
    // accessories
    I("Gold necklace",      "accessory", "necklace", "#d4af37", "solid", "all", true),
    I("Tote bag",           "accessory", "bag", "#b07d56", "solid", "all"),
    I("Round glasses",      "accessory", "glasses", "#3a3a3a", "solid", "all"),
    I("Silk scarf",         "accessory", "scarf", "#e57ba0", "floral", "fall"),
    I("Hoop earrings",      "accessory", "earrings", "#d4af37", "solid", "all"),
    I("Brown belt",         "accessory", "belt", "#7a4a2b", "solid", "all"),
  ];
  const byName = {}; items.forEach(i => { byName[i.name] = i.id; });
  const L = (name, slots) => ({
    id: uid("of"), name, preset: true, modelId: null,
    slots: Object.fromEntries(Object.entries(slots).map(([k, v]) => [k, byName[v]]).filter(([, v]) => v)),
  });
  const savedOutfits = [
    L("Coffee run",    { top: "White tee", outerwear: "Denim jacket", bottom: "Blue jeans", shoes: "White sneakers", accessory: "Tote bag" }),
    L("Brunch cutie",  { dress: "Floral sundress", shoes: "Tan sandals", headwear: "Sun hat" }),
    L("Soirée",        { dress: "Little black dress", shoes: "Strappy heels", accessory: "Gold necklace" }),
    L("Cozy day",      { top: "Cream knit sweater", bottom: "Beige trousers", shoes: "Ankle boots" }),
    L("Y2K baddie",    { top: "Pink crop top", bottom: "Black mini skirt", shoes: "Combat boots", accessory: "Hoop earrings" }),
    L("Matcha walk",   { top: "Lilac cami", outerwear: "Pink cardigan", bottom: "Light wash jeans", shoes: "Ballet flats" }),
    L("Red carpet",    { dress: "Red gown", shoes: "Strappy heels", accessory: "Gold necklace" }),
    L("Cool girl",     { top: "Black tank", outerwear: "Black leather jacket", bottom: "Blue jeans", shoes: "Combat boots", accessory: "Round glasses" }),
    L("Picnic",        { dress: "Polka dot dress", shoes: "Ballet flats", headwear: "Bow headband" }),
    L("Autumn stroll", { top: "Mustard sweater", bottom: "Plaid skirt", shoes: "Ankle boots", accessory: "Silk scarf" }),
    L("Beach club",    { top: "Green tee", bottom: "Denim shorts", shoes: "Tan sandals", headwear: "Pink cap" }),
    L("Boss mode",     { top: "White blouse", outerwear: "Trench coat", bottom: "Beige trousers", shoes: "Strappy heels" }),
  ];
  const cafe = { looks: {}, drinks: {}, lines: {} };
  models.forEach((m, i) => { cafe.looks[m.id] = { ...savedOutfits[i % savedOutfits.length].slots }; });

  return {
    models, activeModelId: "m1", items,
    outfit: {}, locks: {},
    savedOutfits, cafe,
    season: "all",
    filters: { category: "all", status: "all", search: "" },
    tab: "studio",
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      state = JSON.parse(raw); _seq = state._seq || state.items.length + 50;
      if (!state.cafe) state.cafe = { looks: {}, drinks: {}, lines: {} };
      return;
    }
  } catch (e) { console.warn("load failed", e); }
  state = defaultState();
  save();
}
function save() {
  state._seq = _seq;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  catch (e) { toast("Couldn't save — storage full?"); }
}

/* ---------- derived ---------- */
const itemById = id => state.items.find(i => i.id === id) || null;
const itemsByIdMap = () => Object.fromEntries(state.items.map(i => [i.id, i]));
const activeModel = () => state.models.find(m => m.id === state.activeModelId) || state.models[0];
const isAvailable = i => i.status === "clean";
function matchesSeason(i) {
  return state.season === "all" || i.season === "all" || i.season === state.season;
}

/* ===================================================================
 * OUTFIT LOGIC
 * =================================================================== */
function equip(item) {
  const slot = CATEGORIES[item.category].slot;
  if (state.outfit[slot] === item.id) { delete state.outfit[slot]; }      // toggle off
  else {
    state.outfit[slot] = item.id;
    if (slot === "dress") { delete state.outfit.top; delete state.outfit.bottom; }
    if (slot === "top" || slot === "bottom") delete state.outfit.dress;
  }
  save(); render();
}

function clearSlot(slot) { delete state.outfit[slot]; save(); render(); }

function shuffleOutfit() {
  const pool = cat => state.items.filter(i => i.category === cat && isAvailable(i) && matchesSeason(i));
  const pick = arr => arr.length ? arr[Math.floor(rng() * arr.length)] : null;
  const next = {};
  // keep locked slots
  for (const slot of Object.keys(state.locks)) {
    if (state.locks[slot] && state.outfit[slot]) next[slot] = state.outfit[slot];
  }
  const useDress = !next.top && !next.bottom && !next.dress &&
    pool("dress").length && rng() < 0.4;
  if (useDress) {
    const d = pick(pool("dress")); if (d) next.dress = d.id;
  } else if (!next.dress) {
    const t = next.top ? null : pick(pool("top"));
    const b = next.bottom ? null : pick(pool("bottom"));
    if (t) next.top = t.id;
    if (b) next.bottom = b.id;
  }
  if (!next.shoes) { const s = pick(pool("shoes")); if (s) next.shoes = s.id; }
  // optional layers
  const coldish = ["fall", "winter"].includes(state.season);
  if (!next.outerwear && (coldish ? rng() < 0.8 : rng() < 0.35)) {
    const o = pick(pool("outerwear")); if (o) next.outerwear = o.id;
  }
  if (!next.accessory && rng() < 0.6) { const a = pick(pool("accessory")); if (a) next.accessory = a.id; }
  if (!next.headwear && rng() < 0.25) { const h = pick(pool("headwear")); if (h) next.headwear = h.id; }
  state.outfit = next;
  save(); render();
  const filled = Object.keys(next).length;
  if (!filled) toast("No clean items match — do some laundry? 🧺");
}

/* a tiny seeded-ish RNG so shuffles feel varied without Math.random ban issues */
let _rngState = 123456789;
function rng() {
  _rngState = (1103515245 * _rngState + 12345 + (performance.now() | 0)) % 2147483648;
  return _rngState / 2147483648;
}

function wearOutfit() {
  const ids = Object.values(state.outfit).filter(Boolean);
  if (!ids.length) { toast("Nothing on the model yet."); return; }
  const today = new Date().toISOString().slice(0, 10);
  ids.forEach(id => {
    const it = itemById(id);
    if (it) { it.status = "dirty"; it.timesWorn = (it.timesWorn || 0) + 1; it.lastWorn = today; }
  });
  save(); render();
  toast(`Worn ${ids.length} item${ids.length > 1 ? "s" : ""} — moved to laundry 🧺`);
}

function saveCurrentOutfit() {
  const ids = Object.values(state.outfit).filter(Boolean);
  if (!ids.length) { toast("Put something on the model first."); return; }
  const name = prompt("Name this outfit:", "Outfit " + (state.savedOutfits.length + 1));
  if (name === null) return;
  state.savedOutfits.unshift({
    id: uid("of"), name: name.trim() || "Untitled",
    slots: { ...state.outfit }, modelId: state.activeModelId,
  });
  save(); render();
  toast("Saved ✨");
}

function loadOutfit(of) {
  state.outfit = { ...of.slots };
  if (of.modelId) state.activeModelId = of.modelId;
  state.tab = "studio";
  save(); render();
}

/* ===================================================================
 * ITEM CRUD
 * =================================================================== */
function addOrUpdateItem(data, id) {
  if (id) {
    const it = itemById(id);
    if (it) Object.assign(it, data);
  } else {
    state.items.unshift({
      id: uid("it"), status: "clean", favorite: false, timesWorn: 0, lastWorn: null, notes: "", ...data,
    });
  }
  save(); render();
}
function deleteItem(id) {
  state.items = state.items.filter(i => i.id !== id);
  for (const s of Object.keys(state.outfit)) if (state.outfit[s] === id) delete state.outfit[s];
  state.savedOutfits.forEach(o => {
    for (const s of Object.keys(o.slots)) if (o.slots[s] === id) delete o.slots[s];
  });
  save(); render();
}
function setStatus(id, status) { const it = itemById(id); if (it) { it.status = status; save(); render(); } }
function toggleFav(id) { const it = itemById(id); if (it) { it.favorite = !it.favorite; save(); render(); } }
function washAll() {
  let n = 0;
  state.items.forEach(i => { if (i.status !== "clean") { i.status = "clean"; n++; } });
  save(); render();
  toast(n ? `Freshly washed ${n} item${n > 1 ? "s" : ""} ✨` : "Everything's already clean!");
}

/* ===================================================================
 * RENDER
 * =================================================================== */
const app = () => document.getElementById("app");

function render() {
  if (window.World) World.destroy();   // tear down any running play scene
  const root = app();
  root.innerHTML = `
    ${header()}
    <main class="screen">${{
      studio: studioView, cafe: cafeView, world: worldView, closet: closetView,
      outfits: outfitsView, laundry: laundryView, models: modelsView,
    }[state.tab]()}</main>
    ${nav()}
  `;
  if (state.tab === "world" && window.World) {
    const looks = {};
    state.models.forEach(m => { looks[m.id] = state.cafe.looks[m.id] || (state.savedOutfits[0] && state.savedOutfits[0].slots) || {}; });
    World.mount(document.getElementById("world-mount"),
      { models: state.models, activeModelId: state.activeModelId, looks, items: itemsByIdMap() });
  }
  wire();
}

function worldView() {
  return `<section class="world"><div id="world-mount"></div></section>`;
}

function header() {
  const clean = state.items.filter(isAvailable).length;
  return `<header class="topbar">
    <div class="brand"><span class="logo">👗</span><h1>Jade's Closet</h1></div>
    <div class="season-pick">
      ${SEASONS.map(s => `<button class="chip ${state.season === s ? "on" : ""}" data-season="${s}">${s}</button>`).join("")}
    </div>
    <div class="counts"><b>${clean}</b> clean · <b>${state.items.length - clean}</b> in wash</div>
  </header>`;
}

function nav() {
  const tabs = [["studio", "Studio", "🪞"], ["cafe", "Café", "☕"], ["world", "World", "👹"],
    ["closet", "Closet", "👚"], ["outfits", "Looks", "✨"], ["laundry", "Laundry", "🧺"], ["models", "Cast", "🙋"]];
  return `<nav class="bottomnav">${tabs.map(([id, l, e]) =>
    `<button class="navbtn ${state.tab === id ? "on" : ""}" data-tab="${id}">
      <span class="ne">${e}</span><span>${l}</span>
      ${id === "laundry" && state.items.some(i => i.status !== "clean")
        ? `<span class="dot"></span>` : ""}</button>`).join("")}</nav>`;
}

/* ---------- STUDIO ---------- */
function studioView() {
  const model = activeModel();
  const map = itemsByIdMap();
  const svg = Avatar.renderAvatar(model, state.outfit, map);
  const slotRows = SLOT_ORDER.filter(s => !(s === "dress" && (state.outfit.top || state.outfit.bottom)))
    .filter(s => !((s === "top" || s === "bottom") && state.outfit.dress))
    .map(slot => {
      const it = map[state.outfit[slot]];
      const locked = state.locks[slot];
      return `<div class="slotrow ${it ? "filled" : ""}">
        <button class="lockbtn ${locked ? "on" : ""}" data-lock="${slot}" title="lock">${locked ? "🔒" : "🔓"}</button>
        <span class="slotname">${slot}</span>
        <span class="slotval">${it ? it.name : "<i>empty</i>"}</span>
        ${it ? `<button class="x" data-clearslot="${slot}">✕</button>` : ""}
      </div>`;
    }).join("");

  return `<section class="studio">
    <div class="stage">
      <div class="model-frame">${svg}</div>
      <div class="model-tag">${model.name}</div>
    </div>
    <div class="studio-side">
      <div class="actions">
        <button class="btn primary" id="shuffle">🎲 Surprise me</button>
        <button class="btn" id="saveoutfit">💾 Save outfit</button>
        <button class="btn" id="wear">✅ Wear today</button>
      </div>
      <div class="slotlist">${slotRows}</div>
      <p class="hint">Tap items in your <b>Closet</b> to dress the model. Lock 🔒 a piece to keep it while you reshuffle.</p>
    </div>
  </section>`;
}

/* ---------- CAFÉ ---------- */
function cafeBackdrop() {
  const bulbs = [60, 150, 240, 330, 420, 510, 600, 690, 780, 860]
    .map((x, i) => `<circle cx="${x}" cy="${44 + (i % 2 ? 10 : 2)}" r="7" fill="${["#f7a8c4", "#f9d78a", "#a8d8f0", "#c3a6e0"][i % 4]}" stroke="#fff" stroke-width="1.5"/>`).join("");
  return `<svg class="cafe-bg" viewBox="0 0 900 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7f1"/><stop offset="1" stop-color="#f3d4e6"/></linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f2"/><stop offset="1" stop-color="#eaf7fb"/></linearGradient>
      <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6c89f"/><stop offset="1" stop-color="#d3ad7f"/></linearGradient>
    </defs>
    <rect width="900" height="306" fill="url(#wall)"/>
    <rect y="300" width="900" height="60" fill="url(#wood)"/>
    <g stroke="#c79f73" stroke-width="2" opacity=".45"><line x1="0" y1="320" x2="900" y2="320"/><line x1="0" y1="342" x2="900" y2="342"/></g>
    <!-- window -->
    <rect x="58" y="58" width="206" height="176" rx="10" fill="#fff"/>
    <rect x="70" y="70" width="182" height="152" rx="6" fill="url(#sky)"/>
    <circle cx="224" cy="100" r="15" fill="#fff6c8" opacity=".9"/>
    <path d="M70,200 q40,-28 90,0 q40,-24 90,0 L252,222 L70,222 Z" fill="#bfe0c0"/>
    <line x1="161" y1="70" x2="161" y2="222" stroke="#fff" stroke-width="6"/>
    <line x1="70" y1="146" x2="252" y2="146" stroke="#fff" stroke-width="6"/>
    <rect x="150" y="230" width="36" height="22" rx="4" fill="#d98a6a"/>
    <g fill="#7cb083"><path d="M168,230 C161,212 157,202 159,196 C167,204 169,216 168,230Z"/><path d="M168,230 C175,212 179,202 177,196 C169,204 167,216 168,230Z"/></g>
    <!-- string lights -->
    <path d="M0,30 Q150,70 300,32 T600,30 T900,34" fill="none" stroke="#c9a36a" stroke-width="2"/>
    ${bulbs}
    <!-- framed heart art -->
    <g transform="translate(560,78)"><rect width="80" height="92" rx="6" fill="#fff" stroke="#d6a98f" stroke-width="4"/>
      <path d="M40,36 C34,24 16,26 16,42 C16,56 40,70 40,70 C40,70 64,56 64,42 C64,26 46,24 40,36 Z" fill="#f48fb1"/></g>
    <!-- wall shelf with pots -->
    <g transform="translate(676,150)"><rect x="0" y="40" width="156" height="8" rx="3" fill="#cfa06f"/>
      <rect x="14" y="16" width="24" height="24" rx="4" fill="#e8a06a"/><path d="M26,16 C20,2 16,-2 24,-4 C28,4 28,10 26,16Z" fill="#7cb083"/>
      <rect x="64" y="20" width="22" height="20" rx="4" fill="#b6889c"/><circle cx="75" cy="14" r="9" fill="#9ccc79"/>
      <rect x="110" y="14" width="24" height="26" rx="4" fill="#8fb8d8"/><path d="M122,14 C114,0 112,-6 120,-6 C124,2 126,8 122,14Z" fill="#7cb083"/></g>
    <!-- hanging café sign -->
    <g transform="translate(382,38)"><line x1="40" y1="0" x2="40" y2="20" stroke="#b98a5a" stroke-width="2"/>
      <rect x="-2" y="20" width="84" height="34" rx="9" fill="#fff" stroke="#d6a98f" stroke-width="3"/>
      <text x="40" y="44" text-anchor="middle" font-family="Fraunces, serif" font-size="21" fill="#d6629b">café ♡</text></g>
    <!-- bistro table -->
    <g transform="translate(792,236)"><ellipse cx="44" cy="6" rx="46" ry="11" fill="#ecceb2"/><rect x="40" y="12" width="8" height="52" fill="#cfa06f"/><ellipse cx="44" cy="64" rx="28" ry="7" fill="#cfa06f"/>
      <path d="M32,-8 L56,-8 L53,8 L35,8 Z" fill="#eafaf3" stroke="#3f2a3a" stroke-width="1.5"/><path d="M34,-1 L54,-1 L53,8 L35,8 Z" fill="#9ccc79"/></g>
  </svg>`;
}

function cafeView() {
  const map = itemsByIdMap();
  const cafe = state.cafe;
  const figs = state.models.map(m => {
    const look = cafe.looks[m.id] || {};
    const drink = cafe.drinks[m.id] || null;
    const line = cafe.lines[m.id];
    const svg = Avatar.renderAvatar(m, look, map, { flat: true, drink });
    return `<div class="cafe-model">
      <div class="bubble ${line ? "" : "hide"}">${line ? esc(line) : ""}</div>
      <div class="cafe-fig">${svg}</div>
      <div class="cafe-name">${esc(m.name)} ${drink === "matcha" ? "🍵" : drink === "coffee" ? "☕" : ""}</div>
      <div class="cafe-ctrls">
        <button class="mini ${drink === "coffee" ? "on" : ""}" data-cafedrink="${m.id}|coffee" title="coffee">☕</button>
        <button class="mini ${drink === "matcha" ? "on" : ""}" data-cafedrink="${m.id}|matcha" title="matcha">🍵</button>
        <button class="mini" data-cafeline="${m.id}" title="say something">💬</button>
      </div>
    </div>`;
  }).join("");
  return `<section class="cafe">
    <div class="cafe-bar">
      <button class="btn primary" id="cafe-chat">💬 Let them gossip</button>
      <button class="btn" id="cafe-looks">🎲 New looks</button>
      <button class="btn" id="cafe-coffee">☕ Coffee round</button>
      <button class="btn" id="cafe-matcha">🍵 Matcha round</button>
    </div>
    <div class="cafe-scene">
      <div class="cafe-inner" style="min-width:${state.models.length * 176 + 30}px">
        ${cafeBackdrop()}
        <div class="cafe-row">${figs}</div>
      </div>
    </div>
    <p class="hint cafe-hint">Their looks come from your saved <b>Looks</b>. Tap ☕/🍵 to hand them a drink, 💬 to make them gossip. Change a model's makeup &amp; hair over in <b>Cast</b>.</p>
  </section>`;
}

function rngLine() { return CAFE_LINES[Math.floor(rng() * CAFE_LINES.length)]; }
function cafeGossip() { state.models.forEach(m => { state.cafe.lines[m.id] = rngLine(); }); save(); render(); }
function cafeLine(id) { state.cafe.lines[id] = rngLine(); save(); render(); }
function cafeNewLooks() {
  const presets = state.savedOutfits.filter(o => o.preset);
  const pool = presets.length ? presets : state.savedOutfits;
  if (!pool.length) { toast("Save some Looks first ✨"); return; }
  state.models.forEach(m => { const o = pool[Math.floor(rng() * pool.length)]; state.cafe.looks[m.id] = { ...o.slots }; });
  save(); render();
}
function cafeDrink(id, type) { state.cafe.drinks[id] = state.cafe.drinks[id] === type ? null : type; save(); render(); }
function cafeRound(type) {
  state.models.forEach(m => { state.cafe.drinks[m.id] = type; }); save(); render();
  toast(type === "matcha" ? "Matcha for everyone 🍵💚" : "Coffee round on the house ☕✨");
}

/* ---------- CLOSET ---------- */
function closetView() {
  const f = state.filters;
  let list = state.items.slice();
  if (f.category !== "all") list = list.filter(i => i.category === f.category);
  if (f.status !== "all") list = list.filter(i => f.status === "clean" ? isAvailable(i) : !isAvailable(i));
  if (f.search) { const q = f.search.toLowerCase(); list = list.filter(i => i.name.toLowerCase().includes(q)); }
  list.sort((a, b) => (b.favorite - a.favorite) || a.name.localeCompare(b.name));

  const cats = ["all", ...Object.keys(CATEGORIES)];
  const cards = list.map(itemCard).join("") ||
    `<p class="empty">No items here yet. Tap <b>+ Add</b> to start her wardrobe.</p>`;

  return `<section class="closet">
    <div class="toolbar">
      <input id="search" class="search" placeholder="Search…" value="${esc(f.search)}"/>
      <button class="btn primary" id="additem">+ Add item</button>
    </div>
    <div class="filters">
      ${cats.map(c => `<button class="chip ${f.category === c ? "on" : ""}" data-cat="${c}">${c === "all" ? "All" : CATEGORIES[c].label}</button>`).join("")}
      <span class="sep"></span>
      ${["all", "clean", "dirty"].map(s => `<button class="chip ${f.status === s ? "on" : ""}" data-status="${s}">${s === "dirty" ? "in wash" : s}</button>`).join("")}
    </div>
    <div class="grid">${cards}</div>
  </section>`;
}

function itemCard(i) {
  const equipped = Object.values(state.outfit).includes(i.id);
  const icon = i.photo
    ? `<img class="thumb" src="${i.photo}" alt=""/>`
    : `<div class="thumb svgthumb" style="--c:${i.color}">${Avatar.renderItemIcon(i)}</div>`;
  return `<div class="card ${equipped ? "equipped" : ""} ${!isAvailable(i) ? "dirty" : ""}" data-item="${i.id}">
    <button class="fav ${i.favorite ? "on" : ""}" data-fav="${i.id}">${i.favorite ? "★" : "☆"}</button>
    ${icon}
    <div class="cardbody">
      <div class="cardname">${esc(i.name)}</div>
      <div class="cardmeta">${i.subtype} · <span class="dotc" style="background:${i.color}"></span>${i.season !== "all" ? " · " + i.season : ""}</div>
    </div>
    <div class="cardfoot">
      <button class="mini ${equipped ? "on" : ""}" data-equip="${i.id}">${equipped ? "on model" : "wear"}</button>
      <button class="mini" data-status='${i.id}|${isAvailable(i) ? "dirty" : "clean"}'>${isAvailable(i) ? "🧺" : "✨"}</button>
      <button class="mini" data-edit="${i.id}">✏️</button>
    </div>
    ${!isAvailable(i) ? `<span class="badge">in wash</span>` : ""}
  </div>`;
}

/* ---------- OUTFITS ---------- */
function outfitsView() {
  if (!state.savedOutfits.length)
    return `<section class="outfits"><p class="empty">No saved outfits yet.<br/>Build one in the <b>Studio</b> and hit 💾 Save.</p></section>`;
  const map = itemsByIdMap();
  const cards = state.savedOutfits.map(of => {
    const model = state.models.find(m => m.id === of.modelId) || activeModel();
    const svg = Avatar.renderAvatar(model, of.slots, map, { flat: true });
    const names = Object.values(of.slots).map(id => map[id]).filter(Boolean).map(i => i.name);
    return `<div class="ocard">
      <div class="opreview">${svg}</div>
      <div class="obody">
        <div class="cardname">${esc(of.name)}</div>
        <div class="cardmeta">${names.slice(0, 4).join(", ")}${names.length > 4 ? "…" : ""}</div>
        <div class="cardfoot">
          <button class="mini on" data-loadoutfit="${of.id}">Try on</button>
          <button class="mini" data-deloutfit="${of.id}">🗑</button>
        </div>
      </div>
    </div>`;
  }).join("");
  return `<section class="outfits"><div class="ogrid">${cards}</div></section>`;
}

/* ---------- LAUNDRY ---------- */
function laundryView() {
  const dirty = state.items.filter(i => !isAvailable(i));
  const body = dirty.length
    ? `<div class="grid">${dirty.map(itemCard).join("")}</div>`
    : `<p class="empty">🧺 Laundry basket is empty — everything's clean!</p>`;
  return `<section class="laundry">
    <div class="toolbar">
      <div class="counts big">${dirty.length} item${dirty.length !== 1 ? "s" : ""} waiting</div>
      ${dirty.length ? `<button class="btn primary" id="washall">✨ Wash everything</button>` : ""}
    </div>
    ${body}
  </section>`;
}

/* ---------- MODELS ---------- */
function modelsView() {
  const cards = state.models.map(m => {
    const svg = Avatar.renderAvatar(m, {}, {}, { flat: true });
    return `<div class="mcard ${m.id === state.activeModelId ? "on" : ""}" data-model="${m.id}">
      <div class="mprev">${svg}</div>
      <div class="mname">${esc(m.name)}</div>
      <div class="cardfoot">
        <button class="mini ${m.id === state.activeModelId ? "on" : ""}" data-usemodel="${m.id}">${m.id === state.activeModelId ? "selected" : "use"}</button>
        <button class="mini" data-editmodel="${m.id}">✏️</button>
        ${state.models.length > 1 ? `<button class="mini" data-delmodel="${m.id}">🗑</button>` : ""}
      </div>
    </div>`;
  }).join("");
  return `<section class="models">
    <div class="toolbar"><div class="counts big">Your models</div><button class="btn primary" id="addmodel">+ New model</button></div>
    <div class="mgrid">${cards}</div>
  </section>`;
}

/* ===================================================================
 * MODALS
 * =================================================================== */
function openItemModal(id) {
  const it = id ? itemById(id) : null;
  const data = it || { category: "top", subtype: "tshirt", color: SWATCHES[0], pattern: "solid", season: "all", name: "" };
  const subOpts = cat => CATEGORIES[cat].subtypes.map(s => `<option value="${s}" ${data.subtype === s ? "selected" : ""}>${s}</option>`).join("");
  modal(`
    <h2>${it ? "Edit item" : "New item"}</h2>
    <label>Name<input id="f-name" value="${esc(data.name)}" placeholder="e.g. Blue linen blouse"/></label>
    <div class="row2">
      <label>Category<select id="f-cat">${Object.entries(CATEGORIES).map(([k, v]) => `<option value="${k}" ${data.category === k ? "selected" : ""}>${v.label}</option>`).join("")}</select></label>
      <label>Type<select id="f-sub">${subOpts(data.category)}</select></label>
    </div>
    <label>Colour</label>
    <div class="swatches" id="f-swatches">
      ${SWATCHES.map(c => `<button type="button" class="sw ${data.color === c ? "on" : ""}" style="background:${c}" data-sw="${c}"></button>`).join("")}
      <input type="color" id="f-color" value="${data.color}" class="sw custom"/>
    </div>
    <div class="row2">
      <label>Pattern<select id="f-pattern">${PATTERNS.map(p => `<option value="${p}" ${data.pattern === p ? "selected" : ""}>${p}</option>`).join("")}</select></label>
      <label>Season<select id="f-season">${SEASONS.map(s => `<option value="${s}" ${data.season === s ? "selected" : ""}>${s}</option>`).join("")}</select></label>
    </div>
    <label>Photo (optional)<input type="file" id="f-photo" accept="image/*"/></label>
    <div class="preview-mini" id="f-preview"></div>
    <div class="modal-actions">
      ${it ? `<button class="btn danger" id="f-delete">Delete</button>` : "<span></span>"}
      <div>
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" id="f-save">${it ? "Save" : "Add"}</button>
      </div>
    </div>
  `);

  const $ = s => document.querySelector(s);
  let chosen = data.color, photo = data.photo || null;
  const refreshSub = () => { $("#f-sub").innerHTML = subOpts($("#f-cat").value); };
  const previewItem = () => ({
    id: it ? it.id : "preview", name: $("#f-name").value, category: $("#f-cat").value,
    subtype: $("#f-sub").value, color: chosen, pattern: $("#f-pattern").value,
  });
  const drawPreview = () => {
    const pv = previewItem();
    $("#f-preview").innerHTML = photo
      ? `<img src="${photo}" style="height:120px;border-radius:10px"/>`
      : `<div class="svgthumb" style="--c:${chosen};height:140px">${Avatar.renderItemIcon(pv)}</div>`;
  };
  $("#f-cat").addEventListener("change", () => { refreshSub(); drawPreview(); });
  $("#f-sub").addEventListener("change", drawPreview);
  $("#f-pattern").addEventListener("change", drawPreview);
  $("#f-swatches").addEventListener("click", e => {
    const b = e.target.closest("[data-sw]"); if (!b) return;
    chosen = b.dataset.sw; $("#f-color").value = chosen;
    document.querySelectorAll(".sw").forEach(s => s.classList.remove("on"));
    b.classList.add("on"); drawPreview();
  });
  $("#f-color").addEventListener("input", e => {
    chosen = e.target.value; document.querySelectorAll(".sw").forEach(s => s.classList.remove("on")); drawPreview();
  });
  $("#f-photo").addEventListener("change", e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { photo = reader.result; drawPreview(); };
    reader.readAsDataURL(file);
  });
  if (it) $("#f-delete").addEventListener("click", () => { closeModal(); deleteItem(it.id); });
  $("#f-save").addEventListener("click", () => {
    const name = $("#f-name").value.trim();
    if (!name) { $("#f-name").focus(); return; }
    addOrUpdateItem({
      name, category: $("#f-cat").value, subtype: $("#f-sub").value,
      color: chosen, pattern: $("#f-pattern").value, season: $("#f-season").value, photo,
    }, it ? it.id : null);
    closeModal();
  });
  drawPreview();
}

function openModelModal(id) {
  const m = id ? state.models.find(x => x.id === id) : null;
  const base = m || { name: "", skin: SKINS[1], bodyType: "fem", hairStyle: "long", hairColor: HAIRS[1],
    eyes: EYES[1], facialHair: "none", makeup: { lip: LIP_COLORS[1], shadow: "#b06ad4", lashes: true, sparkle: false, brow: false } };
  const draft = JSON.parse(JSON.stringify(base));
  draft.makeup = draft.makeup || {};
  const mk = draft.makeup;
  const swBtn = (val, sel, attr) =>
    `<button type="button" class="sw ${sel ? "on" : ""}" style="background:${val === "none" ? "#fff" : val}" data-${attr}="${val}">${val === "none" ? '<span class="noh">∅</span>' : ""}</button>`;
  modal(`
    <h2>${m ? "Edit model" : "New model"}</h2>
    <label>Name<input id="m-name" value="${esc(base.name)}" placeholder="e.g. Sofia"/></label>
    <label>Body</label>
    <div class="chips">${BODY_TYPES.map(b => `<button type="button" class="chip ${draft.bodyType === b ? "on" : ""}" data-bt="${b}">${b === "fem" ? "femme" : "masc"}</button>`).join("")}</div>
    <label>Skin tone</label>
    <div class="swatches">${SKINS.map(c => swBtn(c, draft.skin === c, "skin")).join("")}</div>
    <label>Hair style</label>
    <div class="chips scrollchips">${HAIR_STYLES.map(s => `<button type="button" class="chip ${draft.hairStyle === s ? "on" : ""}" data-hs="${s}">${s}</button>`).join("")}</div>
    <label>Hair colour</label>
    <div class="swatches">${HAIRS.map(c => swBtn(c, draft.hairColor === c, "hair")).join("")}</div>
    <label>Eyes</label>
    <div class="swatches">${EYES.map(c => swBtn(c, draft.eyes === c, "eyes")).join("")}</div>
    <label>Facial hair</label>
    <div class="chips">${FACIAL_HAIR.map(f => `<button type="button" class="chip ${(draft.facialHair || "none") === f ? "on" : ""}" data-fh="${f}">${f}</button>`).join("")}</div>
    <div class="makeup-box">
      <div class="makeup-title">💄 Makeup</div>
      <label>Lipstick</label>
      <div class="swatches">${LIP_COLORS.map(c => swBtn(c, mk.lip === c, "lip")).join("")}</div>
      <label>Eyeshadow</label>
      <div class="swatches">${SHADOW_COLORS.map(c => swBtn(c, (mk.shadow || "none") === c, "shadow")).join("")}</div>
      <div class="chips">
        <button type="button" class="chip ${mk.lashes !== false ? "on" : ""}" data-mk="lashes">lashes</button>
        <button type="button" class="chip ${mk.sparkle ? "on" : ""}" data-mk="sparkle">sparkle ✨</button>
        <button type="button" class="chip ${mk.brow ? "on" : ""}" data-mk="brow">bold brows</button>
        <button type="button" class="chip ${mk.blush ? "on" : ""}" data-mk="blush">extra blush</button>
      </div>
    </div>
    <div class="preview-mini" id="m-preview"></div>
    <div class="modal-actions">
      ${m && state.models.length > 1 ? `<button class="btn danger" id="m-delete">Delete</button>` : "<span></span>"}
      <div>
        <button class="btn" data-close>Cancel</button>
        <button class="btn primary" id="m-save">${m ? "Save" : "Create"}</button>
      </div>
    </div>
  `);
  const $ = s => document.querySelector(s);
  const draw = () => { $("#m-preview").innerHTML = Avatar.renderAvatar(draft, {}, {}, { flat: true }); };
  const pick = (sel, set) => document.querySelectorAll(sel).forEach(b =>
    b.addEventListener("click", () => { set(b); markOne(sel, b); draw(); }));
  pick("[data-bt]", b => draft.bodyType = b.dataset.bt);
  pick("[data-skin]", b => draft.skin = b.dataset.skin);
  pick("[data-hs]", b => draft.hairStyle = b.dataset.hs);
  pick("[data-hair]", b => draft.hairColor = b.dataset.hair);
  pick("[data-eyes]", b => draft.eyes = b.dataset.eyes);
  pick("[data-fh]", b => draft.facialHair = b.dataset.fh);
  pick("[data-lip]", b => mk.lip = b.dataset.lip);
  pick("[data-shadow]", b => mk.shadow = b.dataset.shadow === "none" ? null : b.dataset.shadow);
  document.querySelectorAll("[data-mk]").forEach(b => b.addEventListener("click", () => {
    const k = b.dataset.mk;
    if (k === "lashes") mk.lashes = mk.lashes === false;
    else if (k === "blush") mk.blush = mk.blush ? null : "#ef9a9a";
    else mk[k] = !mk[k];
    b.classList.toggle("on"); draw();
  }));
  if (m && state.models.length > 1) $("#m-delete").addEventListener("click", () => {
    closeModal();
    state.models = state.models.filter(x => x.id !== m.id);
    if (state.activeModelId === m.id) state.activeModelId = state.models[0].id;
    save(); render();
  });
  $("#m-save").addEventListener("click", () => {
    const name = $("#m-name").value.trim() || "Model";
    if (m) { Object.assign(m, draft, { name }); }
    else { const nm = { id: uid("m"), ...draft, name }; state.models.push(nm); state.activeModelId = nm.id; }
    save(); closeModal(); render();
  });
  draw();
}
function markOne(sel, btn) { document.querySelectorAll(sel).forEach(x => x.classList.remove("on")); btn.classList.add("on"); }

/* ---------- modal plumbing ---------- */
function modal(inner) {
  const wrap = document.createElement("div");
  wrap.className = "modal-back";
  wrap.innerHTML = `<div class="modal" role="dialog">${inner}</div>`;
  wrap.addEventListener("click", e => { if (e.target === wrap || e.target.hasAttribute("data-close")) closeModal(); });
  document.body.appendChild(wrap);
}
function closeModal() { const m = document.querySelector(".modal-back"); if (m) m.remove(); }

/* ---------- toast ---------- */
let toastT = null;
function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2400);
}

/* ===================================================================
 * EVENT WIRING (delegation, re-run each render)
 * =================================================================== */
function wire() {
  const root = app();
  root.onclick = e => {
    const t = e.target;
    const d = (k) => t.closest(`[data-${k}]`)?.dataset[k];
    if (t.closest("[data-tab]")) { state.tab = t.closest("[data-tab]").dataset.tab; save(); render(); return; }
    if (t.closest("[data-season]")) { state.season = t.closest("[data-season]").dataset.season; save(); render(); return; }
    if (t.closest("[data-cat]")) { state.filters.category = t.closest("[data-cat]").dataset.cat; save(); render(); return; }
    if (t.closest("[data-status]") && t.closest("[data-status]").dataset.status.indexOf("|") === -1) {
      state.filters.status = t.closest("[data-status]").dataset.status; save(); render(); return; }

    if (t.id === "shuffle") return shuffleOutfit();
    if (t.id === "saveoutfit") return saveCurrentOutfit();
    if (t.id === "wear") return wearOutfit();
    if (t.id === "washall") return washAll();
    if (t.id === "additem") return openItemModal();
    if (t.id === "addmodel") return openModelModal();

    if (t.id === "cafe-chat") return cafeGossip();
    if (t.id === "cafe-looks") return cafeNewLooks();
    if (t.id === "cafe-coffee") return cafeRound("coffee");
    if (t.id === "cafe-matcha") return cafeRound("matcha");
    if (t.closest("[data-cafedrink]")) {
      const [id, ty] = t.closest("[data-cafedrink]").dataset.cafedrink.split("|"); return cafeDrink(id, ty); }
    if (t.closest("[data-cafeline]")) return cafeLine(t.closest("[data-cafeline]").dataset.cafeline);

    if (d("lock") !== undefined && t.closest("[data-lock]")) {
      const s = t.closest("[data-lock]").dataset.lock; state.locks[s] = !state.locks[s]; save(); render(); return; }
    if (t.closest("[data-clearslot]")) return clearSlot(t.closest("[data-clearslot]").dataset.clearslot);

    if (t.closest("[data-equip]")) return equip(itemById(t.closest("[data-equip]").dataset.equip));
    if (t.closest("[data-fav]")) return toggleFav(t.closest("[data-fav]").dataset.fav);
    if (t.closest("[data-edit]")) return openItemModal(t.closest("[data-edit]").dataset.edit);
    if (t.closest("[data-status]")) {
      const [id, st] = t.closest("[data-status]").dataset.status.split("|"); return setStatus(id, st); }

    if (t.closest("[data-loadoutfit]")) return loadOutfit(state.savedOutfits.find(o => o.id === t.closest("[data-loadoutfit]").dataset.loadoutfit));
    if (t.closest("[data-deloutfit]")) {
      const id = t.closest("[data-deloutfit]").dataset.deloutfit;
      state.savedOutfits = state.savedOutfits.filter(o => o.id !== id); save(); render(); return; }

    if (t.closest("[data-usemodel]")) { state.activeModelId = t.closest("[data-usemodel]").dataset.usemodel; state.tab = "studio"; save(); render(); return; }
    if (t.closest("[data-editmodel]")) return openModelModal(t.closest("[data-editmodel]").dataset.editmodel);
    if (t.closest("[data-delmodel]")) {
      const id = t.closest("[data-delmodel]").dataset.delmodel;
      if (state.models.length <= 1) return;
      state.models = state.models.filter(m => m.id !== id);
      if (state.activeModelId === id) state.activeModelId = state.models[0].id;
      save(); render(); return; }

    // tap card body (not a button) → edit
    const card = t.closest(".card");
    if (card && !t.closest("button")) return openItemModal(card.dataset.item);
  };
  const search = document.getElementById("search");
  if (search) search.oninput = e => { state.filters.search = e.target.value; const v = e.target.value;
    // light re-render preserving focus
    const grid = document.querySelector(".grid");
    let list = state.items.slice();
    const f = state.filters;
    if (f.category !== "all") list = list.filter(i => i.category === f.category);
    if (f.status !== "all") list = list.filter(i => f.status === "clean" ? isAvailable(i) : !isAvailable(i));
    if (v) { const q = v.toLowerCase(); list = list.filter(i => i.name.toLowerCase().includes(q)); }
    list.sort((a, b) => (b.favorite - a.favorite) || a.name.localeCompare(b.name));
    if (grid) grid.innerHTML = list.map(itemCard).join("") || `<p class="empty">No matches.</p>`;
  };
}

/* ---------- utils ---------- */
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

/* ---------- boot ---------- */
load();
render();
window._dr = { state, save, render, reset: () => { localStorage.removeItem(STORE_KEY); load(); render(); } };
