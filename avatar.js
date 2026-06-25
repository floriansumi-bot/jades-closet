/* avatar.js — the dressable SVG model ("paper doll").
 * Pure functions: given a model (body/hair) + an outfit (item per slot),
 * return an SVG string. No DOM, no state. app.js wires it up.
 */

const OUTLINE = "#3f2a3a";          // shared illustration outline
const BLUSH = "#ef9a9a";

/* ---------- little colour helpers ---------- */
function clamp(n) { return Math.max(0, Math.min(255, n)); }
function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const f = h.length === 3 ? h.split("").map(c => c + c).join("") : h;
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
}
function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map(v => clamp(Math.round(v)).toString(16).padStart(2, "0")).join("");
}
function shade(hex, amt) {           // amt -1..1 (neg darker, pos lighter)
  const [r, g, b] = hexToRgb(hex);
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  return rgbToHex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p);
}
/* perceived luminance, to pick readable contrast on a colour */
function isLight(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 150;
}

/* ---------- patterns ---------- */
/* Builds a <pattern> def for an item if it isn't solid. fill() returns the
 * url() reference or the plain colour. */
function patternDef(item) {
  if (!item || !item.pattern || item.pattern === "solid") return "";
  const id = "pat-" + item.id;
  const base = item.color;
  const ink = isLight(base) ? shade(base, -0.45) : shade(base, 0.55);
  switch (item.pattern) {
    case "stripes":
      return `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">
        <rect width="14" height="14" fill="${base}"/>
        <rect width="14" height="7" fill="${ink}"/></pattern>`;
    case "dots":
      return `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" fill="${base}"/>
        <circle cx="5" cy="5" r="2.4" fill="${ink}"/>
        <circle cx="13" cy="13" r="2.4" fill="${ink}"/></pattern>`;
    case "plaid":
      return `<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse">
        <rect width="22" height="22" fill="${base}"/>
        <rect width="22" height="6" y="2" fill="${ink}" opacity=".5"/>
        <rect width="6" height="22" x="2" fill="${ink}" opacity=".5"/>
        <rect width="22" height="2" y="11" fill="${shade(base,0.3)}"/>
        <rect width="2" height="22" x="11" fill="${shade(base,0.3)}"/></pattern>`;
    case "floral":
      return `<pattern id="${id}" width="26" height="26" patternUnits="userSpaceOnUse">
        <rect width="26" height="26" fill="${base}"/>
        <g fill="${ink}" opacity=".75">
          <circle cx="7" cy="7" r="2"/><circle cx="4" cy="10" r="2"/><circle cx="10" cy="10" r="2"/>
          <circle cx="7" cy="13" r="2"/><circle cx="7" cy="10" r="2" fill="${shade(base,0.4)}"/>
        </g>
        <g fill="${ink}" opacity=".75" transform="translate(13,13)">
          <circle cx="7" cy="7" r="2"/><circle cx="4" cy="10" r="2"/><circle cx="10" cy="10" r="2"/>
          <circle cx="7" cy="13" r="2"/><circle cx="7" cy="10" r="2" fill="${shade(base,0.4)}"/>
        </g></pattern>`;
    default:
      return "";
  }
}
function fill(item) {
  if (!item) return "none";
  if (item.pattern && item.pattern !== "solid") return `url(#pat-${item.id})`;
  return item.color;
}

/* ---------- mirroring ---------- *
 * Side parts (arm, leg, foot, shoe) are drawn once for the left side and
 * mirrored about the centre (x = 150) for the right side. */
function mirrored(inner) {
  return `<g transform="translate(300,0) scale(-1,1)">${inner}</g>`;
}
function both(inner) { return inner + mirrored(inner); }

/* =====================================================================
 * BODY
 * ===================================================================== */
function body(model) {
  const skin = model.skin;
  const sk = `fill="${skin}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"`;

  const leg = `<path d="M112,312 C116,360 118,412 124,498 L142,498 C150,412 151,360 150,316 Z" ${sk}/>`;
  const foot = `<path d="M122,498 C118,506 118,514 126,517 L150,517 L150,498 Z" ${sk}/>`;
  const arm = `<path d="M110,168 C98,206 92,254 92,300 C92,310 104,312 108,304 C116,258 122,212 128,182 Z" ${sk}/>`;
  const hand = `<circle cx="99" cy="306" r="11" ${sk}/>`;

  const torso = `<path d="M108,158
    C103,188 108,236 126,270
    C118,290 113,302 112,314
    L188,314
    C187,302 182,290 174,270
    C192,236 197,188 192,158
    C170,150 130,150 108,158 Z" ${sk}/>`;

  const neck = `<path d="M138,120 L162,120 L162,150 C162,160 138,160 138,150 Z" ${sk}/>`;
  // soft chin/jaw shadow under the head
  const head = `<ellipse cx="150" cy="84" rx="37" ry="43" ${sk}/>`;
  const ears = both(`<ellipse cx="115" cy="86" rx="7" ry="10" ${sk}/>`);

  return `
    <g class="legs">${both(leg)}</g>
    <g class="feet">${both(foot)}</g>
    ${torso}
    ${neck}
    ${ears}
    ${head}
    <g class="arms">${both(arm)}${both(hand)}</g>
  `;
}

/* =====================================================================
 * FACE + HAIR
 * ===================================================================== */
function face(model) {
  const eye = model.eyes || "#4a3b42";
  const lash = OUTLINE;
  const leftEye = `
    <g>
      <ellipse cx="135" cy="86" rx="5.5" ry="7" fill="#fff"/>
      <circle cx="135" cy="88" r="4.2" fill="${eye}"/>
      <circle cx="136.5" cy="86" r="1.4" fill="#fff"/>
      <path d="M128,80 q7,-5 14,0" fill="none" stroke="${lash}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M126,74 q8,-3 15,1" fill="none" stroke="${lash}" stroke-width="2" stroke-linecap="round"/>
    </g>`;
  const blush = both(`<ellipse cx="124" cy="100" rx="8" ry="5" fill="${BLUSH}" opacity=".55"/>`);
  const nose = `<path d="M150,92 q3,5 -1,8" fill="none" stroke="${OUTLINE}" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`;
  const mouth = `<path d="M142,108 q8,7 16,0" fill="none" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>`;
  const lips = `<path d="M142,108 q8,7 16,0 q-8,2 -16,0 Z" fill="${BLUSH}" opacity=".8"/>`;
  return `${blush}${both(leftEye)}${nose}${lips}${mouth}`;
}

function hairBack(model) {
  const c = model.hairColor;
  const hc = `fill="${c}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"`;
  switch (model.hairStyle) {
    case "long":
      return `<path d="M112,70 C100,120 96,200 108,250 C120,235 126,210 124,180
        C150,200 150,200 176,180 C174,210 180,235 192,250
        C204,200 200,120 188,70 C170,48 130,48 112,70 Z" ${hc}/>`;
    case "wavy":
      return `<path d="M110,72 C96,130 100,210 92,255 C112,250 122,222 122,196
        C150,212 150,212 178,196 C178,222 188,250 208,255 C200,210 204,130 190,72 Z" ${hc}/>`;
    case "curly":
    case "afro":
      return `<circle cx="150" cy="78" r="60" ${hc}/>`;
    case "bun":
    case "pony":
      return "";
    default:
      return "";
  }
}

function hairFront(model) {
  const c = model.hairColor;
  const hc = `fill="${c}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"`;
  const hl = shade(c, 0.25);
  switch (model.hairStyle) {
    case "long":
    case "wavy":
      return `<path d="M113,82 C110,52 132,38 150,38 C168,38 190,52 187,82
        C184,70 176,62 168,60 C172,72 170,84 170,84 C160,70 150,68 150,68
        C150,68 140,70 130,84 C130,84 128,72 132,60 C124,62 116,70 113,82 Z" ${hc}/>
        <path d="M150,42 C166,42 180,54 182,72" fill="none" stroke="${hl}" stroke-width="3" stroke-linecap="round"/>`;
    case "bob":
      return `<path d="M110,92 C104,52 130,40 150,40 C170,40 196,52 190,92
        C190,108 184,120 178,126 C182,100 178,76 178,76 C168,66 150,66 150,66
        C150,66 132,66 122,76 C122,76 118,100 122,126 C116,120 110,108 110,92 Z" ${hc}/>`;
    case "pixie":
      return `<path d="M114,86 C108,52 132,42 150,42 C170,42 192,52 186,88
        C182,74 176,66 168,64 C176,72 176,82 176,82 C164,68 150,68 150,68
        C144,68 132,72 126,82 C120,76 117,80 114,86 Z" ${hc}/>`;
    case "bun":
      return `<circle cx="150" cy="44" r="16" ${hc}/>
        <path d="M116,86 C112,54 132,46 150,46 C168,46 188,54 184,86
        C182,74 174,66 168,66 C172,74 170,82 170,82 C160,70 150,70 150,70
        C140,70 130,74 130,82 C130,82 128,74 132,66 C126,66 118,74 116,86 Z" ${hc}/>`;
    case "pony":
      return `<path d="M186,92 C214,110 214,170 196,210 C190,206 184,196 184,180
        C184,150 180,120 174,104 Z" ${hc}/>
        <path d="M116,86 C112,54 132,42 150,42 C168,42 190,52 186,90
        C182,74 174,66 168,66 C172,74 170,82 170,82 C160,70 150,70 150,70
        C140,70 128,74 124,86 C120,76 118,80 116,86 Z" ${hc}/>`;
    case "curly":
    case "afro":
      return `<g ${hc}>
        <circle cx="118" cy="62" r="16"/><circle cx="150" cy="48" r="18"/>
        <circle cx="182" cy="62" r="16"/><circle cx="104" cy="86" r="14"/>
        <circle cx="196" cy="86" r="14"/><circle cx="132" cy="50" r="14"/>
        <circle cx="168" cy="50" r="14"/></g>
        <path d="M120,92 C120,72 134,64 150,64 C166,64 180,72 180,92
          C176,80 166,74 150,74 C134,74 124,80 120,92 Z" fill="${shade(c,-0.15)}"/>`;
    case "headscarf":
      // handled as headwear-like wrap; draw a soft cap so no bare scalp shows
      return `<path d="M112,92 C108,50 132,40 150,40 C168,40 192,50 188,92
        C188,92 150,80 112,92 Z" fill="${shade(c,0.1)}" stroke="${OUTLINE}" stroke-width="2.5"/>`;
    default:
      return "";
  }
}

/* =====================================================================
 * GARMENTS — each returns "" when slot empty
 * ===================================================================== */
const inkStroke = `stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"`;

/* Garments are built as a LEFT half (centre-line at x=150) and mirrored, so
 * the two sides are always symmetric. shoulderSleeve() is the shared segment
 * from the neck (132,150) down to the underarm. */
function shoulderSleeve(kind) {
  if (kind === "sleeveless")
    return "C128,150 124,156 124,166 C122,176 121,184 122,192";
  if (kind === "long")
    return "C120,150 108,154 104,168 C92,178 84,250 86,302 C86,312 100,313 107,305 C113,262 119,226 124,208";
  return "C120,150 108,154 104,168 C96,172 90,192 86,210 C94,219 106,219 114,214"; // short
}
function sleeveKind(sub) {
  if (sub === "tank" || sub === "cami" || sub === "gown") return "sleeveless";
  if (sub === "longsleeve" || sub === "sweater") return "long";
  return "short";
}

function topGarment(item) {
  if (!item) return "";
  const f = fill(item);
  const sub = item.subtype || "tshirt";
  const kind = sleeveKind(sub);
  const hemY = (sub === "sweater" || sub === "blouse") ? 292 : 274;
  const underarmY = kind === "long" ? 208 : kind === "sleeveless" ? 192 : 214;
  const half = `M150,158 C146,150 139,150 132,150 ${shoulderSleeve(kind)}
    C121,${underarmY + 18} 122,250 124,${hemY} L150,${hemY} Z`;
  const collar = sub === "blouse"
    ? `<path d="M150,150 L139,170 L150,179 L161,170 Z" fill="${shade(item.color,0.22)}" ${inkStroke}/>` : "";
  return garment(half, f) + collar;
}

/* fill (no stroke) + open outline (no centre seam), both mirrored */
function garment(half, f) {
  const open = half.replace(/Z\s*$/, "");
  return both(`<path d="${half}" fill="${f}" stroke="none"/>`)
       + both(`<path d="${open}" fill="none" ${inkStroke}/>`);
}

function bottomGarment(item) {
  if (!item) return "";
  const f = fill(item);
  const sub = item.subtype || "pants";
  const band = `<path d="M110,300 L190,300 L189,322 L111,322 Z" fill="${shade(item.color,-0.12)}" ${inkStroke}/>`;
  if (sub === "skirt") {
    return `<path d="M116,302 L184,302 C198,332 204,360 208,392
      C176,404 124,404 92,392 C96,360 102,332 116,302 Z" fill="${f}" ${inkStroke}/>`;
  }
  if (sub === "shorts") {
    const legR = `<path d="M150,304 C151,330 152,348 150,366 L176,366 C182,344 184,326 188,306 Z" fill="${f}" ${inkStroke}/>`;
    return band + both(`<path d="M111,306 C114,326 116,344 122,366 L150,366 C152,348 151,330 150,304 Z" fill="${f}" ${inkStroke}/>`);
  }
  // pants / jeans / leggings
  const legW = sub === "leggings" ? 0 : 4;
  const leg = `<path d="M${111 - 0},306 C${114 - legW},360 ${116 - legW},412 122,500 L150,500 C151,412 151,360 150,304 Z" fill="${f}" ${inkStroke}/>`;
  return band + both(leg);
}

function dressGarment(item) {
  if (!item) return "";
  const f = fill(item);
  const sub = item.subtype || "dress";
  const kind = sub === "gown" ? "sleeveless" : "short";
  const underarmY = kind === "sleeveless" ? 192 : 214;
  let flare;
  if (sub === "gown") flare = "C100,372 92,442 88,498 C110,510 132,512 150,512";
  else if (sub === "maxi") flare = "C104,360 96,420 92,468 C112,478 132,480 150,480";
  else flare = "C112,338 104,366 100,390 C116,400 134,402 150,402";
  const half = `M150,158 C146,150 139,150 132,150 ${shoulderSleeve(kind)}
    C122,${underarmY + 26} 124,270 122,300 ${flare} Z`;
  const waist = `<path d="M124,300 C140,308 160,308 176,300" fill="none"
    stroke="${shade(item.color,-0.18)}" stroke-width="2" opacity=".5"/>`;
  return garment(half, f) + waist;
}

function outerGarment(item) {
  if (!item) return "";
  const f = fill(item);
  const sub = item.subtype || "jacket";
  const hemY = sub === "coat" ? 420 : sub === "cardigan" ? 360 : 300;
  // two open front panels + collar, leaving a centre gap
  const panel = `<path d="M150,152 C128,148 108,152 100,170
    C92,210 92,260 96,${hemY}
    L150,${hemY} L150,152 Z" fill="${f}" ${inkStroke}/>`;
  const sleeve = `<path d="M100,170 C86,210 82,262 84,306 C84,316 100,318 106,308 C112,262 118,214 124,184 Z" fill="${f}" ${inkStroke}/>`;
  const collar = `<path d="M150,152 L128,150 L150,196 Z" fill="${shade(item.color,0.18)}" ${inkStroke}/>`;
  const buttons = sub === "coat"
    ? `<g fill="${shade(item.color,-0.3)}"><circle cx="150" cy="220" r="3"/><circle cx="150" cy="260" r="3"/><circle cx="150" cy="300" r="3"/></g>` : "";
  return both(panel) + both(sleeve) + both(collar) + buttons;
}

function shoeGarment(item) {
  if (!item) return "";
  const f = fill(item);
  const sub = item.subtype || "sneakers";
  let shoe;
  if (sub === "boots") {
    shoe = `<path d="M118,470 L150,470 L150,520 L122,520 C112,520 112,510 116,506 L116,488 Z" fill="${f}" ${inkStroke}/>`;
  } else if (sub === "heels") {
    shoe = `<path d="M122,500 L150,500 L150,512 L132,514 L130,524 L126,524 L128,512 L120,510 Z" fill="${f}" ${inkStroke}/>`;
  } else if (sub === "sandals") {
    shoe = `<path d="M120,508 L150,508 L150,517 L122,517 C116,517 116,510 120,508 Z" fill="${f}" ${inkStroke}/>
      <path d="M126,500 L140,512 M150,500 L138,514" stroke="${f}" stroke-width="3" fill="none"/>`;
  } else if (sub === "flats") {
    shoe = `<path d="M118,506 C118,500 126,498 150,499 L150,517 L124,517 C116,517 114,510 118,506 Z" fill="${f}" ${inkStroke}/>`;
  } else { // sneakers
    shoe = `<path d="M116,500 C116,496 124,494 150,496 L150,517 L122,517 C112,517 110,506 116,500 Z" fill="${f}" ${inkStroke}/>
      <path d="M118,510 L150,510" stroke="${shade(item.color,-0.25)}" stroke-width="2"/>`;
  }
  return both(shoe);
}

function headGarment(item) {
  if (!item) return "";
  const f = fill(item);
  const sub = item.subtype || "hat";
  if (sub === "beanie")
    return `<path d="M106,76 C106,34 194,34 194,76 C194,84 188,88 150,88 C112,88 106,84 106,76 Z" fill="${f}" ${inkStroke}/>
      <path d="M106,74 C140,64 160,64 194,74" fill="none" stroke="${shade(item.color,-0.2)}" stroke-width="3"/>`;
  if (sub === "cap")
    return `<path d="M110,70 C110,38 190,38 190,70 C190,74 150,76 150,76 C150,76 110,74 110,70 Z" fill="${f}" ${inkStroke}/>
      <path d="M116,70 C138,90 162,90 184,70 C162,79 138,79 116,70 Z" fill="${shade(item.color,-0.12)}" ${inkStroke}/>
      <path d="M150,46 C168,46 180,56 182,70" fill="none" stroke="${shade(item.color,0.2)}" stroke-width="2.5"/>`;
  if (sub === "headband")
    return `<path d="M112,64 C140,54 160,54 188,64 L188,74 C160,64 140,64 112,74 Z" fill="${f}" ${inkStroke}/>`;
  if (sub === "headscarf")
    return `<path d="M104,90 C100,40 200,40 196,90 C196,118 180,150 150,150 C120,150 104,118 104,90 Z
      M150,150 C140,170 150,190 168,196 L150,150 Z" fill="${f}" ${inkStroke}/>
      <path d="M150,150 L176,150 L196,176 L160,170 Z" fill="${shade(item.color,0.12)}" ${inkStroke}/>`;
  // sun hat
  return `<ellipse cx="150" cy="80" rx="78" ry="20" fill="${f}" ${inkStroke}/>
    <path d="M118,80 C118,46 182,46 182,80 Z" fill="${shade(item.color,0.08)}" ${inkStroke}/>
    <ellipse cx="150" cy="80" rx="34" ry="8" fill="${shade(item.color,-0.12)}"/>`;
}

function accessoryGarment(item) {
  if (!item) return "";
  const f = fill(item);
  const sub = item.subtype || "necklace";
  if (sub === "glasses")
    return `<g fill="none" stroke="${item.color}" stroke-width="2.6">
      <circle cx="135" cy="88" r="11"/><circle cx="165" cy="88" r="11"/>
      <path d="M146,88 q4,-3 8,0"/><path d="M124,86 L113,84"/><path d="M176,86 L187,84"/></g>`;
  if (sub === "scarf")
    return `<path d="M124,150 C124,170 176,170 176,150 C176,164 170,178 150,180 C130,178 124,164 124,150 Z" fill="${f}" ${inkStroke}/>
      <path d="M150,178 L142,210 L158,210 Z" fill="${f}" ${inkStroke}/>`;
  if (sub === "earrings")
    return both(`<circle cx="115" cy="98" r="3.4" fill="${f}"/><line x1="115" y1="94" x2="115" y2="98" stroke="${item.color}" stroke-width="1.6"/>`);
  if (sub === "bag")
    return `<path d="M196,250 q-30,-40 -54,-6" fill="none" stroke="${shade(item.color,-0.1)}" stroke-width="3"/>
      <rect x="190" y="244" width="40" height="32" rx="6" fill="${f}" ${inkStroke}/>
      <rect x="190" y="252" width="40" height="4" fill="${shade(item.color,-0.2)}"/>`;
  if (sub === "belt")
    return `<rect x="118" y="296" width="64" height="10" rx="2" fill="${f}" ${inkStroke}/>
      <rect x="146" y="297" width="8" height="8" rx="1" fill="${shade(item.color,0.3)}" ${inkStroke}/>`;
  // necklace
  return `<path d="M134,150 C140,176 160,176 166,150" fill="none" stroke="${item.color}" stroke-width="2.6"/>
    <circle cx="150" cy="174" r="5" fill="${f}" ${inkStroke}/>`;
}

/* =====================================================================
 * COMPOSE
 * ===================================================================== */
function renderAvatar(model, outfit, itemsById, opts = {}) {
  const get = slot => itemsById[outfit && outfit[slot]] || null;
  const slots = ["top", "bottom", "dress", "outerwear", "shoes", "headwear", "accessory"];
  const defs = slots.map(s => patternDef(get(s))).join("");

  const dress = get("dress");
  // a dress replaces top + bottom on the figure
  const topEl = dress ? "" : topGarment(get("top"));
  const bottomEl = dress ? "" : bottomGarment(get("bottom"));
  const dressEl = dressGarment(dress);

  const bg = opts.flat ? "" : `
    <defs>
      <radialGradient id="stage" cx="50%" cy="38%" r="75%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".9"/>
        <stop offset="100%" stop-color="#f3e7ef" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="150" cy="528" rx="86" ry="16" fill="#000" opacity=".07"/>
    <circle cx="150" cy="250" r="240" fill="url(#stage)"/>`;

  return `<svg viewBox="0 0 300 545" xmlns="http://www.w3.org/2000/svg" class="avatar-svg" role="img" aria-label="dressed model">
    <defs>${defs}</defs>
    ${bg}
    ${hairBack(model)}
    ${body(model)}
    ${bottomEl}
    ${shoeGarment(get("shoes"))}
    ${topEl}
    ${dressEl}
    ${outerGarment(get("outerwear"))}
    ${accessoryGarment(get("accessory"))}
    ${face(model)}
    ${hairFront(model)}
    ${headGarment(get("headwear"))}
  </svg>`;
}

/* tiny standalone icon of a single garment, for the wardrobe grid */
function renderItemIcon(item) {
  const draw = {
    top: topGarment, bottom: bottomGarment, dress: dressGarment,
    outerwear: outerGarment, shoes: shoeGarment, headwear: headGarment,
    accessory: accessoryGarment,
  }[item.category];
  const inner = draw ? draw(item) : "";
  return `<svg viewBox="80 40 140 480" xmlns="http://www.w3.org/2000/svg" class="item-svg" aria-hidden="true">
    <defs>${patternDef(item)}</defs>${inner}</svg>`;
}

window.Avatar = { renderAvatar, renderItemIcon, shade, isLight };
