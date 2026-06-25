/* app.js — state, persistence and UI for the Dressing Room.
 * Vanilla JS, no build step. Data lives in localStorage. */

const STORE_KEY = "dressingRoom.v2";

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
const HAIR_STYLES = ["long", "wavy", "bob", "pixie", "bun", "pony", "curly", "afro", "headscarf"];
const EYES = ["#4a3b42", "#5b3a29", "#3b5a3b", "#3b5a7a", "#6b6b6b"];

/* ---------- id helper (no Date.now / random needed for determinism) ---------- */
let _seq = 0;
function uid(prefix) { _seq += 1; return `${prefix}-${_seq}-${(performance.now() | 0).toString(36)}`; }

/* ===================================================================
 * STATE
 * =================================================================== */
let state = null;

function defaultState() {
  const models = [
    { id: "m1", name: "Mara",  skin: SKINS[0], hairStyle: "long",  hairColor: HAIRS[1], eyes: EYES[1] },
    { id: "m2", name: "Yuki",  skin: SKINS[1], hairStyle: "bob",   hairColor: HAIRS[5], eyes: EYES[0] },
    { id: "m3", name: "Aïsha", skin: SKINS[4], hairStyle: "afro",  hairColor: HAIRS[5], eyes: EYES[1] },
    { id: "m4", name: "Lena",  skin: SKINS[1], hairStyle: "pony",  hairColor: HAIRS[4], eyes: EYES[3] },
  ];
  const I = (name, category, subtype, color, pattern, season, fav) =>
    ({ id: uid("it"), name, category, subtype, color, pattern: pattern || "solid",
       season: season || "all", status: "clean", favorite: !!fav, timesWorn: 0, lastWorn: null, photo: null, notes: "" });
  const items = [
    I("White tee",          "top", "tshirt", "#ffffff", "solid", "all", true),
    I("Black tank",         "top", "tank", "#222222", "solid", "summer"),
    I("Striped blouse",     "top", "blouse", "#64b5f6", "stripes", "spring"),
    I("Cream knit sweater", "top", "sweater", "#e0c08a", "solid", "winter", true),
    I("Blue jeans",         "bottom", "jeans", "#5c7aa8", "solid", "all", true),
    I("Black leggings",     "bottom", "leggings", "#2b2b2b", "solid", "all"),
    I("Plaid skirt",        "bottom", "skirt", "#c0566a", "plaid", "fall"),
    I("Denim shorts",       "bottom", "shorts", "#7c9ec9", "solid", "summer"),
    I("Floral sundress",    "dress", "dress", "#f06292", "floral", "summer", true),
    I("Little black dress", "dress", "dress", "#1c1c1c", "solid", "all"),
    I("Camel coat",         "outerwear", "coat", "#c79a63", "solid", "winter", true),
    I("Denim jacket",       "outerwear", "jacket", "#6f8fbd", "solid", "spring"),
    I("White sneakers",     "shoes", "sneakers", "#f2f2f2", "solid", "all", true),
    I("Ankle boots",        "shoes", "boots", "#5a3a2b", "solid", "fall"),
    I("Strappy heels",      "shoes", "heels", "#d4af37", "solid", "all"),
    I("Wool beanie",        "headwear", "beanie", "#9575cd", "solid", "winter"),
    I("Sun hat",            "headwear", "hat", "#e6c98a", "solid", "summer"),
    I("Gold necklace",      "accessory", "necklace", "#d4af37", "solid", "all", true),
    I("Tote bag",           "accessory", "bag", "#b07d56", "solid", "all"),
  ];
  return {
    models, activeModelId: "m1", items,
    outfit: {}, locks: {},
    savedOutfits: [],
    season: "all",
    filters: { category: "all", status: "all", search: "" },
    tab: "studio",
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { state = JSON.parse(raw); _seq = state._seq || state.items.length + 50; return; }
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
  const root = app();
  root.innerHTML = `
    ${header()}
    <main class="screen">${{
      studio: studioView, closet: closetView, outfits: outfitsView,
      laundry: laundryView, models: modelsView,
    }[state.tab]()}</main>
    ${nav()}
  `;
  wire();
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
  const tabs = [["studio", "Studio", "🪞"], ["closet", "Closet", "👚"],
    ["outfits", "Outfits", "✨"], ["laundry", "Laundry", "🧺"], ["models", "Models", "🙋‍♀️"]];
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
  const data = m || { name: "", skin: SKINS[1], hairStyle: "long", hairColor: HAIRS[1], eyes: EYES[1] };
  modal(`
    <h2>${m ? "Edit model" : "New model"}</h2>
    <label>Name<input id="m-name" value="${esc(data.name)}" placeholder="e.g. Sofia"/></label>
    <label>Skin tone</label>
    <div class="swatches">${SKINS.map(c => `<button type="button" class="sw ${data.skin === c ? "on" : ""}" style="background:${c}" data-skin="${c}"></button>`).join("")}</div>
    <label>Hair style</label>
    <div class="chips">${HAIR_STYLES.map(s => `<button type="button" class="chip ${data.hairStyle === s ? "on" : ""}" data-hs="${s}">${s}</button>`).join("")}</div>
    <label>Hair colour</label>
    <div class="swatches">${HAIRS.map(c => `<button type="button" class="sw ${data.hairColor === c ? "on" : ""}" style="background:${c}" data-hair="${c}"></button>`).join("")}</div>
    <div class="preview-mini" id="m-preview"></div>
    <div class="modal-actions"><span></span><div>
      <button class="btn" data-close>Cancel</button>
      <button class="btn primary" id="m-save">${m ? "Save" : "Create"}</button>
    </div></div>
  `);
  const draft = { ...data };
  const $ = s => document.querySelector(s);
  const draw = () => { $("#m-preview").innerHTML = Avatar.renderAvatar(draft, {}, {}, { flat: true }); };
  document.querySelectorAll("[data-skin]").forEach(b => b.addEventListener("click", () => {
    draft.skin = b.dataset.skin; markOne("[data-skin]", b); draw();
  }));
  document.querySelectorAll("[data-hair]").forEach(b => b.addEventListener("click", () => {
    draft.hairColor = b.dataset.hair; markOne("[data-hair]", b); draw();
  }));
  document.querySelectorAll("[data-hs]").forEach(b => b.addEventListener("click", () => {
    draft.hairStyle = b.dataset.hs; markOne("[data-hs]", b); draw();
  }));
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
