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

/* ---------- shared SVG defs ----------
 * Gradients and fabric patterns live once in a hidden <svg id="avatar-defs">
 * at the top of the page, so dozens of avatars on screen share them (and a
 * hidden avatar never "owns" a gradient another one needs). */
const _defs = new Map();
function registerDef(id, markup) {
  if (_defs.has(id)) return;
  _defs.set(id, markup);
  if (typeof document === "undefined" || !document.body) return;
  let host = document.getElementById("avatar-defs");
  if (!host) {
    host = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    host.id = "avatar-defs";
    host.setAttribute("aria-hidden", "true");
    host.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
    host.innerHTML = "<defs></defs>";
    document.body.prepend(host);
    _defs.forEach(m => host.firstChild.insertAdjacentHTML("beforeend", m));
    return;
  }
  host.firstChild.insertAdjacentHTML("beforeend", markup);
}
function sharedDefs() {
  // the defs host can vanish if the page body is rebuilt: put it back with everything
  if (typeof document !== "undefined" && document.body && _defs.size && !document.getElementById("avatar-defs")) {
    const all = [..._defs.entries()]; _defs.clear(); all.forEach(([id, m]) => registerDef(id, m));
  }
  registerDef("gShade", `<linearGradient id="gShade" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="#2b0f2e" stop-opacity=".26"/><stop offset=".42" stop-color="#2b0f2e" stop-opacity="0"/>
    <stop offset=".78" stop-color="#ffffff" stop-opacity=".16"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>`);
  registerDef("gShadeFull", `<linearGradient id="gShadeFull" x1="0" x2="1" y1="0" y2="0">
    <stop offset="0" stop-color="#2b0f2e" stop-opacity=".24"/><stop offset=".3" stop-color="#2b0f2e" stop-opacity="0"/>
    <stop offset=".5" stop-color="#ffffff" stop-opacity=".14"/><stop offset=".7" stop-color="#2b0f2e" stop-opacity="0"/>
    <stop offset="1" stop-color="#2b0f2e" stop-opacity=".24"/></linearGradient>`);
  registerDef("gDrop", `<linearGradient id="gDrop" x1="0" x2="0" y1="0" y2="1">
    <stop offset="0" stop-color="#ffffff" stop-opacity=".18"/><stop offset=".35" stop-color="#ffffff" stop-opacity="0"/>
    <stop offset="1" stop-color="#2b0f2e" stop-opacity=".2"/></linearGradient>`);
  registerDef("gStage", `<radialGradient id="gStage" cx="50%" cy="38%" r="75%">
    <stop offset="0%" stop-color="#ffffff" stop-opacity=".9"/><stop offset="100%" stop-color="#f3e7ef" stop-opacity="0"/></radialGradient>`);
}

/* ---------- patterns ---------- */
/* Registers a <pattern> for an item if it isn't solid. Keyed by look (pattern
 * + colour), not by item, so identical fabrics share one def. */
function patKey(item) { return "pat-" + item.pattern + "-" + String(item.color).replace(/[^0-9a-z]/gi, ""); }
function patternDef(item) {
  if (!item || !item.pattern || item.pattern === "solid") return "";
  const id = patKey(item);
  const base = item.color;
  const ink = isLight(base) ? shade(base, -0.45) : shade(base, 0.55);
  let m = "";
  switch (item.pattern) {
    case "stripes":
      m = `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="${base}"/>
        <rect width="14" height="7" fill="${ink}"/></pattern>`; break;
    case "dots":
      m = `<pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" fill="${base}"/>
        <circle cx="5" cy="5" r="2.4" fill="${ink}"/>
        <circle cx="13" cy="13" r="2.4" fill="${ink}"/></pattern>`; break;
    case "plaid":
      m = `<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse">
        <rect width="22" height="22" fill="${base}"/>
        <rect width="22" height="6" y="2" fill="${ink}" opacity=".5"/>
        <rect width="6" height="22" x="2" fill="${ink}" opacity=".5"/>
        <rect width="22" height="2" y="11" fill="${shade(base,0.3)}"/>
        <rect width="2" height="22" x="11" fill="${shade(base,0.3)}"/></pattern>`; break;
    case "floral":
      m = `<pattern id="${id}" width="26" height="26" patternUnits="userSpaceOnUse">
        <rect width="26" height="26" fill="${base}"/>
        <g fill="${ink}" opacity=".75">
          <circle cx="7" cy="7" r="2"/><circle cx="4" cy="10" r="2"/><circle cx="10" cy="10" r="2"/>
          <circle cx="7" cy="13" r="2"/><circle cx="7" cy="10" r="2" fill="${shade(base,0.4)}"/>
        </g>
        <g fill="${ink}" opacity=".75" transform="translate(13,13)">
          <circle cx="7" cy="7" r="2"/><circle cx="4" cy="10" r="2"/><circle cx="10" cy="10" r="2"/>
          <circle cx="7" cy="13" r="2"/><circle cx="7" cy="10" r="2" fill="${shade(base,0.4)}"/>
        </g></pattern>`; break;
    default: return "";
  }
  registerDef(id, m);
  return "";
}
function fill(item) {
  if (!item) return "none";
  if (item.pattern && item.pattern !== "solid") { patternDef(item); return `url(#${patKey(item)})`; }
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
function body(model, headless, cover = {}) {
  const skin = model.skin;
  const masc = model.bodyType === "masc";
  const sk = `fill="${skin}" stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round"`;

  const leg = `<path d="M112,312 C116,360 118,412 124,498 L142,498 C150,412 151,360 150,316 Z" ${sk}/>`;
  const foot = `<path d="M122,498 C118,506 118,514 126,517 L150,517 L150,498 Z" ${sk}/>`;
  const arm = masc
    ? `<path d="M108,166 C95,206 89,256 90,302 C90,312 105,314 110,305 C118,258 124,210 131,182 Z" ${sk}/>`
    : `<path d="M110,168 C98,206 92,254 92,300 C92,310 104,312 108,304 C116,258 122,212 128,182 Z" ${sk}/>`;
  const hand = `<circle cx="99" cy="306" r="11" ${sk}/>`;

  // masc: broader shoulders, straighter waist, narrower hips
  const torso = masc
    ? `<path d="M101,156 C98,196 104,252 116,300 C115,305 114,310 114,314
        L186,314 C186,310 185,305 184,300 C196,252 202,196 199,156
        C172,147 128,147 101,156 Z" ${sk}/>`
    : `<path d="M108,158 C103,188 108,236 126,270 C118,290 113,302 112,314
        L188,314 C187,302 182,290 174,270 C192,236 197,188 192,158
        C170,150 130,150 108,158 Z" ${sk}/>`;

  const neck = masc
    ? `<path d="M135,118 L165,118 L165,150 C165,160 135,160 135,150 Z" ${sk}/>`
    : `<path d="M138,120 L162,120 L162,150 C162,160 138,160 138,150 Z" ${sk}/>`;
  // masc head has a squarer jaw
  const head = masc
    ? `<path d="M113,78 C113,52 130,40 150,40 C170,40 187,52 187,78
        C187,98 180,112 168,121 C161,126 156,128 150,128 C144,128 139,126 132,121 C120,112 113,98 113,78 Z" ${sk}/>`
    : `<path d="M113,80 C113,52 130,40 150,40 C170,40 187,52 187,80
        C187,100 179,113 166,121 C159,125.5 155,127.5 150,127.5 C145,127.5 141,125.5 134,121 C121,113 113,100 113,80 Z" ${sk}/>`;
  const ears = both(`<ellipse cx="115" cy="86" rx="7" ry="10" ${sk}/>`);

  // soft volume on skin: limbs shaded at their outer edge
  const shadeOf = p => p.replace(/fill="[^"]*" stroke="[^"]*" stroke-width="[^"]*" stroke-linejoin="round"/, 'fill="url(#gShade)" opacity=".55"');
  const legs = both(leg) + both(shadeOf(leg));
  const arms = both(arm) + both(shadeOf(arm)) + both(hand);
  const torsoShade = torso.replace(/fill="[^"]*" stroke="[^"]*" stroke-width="[^"]*" stroke-linejoin="round"/, 'fill="url(#gShadeFull)" opacity=".5"');
  const neckShadow = `<path d="M136,148 q14,10 28,0" fill="none" stroke="${shade(skin,-0.22)}" stroke-width="5" stroke-linecap="round" opacity=".45"/>`;

  // skin hidden under clothes is simply not drawn, so it can never poke out
  const clip = (markup, y0, y1) => {
    if (y0 == null && y1 == null) return markup;
    const id = `clipY-${y0 ?? "n"}-${y1 ?? "n"}`;
    registerDef(id, `<clipPath id="${id}" clipPathUnits="userSpaceOnUse"><rect x="-100" y="${y0 ?? -100}" width="500" height="${(y1 ?? 700) - (y0 ?? -100)}"/></clipPath>`);
    return `<g clip-path="url(#${id})">${markup}</g>`;
  };
  const legsOut = cover.legs === "hidden" ? "" : clip(legs, cover.legsFrom ?? null, null);
  const armsOut = cover.arms === "hidden" ? both(hand) : clip(both(arm) + both(shadeOf(arm)), cover.armsFrom ?? null, null) + both(hand);
  const torsoOut = cover.torso === "hidden" ? "" : cover.torso ? clip(torso + torsoShade, cover.torso[0], cover.torso[1]) : torso + torsoShade;

  if (headless) {
    // a chomped-off neck stump — comedic, not gory
    const stump = `<path d="M134,128 C134,118 166,118 166,128 L166,152 C166,162 134,162 134,150 Z" ${sk}/>
      <path d="M134,127 q8,-8 16,0 q8,-8 16,0" fill="none" stroke="${shade(skin,-0.32)}" stroke-width="3.4" stroke-linecap="round"/>
      <ellipse cx="150" cy="126" rx="16" ry="4.5" fill="${shade(skin,-0.45)}"/>`;
    return `
      <g class="legs">${legsOut}</g>
      <g class="feet">${both(foot)}</g>
      ${torsoOut}
      ${stump}
      <g class="arms">${armsOut}</g>
    `;
  }

  return `
    <g class="legs">${legsOut}</g>
    <g class="feet">${both(foot)}</g>
    ${torsoOut}
    ${neck}${neckShadow}
    <g transform="translate(150,128) scale(1.08) translate(-150,-128)">${ears}${head}</g>
    <g class="arms">${armsOut}</g>
  `;
}

/* =====================================================================
 * FACE + HAIR
 * ===================================================================== */
/* makeup lives on model.makeup = {lip, blush, shadow, lashes, brow, sparkle} —
 * all optional, sensible defaults. Works on any body type. */
/* moods: neutral · happy · laugh · love · shy · sad · surprised · meh
 * Anime-style face: big glossy eyes with gradient irises and twin highlights. */
const MOODS = ["neutral", "happy", "laugh", "love", "shy", "sad", "surprised", "meh"];
function irisGrad(eye) {
  const id = "iris-" + String(eye).replace(/[^0-9a-z]/gi, "");
  registerDef(id, `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">
    <stop offset="0" stop-color="${shade(eye, -0.55)}"/><stop offset=".45" stop-color="${eye}"/>
    <stop offset="1" stop-color="${shade(eye, 0.45)}"/></linearGradient>`);
  return `url(#${id})`;
}
function face(model, mood) {
  mood = MOODS.includes(mood) ? mood : "neutral";
  const mk = model.makeup || {};
  const masc = model.bodyType === "masc";
  const eye = model.eyes || "#4a3b42";
  const skin = model.skin || "#f3c9a0";
  const lipC = mk.lip || "#d97a90";
  const blushC = mk.blush || BLUSH;
  const blushO = (mk.blush ? 0.55 : 0.38) + (mood === "shy" || mood === "love" ? 0.3 : 0);
  const browC = shade(model.hairColor || "#5b3a29", -0.1);
  const lashesOn = mk.lashes !== false && !masc;
  const L = `fill="none" stroke="${OUTLINE}" stroke-linecap="round" stroke-linejoin="round"`;
  const lid = shade(skin, -0.12);

  const shadow = mk.shadow
    ? both(`<path d="M126,87 C129,79 143,78 147,85" fill="none" stroke="${mk.shadow}" stroke-width="5" stroke-linecap="round" opacity=".45"/>`)
    : "";
  const browPath = { sad: "M128,77 q8,-1 15,-6", meh: "M128,73 q8,0 15,4", surprised: "M128,70 q8,-5 15,-1" }[mood] || "M128,75 q8,-4 15,-1";
  const brow = both(`<path d="${browPath}" fill="none" stroke="${browC}" stroke-width="${mk.brow ? 3.2 : masc ? 2.8 : 2}" stroke-linecap="round"/>`);

  const white = `<path d="M127,89 C127.5,81 144,80 146,88 C146.5,96 141,100 136.5,100 C131,100 127,96 127,89 Z" fill="#fff"/>`;
  const upper = (y = 0) => `<path d="M125.5,${87 + y} C128,${79 + y} 143,${78 + y} 147.5,${85 + y}" ${L} stroke-width="${masc ? 2.8 : 3.4}"/>`
    + (lashesOn ? `<path d="M125.5,${87 + y} l-3.6,-2.6 M127.5,${83.5 + y} l-3,-3.2" ${L} stroke-width="1.8"/>` : "");
  const lower = `<path d="M130,99.2 q6,2 11.5,-.4" fill="none" stroke="${OUTLINE}" stroke-width="1" stroke-linecap="round" opacity=".45"/>`;
  const iris = (dx = 0, dy = 0, k = 1) => `
    <ellipse cx="${136.6 + dx}" cy="${90.5 + dy}" rx="${6.2 * k}" ry="${8.2 * k}" fill="${irisGrad(eye)}"/>
    <ellipse cx="${136.6 + dx}" cy="${90 + dy}" rx="${2.8 * k}" ry="${3.8 * k}" fill="${shade(eye, -0.7)}"/>
    <ellipse cx="${136.6 + dx}" cy="${95.4 + dy}" rx="${3.6 * k}" ry="${1.6 * k}" fill="${shade(eye, 0.55)}" opacity=".55"/>
    <ellipse cx="${133.6 + dx}" cy="${86.4 + dy}" rx="${2.6 * k}" ry="${2.1 * k}" fill="#fff"/>
    <circle cx="${139.6 + dx}" cy="${94 + dy}" r="${1.2 * k}" fill="#fff" opacity=".9"/>`;
  const openEye = (dx, dy, k) => `<g class="eye">${white}${iris(dx, dy, k)}</g>`;

  let leftEye;
  if (mood === "laugh") {
    leftEye = `<path d="M127,91 C130,84 142,84 146,91" ${L} stroke-width="3.2"/>${lashesOn ? `<path d="M127,91 l-3,-1.4" ${L} stroke-width="1.8"/>` : ""}`;
  } else if (mood === "love") {
    leftEye = `${white}
      <path d="M136.6,98 c-6.6,-3.8 -8.2,-9.2 -4.7,-11.4 c2.2,-1.3 4,0 4.7,1.7 c.7,-1.7 2.5,-3 4.7,-1.7 c3.5,2.2 1.9,7.6 -4.7,11.4 Z" fill="#ff4f8b"/>
      <ellipse cx="134" cy="88.5" rx="1.6" ry="1.2" fill="#fff"/>${upper()}${lower}`;
  } else if (mood === "surprised") {
    leftEye = `${openEye(0, -.5, .72)}${upper(-2)}${lower}`;
  } else if (mood === "meh") {
    leftEye = `${openEye(0, 1.8, 1)}
      <path d="M124,76 L149,76 L149,88.5 Q136.5,85.6 124,88.5 Z" fill="${skin}"/>
      <path d="M125.5,88.5 Q136.5,85.6 147.5,88.5" ${L} stroke-width="3"/>${lower}`;
  } else if (mood === "shy") {
    leftEye = `${openEye(1.2, 2.4, .95)}
      <path d="M124,76 L149,76 L149,85.4 Q136.5,82.6 124,85.4 Z" fill="${skin}"/>
      <path d="M125.5,85.6 Q136.5,82.6 147.5,85.6" ${L} stroke-width="3"/>${lashesOn ? `<path d="M125.5,85.6 l-3.4,-1.6" ${L} stroke-width="1.8"/>` : ""}${lower}`;
  } else if (mood === "happy") {
    // anime "smiling eyes": open but with a soft lower curve lifted
    leftEye = `${openEye(0, 0, 1)}<path d="M127.5,99 C132,95.6 141,95.6 145.5,98.6 L146,102 L127,102 Z" fill="${skin}"/>
      <path d="M128.5,98.6 C133,95.6 140.6,95.6 145,98.2" fill="none" stroke="${lid}" stroke-width="1.6" stroke-linecap="round"/>${upper()}`;
  } else {
    const dy = mood === "sad" ? 1.6 : 0;
    leftEye = `${openEye(0, dy, 1)}${upper()}${lower}`;
  }

  const blush = both(`<ellipse cx="125" cy="104" rx="${mood === "shy" ? 9.5 : 8}" ry="4.2" fill="${blushC}" opacity="${Math.min(.9, blushO)}"/>`)
    + (mood === "shy" || mood === "love" || mk.blush
      ? both(`<path d="M120.5,102 l-1.8,3.6 M124.5,102 l-1.8,3.6 M128.5,102 l-1.8,3.6" stroke="${shade(blushC,-0.25)}" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>`) : "");
  const nose = `<path d="M150.8,101 l-1.6,3" fill="none" stroke="${shade(skin,-0.35)}" stroke-width="1.6" stroke-linecap="round"/>`;
  const dark = shade(lipC, -0.5);

  let mouth;
  switch (mood) {
    case "happy":
      mouth = `<path d="M143.5,110 q6.5,8 13,0 Z" fill="${dark}" stroke="${dark}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M146.5,113.6 q3.5,2.2 7,0 q-3.5,-1.4 -7,0 Z" fill="#ff8fa8"/>`; break;
    case "laugh":
      mouth = `<path d="M141.5,109 q8.5,13 17,0 Z" fill="${dark}" stroke="${dark}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M145,115 q5,3.6 10,0 q-5,-2.4 -10,0 Z" fill="#ff8fa8"/>`; break;
    case "love":
      mouth = `<path d="M144,110 q6,6.5 12,0 Z" fill="${dark}"/><path d="M147,112.6 q3,1.6 6,0 q-3,-1 -6,0 Z" fill="#ff8fa8"/>`; break;
    case "shy":
      mouth = `<path d="M145,112 q2.5,2.4 5,0 q2.5,2.4 5,0" fill="none" stroke="${dark}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`; break;
    case "sad":
      mouth = `<path d="M145,114 q5,-4.5 10,0" fill="none" stroke="${dark}" stroke-width="1.8" stroke-linecap="round"/>`; break;
    case "surprised":
      mouth = `<ellipse cx="150" cy="113" rx="3.4" ry="4.4" fill="${dark}"/><ellipse cx="150" cy="114.6" rx="2" ry="1.6" fill="#ff8fa8"/>`; break;
    case "meh":
      mouth = `<path d="M145.5,112 q4.5,-1 9,0" fill="none" stroke="${dark}" stroke-width="1.8" stroke-linecap="round"/>`; break;
    default:
      mouth = masc
        ? `<path d="M145,111 q5,3.4 10,0" fill="none" stroke="${dark}" stroke-width="1.8" stroke-linecap="round"/>`
        : `<path d="M145,110.6 q5,4.4 10,0 q-5,1.6 -10,0 Z" fill="${lipC}"/>
           <path d="M145,110.6 q5,4 10,0" fill="none" stroke="${shade(lipC,-0.35)}" stroke-width="1.5" stroke-linecap="round"/>`;
  }
  const sparkle = mk.sparkle
    ? `<g fill="#fff"><path d="M118,72 l1.5,3 3,1.5 -3,1.5 -1.5,3 -1.5,-3 -3,-1.5 3,-1.5 Z" opacity=".9"/>
        <path d="M183,79 l1.2,2.4 2.4,1.2 -2.4,1.2 -1.2,2.4 -1.2,-2.4 -2.4,-1.2 2.4,-1.2 Z" opacity=".9"/></g>` : "";
  const tear = mood === "sad" ? `<path d="M128,100 q-2.6,5 0,7.4 q2.6,-2.4 0,-7.4 Z" fill="#9fdcff" stroke="#5aa9d6" stroke-width=".8"/>` : "";
  return `${shadow}${brow}${both(leftEye)}${nose}${blush}${mouth}${sparkle}${tear}`;
}

/* optional facial hair for masc-presenting models */
function facialHair(model) {
  const fh = model.facialHair;
  if (!fh || fh === "none") return "";
  const c = shade(model.hairColor || "#3b2f2a", -0.05);
  if (fh === "stubble")
    return `<path d="M118,104 C118,126 138,134 150,134 C162,134 182,126 182,104
      C178,118 166,124 150,124 C134,124 122,118 118,104 Z" fill="${c}" opacity=".28"/>
      <path d="M140,106 q10,6 20,0 q-3,4 -10,4 q-7,0 -10,-4 Z" fill="${c}" opacity=".3"/>`;
  if (fh === "moustache")
    return `<path d="M139,106 q11,6 22,0 q-3,5 -11,5 q-8,0 -11,-5 Z" fill="${c}" stroke="${OUTLINE}" stroke-width="1.4"/>`;
  // beard
  return `<path d="M116,98 C116,130 136,142 150,142 C164,142 184,130 184,98
    C184,118 168,128 150,128 C132,128 116,118 116,98 Z" fill="${c}" stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M139,106 q11,6 22,0 q-3,5 -11,5 q-8,0 -11,-5 Z" fill="${c}"/>`;
}

/* a cute take-away drink in the model's hand (café scene) */
function drinkProp(type) {
  if (!type) return "";
  const cx = 203;
  if (type === "matcha")
    return `<g stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round">
      <path d="M${cx - 12},298 L${cx + 12},298 L${cx + 9},325 L${cx - 9},325 Z" fill="#eafaf3"/>
      <path d="M${cx - 11},306 L${cx + 11},306 L${cx + 9},325 L${cx - 9},325 Z" fill="#9ccc79" stroke="none"/>
      <path d="M${cx - 13},298 Q${cx},289 ${cx + 13},298 Z" fill="#d8f0e2"/>
      <rect x="${cx - 1.5}" y="283" width="4" height="18" rx="2" fill="#f48fb1" stroke="none"/>
    </g>`;
  if (type === "boba")
    return `<g stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round">
      <rect x="205" y="270" width="5" height="26" rx="2.5" fill="#ff7eb6" transform="rotate(12 207 283)"/>
      <path d="M191,292 L215,292 L212,326 L194,326 Z" fill="#f4ebfb"/>
      <path d="M192.6,301 L213.4,301 L212,326 L194,326 Z" fill="#c9a2de" stroke="none"/>
      <g fill="#3b2030" stroke="none"><circle cx="198" cy="321" r="2.6"/><circle cx="204" cy="322" r="2.6"/>
        <circle cx="209" cy="320" r="2.6"/><circle cx="201" cy="316" r="2.4"/><circle cx="207" cy="315" r="2.4"/></g>
      <path d="M190,292 Q203,284 216,292 Z" fill="#fff"/>
    </g>`;
  if (type === "hotchoc")
    return `<g stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round">
      <path d="M212,305 q10,0 9,8 q-1,7 -10,6" fill="none"/>
      <path d="M191,300 L213,300 L211,326 L193,326 Z" fill="#ff9ec7"/>
      <path d="M190,301 q2,-10 10,-7 q4,-9 12,-1 q5,0 3,8 Z" fill="#fff"/>
      <g stroke="none"><rect x="197" y="295" width="3" height="1.4" rx=".7" fill="#ff4f8b" transform="rotate(30 198 296)"/>
        <rect x="204" y="292" width="3" height="1.4" rx=".7" fill="#6ec6ff"/><rect x="208" y="297" width="3" height="1.4" rx=".7" fill="#ffd34f"/></g>
      <path d="M195,312 q8,4 15,0" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>
    </g>`;
  if (type === "chai")
    return `<g stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round">
      <path d="M199,288 q-3,-4 0,-8 M206,288 q-3,-4 0,-8" fill="none" stroke="#c9b4c4" stroke-width="1.8"/>
      <path d="M192,298 L214,298 L211,326 L195,326 Z" fill="#fff6ea"/>
      <path d="M193.3,306 L212.7,306 L211.9,316 L194.1,316 Z" fill="#e0a85e"/>
      <path d="M191,293 L215,293 L214,299 L192,299 Z" fill="#8a5a3a"/>
      <path d="M200,311 l3,-3 3,3 -3,3 Z" fill="#fff6ea" stroke="none"/>
    </g>`;
  return `<g stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round">
    <path d="M${cx - 12},301 L${cx + 12},301 L${cx + 9},325 L${cx - 9},325 Z" fill="#dcb487"/>
    <path d="M${cx - 13},297 L${cx + 13},297 L${cx + 12},302 L${cx - 12},302 Z" fill="#c79a63"/>
    <path d="M${cx - 9},290 L${cx + 9},290 L${cx + 8},297 L${cx - 8},297 Z" fill="#c79a63"/>
    <path d="M${cx - 11},309 L${cx + 11},309 L${cx + 10},319 L${cx - 10},319 Z" fill="#caa06f" stroke="none"/>
    <path d="M${cx - 3.5},313 l2.5,3 4.5,-6" fill="none" stroke="#9c5f30" stroke-width="1.8" stroke-linecap="round"/>
  </g>`;
}

/* ---------- hair ----------
 * Anime-style hair: a gradient mass behind the head, layered bangs built from
 * curved pointed clumps, strand lines and a glossy "halo" shine band. */
function hairPaint(c) {
  const id = "hair-" + String(c).replace(/[^0-9a-z]/gi, "");
  registerDef(id, `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">
    <stop offset="0" stop-color="${shade(c, 0.14)}"/><stop offset=".45" stop-color="${c}"/>
    <stop offset="1" stop-color="${shade(c, -0.22)}"/></linearGradient>`);
  return `url(#${id})`;
}
const hairInk = `stroke="${OUTLINE}" stroke-width="2.3" stroke-linejoin="round"`;
function strands(c, ds) {
  return ds.map(d => `<path d="${d}" fill="none" stroke="${shade(c, -0.32)}" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>`).join("");
}
function shine(c, y = 52, w = 26) {
  // a soft zig-zag highlight band across the crown
  return `<path d="M${150 - w},${y + 4} Q150,${y - 6} ${150 + w},${y + 4} L${148 + w},${y + 9} L${142 + w * .7},${y + 6} L${138 + w * .45},${y + 11}
    L${150 + w * .15},${y + 6} L${150 - w * .1},${y + 11} L${150 - w * .4},${y + 6} L${150 - w * .65},${y + 10} L${152 - w},${y + 8} Z"
    fill="${shade(c, 0.55)}" opacity=".5"/>`;
}
/* bangs: clumps hanging from a curved hairline, tips = [x, tipY], valleys between */
function bangs(c, tips, opt = {}) {
  const top = opt.top || 34, L = opt.left || 110, Rr = opt.right || 190, side = opt.sideY || 96;
  let d = `M${L},${side} C${L - 6},${top + 20} ${128},${top} 150,${top} C${172},${top} ${Rr + 6},${top + 20} ${Rr},${side}`;
  const pts = tips.slice().reverse();
  let prev = [Rr, side];
  pts.forEach(([x, y], i) => {
    const next = pts[i + 1] ? [(x + pts[i + 1][0]) / 2, (opt.valley || 70) + (i % 2) * 4] : [L, side];
    d += ` Q${(prev[0] + x) / 2 + 1},${y - 8} ${x},${y} Q${(x + next[0]) / 2 - 1},${y - 10} ${next[0]},${next[1]}`;
    prev = next;
  });
  return `<path d="${d} Z" fill="${hairPaint(c)}" ${hairInk}/>`;
}
const STD_TIPS = [[116, 98], [125, 90], [133, 100], [142, 88], [150, 98], [158, 88], [167, 100], [175, 90], [184, 98]];
const SWEPT_TIPS = [[118, 100], [128, 94], [138, 96], [148, 86], [160, 80], [172, 84], [184, 96]];
const PART_TIPS = [[116, 100], [126, 92], [136, 98], [146, 82], [156, 82], [165, 98], [174, 92], [184, 100]];

function sideLocks(c, len = 142, x = 112) {
  return both(`<path d="M${x + 2},78 C${x - 6},${len - 40} ${x - 4},${len - 12} ${x + 6},${len} L${x + 8},${len - 12} L${x + 12},${len - 4} C${x + 12},${len - 30} ${x + 10},100 ${x + 9},84 Z" fill="${hairPaint(c)}" ${hairInk}/>`)
    + strands(c, [`M${x + 4},96 C${x},${len - 30} ${x + 2},${len - 16} ${x + 6},${len - 6}`]);
}

function hairBack(model) {
  const c = model.hairColor || "#5b3a29";
  const P = hairPaint(c);
  const hc = `fill="${P}" ${hairInk}`;
  // jagged-tipped long mass
  const longMass = (bottom = 250, spread = 12) => {
    let d = `M110,66 C${98 - spread},120 ${96 - spread},190 ${100 - spread},${bottom - 6}`;
    const xs = [100 - spread, 114, 128, 142, 158, 172, 186, 200 + spread];
    xs.forEach((x, i) => { if (i) d += ` L${(xs[i - 1] + x) / 2},${bottom + (i % 2 ? 12 : -4)} L${x},${bottom - (i % 2 ? 2 : 8)}`; });
    d += ` C${204 + spread},190 ${202 + spread},120 190,66 C172,44 128,44 110,66 Z`;
    return `<path d="${d}" ${hc}/>` + strands(c, [`M112,110 C104,160 104,200 106,${bottom - 14}`, `M188,110 C196,160 196,200 194,${bottom - 14}`]);
  };
  switch (model.hairStyle) {
    case "long": case "halfup": case "curtain": return longMass(252);
    case "hime": return `<path d="M110,64 C96,120 96,200 98,262 L202,262 C204,200 204,120 190,64 C172,44 128,44 110,64 Z" ${hc}/>`
      + strands(c, ["M108,110 L104,250", "M192,110 L196,250", "M120,150 L118,250", "M180,150 L182,250"]);
    case "wavy":
      return `<path d="M110,68 C92,110 106,140 96,170 C86,200 104,222 94,252 C110,262 118,250 126,258 C138,250 150,262 162,252
        C174,262 190,252 206,252 C196,222 214,200 204,170 C194,140 208,110 190,68 C172,44 128,44 110,68 Z" ${hc}/>`
        + strands(c, ["M106,120 C98,150 110,170 100,200 C94,220 104,236 100,248", "M194,120 C202,150 190,170 200,200 C206,220 196,236 200,248"]);
    case "wolf":
      return `<path d="M108,70 C96,100 98,140 104,176 L112,168 L114,190 L124,176 L128,196 C136,180 164,180 172,196 L176,176 L186,190 L188,168 L196,176
        C202,140 204,100 192,70 C172,44 128,44 108,70 Z" ${hc}/>`;
    case "curly": case "afro": {
      const r = model.hairStyle === "afro" ? 62 : 56;
      let blobs = "";
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; blobs += `<circle cx="${(150 + Math.cos(a) * r * .82).toFixed(1)}" cy="${(80 + Math.sin(a) * r * .78).toFixed(1)}" r="${(r * .32).toFixed(1)}"/>`; }
      return `<g fill="${P}" ${hairInk}>${blobs}</g><circle cx="150" cy="80" r="${r * .82}" fill="${P}"/>`
        + (model.hairStyle === "curly" ? `<path d="M100,110 C92,150 100,180 96,206 C110,196 116,170 114,140 Z M200,110 C208,150 200,180 204,206 C190,196 184,170 186,140 Z" fill="${P}" ${hairInk}/>` : "");
    }
    case "twintails":
      return both(`<path d="M114,58 C92,64 80,96 84,140 C86,180 78,214 70,246 C84,244 92,236 96,226 C96,240 100,252 108,258
        C110,236 116,210 116,180 C118,140 118,100 124,72 Z" ${hc}/>`)
        + strands(c, ["M96,100 C88,140 90,190 82,236", "M204,100 C212,140 210,190 218,236"]);
    case "braids": case "bob": case "pony": case "bun": case "spacebuns":
      return `<path d="M112,70 C104,92 104,112 110,124 L190,124 C196,112 196,92 188,70 C170,48 130,48 112,70 Z" ${hc}/>`;
    default:
      return "";
  }
}

function hairFront(model) {
  const c = model.hairColor || "#5b3a29";
  const P = hairPaint(c);
  const hc = `fill="${P}" ${hairInk}`;
  const crownStr = strands(c, ["M132,44 C126,56 124,66 124,74", "M168,44 C174,56 176,66 176,74", "M150,36 C148,48 148,56 149,64"]);
  const fringe = bangs(c, STD_TIPS) + crownStr + shine(c);
  switch (model.hairStyle) {
    case "long": return fringe + sideLocks(c, 146);
    case "wavy": return bangs(c, SWEPT_TIPS) + crownStr + shine(c) + sideLocks(c, 150);
    case "halfup":
      return `<path d="M136,40 C130,22 170,22 164,40 Z" fill="${P}" ${hairInk}/><circle cx="150" cy="30" r="10" fill="${P}" ${hairInk}/>
        <path d="M140,38 Q150,44 160,38" stroke="#ff8fbf" stroke-width="4" fill="none" stroke-linecap="round"/>` + fringe + sideLocks(c, 140);
    case "curtain": return bangs(c, PART_TIPS, { valley: 64 }) + strands(c, ["M150,38 L150,62"]) + shine(c, 50, 22) + sideLocks(c, 150, 110);
    case "hime":
      return `<path d="M111,92 C106,54 128,34 150,34 C172,34 194,54 189,92 L189,80 C170,84 130,84 111,80 Z" fill="${P}" ${hairInk}/>
        <path d="M112,80 L188,80" stroke="${OUTLINE}" stroke-width="2.3"/>`
        + both(`<path d="M112,80 L110,132 L126,132 L124,82 Z" fill="${P}" ${hairInk}/>`)
        + strands(c, ["M130,50 L128,78", "M150,40 L150,78", "M170,50 L172,78", "M116,92 L116,128", "M184,92 L184,128"]) + shine(c);
    case "wolf":
      return bangs(c, [[114, 104], [122, 92], [131, 104], [140, 86], [150, 100], [160, 86], [169, 104], [178, 92], [186, 104]], { valley: 66 })
        + both(`<path d="M112,84 C104,104 106,126 114,140 L118,126 L122,136 C122,116 120,100 118,88 Z" fill="${P}" ${hairInk}/>`) + crownStr + shine(c);
    case "twintails":
      return fringe + both(`<path d="M106,60 C100,52 104,44 112,46 C120,48 120,58 114,62 Z" fill="#ff8fbf" ${hairInk}/>
        <circle cx="112" cy="56" r="3" fill="#fff" opacity=".7"/>`);
    case "spacebuns":
      return both(`<circle cx="116" cy="44" r="17" fill="${P}" ${hairInk}/><path d="M106,40 q10,-10 20,0" fill="none" stroke="${shade(c,-0.3)}" stroke-width="1.4"/>
        <path d="M104,48 q12,8 24,0" fill="none" stroke="${shade(c,-0.3)}" stroke-width="1.4"/>`) + fringe + sideLocks(c, 122);
    case "braids":
      return fringe + both(`<g fill="${P}" ${hairInk}>${[150, 176, 202, 228, 252].map((y, i) => `<ellipse cx="${106 - i * .8}" cy="${y}" rx="${12 - i * .6}" ry="15"/>`).join("")}</g>
        <path d="M100,266 q6,10 0,16 q-6,-6 0,-16 Z" fill="${P}" ${hairInk}/><rect x="96" y="262" width="9" height="5" rx="2" fill="#ff8fbf"/>`)
        + both(`<path d="M114,92 C106,110 104,128 106,140" fill="${P}" ${hairInk}/>`);
    case "bob":
      return both(`<path d="M112,74 C100,100 102,126 118,136 C128,140 134,132 126,128 C118,120 118,100 122,84 Z" fill="${P}" ${hairInk}/>`)
        + bangs(c, [[116, 92], [125, 96], [134, 94], [142, 97], [150, 94], [158, 97], [166, 94], [175, 96], [184, 92]], { valley: 82 }) + crownStr + shine(c);
    case "pixie":
      return bangs(c, [[116, 86], [126, 78], [136, 88], [146, 74], [158, 84], [170, 72], [184, 86]], { valley: 62 })
        + both(`<path d="M112,80 C108,92 110,102 116,108 L118,96 Z" fill="${P}" ${hairInk}/>`) + shine(c, 50, 22);
    case "bun":
      return `<circle cx="150" cy="34" r="17" fill="${P}" ${hairInk}/><path d="M138,30 q12,-8 24,0 M138,38 q12,8 24,0" fill="none" stroke="${shade(c,-0.3)}" stroke-width="1.4"/>
        <path d="M134,46 Q150,54 166,46" stroke="#ff8fbf" stroke-width="4" fill="none" stroke-linecap="round"/>` + fringe + sideLocks(c, 118);
    case "pony":
      return `<path d="M184,64 C216,74 222,130 210,180 C206,198 196,214 188,222 C190,200 194,170 190,140 C188,110 184,90 176,74 Z" fill="${P}" ${hairInk}/>
        ${strands(c, ["M196,88 C208,120 206,160 198,200"])}
        <circle cx="182" cy="64" r="6" fill="#ff8fbf" stroke="${OUTLINE}" stroke-width="1.6"/>` + bangs(c, SWEPT_TIPS) + crownStr + shine(c);
    case "curly": case "afro": {
      const big = model.hairStyle === "afro";
      let front = "";
      const ring = big ? [[112, 62], [126, 46], [143, 38], [160, 38], [176, 46], [189, 62]] : [[114, 66], [128, 50], [144, 42], [158, 42], [173, 50], [186, 66]];
      ring.forEach(([x, y]) => { front += `<circle cx="${x}" cy="${y}" r="${big ? 15 : 13}"/>`; });
      const curls = ring.map(([x, y]) => `<path d="M${x - 5},${y + 2} q5,-7 10,0" fill="none" stroke="${shade(c, 0.35)}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`).join("");
      return `<g fill="${P}" ${hairInk}>${front}</g>${curls}
        <path d="M120,84 C122,64 136,56 150,56 C164,56 178,64 180,84 C172,74 162,70 150,70 C138,70 128,74 120,84 Z" fill="${shade(c, -0.2)}"/>`;
    }
    case "headscarf":
      return `<path d="M112,92 C108,50 132,40 150,40 C168,40 192,50 188,92 C188,92 150,80 112,92 Z" fill="${shade(c,0.1)}" stroke="${OUTLINE}" stroke-width="2.5"/>`;
    case "shortmasc":
      return bangs(c, [[118, 80], [128, 72], [138, 80], [148, 68], [158, 78], [168, 68], [178, 78], [184, 72]], { valley: 56, sideY: 86 })
        + both(`<path d="M112,80 C110,90 112,98 116,104 L118,88 Z" fill="${P}" ${hairInk}/>`) + shine(c, 48, 22);
    case "fade":
      return both(`<path d="M114,88 C114,80 117,74 120,72 L121,102 C117,100 114,94 114,88 Z" fill="${shade(c,0.4)}" opacity=".85"/>`)
        + bangs(c, [[124, 66], [134, 60], [144, 66], [154, 58], [164, 64], [174, 60]], { valley: 50, top: 36, left: 118, right: 182, sideY: 78 }) + shine(c, 44, 18);
    case "quiff":
      return `<path d="M116,82 C110,46 128,30 152,28 C168,26 186,34 190,50 C182,44 172,44 166,46 C180,52 184,66 184,82
        C178,66 168,60 158,60 C146,60 132,64 124,74 C122,72 118,76 116,82 Z" fill="${P}" ${hairInk}/>`
        + strands(c, ["M130,46 C142,36 160,34 176,40", "M128,58 C140,48 156,46 170,50"]) + shine(c, 40, 20);
    case "curlymasc": {
      let f = "";
      [[122, 60], [134, 50], [150, 46], [166, 50], [178, 60], [114, 74], [186, 74], [142, 58], [158, 58]].forEach(([x, y]) => { f += `<circle cx="${x}" cy="${y}" r="11"/>`; });
      return `<g fill="${P}" ${hairInk}>${f}</g>`;
    }
    case "manbun":
      return `<circle cx="150" cy="32" r="12" fill="${P}" ${hairInk}/>`
        + `<path d="M116,82 C114,50 132,42 150,42 C168,42 186,50 184,82 C180,66 168,58 150,58 C132,58 120,66 116,82 Z" fill="${P}" ${hairInk}/>`
        + strands(c, ["M126,70 C132,56 142,50 150,48", "M174,70 C168,56 158,50 150,48"]) + shine(c, 48, 20);
    case "buzz":
      return `<path d="M116,82 C115,52 132,46 150,46 C168,46 185,52 184,82 C182,70 174,64 150,64 C126,64 118,70 116,82 Z" fill="${shade(c,0.12)}" stroke="${OUTLINE}" stroke-width="2"/>`;
    default:
      return fringe;
  }
}

/* =====================================================================
 * GARMENTS — each returns "" when slot empty. Left half is drawn and
 * mirrored around x=150. Skin under clothes is never drawn (see body()).
 * ===================================================================== */
const inkStroke = `stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"`;
const fold = (d, col, o = .5) => `<path d="${d}" fill="none" stroke="${shade(col, -0.25)}" stroke-width="1.6" stroke-linecap="round" opacity="${o}"/>`;
const stitch = (d, col) => `<path d="${d}" fill="none" stroke="${isLight(col) ? shade(col, -0.35) : shade(col, 0.45)}" stroke-width="1.1" stroke-dasharray="3 2.4" opacity=".8"/>`;
const gloss = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".22"/>`;
const trimCol = c => isLight(c) ? "#2f3f6f" : "#fdfbf7";

function shoulderSleeve(kind) {
  if (kind === "sleeveless") return "C128,150 124,156 124,166 C122,176 121,184 121,192";
  if (kind === "long") return "C120,150 106,154 102,168 C90,180 82,250 84,304 C84,314 100,316 108,306 C114,264 120,228 128,210";
  if (kind === "puff") return "C118,148 98,150 94,170 C90,188 96,208 112,206 C116,204 118,206 120,212";
  if (kind === "wide") return "C118,150 104,154 100,168 C86,196 72,236 66,262 C82,270 106,268 112,250 C116,236 120,226 124,214";
  return "C120,150 106,154 102,168 C94,176 88,196 86,212 C94,222 108,222 118,214"; // short
}
function sleeveKind(sub) {
  if (["tank", "cami", "gown"].includes(sub)) return "sleeveless";
  if (["longsleeve", "sweater", "hoodie"].includes(sub)) return "long";
  if (["ruffle", "frilly", "pinafore"].includes(sub)) return "puff";
  if (sub === "wrap") return "wide";
  return "short";
}
function topHem(item) {
  const sub = item.subtype || "tshirt";
  if (/crop/i.test(item.name || "")) return 270;
  if (sub === "cami" || sub === "tank") return 304;
  if (sub === "sweater" || sub === "hoodie") return 318;
  return 310;
}

function topGarment(item) {
  if (!item) return "";
  const f = fill(item), col = item.color;
  const sub = item.subtype || "tshirt";
  const kind = sleeveKind(sub);
  const hemY = topHem(item);
  const loose = sub === "hoodie" || sub === "sweater" ? 4 : 0;
  const ua = { long: 210, sleeveless: 192, puff: 212, wide: 214, short: 214 }[kind];
  let half;
  if (sub === "cami")
    half = `M150,180 C142,178 134,176 128,174 L131,152 L128,151 L124,168 C122,178 121,186 121,192 C120,${ua + 24} ${120 - loose},250 ${120 - loose},${hemY} L150,${hemY} Z`;
  else
    half = `M150,160 C146,151 139,150 132,150 ${shoulderSleeve(kind)} C120,${ua + 24} ${119 - loose},250 ${118 - loose},${hemY} L150,${hemY} Z`;
  let out = garment(half, f);
  const L = []; // left-side details (mirrored)
  const C = []; // centre details
  // generic soft folds
  L.push(fold(`M128,${hemY - 26} q8,-6 15,0`, col, .35), fold(`M124,230 q6,10 4,24`, col, .3));
  switch (sub) {
    case "tshirt":
      C.push(`<path d="M136,151 Q150,167 164,151" fill="none" stroke="${shade(col, -0.2)}" stroke-width="3"/>`);
      L.push(`<path d="M88,206 L117,210" stroke="${shade(col, -0.18)}" stroke-width="2.4"/>`);
      break;
    case "longsleeve":
      C.push(`<path d="M136,151 Q150,166 164,151" fill="none" stroke="${shade(col, -0.2)}" stroke-width="3"/>`);
      L.push(`<path d="M85,296 L106,300" stroke="${shade(col, -0.2)}" stroke-width="3"/>`, fold("M96,230 q4,10 2,20", col));
      break;
    case "sweater": case "hoodie": {
      const rib = shade(col, -0.14);
      L.push(`<path d="M${118 - loose},${hemY - 12} L150,${hemY - 12} L150,${hemY} L${118 - loose},${hemY} Z" fill="${rib}" ${inkStroke}/>`
        + [124, 131, 138, 145].map(x => `<line x1="${x}" y1="${hemY - 11}" x2="${x}" y2="${hemY - 1}" stroke="${shade(col, -0.3)}" stroke-width="1.2"/>`).join(""));
      L.push(`<path d="M84,292 L106,298 L106,306 L84,302 Z" fill="${rib}" ${inkStroke}/>`);
      if (sub === "sweater") {
        L.push(`<path d="M140,166 C136,184 144,196 140,214 C136,232 144,246 140,264 C136,282 142,290 140,${hemY - 14}" fill="none" stroke="${shade(col, -0.22)}" stroke-width="2"/>`);
        C.push(`<path d="M134,150 Q150,166 166,150" fill="none" stroke="${rib}" stroke-width="5"/>`);
      } else {
        // hood behind the neck, drawstrings, kangaroo pocket
        C.push(`<path d="M128,152 C126,136 174,136 172,152 C164,160 136,160 128,152 Z" fill="${shade(col, -0.1)}" ${inkStroke}/>`);
        C.push(`<path d="M144,160 L142,196 M156,160 L158,196" stroke="${shade(col, 0.4)}" stroke-width="2" stroke-linecap="round"/>
          <circle cx="142" cy="198" r="2.4" fill="${shade(col, 0.4)}"/><circle cx="158" cy="198" r="2.4" fill="${shade(col, 0.4)}"/>`);
        C.push(`<path d="M128,${hemY - 52} L172,${hemY - 52} L180,${hemY - 16} L120,${hemY - 16} Z" fill="${shade(col, -0.06)}" ${inkStroke}/>`);
      }
      break;
    }
    case "blouse":
      C.push(`<path d="M150,154 L150,${hemY}" stroke="${shade(col, -0.15)}" stroke-width="2"/>`);
      C.push([186, 214, 242, 270].map(y => `<circle cx="150" cy="${y}" r="2.6" fill="${shade(col, -0.3)}"/>`).join(""));
      L.push(`<path d="M150,152 L132,150 L136,174 L150,164 Z" fill="${shade(col, 0.2)}" ${inkStroke}/>`);
      break;
    case "sailor": {
      const t = trimCol(col);
      L.push(`<path d="M150,196 L134,150 C120,150 108,156 104,168 L108,186 C120,186 132,184 142,188 Z" fill="${t}" ${inkStroke}/>`);
      L.push(`<path d="M110,180 C120,180 132,178 140,182 M108,174 C120,174 130,172 138,176" fill="none" stroke="${isLight(t) ? "#2f3f6f" : "#fff"}" stroke-width="1.6"/>`);
      L.push(`<path d="M88,204 L117,209" stroke="${t}" stroke-width="4"/>`);
      C.push(`<path d="M150,192 L134,184 L136,204 Z M150,192 L166,184 L164,204 Z" fill="#e84a5f" ${inkStroke}/>
        <path d="M150,194 L140,222 L148,218 Z M150,194 L160,222 L152,218 Z" fill="#e84a5f" ${inkStroke}/><circle cx="150" cy="193" r="4" fill="#c9374b" ${inkStroke}/>`);
      break;
    }
    case "wrap": {
      const t = shade(col, -0.25);
      C.push(`<path d="M134,151 L168,232 L178,226 L148,151 Z" fill="${t}" ${inkStroke}/>`);
      C.push(`<path d="M166,151 L136,214 L126,206 L152,151 Z" fill="${shade(col, 0.1)}" ${inkStroke}/>`);
      C.push(`<path d="M118,258 L182,258 L184,288 L116,288 Z" fill="${isLight(col) ? "#c0566a" : "#f3d9a4"}" ${inkStroke}/>
        <path d="M118,272 L182,272" stroke="${shade(isLight(col) ? "#c0566a" : "#f3d9a4", -0.25)}" stroke-width="2"/>
        <path d="M156,272 q8,10 4,22 M160,272 q10,6 12,18" fill="none" stroke="#e84a5f" stroke-width="2.4" stroke-linecap="round"/>`);
      L.push(fold("M76,246 q10,8 26,4", col, .45));
      break;
    }
    case "ruffle": {
      const lace = "#fffaf6";
      C.push(`<path d="M128,152 Q134,164 140,154 Q146,166 150,156 Q154,166 160,154 Q166,164 172,152 L172,148 L128,148 Z" fill="${lace}" ${inkStroke}/>`);
      L.push(`<path d="M${118},${hemY} q4,8 8,0 q4,8 8,0 q4,8 8,0 q4,8 8,0" fill="${lace}" ${inkStroke}/>`);
      L.push(`<path d="M96,204 q4,6 8,2 q4,6 8,2" fill="none" stroke="${shade(col, -0.2)}" stroke-width="1.6"/>`);
      C.push(`<path d="M150,166 L140,160 L140,172 Z M150,166 L160,160 L160,172 Z" fill="#e84a7f" ${inkStroke}/><circle cx="150" cy="166" r="3" fill="#c9375f"/>`);
      break;
    }
    case "tank":
      C.push(`<path d="M132,152 Q150,172 168,152" fill="none" stroke="${shade(col, -0.2)}" stroke-width="2.6"/>`);
      break;
    case "cami":
      C.push(`<path d="M128,174 Q150,182 172,174" fill="none" stroke="${shade(col, -0.25)}" stroke-width="2"/>`);
      L.push(`<path d="M150,180 L144,184" stroke="${shade(col, -0.3)}" stroke-width="1"/>`);
      break;
  }
  return out + both(L.join("")) + C.join("");
}

/* fill (no stroke) + shading + open outline (no centre seam), all mirrored */
function garment(half, f) {
  const open = half.replace(/Z\s*$/, "");
  return both(`<path d="${half}" fill="${f}" stroke="none"/>`)
       + both(`<path d="${half}" fill="url(#gShade)" stroke="none"/>`)
       + both(`<path d="${open}" fill="none" ${inkStroke}/>`);
}
function shaded(shapeMarkup, grad = "gShadeFull") {
  return shapeMarkup + shapeMarkup.replace(/fill="[^"]*"/, `fill="url(#${grad})"`).replace(/stroke="[^"]*"/, 'stroke="none"');
}

function bottomHem(item) {
  const sub = item.subtype || "pants";
  return { skirt: 398, pleated: 372, shorts: 366 }[sub] || 502;
}
function bottomGarment(item) {
  if (!item) return "";
  const f = fill(item), col = item.color;
  const sub = item.subtype || "pants";
  const band = `<path d="M110,298 L190,298 L189,320 L111,320 Z" fill="${shade(col, -0.12)}" ${inkStroke}/>`;
  if (sub === "skirt") {
    const sk = shaded(`<path d="M114,300 L186,300 C200,330 206,362 210,394 C176,408 124,408 90,394 C94,362 100,330 114,300 Z" fill="${f}" ${inkStroke}/>`);
    return sk + both(fold("M128,322 C124,350 118,376 114,398", col) + fold("M140,326 C139,352 138,378 136,404", col, .35))
      + `<path d="M114,300 L186,300 L186,310 L114,310 Z" fill="${shade(col, -0.14)}" ${inkStroke}/>`;
  }
  if (sub === "pleated") {
    // knife pleats: alternating light / dark panels, contrast hem stripes
    let pleats = "";
    const xs = [92, 104, 116, 128, 140, 150, 160, 172, 184, 196, 208];
    for (let i = 0; i < xs.length - 1; i++) {
      const x0 = xs[i], x1 = xs[i + 1];
      const t0 = 114 + (x0 - 92) * .62, t1 = 114 + (x1 - 92) * .62;
      pleats += `<path d="M${t0},304 L${t1},304 L${x1},${372} L${x0},${372} Z" fill="${i % 2 ? shade(col, -0.1) : f}" stroke="${shade(col, -0.3)}" stroke-width=".9"/>`;
    }
    const t = trimCol(col);
    return `<path d="M114,302 L186,302 L208,372 C176,382 124,382 92,372 Z" fill="${f}" ${inkStroke}/>${pleats}
      <path d="M92,372 C124,382 176,382 208,372 L208,372" fill="none" ${inkStroke}/>
      <path d="M95,362 C126,371 174,371 205,362" fill="none" stroke="${t}" stroke-width="2.4"/>
      <path d="M114,300 L186,300 L186,312 L114,312 Z" fill="${shade(col, -0.14)}" ${inkStroke}/>`;
  }
  if (sub === "shorts") {
    const leg = shaded(`<path d="M110,306 C113,326 115,344 120,366 L150,366 C152,348 151,330 150,304 Z" fill="${f}" ${inkStroke}/>`, "gShade");
    return band + both(leg + `<path d="M120,358 L150,358" stroke="${shade(col, -0.2)}" stroke-width="2"/>` + stitch("M114,322 C126,326 134,336 136,346", col));
  }
  if (sub === "wide") {
    const leg = shaded(`<path d="M110,306 C106,360 98,430 92,502 L150,502 C151,420 151,360 150,304 Z" fill="${f}" ${inkStroke}/>`, "gShade");
    return both(leg + fold("M126,330 C122,380 116,440 112,500", col) + fold("M140,334 L140,500", col, .35))
      + `<path d="M108,290 L192,290 L190,318 L110,318 Z" fill="${shade(col, -0.12)}" ${inkStroke}/>`;
  }
  // pants / jeans / leggings
  const slim = sub === "leggings";
  const leg = `<path d="M110,306 C${slim ? 113 : 109},360 ${slim ? 116 : 111},412 ${slim ? 122 : 118},502 L150,502 C151,412 151,360 150,304 Z" fill="${f}" ${inkStroke}/>`;
  let det = "";
  if (sub === "jeans") det = stitch("M114,324 C126,328 134,338 136,350", col) + stitch("M116,330 C118,400 120,450 122,496", col)
    + `<path d="M118,490 L150,490 L150,502 L119,502 Z" fill="${shade(col, 0.15)}" ${inkStroke}/>`;
  else if (sub === "pants") det = fold("M132,324 L134,498", col, .45) + `<path d="M118,322 C128,328 134,334 136,344" fill="none" stroke="${shade(col, -0.2)}" stroke-width="1.6"/>`;
  else det = gloss("M120,330 C122,390 124,440 128,494");
  const fly = sub === "leggings" ? "" : stitch("M150,322 C146,332 146,340 150,346", col);
  return (slim ? "" : band) + both(shaded(leg, "gShade") + det) + fly
    + (sub === "jeans" ? `<circle cx="150" cy="309" r="3" fill="#d4af37" ${inkStroke}/>` : "")
    + (slim ? `<path d="M112,300 L188,300 L188,310 L112,310 Z" fill="${shade(col, -0.1)}" ${inkStroke}/>` : "");
}

function dressHem(item) { return { gown: 512, maxi: 482, frilly: 392, pinafore: 388 }[item.subtype] || 404; }
function dressGarment(item) {
  if (!item) return "";
  const f = fill(item), col = item.color;
  const sub = item.subtype || "dress";
  const kind = sub === "gown" ? "sleeveless" : sub === "frilly" ? "puff" : sub === "pinafore" ? "puff" : "short";
  const ua = kind === "sleeveless" ? 192 : kind === "puff" ? 212 : 214;
  let flare;
  if (sub === "gown") flare = "C102,372 92,442 86,500 C110,514 132,514 150,514";
  else if (sub === "maxi") flare = "C104,360 96,420 92,470 C112,482 132,484 150,484";
  else if (sub === "frilly") flare = "C108,330 98,360 92,386 C112,396 132,398 150,398";
  else flare = "C108,336 102,366 98,394 C116,404 134,406 150,406";
  const half = `M150,160 C146,151 139,150 132,150 ${shoulderSleeve(kind)} C120,${ua + 24} 121,262 120,292 ${flare} Z`;
  let out = "";
  if (sub === "pinafore") {
    // white blouse underneath, then the pinafore over it
    out += garment(`M150,160 C146,151 139,150 132,150 ${shoulderSleeve("puff")} C120,236 121,262 120,292 L150,292 Z`, "#fffaf6");
    out += both(`<path d="M150,152 L132,150 L136,172 L150,162 Z" fill="#fffaf6" ${inkStroke}/>`);
    const pin = `M150,196 L130,196 L128,170 L124,170 L121,236 C120,262 121,280 120,292 ${flare} Z`;
    out += garment(pin, f);
    out += both(`<circle cx="130" cy="200" r="3" fill="${shade(col, 0.4)}" ${inkStroke}/>` + fold("M134,300 C130,340 120,370 112,400", col)
      + fold("M142,304 L140,404", col, .35)) + `<path d="M138,218 L162,218 L162,240 L138,240 Z" fill="${shade(col, -0.08)}" ${inkStroke}/>`;
    return out;
  }
  out += garment(half, f);
  const L = [], C = [];
  if (sub === "frilly") {
    const lace = "#fffaf6";
    [338, 366].forEach((y, i) => L.push(`<path d="M${112 - i * 10},${y} C${126 - i * 6},${y + 6} 140,${y + 8} 150,${y + 8}" fill="none" stroke="${shade(col, -0.25)}" stroke-width="1.8"/>`
      + `<path d="M${110 - i * 10},${y + 2} q4,7 8,0 q4,7 8,0 q4,7 8,0 q4,7 8,0 q4,7 8,0" fill="${lace}" stroke="${OUTLINE}" stroke-width="1.2"/>`));
    L.push(`<path d="M92,386 q5,10 10,2 q5,10 10,2 q5,10 10,2 q5,10 10,2 q5,10 10,2 q4,8 8,2" fill="${lace}" ${inkStroke}/>`);
    C.push(`<path d="M128,152 Q134,164 140,154 Q146,166 150,156 Q154,166 160,154 Q166,164 172,152 L172,148 L128,148 Z" fill="${lace}" ${inkStroke}/>`);
    C.push(`<path d="M150,296 L132,286 L132,308 Z M150,296 L168,286 L168,308 Z" fill="${shade(col, -0.2)}" ${inkStroke}/><circle cx="150" cy="296" r="4.5" fill="${shade(col, -0.3)}" ${inkStroke}/>`);
  } else if (sub === "gown") {
    C.push(`<path d="M126,186 Q138,176 150,188 Q162,176 174,186" fill="none" stroke="${shade(col, -0.25)}" stroke-width="2"/>`);
    L.push(gloss("M130,320 C120,380 112,440 108,496") + fold("M140,320 C136,400 132,460 130,508", col, .4));
  } else {
    C.push(`<path d="M122,292 C140,300 160,300 178,292" fill="none" stroke="${shade(col, -0.22)}" stroke-width="2.4"/>`);
    L.push(fold(sub === "maxi" ? "M132,306 C126,370 118,420 112,478" : "M132,306 C126,340 116,372 110,400", col)
      + fold(sub === "maxi" ? "M144,308 L142,482" : "M144,308 L142,404", col, .35));
    if (sub === "maxi") L.push(`<path d="M100,410 C116,418 134,420 150,420" fill="none" stroke="${shade(col, -0.2)}" stroke-width="1.6"/>`);
    C.push(`<path d="M136,151 Q150,170 164,151" fill="none" stroke="${shade(col, -0.2)}" stroke-width="2.4"/>`);
  }
  return out + both(L.join("")) + C.join("");
}

function outerGarment(item) {
  if (!item) return "";
  const f = fill(item), col = item.color;
  const sub = item.subtype || "jacket";
  const hemY = { coat: 420, cardigan: 352, kimono: 390 }[sub] || 304;
  const kimono = sub === "kimono";
  const panel = `<path d="M150,152 C128,148 108,152 100,170 C92,210 ${kimono ? 94 : 92},260 ${kimono ? 98 : 96},${hemY} L${kimono ? 134 : 146},${hemY} L${kimono ? 136 : 146},${kimono ? 196 : 210} L150,152 Z" fill="${f}" ${inkStroke}/>`;
  const sleeve = kimono
    ? `<path d="M102,168 C90,190 74,230 66,280 C78,292 104,292 110,282 C116,256 122,222 128,192 Z" fill="${f}" ${inkStroke}/>`
    : `<path d="M100,170 C86,210 80,262 82,306 C82,318 100,320 108,310 C114,264 120,218 128,186 Z" fill="${f}" ${inkStroke}/>`;
  const L = [shaded(panel, "gShade"), shaded(sleeve, "gShade")];
  switch (sub) {
    case "jacket":
      L.push(`<path d="M150,152 L128,150 L138,196 L146,190 Z" fill="${shade(col, 0.15)}" ${inkStroke}/>`);
      L.push(`<path d="M112,210 L132,210 L132,232 L112,232 Z" fill="${shade(col, -0.06)}" ${inkStroke}/><path d="M112,210 L132,210 L132,218 L112,218 Z" fill="${shade(col, -0.15)}" ${inkStroke}/>`);
      L.push(`<path d="M82,296 L108,302" stroke="${shade(col, -0.2)}" stroke-width="4"/>` + stitch("M104,178 C100,220 98,262 100,300", col));
      L.push(`<circle cx="142" cy="226" r="3" fill="${shade(col, 0.4)}" ${inkStroke}/><circle cx="142" cy="262" r="3" fill="${shade(col, 0.4)}" ${inkStroke}/>`);
      break;
    case "cardigan": {
      const rib = shade(col, -0.12);
      L.push(`<path d="M96,${hemY - 12} L146,${hemY - 12} L146,${hemY} L96,${hemY} Z" fill="${rib}" ${inkStroke}/>`);
      L.push(`<path d="M146,200 L146,${hemY}" stroke="${rib}" stroke-width="5"/>` + [214, 246, 278, 310].map(y => `<circle cx="142" cy="${y}" r="2.6" fill="${shade(col, 0.45)}" ${inkStroke}/>`).join(""));
      L.push(`<path d="M82,296 L108,302 L108,312 L82,306 Z" fill="${rib}" ${inkStroke}/>`);
      L.push(`<path d="M108,286 L130,286 L130,310 L108,310 Z" fill="${shade(col, -0.05)}" ${inkStroke}/>`);
      break;
    }
    case "coat":
      L.push(`<path d="M150,152 L124,150 L134,212 L146,200 Z" fill="${shade(col, 0.15)}" ${inkStroke}/>`);
      L.push(`<path d="M96,284 L150,284 L150,300 L96,300 Z" fill="${shade(col, -0.14)}" ${inkStroke}/>`);
      L.push([234, 262, 330, 370].map(y => `<circle cx="136" cy="${y}" r="3.2" fill="${shade(col, -0.35)}" ${inkStroke}/>`).join(""));
      L.push(`<path d="M104,340 L128,340" stroke="${shade(col, -0.25)}" stroke-width="2.4"/>` + fold("M118,316 C114,360 110,396 108,418", col, .4));
      break;
    case "kimono": {
      const t = isLight(col) ? shade(col, -0.35) : shade(col, 0.4);
      L.push(`<path d="M150,152 L136,196 L134,${hemY} L128,${hemY} L130,192 L142,150 Z" fill="${t}" ${inkStroke}/>`);
      L.push(`<path d="M68,276 C82,284 102,284 110,276" fill="none" stroke="${t}" stroke-width="3"/>` + fold("M90,212 C84,236 78,256 74,276", col, .4));
      break;
    }
  }
  const buckle = sub === "coat" ? `<rect x="142" y="282" width="16" height="20" rx="2" fill="none" stroke="${shade(col, -0.4)}" stroke-width="2.4"/>` : "";
  return both(L.join("")) + buckle;
}

function shoeGarment(item) {
  if (!item) return "";
  const f = fill(item), col = item.color;
  const sub = item.subtype || "sneakers";
  const sole = c => `fill="${c}" ${inkStroke}`;
  let shoe;
  if (sub === "boots") {
    shoe = shaded(`<path d="M118,462 L150,462 L150,512 L120,512 C112,512 112,504 116,500 L116,480 Z" fill="${f}" ${inkStroke}/>`, "gShade")
      + `<path d="M114,512 L150,512 L150,520 L116,520 Z" ${sole(shade(col, -0.45))}/>`
      + `<path d="M130,472 L146,476 M130,482 L146,486 M130,492 L146,496" stroke="${shade(col, 0.35)}" stroke-width="1.6"/>`;
  } else if (sub === "platforms") {
    shoe = `<path d="M118,476 C118,470 128,468 150,470 L150,500 L120,500 C112,500 110,488 118,476 Z" fill="${f}" ${inkStroke}/>
      <path d="M110,500 L150,500 L150,520 L114,520 C108,520 106,510 110,500 Z" ${sole(shade(col, isLight(col) ? -0.15 : 0.6))}/>
      <path d="M112,510 L150,510" stroke="${shade(col, -0.3)}" stroke-width="1.4"/>`;
  } else if (sub === "loafers") {
    shoe = `<path d="M118,446 L150,446 L150,500 L121,500 C120,480 119,462 118,446 Z" fill="#fdfbf7" ${inkStroke}/>
      <path d="M118,446 L150,446 L150,454 L118,454 Z" fill="#eee8ef"/>
      <path d="M116,502 C116,496 126,494 150,496 L150,517 L122,517 C112,517 110,508 116,502 Z" fill="${f}" ${inkStroke}/>
      <path d="M124,502 L148,502 L148,508 L124,508 Z" fill="${shade(col, -0.2)}"/>`;
  } else if (sub === "heels") {
    shoe = `<path d="M122,500 L150,500 L150,512 L132,514 L130,524 L126,524 L128,512 L120,510 Z" fill="${f}" ${inkStroke}/>
      <path d="M124,494 L150,494" stroke="${f}" stroke-width="3"/>` + gloss("M126,504 L140,503");
  } else if (sub === "sandals") {
    shoe = `<path d="M120,508 L150,508 L150,517 L122,517 C116,517 116,510 120,508 Z" fill="${f}" ${inkStroke}/>
      <path d="M126,500 L140,512 M150,500 L138,514" stroke="${f}" stroke-width="3" fill="none"/>`;
  } else if (sub === "flats") {
    shoe = `<path d="M118,506 C118,500 126,498 150,499 L150,517 L124,517 C116,517 114,510 118,506 Z" fill="${f}" ${inkStroke}/>
      <path d="M128,502 l-5,-3 v6 Z M128,502 l5,-3 v6 Z" fill="${shade(col, -0.25)}"/>`;
  } else {
    shoe = `<path d="M116,498 C116,494 124,492 150,494 L150,514 L122,514 C112,514 110,504 116,498 Z" fill="${f}" ${inkStroke}/>
      <path d="M112,512 L150,512 L150,519 L116,519 C112,519 110,516 112,512 Z" ${sole("#fdfbf7")}/>
      <path d="M128,497 L142,500 M127,502 L141,505" stroke="${shade(col, -0.3)}" stroke-width="1.6"/>`;
  }
  return both(shoe);
}

function headGarment(item) {
  if (!item) return "";
  const f = fill(item), col = item.color;
  const sub = item.subtype || "hat";
  if (sub === "beanie")
    return `<path d="M106,76 C106,30 194,30 194,76 C194,84 188,88 150,88 C112,88 106,84 106,76 Z" fill="${f}" ${inkStroke}/>
      <path d="M106,70 L194,70 L194,86 C188,90 112,90 106,86 Z" fill="${shade(col, -0.12)}" ${inkStroke}/>
      ${[116, 126, 136, 146, 156, 166, 176, 186].map(x => `<line x1="${x}" y1="72" x2="${x}" y2="86" stroke="${shade(col, -0.3)}" stroke-width="1.2"/>`).join("")}
      <circle cx="150" cy="28" r="10" fill="${shade(col, 0.2)}" ${inkStroke}/>`;
  if (sub === "cap")
    return `<path d="M110,70 C110,38 190,38 190,70 C190,74 150,76 150,76 C150,76 110,74 110,70 Z" fill="${f}" ${inkStroke}/>
      <path d="M116,70 C138,90 162,90 184,70 C162,79 138,79 116,70 Z" fill="${shade(col, -0.12)}" ${inkStroke}/>
      <path d="M150,40 L150,70" stroke="${shade(col, -0.2)}" stroke-width="1.4"/><circle cx="150" cy="40" r="3" fill="${shade(col, -0.2)}"/>`;
  if (sub === "headband")
    return `<path d="M112,64 C140,54 160,54 188,64 L188,74 C160,64 140,64 112,74 Z" fill="${f}" ${inkStroke}/>
      <path d="M170,58 L156,48 L156,68 Z M170,58 L184,48 L184,68 Z" fill="${f}" ${inkStroke}/><circle cx="170" cy="58" r="4" fill="${shade(col, -0.2)}" ${inkStroke}/>`;
  if (sub === "headscarf")
    return `<path d="M104,90 C100,40 200,40 196,90 C196,118 180,150 150,150 C120,150 104,118 104,90 Z M150,150 C140,170 150,190 168,196 L150,150 Z" fill="${f}" ${inkStroke}/>
      <path d="M150,150 L176,150 L196,176 L160,170 Z" fill="${shade(col, 0.12)}" ${inkStroke}/>`;
  if (sub === "beret")
    return `<path d="M104,62 C100,36 150,22 192,40 C204,48 198,62 186,66 C160,72 124,72 104,62 Z" fill="${f}" ${inkStroke}/>
      <path d="M150,24 l2,-8" stroke="${OUTLINE}" stroke-width="2.4" stroke-linecap="round"/>` + gloss("M124,44 C140,34 160,32 176,38");
  if (sub === "bucket")
    return `<path d="M116,70 C116,34 184,34 184,70 Z" fill="${f}" ${inkStroke}/>
      <path d="M100,80 C104,66 196,66 200,80 C190,86 110,86 100,80 Z" fill="${shade(col, -0.1)}" ${inkStroke}/>` + stitch("M118,60 C140,56 160,56 182,60", col);
  if (sub === "clips")
    return `<path d="M120,60 L108,50 L108,70 Z M120,60 L132,50 L132,70 Z" fill="${f}" ${inkStroke}/><circle cx="120" cy="60" r="4" fill="${shade(col, -0.25)}" ${inkStroke}/>
      <rect x="170" y="64" width="16" height="5" rx="2" fill="${shade(col, 0.2)}" ${inkStroke} transform="rotate(-20 178 66)"/>`;
  return `<ellipse cx="150" cy="62" rx="76" ry="18" fill="${f}" ${inkStroke}/>
    <path d="M118,62 C118,26 182,26 182,62 Z" fill="${shade(col, 0.08)}" ${inkStroke}/>
    <ellipse cx="150" cy="62" rx="34" ry="7" fill="${shade(col, -0.12)}"/>
    <path d="M118,56 C140,62 160,62 182,56" fill="none" stroke="#ff8fbf" stroke-width="5"/>`;
}

function accessoryGarment(item) {
  if (!item) return "";
  const f = fill(item), col = item.color;
  const sub = item.subtype || "necklace";
  if (sub === "socks") return "";             // drawn under shoes, see renderAvatar
  if (sub === "glasses")
    return `<g fill="none" stroke="${col}" stroke-width="2.6"><circle cx="135" cy="90" r="11"/><circle cx="165" cy="90" r="11"/>
      <path d="M146,90 q4,-3 8,0"/><path d="M124,88 L113,86"/><path d="M176,88 L187,86"/></g>
      <path d="M128,84 l5,-3" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M158,84 l5,-3" stroke="#fff" stroke-width="2" opacity=".6"/>`;
  if (sub === "scarf")
    return `<path d="M124,150 C124,170 176,170 176,150 C176,164 170,178 150,180 C130,178 124,164 124,150 Z" fill="${f}" ${inkStroke}/>
      <path d="M150,178 L142,214 L158,214 Z" fill="${f}" ${inkStroke}/><path d="M144,208 l-2,8 M150,210 v8 M156,208 l2,8" stroke="${shade(col, -0.3)}" stroke-width="1.4"/>`;
  if (sub === "earrings")
    return both(`<circle cx="115" cy="100" r="4" fill="${f}" ${inkStroke}/><line x1="115" y1="95" x2="115" y2="100" stroke="${col}" stroke-width="1.6"/>`);
  if (sub === "bag")
    return `<path d="M196,250 q-30,-40 -54,-6" fill="none" stroke="${shade(col, -0.1)}" stroke-width="3"/>
      <rect x="190" y="244" width="40" height="32" rx="6" fill="${f}" ${inkStroke}/>
      <path d="M190,256 C200,262 220,262 230,256" fill="none" stroke="${shade(col, -0.25)}" stroke-width="2"/><circle cx="210" cy="262" r="3" fill="#d4af37"/>`;
  if (sub === "belt")
    return `<rect x="116" y="296" width="68" height="10" rx="2" fill="${f}" ${inkStroke}/>
      <rect x="144" y="295" width="12" height="12" rx="1.5" fill="none" stroke="#d4af37" stroke-width="2.4"/>`;
  return `<path d="M134,150 C140,176 160,176 166,150" fill="none" stroke="${col}" stroke-width="2.6"/>
    <circle cx="150" cy="174" r="5" fill="${f}" ${inkStroke}/><circle cx="148.5" cy="172.5" r="1.4" fill="#fff" opacity=".7"/>`;
}
function socksLayer(item) {
  if (!item || item.subtype !== "socks") return "";
  const f = fill(item);
  return both(`<path d="M117,412 C118,450 120,476 122,500 L150,500 L150,412 Z" fill="${f}" ${inkStroke}/>
    <path d="M117,412 L150,412 L150,422 L117,422 Z" fill="${shade(item.color, -0.1)}" ${inkStroke}/>`);
}

/* =====================================================================
 * COMPOSE
 * ===================================================================== */
let _blinkSeq = 0;
/* opts: flat (no stage glow) · headless · drink · mood · crop:"bust" · blink */
function renderAvatar(model, outfit, itemsById, opts = {}) {
  sharedDefs();
  const get = slot => (itemsById && itemsById[outfit && outfit[slot]]) || null;
  const headless = !!opts.headless;
  const bust = opts.crop === "bust";

  const dress = get("dress");
  // simple cotton basics fill any empty top/bottom, so nobody is ever left bare
  const BASIC_TOP = { id: "basic-top", category: "top", subtype: "cami", color: "#fbf3f7", pattern: "solid" };
  const BASIC_BOTTOM = { id: "basic-bottom", category: "bottom", subtype: "shorts", color: "#f3e4ee", pattern: "solid" };
  // a dress replaces top + bottom on the figure
  const topItem = dress ? null : (get("top") || BASIC_TOP);
  const botItem = dress ? null : (get("bottom") || BASIC_BOTTOM);
  const outer = get("outerwear"), acc = get("accessory");
  const topEl = topGarment(topItem);
  const bottomEl = bottomGarment(botItem);
  const dressEl = dressGarment(dress);
  // what skin is covered?
  const upper = dress || topItem;
  const sk = sleeveKind(upper.subtype || "tshirt");
  const cover = {};
  if (outer || sk === "long") cover.arms = "hidden";
  else if (sk === "short" || sk === "wide") cover.armsFrom = 206;
  else if (sk === "puff") cover.armsFrom = 200;
  if (sk === "sleeveless") cover.torso = [-100, upper.subtype === "cami" ? 182 : 168];
  else cover.torso = "hidden";
  if (topItem && topHem(topItem) < 296) cover.torso = [topHem(topItem) - 6, 316];
  const legHem = dress ? dressHem(dress) : bottomHem(botItem);
  if (legHem >= 500) cover.legs = "hidden"; else cover.legsFrom = legHem - 10;

  const bg = (opts.flat || bust) ? "" : `
    <ellipse cx="150" cy="528" rx="86" ry="16" fill="#000" opacity=".07"/>
    <circle cx="150" cy="250" r="240" fill="url(#gStage)"/>`;
  const vb = bust ? "62 14 176 196" : "0 0 300 545";
  const blink = opts.blink !== false && !headless;
  const delay = ((_blinkSeq++ * 1.37) % 4).toFixed(2);

  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" class="avatar-svg${blink ? " blink" : ""}${bust ? " bust" : ""}"
    style="--bd:${delay}s" role="img" aria-label="${escAttr(model.name || "model")}">
    ${bg}
    ${headless ? "" : `<g transform="translate(150,128) scale(1.08) translate(-150,-128)">${hairBack(model)}</g>`}
    ${body(model, headless, cover)}
    ${socksLayer(acc)}
    ${bottomEl}
    ${shoeGarment(get("shoes"))}
    ${topEl}
    ${dressEl}
    ${outerGarment(get("outerwear"))}
    ${accessoryGarment(get("accessory"))}
    ${drinkProp(opts.drink)}
    ${headless ? "" : `<g transform="translate(150,128) scale(1.08) translate(-150,-128)">
      ${face(model, opts.mood)}${facialHair(model)}${hairFront(model)}${headGarment(get("headwear"))}</g>`}
  </svg>`;
}
function escAttr(s) { return String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";"); }

/* tiny standalone icon of a single garment, for the wardrobe grid */
function renderItemIcon(item) {
  sharedDefs();
  const draw = {
    top: topGarment, bottom: bottomGarment, dress: dressGarment,
    outerwear: outerGarment, shoes: shoeGarment, headwear: headGarment,
    accessory: accessoryGarment,
  }[item.category];
  const inner = item.subtype === "socks" ? socksLayer(item) : draw ? draw(item) : "";
  // frame each category tightly so small icons read well
  const box = {
    top: "78 140 144 170", bottom: "80 290 140 222", dress: "76 140 148 380", outerwear: "76 140 148 290",
    shoes: "108 462 84 66", headwear: "66 22 168 140", accessory: "92 66 150 230",
  }[item.category] || "80 40 140 480";
  const sub = item.subtype;
  const special = item.category === "bottom" && (sub === "skirt" || sub === "shorts") ? "80 290 140 120"
    : item.category === "accessory" && sub === "glasses" ? "106 66 88 44"
    : item.category === "accessory" && sub === "earrings" ? "104 84 92 24"
    : item.category === "accessory" && sub === "belt" ? "112 286 76 30"
    : item.category === "accessory" && sub === "bag" ? "136 210 100 74"
    : item.category === "accessory" && (sub === "necklace" || sub === "scarf") ? "116 140 68 76"
    : item.category === "dress" && sub === "dress" ? "76 140 148 270"
    : item.category === "dress" && sub === "maxi" ? "76 140 148 345"
    : item.category === "outerwear" && sub === "jacket" ? "76 140 148 180"
    : item.category === "outerwear" && sub === "cardigan" ? "76 140 148 230"
    : item.category === "headwear" && (sub === "headband") ? "104 46 92 36"
    : item.category === "headwear" && (sub === "headscarf") ? "96 34 108 168"
    : item.category === "top" && (sub === "longsleeve" || sub === "sweater" || sub === "hoodie") ? "76 130 148 196"
    : item.category === "top" && sub === "wrap" ? "60 140 180 160"
    : item.category === "top" ? "78 140 144 176"
    : item.category === "bottom" && sub === "pleated" ? "86 296 128 92"
    : item.category === "bottom" && sub === "wide" ? "86 284 128 224"
    : item.category === "dress" && (sub === "frilly" || sub === "pinafore") ? "76 140 148 266"
    : item.category === "outerwear" && sub === "kimono" ? "58 140 184 256"
    : item.category === "shoes" && sub === "loafers" ? "106 440 88 84"
    : item.category === "headwear" && (sub === "beret" || sub === "bucket") ? "94 14 112 78"
    : item.category === "headwear" && sub === "clips" ? "100 40 96 40"
    : item.category === "accessory" && sub === "socks" ? "110 404 86 102"
    : null;
  return `<svg viewBox="${special || box}" xmlns="http://www.w3.org/2000/svg" class="item-svg" aria-hidden="true">${inner}</svg>`;
}

window.Avatar = { renderAvatar, renderItemIcon, shade, isLight, MOODS };
