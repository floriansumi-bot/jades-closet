/* townmap.js — the streets of Petalbrook (an original little suburb).
 * World is 1680 × 2100 px. Everything here is drawn in SVG: the ground
 * (grass, roads, sidewalks, plaza, park, gardens, railway) and props
 * (buildings, houses, trees, fences, benches, lamps, parked cars…).
 * app.js turns these into open-world statics; openworld.js runs them. */
(function () {
  const W = 3200, H = 2100;
  const O = "#4a3346";                         // outline
  const st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const sh = (c, a) => window.Avatar ? Avatar.shade(c, a) : c;

  /* ---------------- layout ---------------- */
  const ROADS = [
    { x: 0, y: 470, w: W, h: 90, dir: "h" },          // Main Street
    { x: 0, y: 1190, w: W, h: 90, dir: "h" },         // Garden Road
    { x: 0, y: 1700, w: W, h: 90, dir: "h" },         // Station Road
    { x: 1010, y: 560, w: 90, h: 630, dir: "v" },     // Park Lane
    { x: 1010, y: 1280, w: 90, h: 420, dir: "v" },
    { x: 2260, y: 560, w: 90, h: 630, dir: "v" },     // Lumi Lane
    { x: 2260, y: 1280, w: 90, h: 420, dir: "v" },
  ];
  const TERRACE = { x: 2960, y: 640, w: 220, h: 500 };   // the empty lot Jade's terrace will take over
  const PLAZA = { x: 500, y: 630, w: 460, h: 500, cx: 730, cy: 880 };
  const PARK = { x: 1140, y: 610, w: 520, h: 560, cx: 1410, cy: 900 };
  const HOMELOT = { x: 40, y: 620, w: 430, h: 540 };
  const LAKE = { cx: 1990, cy: 850, rx: 215, ry: 140, pier: [1960, 2020], pierTip: 900 };
  const PLAYGROUND = { x: 2660, y: 720 };
  const GARDEN = { x: 40, y: 1840, w: 450, h: 90 };

  const PLACES = {
    boutique: { door: { x: 300, y: 440 }, kind: "building" },
    hall:     { door: { x: 840, y: 440 }, kind: "building" },
    cafe:     { door: { x: 1380, y: 440 }, kind: "building" },
    plaza:    { door: { x: 730, y: 1010 }, kind: "spot", c: { x: 730, y: 880 }, r: 240 },
    home:     { door: { x: 255, y: 1150 }, kind: "home" },
    park:     { door: { x: 1290, y: 1080 }, kind: "spot", c: { x: 1410, y: 900 }, r: 280 },
    nest:     { door: { x: 270, y: 1670 }, kind: "building" },
    bowling:  { door: { x: 1975, y: 440 }, kind: "building" },
    bistro:   { door: { x: 1135, y: 440 }, kind: "building" },
    pier:     { door: { x: 1990, y: 905 }, kind: "spot", c: { x: 1990, y: 980 }, r: 220 },
    market:   { door: { x: 905, y: 965 }, kind: "spot", c: { x: 905, y: 935 }, r: 90 },
    cinema:   { door: { x: 2540, y: 440 }, kind: "building" },
    library:  { door: { x: 2830, y: 440 }, kind: "building" },
    petshop:  { door: { x: 3090, y: 440 }, kind: "building" },
    terrace:  { door: { x: 3070, y: 812 }, kind: "spot", c: { x: 3070, y: 900 }, r: 180 },
    station:  { door: { x: 1180, y: 1915 }, kind: "spot", c: { x: 1180, y: 1915 }, r: 150 },
  };
  const SPOTS = {
    plaza: [[660, 820], [800, 820], [650, 960], [800, 1080]],
    park: [[1250, 780], [1560, 790], [1300, 1080], [1520, 1070]],
    lake: [[1830, 1100], [2150, 1100], [1790, 690], [2190, 700]],
    east: [[2480, 660], [2860, 650], [2420, 1340], [2900, 1330], [2650, 900]],
  };
  const MASCOT_HANGS = [[700, 1090], [1240, 920], [330, 860], [300, 1900], [1460, 1915], [1400, 1090], [760, 700], [160, 880]];
  const ROAM = [[120, 600], [520, 600], [960, 600], [1240, 600], [1600, 600], [140, 1170], [560, 1170], [960, 1170], [1250, 1310], [1600, 1310],
    [140, 1820], [560, 1820], [950, 1820], [1300, 1830], [1055, 900], [1055, 1450], [730, 1090], [610, 700], [860, 700],
    [2305, 700], [2305, 1450], [2600, 600], [2950, 600], [2600, 1320], [3000, 1320], [2600, 1820], [2900, 1820], [1900, 1820]];

  /* ---------------- ground ---------------- */
  function ground(weather) {
    const roads = ROADS.map(r => {
      const asph = `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="url(#asphalt)"/>`;
      const line = r.dir === "h"
        ? `<line x1="${r.x}" y1="${r.y + r.h / 2}" x2="${r.x + r.w}" y2="${r.y + r.h / 2}" stroke="#f3d36b" stroke-width="4" stroke-dasharray="34 26"/>`
        : `<line x1="${r.x + r.w / 2}" y1="${r.y}" x2="${r.x + r.w / 2}" y2="${r.y + r.h}" stroke="#f3d36b" stroke-width="4" stroke-dasharray="34 26"/>`;
      const curbs = r.dir === "h"
        ? `<rect x="${r.x}" y="${r.y - 32}" width="${r.w}" height="32" fill="url(#sidewalk)"/><rect x="${r.x}" y="${r.y + r.h}" width="${r.w}" height="32" fill="url(#sidewalk)"/>
           <rect x="${r.x}" y="${r.y - 4}" width="${r.w}" height="5" fill="#cfc8bd"/><rect x="${r.x}" y="${r.y + r.h - 1}" width="${r.w}" height="5" fill="#bdb5a8"/>`
        : `<rect x="${r.x - 30}" y="${r.y}" width="30" height="${r.h}" fill="url(#sidewalkV)"/><rect x="${r.x + r.w}" y="${r.y}" width="30" height="${r.h}" fill="url(#sidewalkV)"/>
           <rect x="${r.x - 4}" y="${r.y}" width="5" height="${r.h}" fill="#cfc8bd"/><rect x="${r.x + r.w - 1}" y="${r.y}" width="5" height="${r.h}" fill="#bdb5a8"/>`;
      return curbs + asph + line;
    }).join("");
    const zebra = (x, y, vert) => {
      let z = "";
      for (let i = 0; i < 6; i++) z += vert ? `<rect x="${x + i * 15}" y="${y}" width="9" height="60" fill="#f6f2ea" opacity=".92"/>` : `<rect x="${x}" y="${y + i * 15}" width="60" height="9" fill="#f6f2ea" opacity=".92"/>`;
      return z;
    };
    const crossings = [[700, 470], [300, 470], [1380, 470], [700, 1190], [260, 1190], [700, 1700]].map(([x, y]) => {
      let z = ""; for (let i = 0; i < 7; i++) z += `<rect x="${x - 50 + i * 16}" y="${y + 8}" width="9" height="74" fill="#f6f2ea" opacity=".9"/>`; return z;
    }).join("");
    // plaza: warm brick, a ring of lighter stone, fountain
    const p = PLAZA;
    const plaza = `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="26" fill="url(#brick)" stroke="#b98a6f" stroke-width="4"/>
      <circle cx="${p.cx}" cy="${p.cy}" r="150" fill="#ead9c4" stroke="#cdb497" stroke-width="4"/>
      <circle cx="${p.cx}" cy="${p.cy}" r="150" fill="url(#stoneRing)" opacity=".5"/>
      <rect x="${p.cx - 30}" y="${p.y + p.h}" width="60" height="60" fill="url(#sidewalkV)"/>`;
    // park: lawn, gravel loop, pond
    const k = PARK;
    const park = `<rect x="${k.x}" y="${k.y}" width="${k.w}" height="${k.h}" rx="30" fill="url(#lawn)"/>
      <path d="M${k.x + 150},${k.y + k.h} C${k.x + 90},${k.y + 380} ${k.x + 60},${k.y + 160} ${k.x + 200},${k.y + 90} C${k.x + 330},${k.y + 30} ${k.x + 470},${k.y + 120} ${k.x + 460},${k.y + 300}
        C${k.x + 455},${k.y + 430} ${k.x + 330},${k.y + 500} ${k.x + 150},${k.y + k.h}" fill="none" stroke="#e8d9b5" stroke-width="34" stroke-linecap="round"/>
      <path d="M${k.x + 150},${k.y + k.h} C${k.x + 90},${k.y + 380} ${k.x + 60},${k.y + 160} ${k.x + 200},${k.y + 90} C${k.x + 330},${k.y + 30} ${k.x + 470},${k.y + 120} ${k.x + 460},${k.y + 300}
        C${k.x + 455},${k.y + 430} ${k.x + 330},${k.y + 500} ${k.x + 150},${k.y + k.h}" fill="none" stroke="url(#gravel)" stroke-width="28" stroke-linecap="round"/>
      <ellipse cx="${k.cx}" cy="${k.cy}" rx="150" ry="96" fill="#5aa9cf"/>
      <ellipse cx="${k.cx}" cy="${k.cy - 4}" rx="142" ry="88" fill="url(#water)"/>
      <ellipse cx="${k.cx}" cy="${k.cy}" rx="150" ry="96" fill="none" stroke="#9c8b72" stroke-width="7" stroke-dasharray="14 6"/>
      ${[[1340, 880, 18], [1460, 930, 14], [1400, 850, 11], [1490, 870, 9]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .6}" fill="#6fbf73"/><circle cx="${x + r * .3}" cy="${y - 2}" r="${r * .28}" fill="#ffb3d1"/>`).join("")}
      <path d="M${k.cx - 90},${k.cy - 30} q30,-10 60,0 M${k.cx + 20},${k.cy + 20} q30,-10 60,0" stroke="#e6f7ff" stroke-width="3" fill="none" opacity=".7"/>`;
    // home lot: lawn, driveway, stepping stones, flower bed
    const hl = HOMELOT;
    const home = `<rect x="${hl.x}" y="${hl.y}" width="${hl.w}" height="${hl.h}" fill="url(#lawn)" opacity=".85"/>
      <rect x="${hl.x + 270}" y="${hl.y + 380}" width="160" height="${hl.h - 380}" fill="#cfc7bd" stroke="#b7ada0" stroke-width="3"/>
      ${[1060, 1100, 1140].map(y => `<ellipse cx="255" cy="${y}" rx="26" ry="11" fill="#d9d2c7" stroke="#b9ae9f" stroke-width="2"/>`).join("")}
      <rect x="${hl.x + 20}" y="${hl.y + 300}" width="140" height="40" rx="12" fill="#8a5d3e"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${hl.x + 36 + i * 22}" cy="${hl.y + 318}" r="8" fill="${["#ff8fbf", "#ffd34f", "#c9b4ff"][i % 3]}"/><circle cx="${hl.x + 36 + i * 22}" cy="${hl.y + 438}" r="3" fill="#fff6c8"/>`).join("")}`;
    // east lake with a wooden pier
    const L = LAKE;
    const lake = `<rect x="1730" y="620" width="490" height="540" rx="34" fill="url(#lawn)"/>
      <ellipse cx="${L.cx}" cy="${L.cy + 8}" rx="${L.rx + 14}" ry="${L.ry + 12}" fill="#d9c8a6"/>
      <ellipse cx="${L.cx}" cy="${L.cy}" rx="${L.rx}" ry="${L.ry}" fill="#4f9fca"/>
      <ellipse cx="${L.cx}" cy="${L.cy - 6}" rx="${L.rx - 10}" ry="${L.ry - 10}" fill="url(#water)"/>
      ${[[1880, 800], [2100, 780], [2060, 930], [1900, 920]].map(([x, y], i) => `<path d="M${x - 30},${y} q15,-8 30,0 q15,-8 30,0" stroke="#e6f7ff" stroke-width="3" fill="none" opacity=".75"/>`).join("")}
      ${[[1850, 860, 16], [2130, 860, 12], [2090, 760, 10]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .6}" fill="#6fbf73"/><circle cx="${x + r * .3}" cy="${y - 2}" r="${r * .3}" fill="#fff"/>`).join("")}
      <rect x="${L.pier[0]}" y="${L.pierTip}" width="${L.pier[1] - L.pier[0]}" height="${1090 - L.pierTip}" fill="#c08b5a" stroke="#8a5d3e" stroke-width="4"/>
      ${Array.from({ length: 9 }, (_, i) => `<line x1="${L.pier[0]}" y1="${L.pierTip + 10 + i * 20}" x2="${L.pier[1]}" y2="${L.pierTip + 10 + i * 20}" stroke="#8a5d3e" stroke-width="2.5"/>`).join("")}
      ${[L.pier[0], L.pier[1]].map(x => `<rect x="${x - 6}" y="${L.pierTip - 4}" width="12" height="20" rx="3" fill="#8a5d3e"/>`).join("")}
      <rect x="1975" y="1090" width="30" height="70" fill="url(#sidewalkV)"/>`;
    // Lumi Lane district
    const T = TERRACE;
    const east = `<rect x="2380" y="620" width="560" height="540" rx="30" fill="url(#lawn)"/>
      <rect x="2380" y="1310" width="800" height="360" rx="24" fill="url(#lawn)" opacity=".9"/>
      <rect x="${T.x}" y="${T.y}" width="${T.w}" height="${T.h}" rx="22" fill="#e9dcc3" stroke="#cdb99a" stroke-width="4" stroke-dasharray="16 10"/>
      <ellipse cx="2660" cy="770" rx="210" ry="95" fill="#f1dfb4" stroke="#d9c08a" stroke-width="4"/>
      <ellipse cx="2660" cy="766" rx="198" ry="85" fill="#f7e9c6"/>
      <path d="M2400,890 C2560,840 2760,960 2930,880" stroke="#e8d9b5" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M2400,890 C2560,840 2760,960 2930,880" stroke="url(#gravel)" stroke-width="24" fill="none" stroke-linecap="round"/>`;
    // community garden
    const g = GARDEN;
    const garden = `<rect x="${g.x}" y="${g.y - 16}" width="${g.w + 220}" height="${g.h + 20}" rx="16" fill="url(#lawn)"/>
      ${[0, 1, 2].map(i => `<rect x="${g.x + 30 + i * 140}" y="${g.y}" width="110" height="70" rx="8" fill="#7a4f34" stroke="#5e3b26" stroke-width="4"/>
        ${[0, 1, 2].map(j => `<path d="M${g.x + 50 + i * 140 + j * 34},${g.y + 50} q-6,-18 0,-30 q6,12 0,30" fill="#6fbf73"/>`).join("")}`).join("")}`;
    // railway + platform
    const rail = `<rect x="0" y="1950" width="${W}" height="100" fill="#b9ab98"/>
      ${Array.from({ length: Math.ceil(W / 30) }, (_, i) => `<rect x="${i * 30 + 4}" y="1960" width="14" height="80" fill="#8a6a4e"/>`).join("")}
      <rect x="0" y="1972" width="${W}" height="7" fill="#8f949c"/><rect x="0" y="2020" width="${W}" height="7" fill="#8f949c"/>
      <rect x="700" y="1860" width="900" height="80" fill="url(#sidewalk)" stroke="#bdb5a8" stroke-width="3"/>
      <rect x="700" y="1930" width="900" height="10" fill="#f3d36b"/>`;
    // little dirt paths from building doors to the sidewalk
    const dirt = [[300, 1150], [1290, 1150]].map(([x, y]) => `<rect x="${x - 22}" y="${y - 80}" width="44" height="90" fill="#e8d9b5" opacity=".9"/>`).join("");
    const flowers = [[480, 620], [980, 640], [80, 1300], [1640, 1320], [620, 1320], [1620, 610], [70, 600], [1150, 1820], [900, 1830], [460, 1830], [1660, 1840], [500, 1150]]
      .map(([x, y], i) => `<g transform="translate(${x},${y})">${[0, 1, 2].map(j => `<circle cx="${j * 14 - 14}" cy="${(j % 2) * 8}" r="6" fill="${["#ff8fbf", "#fff", "#ffd34f", "#c9b4ff"][(i + j) % 4]}"/>`).join("")}</g>`).join("");

    return `<svg class="map-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="grassTex" width="60" height="60" patternUnits="userSpaceOnUse">
          <rect width="60" height="60" fill="#a3d982"/>
          <path d="M6,14 l2,-6 2,6 M30,40 l2,-6 2,6 M46,18 l2,-6 2,6 M16,50 l2,-6 2,6" stroke="#8cc86c" stroke-width="1.6" fill="none"/>
          <circle cx="40" cy="8" r="6" fill="#b2e293" opacity=".6"/><circle cx="12" cy="32" r="8" fill="#97d077" opacity=".5"/></pattern>
        <pattern id="lawn" width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill="#93cf72"/><rect width="40" height="80" fill="#8bc86a"/>
          <path d="M10,20 l2,-6 2,6 M50,60 l2,-6 2,6" stroke="#79b85a" stroke-width="1.6"/></pattern>
        <pattern id="asphalt" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="#707681"/><circle cx="8" cy="10" r="1.2" fill="#8a8f99"/><circle cx="28" cy="26" r="1.4" fill="#5f646e"/>
          <circle cx="18" cy="34" r="1" fill="#8a8f99"/><circle cx="34" cy="6" r="1" fill="#5f646e"/></pattern>
        <pattern id="sidewalk" width="48" height="32" patternUnits="userSpaceOnUse">
          <rect width="48" height="32" fill="#e7e1d6"/><path d="M0,0 L0,32" stroke="#cfc7ba" stroke-width="2"/></pattern>
        <pattern id="sidewalkV" width="30" height="48" patternUnits="userSpaceOnUse">
          <rect width="30" height="48" fill="#e7e1d6"/><path d="M0,0 L30,0" stroke="#cfc7ba" stroke-width="2"/></pattern>
        <pattern id="brick" width="40" height="20" patternUnits="userSpaceOnUse">
          <rect width="40" height="20" fill="#dba98e"/><rect x="1" y="1" width="18" height="8" fill="#e5b79c"/><rect x="21" y="1" width="18" height="8" fill="#d39e83"/>
          <rect x="-9" y="11" width="18" height="8" fill="#d6a286"/><rect x="11" y="11" width="18" height="8" fill="#e8bea4"/><rect x="31" y="11" width="18" height="8" fill="#d6a286"/></pattern>
        <pattern id="stoneRing" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="none" stroke="#d6c2a8" stroke-width="2"/></pattern>
        <pattern id="gravel" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#efe2c2"/>
          <circle cx="4" cy="4" r="1.6" fill="#d9c89f"/><circle cx="12" cy="10" r="1.4" fill="#cdb98b"/></pattern>
        <radialGradient id="water" cx="45%" cy="40%"><stop offset="0" stop-color="#cdf1ff"/><stop offset=".7" stop-color="#8fd3f2"/><stop offset="1" stop-color="#6cbfe4"/></radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#grassTex)"/>
      ${home}${plaza}${park}${lake}${east}${garden}${rail}${dirt}${roads}${crossings}${flowers}
    </svg>`;
  }

  /* ---------------- props (each: {x,y bottom-centre, w,h, html, collider}) ---------------- */
  const svg = (vb, inner) => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
  const shadow = (cx, cy, rx, ry = 10, o = .22) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#2b4a22" opacity="${o}"/>`;

  const swing = () => svg("0 0 130 120", `${shadow(65, 114, 56, 5)}<path d="M14,112 L30,12 L100,12 L116,112" fill="none" stroke="#e85a5a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M50,14 L48,78 M68,14 L70,78" stroke="#4a4a5a" stroke-width="2.4"/><rect x="42" y="76" width="34" height="8" rx="3" fill="#ffd34f" ${st(2.4)}/>`);
  const slide = () => svg("0 0 150 130", `${shadow(75, 124, 64, 5)}<path d="M24,120 L24,30 M50,120 L50,30" stroke="#6c8cff" stroke-width="7" stroke-linecap="round"/>
    ${[50, 70, 90, 108].map(y => `<path d="M24,${y} L50,${y}" stroke="#6c8cff" stroke-width="5"/>`).join("")}
    <rect x="16" y="20" width="44" height="16" rx="5" fill="#ffd34f" ${st(3)}/><path d="M56,26 C90,30 100,100 140,112 L140,122 C96,116 84,50 56,42 Z" fill="#ff8fbf" ${st(3)}/>`);
  const sandbox = () => svg("0 0 120 70", `<rect x="6" y="14" width="108" height="50" rx="10" fill="#f1d089" ${st(3)}/><rect x="6" y="14" width="108" height="10" rx="5" fill="#c08b5a" ${st(2.5)}/>
    <path d="M30,48 L42,30 L54,48 Z" fill="#e6bd6a" ${st(2)}/><rect x="70" y="36" width="14" height="14" rx="3" fill="#ff6b6b" ${st(2)}/><circle cx="96" cy="46" r="6" fill="#6c8cff" ${st(2)}/>`);
  const bush = (c = "#ff8fbf") => svg("0 0 70 50", `${shadow(35, 46, 28, 4)}<circle cx="22" cy="30" r="16" fill="#4f9e5a" ${st(2.5)}/><circle cx="46" cy="30" r="17" fill="#5fae6a" ${st(2.5)}/><circle cx="34" cy="20" r="15" fill="#6fbf73" ${st(2.5)}/>
    ${[[20, 26], [34, 14], [48, 26], [30, 32], [42, 18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}"/><circle cx="${x}" cy="${y}" r="1.3" fill="#fff6c8"/>`).join("")}`);
  const reeds = () => svg("0 0 50 60", `${[10, 20, 30, 40].map((x, i) => `<path d="M${x},58 q${i % 2 ? 4 : -4},-26 0,-${40 + i * 4}" stroke="#4f8f4a" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="${x + (i % 2 ? 1 : -1)}" cy="${20 - i * 3}" rx="3" ry="8" fill="#8a5d3e"/>`).join("")}`);
  const rock = () => svg("0 0 50 34", `${shadow(25, 31, 20, 3)}<path d="M6,28 L10,12 L24,4 L40,10 L46,28 Z" fill="#b9b4bd" ${st(2.5)}/><path d="M12,14 L24,8 L22,20 Z" fill="#d6d2da"/>`);
  const gazebo = () => svg("0 0 200 190", `${shadow(100, 182, 84, 8)}<ellipse cx="100" cy="168" rx="84" ry="16" fill="#e9dcc3" ${st(3)}/>
    ${[30, 76, 124, 170].map(x => `<rect x="${x - 4}" y="70" width="8" height="100" fill="#fff" ${st(2.5)}/>`).join("")}
    <path d="M26,150 L174,150" stroke="#fff" stroke-width="6"/><path d="M26,150 L174,150" stroke="${O}" stroke-width="1.5"/>
    <path d="M10,76 L100,10 L190,76 Z" fill="#ff8fbf" ${st(3)}/><path d="M100,10 L70,76 L130,76 Z" fill="#ffb3d6"/><circle cx="100" cy="10" r="6" fill="#ffd34f" ${st(2)}/>
    ${[40, 70, 100, 130, 160].map((x, i) => `<path d="M${x - 12},78 L${x},94 L${x + 12},78 Z" fill="${["#ffd34f", "#6c8cff", "#7ed6a0"][i % 3]}" ${st(1.6)}/>`).join("")}`);
  const willow = (s = 1) => svg("0 0 150 180", `${shadow(75, 172, 50)}<path d="M68,170 L70,90 L82,90 L84,170 Z" fill="#7a5a40" ${st(2.5)}/>
    <ellipse cx="75" cy="66" rx="62" ry="50" fill="#7fbf6a" ${st(3)}/>
    ${[18, 34, 50, 66, 84, 100, 116, 132].map((x, i) => `<path d="M${x},${70 + (i % 2) * 8} q${i % 2 ? 5 : -5},30 0,${54 + (i % 3) * 8}" stroke="#5a9e50" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("")}
    <circle cx="56" cy="46" r="22" fill="#9bd487"/>`);
  const birch = () => svg("0 0 110 180", `${shadow(55, 172, 34)}<rect x="50" y="70" width="11" height="100" rx="4" fill="#f4f0ea" ${st(2.5)}/>${[90, 112, 136, 154].map(y => `<path d="M50,${y} l7,0" stroke="${O}" stroke-width="2"/>`).join("")}
    <ellipse cx="55" cy="52" rx="40" ry="46" fill="#b7dc7a" ${st(3)}/><ellipse cx="42" cy="40" rx="18" ry="22" fill="#d2ec9a"/>`);
  function tree(kind = "round", s = 1) {
    if (kind === "willow") return willow(s);
    if (kind === "birch") return birch();
    if (kind === "pine")
      return svg("0 0 120 170", `${shadow(60, 162, 42)}<rect x="54" y="120" width="12" height="40" rx="4" fill="#8a5d3e"/>
        <path d="M60,6 L104,80 L82,80 L112,130 L8,130 L38,80 L16,80 Z" fill="#3f8f5a" ${st(3)}/>
        <path d="M60,6 L40,60 L60,52 Z" fill="#5fae72"/><g class="snowcap"><path d="M60,6 L80,40 Q60,34 40,40 Z" fill="#fff"/></g>`);
    const c = kind === "cherry" ? ["#f6a6c6", "#ffc6dd", "#ffe3ef"] : kind === "autumn" ? ["#e8914f", "#f2b061", "#f8d28a"] : ["#5aae5f", "#77c873", "#a1e099"];
    return svg("0 0 140 170", `${shadow(70, 162, 46)}<path d="M62,160 L64,104 L76,104 L78,160 Z" fill="#8a5d3e" ${st(2.5)}/>
      <circle cx="70" cy="70" r="56" fill="${c[0]}" ${st(3)}/><circle cx="46" cy="56" r="30" fill="${c[1]}"/><circle cx="92" cy="80" r="24" fill="${sh(c[0], -0.12)}"/>
      <circle cx="56" cy="40" r="14" fill="${c[2]}"/>${kind === "cherry" ? `<g fill="#fff">${[[40, 90], [96, 50], [70, 30], [100, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join("")}</g>` : ""}
      <g class="snowcap"><path d="M22,56 Q70,0 118,56 Q94,40 70,46 Q46,40 22,56 Z" fill="#fff"/></g>`);
  }
  const lamp = () => svg("0 0 40 140", `${shadow(20, 136, 14, 4)}<rect x="17" y="30" width="6" height="104" rx="3" fill="#4a4a5a"/><rect x="12" y="128" width="16" height="8" rx="3" fill="#4a4a5a"/>
    <path d="M8,32 L32,32 L27,10 L13,10 Z" fill="#fff6c8" ${st(2.5)}/><path d="M10,10 L30,10 L20,2 Z" fill="#4a4a5a"/>
    <circle class="glow" cx="20" cy="22" r="40" fill="url(#lampGlow2)"/>
    <defs><radialGradient id="lampGlow2"><stop offset="0" stop-color="#fff2a8" stop-opacity=".9"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient></defs>`);
  const bench = (c = "#b07a4e") => svg("0 0 120 70", `${shadow(60, 66, 50, 5)}<rect x="10" y="14" width="100" height="10" rx="3" fill="${c}" ${st(2.5)}/>
    <rect x="8" y="34" width="104" height="12" rx="3" fill="${sh(c, .1)}" ${st(2.5)}/><rect x="16" y="46" width="8" height="18" fill="#4a4a5a"/><rect x="96" y="46" width="8" height="18" fill="#4a4a5a"/>
    <rect x="16" y="24" width="6" height="10" fill="#4a4a5a"/><rect x="98" y="24" width="6" height="10" fill="#4a4a5a"/>`);
  const bin = () => svg("0 0 40 56", `${shadow(20, 53, 14, 3)}<path d="M8,14 L32,14 L29,52 L11,52 Z" fill="#5a9e7a" ${st(2.5)}/><rect x="5" y="8" width="30" height="8" rx="3" fill="#4a7f62" ${st(2.5)}/>
    <path d="M14,22 L14,46 M20,22 L20,46 M26,22 L26,46" stroke="#4a7f62" stroke-width="2"/>`);
  const hydrant = () => svg("0 0 30 50", `${shadow(15, 47, 11, 3)}<rect x="8" y="14" width="14" height="32" rx="4" fill="#e85a5a" ${st(2.5)}/><path d="M6,16 Q15,2 24,16 Z" fill="#e85a5a" ${st(2.5)}/>
    <rect x="2" y="24" width="26" height="6" rx="3" fill="#c94444" ${st(2)}/>`);
  const hedge = (len) => svg(`0 0 ${len} 60`, `${shadow(len / 2, 56, len / 2, 5)}<rect x="2" y="10" width="${len - 4}" height="44" rx="20" fill="#4f9e5a" ${st(3)}/>
    ${Array.from({ length: Math.floor(len / 26) }, (_, i) => `<circle cx="${16 + i * 26}" cy="20" r="11" fill="#6dbb6c"/>`).join("")}`);
  const fence = (len) => svg(`0 0 ${len} 60`, `<rect x="0" y="22" width="${len}" height="7" fill="#fdf7ee" ${st(2)}/><rect x="0" y="40" width="${len}" height="7" fill="#fdf7ee" ${st(2)}/>
    ${Array.from({ length: Math.floor(len / 22) + 1 }, (_, i) => `<path d="M${i * 22 + 3},58 L${i * 22 + 3},12 L${i * 22 + 9},4 L${i * 22 + 15},12 L${i * 22 + 15},58 Z" fill="#fffaf2" ${st(2)}/>`).join("")}`);
  const flowerPot = (c) => svg("0 0 60 60", `${shadow(30, 57, 20, 3)}<path d="M12,30 L48,30 L43,56 L17,56 Z" fill="#c9764e" ${st(2.5)}/>
    ${[[20, 22], [30, 16], [40, 22], [25, 26], [36, 26]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" fill="${i % 2 ? "#fff" : c}" ${st(1.5)}/>`).join("")}<circle cx="30" cy="16" r="3" fill="#ffd34f"/>`);
  const parasolTable = (c) => svg("0 0 120 130", `${shadow(60, 126, 44, 6)}<rect x="57" y="40" width="6" height="74" fill="#6b5a4a"/>
    <path d="M6,44 Q60,-6 114,44 Z" fill="${c}" ${st(3)}/><path d="M6,44 Q33,30 33,44 Q60,26 60,44 Q87,26 87,44 Q114,30 114,44" fill="#fff" ${st(2)}/>
    <ellipse cx="60" cy="96" rx="34" ry="8" fill="#fff" ${st(2.5)}/><rect x="56" y="96" width="8" height="26" fill="#6b5a4a"/>
    <rect x="12" y="92" width="18" height="30" rx="4" fill="${sh(c, -.2)}" ${st(2)}/><rect x="90" y="92" width="18" height="30" rx="4" fill="${sh(c, -.2)}" ${st(2)}/>`);
  const stall = () => svg("0 0 170 150", `${shadow(85, 146, 74, 6)}<rect x="16" y="40" width="8" height="100" fill="#8a5d3e"/><rect x="146" y="40" width="8" height="100" fill="#8a5d3e"/>
    <path d="M6,44 L164,44 L150,10 L20,10 Z" fill="#fff" ${st(3)}/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${6 + i * 26.3},44 L${19 + i * 26.3},44 L${24 + i * 24},10 L${12 + i * 24},10 Z" fill="${i % 2 ? "#ff8fbf" : "#fff"}"/>`).join("")}
    <path d="M6,44 L164,44 L150,10 L20,10 Z" fill="none" ${st(3)}/>
    <rect x="12" y="88" width="146" height="40" rx="4" fill="#d9a46a" ${st(3)}/>
    ${[[34, 84, "#ff6b6b"], [56, 82, "#ffd34f"], [80, 84, "#7ed6a0"], [104, 82, "#ff9f43"], [128, 84, "#c9b4ff"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="10" fill="${c}" ${st(2)}/>`).join("")}`);
  const busStop = () => svg("0 0 150 150", `${shadow(75, 146, 64, 5)}<rect x="12" y="20" width="8" height="122" fill="#4a4a5a"/><rect x="130" y="20" width="8" height="122" fill="#4a4a5a"/>
    <rect x="6" y="12" width="138" height="14" rx="4" fill="#6c8cff" ${st(2.5)}/><rect x="22" y="30" width="106" height="70" fill="#dff6ff" opacity=".6" ${st(2)}/>
    <rect x="28" y="104" width="94" height="10" rx="3" fill="#b07a4e" ${st(2)}/><circle cx="140" cy="8" r="12" fill="#fff" ${st(2.5)}/><text x="140" y="13" font-size="13" text-anchor="middle">🚌</text>`);
  const bikeRack = () => svg("0 0 110 60", `${shadow(55, 56, 46, 4)}<g fill="none" ${st(3)}><circle cx="24" cy="40" r="14"/><circle cx="70" cy="40" r="14"/>
    <path d="M24,40 L42,22 L64,22 L70,40 M42,22 L48,40 L24,40 M60,14 L64,22" stroke="#e85a8f"/></g><rect x="4" y="50" width="102" height="5" rx="2" fill="#8f949c"/>`);
  const signpost = (txt) => svg("0 0 120 110", `${shadow(60, 106, 30, 4)}<rect x="56" y="30" width="8" height="74" fill="#8a5d3e"/>
    <path d="M10,10 L100,10 L114,24 L100,38 L10,38 Z" fill="#fdf7ee" ${st(2.5)}/><text x="56" y="30" font-size="15" font-family="Fredoka,Nunito,sans-serif" font-weight="700" text-anchor="middle" fill="${O}">${txt}</text>`);
  const greenhouse = () => svg("0 0 170 130", `${shadow(85, 126, 76, 6)}<path d="M10,60 L85,14 L160,60 L160,122 L10,122 Z" fill="#dff6ff" opacity=".75" ${st(3)}/>
    <path d="M85,14 L85,122 M47,37 L47,122 M123,37 L123,122 M10,90 L160,90" stroke="${O}" stroke-width="2.5"/>
    ${[30, 66, 104, 140].map(x => `<path d="M${x},120 q-6,-18 0,-30 q6,12 0,30" fill="#6fbf73"/>`).join("")}`);
  const parkedCar = (c) => carSVG(c);
  function carSVG(c = "#ff8fbf") {
    return svg("0 0 150 80", `${shadow(75, 74, 62, 6, .3)}
      <path d="M10,58 L10,42 C10,36 16,32 24,30 L42,14 C46,10 52,8 60,8 L96,8 C104,8 110,12 114,18 L124,30 C134,32 142,36 142,44 L142,58 Z" fill="${c}" ${st(3)}/>
      <path d="M46,16 L60,12 L80,12 L80,30 L36,30 Z" fill="#dff6ff" ${st(2)}/><path d="M86,12 L98,12 C104,12 108,16 112,22 L116,30 L86,30 Z" fill="#dff6ff" ${st(2)}/>
      <rect x="64" y="36" width="12" height="3" rx="1.5" fill="${sh(c, -.3)}"/><rect x="104" y="36" width="12" height="3" rx="1.5" fill="${sh(c, -.3)}"/>
      <circle cx="136" cy="44" r="4" fill="#fff3a8"/><rect x="10" y="44" width="6" height="6" rx="2" fill="#ff6b6b"/>
      <circle cx="38" cy="60" r="13" fill="#3a3a44" ${st(2.5)}/><circle cx="38" cy="60" r="5" fill="#cfd2d8"/>
      <circle cx="114" cy="60" r="13" fill="#3a3a44" ${st(2.5)}/><circle cx="114" cy="60" r="5" fill="#cfd2d8"/>
      <path d="M30,22 L44,14" stroke="#fff" stroke-width="3" opacity=".5"/>`);
  }

  /* ---------------- buildings ---------------- */
  // 3/4 view: front face + visible roof slope + side face for depth
  function shop(o) {
    const { color, roof, sign, emoji, floors = 2, awning, style } = o;
    const fh = floors === 2 ? 150 : 100, top = 190 - fh;
    const side = `<path d="M220,${top + 8} L244,${top - 6} L244,${190 - 10} L220,190 Z" fill="${sh(color, -.22)}" ${st(3)}/>`;
    let roofEl;
    if (style === "hall") roofEl = `<path d="M10,${top + 6} L130,${top - 56} L250,${top + 6} L244,${top - 6} L130,${top - 66} L16,${top - 6} Z" fill="${sh(roof, -.2)}" ${st(3)}/>
      <path d="M8,${top + 8} L130,${top - 54} L222,${top + 8} Z" fill="${roof}" ${st(3)}/><circle cx="116" cy="${top - 14}" r="18" fill="#fff" ${st(3)}/>
      <path d="M116,${top - 26} L116,${top - 14} L124,${top - 10}" stroke="${O}" stroke-width="2.5" fill="none"/>`;
    else roofEl = `<path d="M2,${top + 10} L30,${top - 34} L216,${top - 34} L244,${top - 6} L236,${top - 6} L222,${top + 10} Z" fill="${roof}" ${st(3)}/>
      <path d="M30,${top - 34} L216,${top - 34} L244,${top - 6}" fill="none" stroke="${sh(roof, .3)}" stroke-width="3"/>
      ${Array.from({ length: 8 }, (_, i) => `<path d="M${14 + i * 26},${top + 4} L${40 + i * 24},${top - 30}" stroke="${sh(roof, -.18)}" stroke-width="2"/>`).join("")}`;
    const win = (x, y, w = 40, h = 40) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#dff6ff" ${st(2.5)}/>
      <path d="M${x + w / 2},${y} L${x + w / 2},${y + h} M${x},${y + h / 2} L${x + w},${y + h / 2}" stroke="${O}" stroke-width="2"/>
      <path d="M${x + 4},${y + 4} L${x + 14},${y + 4} L${x + 4},${y + 18} Z" fill="#fff" opacity=".7"/>
      <rect x="${x - 4}" y="${y + h}" width="${w + 8}" height="7" rx="2" fill="${sh(color, -.25)}" ${st(2)}/>`;
    const box = (x, y) => `<rect x="${x}" y="${y}" width="44" height="12" rx="3" fill="#8a5d3e" ${st(2)}/>${[0, 1, 2, 3].map(i => `<circle cx="${x + 7 + i * 10}" cy="${y - 2}" r="5" fill="${["#ff8fbf", "#ffd34f", "#fff", "#c9b4ff"][i]}"/>`).join("")}`;
    const upper = floors === 2 ? `${win(30, top + 20)}${win(90, top + 20)}${win(150, top + 20)}${box(28, top + 70)}${box(148, top + 70)}` : "";
    const groundY = floors === 2 ? top + 92 : top + 6;
    const shopWin = `<rect x="22" y="${groundY + 24}" width="70" height="56" rx="4" fill="#cdefff" ${st(2.5)}/><rect x="150" y="${groundY + 24}" width="70" height="56" rx="4" fill="#cdefff" ${st(2.5)}/>
      <path d="M28,${groundY + 30} L46,${groundY + 30} L28,${groundY + 50} Z M156,${groundY + 30} L174,${groundY + 30} L156,${groundY + 50} Z" fill="#fff" opacity=".7"/>
      <text x="57" y="${groundY + 68}" font-size="26" text-anchor="middle">${o.winA || ""}</text><text x="185" y="${groundY + 68}" font-size="26" text-anchor="middle">${o.winB || ""}</text>`;
    const door = `<rect x="104" y="${groundY + 20}" width="36" height="${190 - groundY - 20}" rx="4" fill="${o.door || sh(roof, -.1)}" ${st(2.5)}/>
      <rect x="110" y="${groundY + 28}" width="24" height="22" rx="3" fill="#dff6ff" ${st(1.5)}/><circle cx="133" cy="${groundY + 70}" r="2.5" fill="#ffd34f"/>`;
    const aw = awning ? `<path d="M14,${groundY + 2} L228,${groundY + 2} L236,${groundY + 22} L6,${groundY + 22} Z" fill="#fff" ${st(2.5)}/>
      ${Array.from({ length: 10 }, (_, i) => `<path d="M${10 + i * 22.6},${groundY + 22} L${16 + i * 21.4},${groundY + 2} L${27 + i * 21.4},${groundY + 2} L${22 + i * 22.6},${groundY + 22} Z" fill="${i % 2 ? awning : "#fff"}"/>`).join("")}
      <path d="M6,${groundY + 22} q11.5,10 23,0 q11.5,10 23,0 q11.5,10 23,0 q11.5,10 23,0 q11.5,10 23,0 q11.5,10 23,0 q11.5,10 23,0 q11.5,10 23,0 q11.5,10 23,0 q11.5,10 23,0" fill="${awning}" ${st(2)}/>` : "";
    const cols = style === "hall" ? [26, 196].map(x => `<rect x="${x}" y="${groundY + 10}" width="18" height="${190 - groundY - 10}" fill="#fff" ${st(2.5)}/>`).join("") : "";
    const signEl = `<rect x="64" y="${groundY - 14}" width="116" height="28" rx="8" fill="#fffaf2" ${st(2.5)}/>
      <text x="122" y="${groundY + 6}" font-size="15" font-family="Fredoka,Nunito,sans-serif" font-weight="700" text-anchor="middle" fill="${O}">${emoji} ${sign}</text>`;
    const steps = `<rect x="96" y="188" width="52" height="8" rx="2" fill="#cfc7bd" ${st(2)}/>`;
    return svg("-4 -80 256 284", `${shadow(122, 196, 126, 12, .25)}${side}
      <rect x="6" y="${top}" width="216" height="${fh}" fill="${color}" ${st(3)}/>
      <rect x="6" y="${top}" width="216" height="${fh}" fill="url(#gShadeFull)" opacity=".35"/>
      <rect x="6" y="${190 - 14}" width="216" height="14" fill="${sh(color, -.18)}" ${st(2.5)}/>
      ${roofEl}${upper}${cols}${shopWin}${door}${aw}${signEl}${steps}`);
  }
  function house(o) {
    const { color, roof, trim = "#fffaf2", porch } = o;
    const win = (x, y) => `<rect x="${x}" y="${y}" width="34" height="34" rx="3" fill="#fff3b8" ${st(2.5)}/><path d="M${x + 17},${y} L${x + 17},${y + 34} M${x},${y + 17} L${x + 34},${y + 17}" stroke="${O}" stroke-width="2"/>
      <rect x="${x - 6}" y="${y}" width="6" height="34" fill="${sh(color, -.3)}" ${st(1.5)}/><rect x="${x + 34}" y="${y}" width="6" height="34" fill="${sh(color, -.3)}" ${st(1.5)}/>`;
    return svg("-4 -70 248 270", `${shadow(118, 192, 118, 12, .25)}
      <path d="M216,60 L238,44 L238,182 L216,194 Z" fill="${sh(color, -.24)}" ${st(3)}/>
      <rect x="12" y="60" width="204" height="134" fill="${color}" ${st(3)}/>
      ${Array.from({ length: 8 }, (_, i) => `<line x1="12" y1="${76 + i * 16}" x2="216" y2="${76 + i * 16}" stroke="${sh(color, -.1)}" stroke-width="2"/>`).join("")}
      <path d="M0,66 L114,-30 L228,66 Z" fill="${roof}" ${st(3)}/><path d="M114,-30 L238,44 L228,66 Z" fill="${sh(roof, -.25)}" ${st(3)}/>
      ${Array.from({ length: 5 }, (_, i) => `<path d="M${20 + i * 20},${50 - i * 16} L${208 - i * 20},${50 - i * 16}" stroke="${sh(roof, -.15)}" stroke-width="2"/>`).join("")}
      <rect x="160" y="-8" width="22" height="40" fill="#c96a5a" ${st(2.5)}/>
      <circle cx="114" cy="22" r="13" fill="#fff3b8" ${st(2.5)}/><path d="M114,9 L114,35 M101,22 L127,22" stroke="${O}" stroke-width="2"/>
      ${win(36, 96)}${win(158, 96)}
      ${porch ? `<rect x="80" y="122" width="68" height="8" fill="${trim}" ${st(2)}/><rect x="82" y="130" width="6" height="64" fill="${trim}" ${st(2)}/><rect x="140" y="130" width="6" height="64" fill="${trim}" ${st(2)}/>` : ""}
      <rect x="96" y="132" width="36" height="62" rx="4" fill="${o.door || "#ff8fbf"}" ${st(2.5)}/><circle cx="125" cy="166" r="2.5" fill="#ffd34f"/>
      <rect x="88" y="192" width="52" height="8" rx="2" fill="#cfc7bd" ${st(2)}/>
      ${[24, 44, 64, 168, 188, 208].map((x, i) => `<circle cx="${x}" cy="190" r="9" fill="#5aae5f" ${st(2)}/><circle cx="${x}" cy="186" r="3" fill="${["#ff8fbf", "#ffd34f", "#fff"][i % 3]}"/>`).join("")}
      ${o.name ? `<rect x="54" y="-68" width="120" height="24" rx="8" fill="#fffaf2" ${st(2)}/><text x="114" y="-51" font-size="13" font-family="Fredoka,Nunito,sans-serif" font-weight="700" text-anchor="middle" fill="${O}">${o.name}</text>` : ""}`);
  }
  function tentHome(level) {
    if (level === 0) return svg("-4 -40 248 240", `${shadow(118, 192, 100, 12, .25)}
      <path d="M20,192 L120,20 L220,192 Z" fill="#ffd3e6" ${st(3)}/><path d="M70,192 L120,20 L104,192 Z M136,192 L120,20 L170,192 Z" fill="#ff8fbf" opacity=".8"/>
      <path d="M96,192 L120,110 L144,192 Z" fill="#5a3a4e"/><path d="M120,20 L120,0 L146,8 L120,16" fill="#ffd34f" ${st(2)}/>
      <path d="M20,192 L0,200 M220,192 L240,200" stroke="${O}" stroke-width="2.5"/><circle cx="210" cy="186" r="10" fill="#ff8fbf"/><circle cx="34" cy="186" r="10" fill="#ffd34f"/>
      <rect x="170" y="150" width="40" height="40" rx="4" fill="#c98a5a" ${st(2.5)}/>`);
    const look = [null, { color: "#c98a5a", roof: "#8a5a3a" }, { color: "#fff6ea", roof: "#ff7eb6" }, { color: "#e8e0ff", roof: "#7b6cff" }][level];
    return house({ ...look, porch: level >= 2, door: "#ff8fbf" });
  }

  /* ---------------- props list ---------------- */
  function props() {
    const P = [];
    const add = (id, x, y, w, h, html, collider, extra) => P.push({ id, x, y, w, h, html, collider, ...(extra || {}) });
    const rect = (x, y, w, h) => ({ x, y, w, h });
    const circ = (cx, cy, r, sx) => ({ cx, cy, r, sx });
    // trees: park clusters, plaza corners, streets, edges
    const T = [[1185, 700, "round"], [1625, 700, "cherry"], [1630, 1115, "round"], [1520, 690, "round"], [1290, 690, "autumn"],
      [545, 660, "cherry"], [915, 660, "cherry"],
      [90, 720, "pine"], [445, 720, "round"], [70, 1085, "round"],
      [60, 390, "round"], [560, 390, "pine"], [1060, 390, "round"], [1655, 330, "pine"],
      [880, 1620, "cherry"], [1655, 1630, "pine"],
      [30, 1330, "pine"], [1650, 1330, "round"], [500, 1330, "cherry"]];
    T.forEach(([x, y, k], i) => { const s = .85 + (i % 3) * .1; add("tree" + i, x, y, 140 * s, 170 * s, tree(k, s), circ(x, y - 8, 14)); });
    // street lamps (south side of each road, clear of crossings and doors)
    [[160, 605], [600, 605], [960, 605], [1250, 605], [1600, 605], [160, 1325], [580, 1325], [940, 1325], [1250, 1325], [1600, 1325], [200, 1835], [640, 1835], [960, 1835], [1420, 1835]]
      .forEach(([x, y], i) => add("lamp" + i, x, y, 40, 140, lamp(), circ(x, y - 4, 6), { cls: "lamp" }));
    // plaza: four benches around the fountain ring, notice board up top, market stall on the east edge
    add("bench1", 600, 770, 120, 70, bench(), rect(546, 750, 108, 18));
    add("bench2", 860, 770, 120, 70, bench(), rect(806, 750, 108, 18));
    add("bench3", 600, 1040, 120, 70, bench("#8a6a9e"), rect(546, 1020, 108, 18));
    add("bench4", 860, 1040, 120, 70, bench("#8a6a9e"), rect(806, 1020, 108, 18));
    add("stall", 905, 935, 140, 124, stall(), rect(840, 905, 130, 30));
    add("pot1", 525, 1110, 60, 60, flowerPot("#ff8fbf"), circ(525, 1104, 14)); add("pot2", 935, 1110, 60, 60, flowerPot("#c9b4ff"), circ(935, 1104, 14));
    add("bin1", 980, 1150, 40, 56, bin(), circ(980, 1144, 12));
    add("bikes", 610, 1120, 110, 60, bikeRack(), rect(560, 1104, 100, 16));
    // café terrace, either side of the shop
    add("par2", 1585, 462, 120, 130, parasolTable("#7ed6a0"), rect(1535, 445, 100, 14));
    // street furniture
    add("bus", 470, 600, 150, 150, busStop(), rect(400, 585, 140, 16));
    add("hyd1", 1180, 1320, 30, 50, hydrant(), circ(1180, 1314, 8)); add("hyd2", 360, 600, 30, 50, hydrant(), circ(360, 594, 8));
    add("sign1", 1160, 1195, 120, 110, signpost("Park Lane"), circ(1160, 1191, 6));
    add("sign2", 445, 1705, 120, 110, signpost("Station Rd"), circ(445, 1701, 6));
    // home lot fence (with a gap for the path) & park hedges
    add("fenceH1", 120, 640, 160, 60, fence(160), rect(40, 620, 160, 14));
    add("fenceH2", 380, 640, 180, 60, fence(180), rect(290, 620, 180, 14));
    add("hedgeP1", 1240, 1165, 170, 60, hedge(170), rect(1155, 1145, 170, 16));
    add("hedgeP2", 1560, 1165, 200, 60, hedge(200), rect(1460, 1145, 200, 16));
    add("hedgeP3", 1240, 625, 180, 60, hedge(180), rect(1150, 605, 180, 16));
    add("hedgeP4", 1560, 625, 200, 60, hedge(200), rect(1460, 605, 200, 16));
    add("parkBench", 1205, 1010, 120, 70, bench(), rect(1151, 990, 108, 18));
    add("parkBench2", 1600, 900, 120, 70, bench("#6c8cff"), rect(1546, 880, 108, 18));
    // a car parked on the driveway
    add("pcar3", 400, 1100, 150, 80, parkedCar("#ffb13d"), rect(330, 1076, 140, 22));
    // community garden + station
    add("greenhouse", 560, 1935, 170, 130, greenhouse(), rect(480, 1890, 160, 40));
    add("stationSign", 1070, 1868, 120, 110, signpost("Petalbrook"), circ(1070, 1864, 6));
    add("benchSt", 1350, 1890, 120, 70, bench("#6c8cff"), rect(1296, 1870, 108, 18));
    add("benchSt2", 1560, 1890, 120, 70, bench("#6c8cff"), rect(1506, 1870, 108, 18));
    // east district
    [[1760, 700, "pine"], [2200, 700, "round"], [1760, 1110, "round"], [2200, 1120, "cherry"], [2210, 330, "round"], [1750, 330, "cherry"],
      [1950, 1330, "round"], [2200, 1330, "pine"]].forEach(([x, y, k], i) => { const s = .9 + (i % 3) * .08; add("etree" + i, x, y, 140 * s, 170 * s, tree(k, s), circ(x, y - 8, 14)); });
    [[1880, 605], [2160, 605], [1880, 1325], [2160, 1325], [1760, 1835], [2120, 1835]].forEach(([x, y], i) => add("elamp" + i, x, y, 40, 140, lamp(), circ(x, y - 4, 6), { cls: "lamp" }));
    add("lakeBench", 1830, 1110, 120, 70, bench(), rect(1776, 1090, 108, 18));
    add("lakeBench2", 2140, 1110, 120, 70, bench("#6c8cff"), rect(2086, 1090, 108, 18));
    add("baitBox", 2050, 1070, 40, 56, bin(), circ(2050, 1064, 10));
    add("sign3", 1790, 1195, 120, 110, signpost("Lake Lumi"), circ(1790, 1191, 6));
    add("hedgeE1", 1820, 625, 180, 60, hedge(180), rect(1730, 605, 180, 16));
    add("hedgeE2", 2130, 625, 180, 60, hedge(180), rect(2040, 605, 180, 16));
    [[2420, 700, "cherry"], [2920, 700, "round"], [2650, 700, "round"],
      [2420, 1400, "pine"], [2650, 1400, "cherry"], [2920, 1400, "round"], [3150, 1400, "round"], [2400, 330, "round"], [3180, 1180, "pine"], [2960, 1350, "cherry"]]
      .forEach(([x, y, k], i) => { const s = .9 + (i % 3) * .08; add("dtree" + i, x, y, 140 * s, 170 * s, tree(k, s), circ(x, y - 8, 14)); });
    [[2400, 605], [2700, 605], [3000, 605], [2400, 1325], [2700, 1325], [3000, 1325], [2420, 1835], [2700, 1835], [3000, 1835]]
      .forEach(([x, y], i) => add("dlamp" + i, x, y, 40, 140, lamp(), circ(x, y - 4, 6), { cls: "lamp" }));
    add("dbench1", 2650, 960, 120, 70, bench("#ff8fbf"), rect(2596, 940, 108, 18));
    // playground
    const pg = PLAYGROUND;
    add("swing", pg.x - 120, pg.y + 70, 130, 120, swing(), rect(pg.x - 170, pg.y + 56, 100, 12));
    add("slide", pg.x + 110, pg.y + 70, 150, 130, slide(), rect(pg.x + 50, pg.y + 56, 60, 12));
    add("sandbox", pg.x, pg.y + 110, 120, 70, sandbox(), null, { cls: "flat" });
    add("gazebo", 2840, 930, 200, 190, gazebo(), rect(2760, 900, 160, 20));
    // richer planting everywhere
    [[1175, 905, "willow"], [1645, 1010, "willow"], [1790, 960, "willow"], [2190, 960, "willow"], [120, 1330, "birch"], [880, 1330, "birch"], [1700, 1330, "birch"], [2420, 720, "willow"]]
      .forEach(([x, y, k], i) => add("vtree" + i, x, y, 150, 180, tree(k), circ(x, y - 8, 14)));
    [[560, 1120, "#ff8fbf"], [900, 1120, "#ffd34f"], [560, 650, "#c9b4ff"], [1160, 1150, "#ff8fbf"], [1640, 640, "#ffd34f"], [1750, 1140, "#c9b4ff"], [2210, 640, "#ff8fbf"], [2400, 640, "#ffd34f"], [2920, 640, "#c9b4ff"],
      [2400, 1140, "#ff8fbf"], [60, 640, "#ffd34f"], [450, 1140, "#c9b4ff"], [2400, 1660, "#ff8fbf"], [3170, 1340, "#ffd34f"], [1160, 640, "#c9b4ff"], [680, 1340, "#ff8fbf"], [1450, 1340, "#ffd34f"]]
      .forEach(([x, y, c], i) => add("bush" + i, x, y, 70, 50, bush(c), circ(x, y - 6, 16)));
    [[1290, 960], [1530, 960], [1560, 850], [1800, 900], [2180, 900], [2150, 770], [1830, 770]].forEach(([x, y], i) => add("reed" + i, x, y, 50, 60, reeds(), null));
    [[1262, 880], [1880, 990], [2110, 985], [330, 1000]].forEach(([x, y], i) => add("rock" + i, x, y, 50, 34, rock(), circ(x, y - 6, 12)));
    add("sign4", 2380, 1195, 120, 110, signpost("Lumi Lane"), circ(2380, 1191, 6));
    return P;
  }
  const HOUSES = [
    { id: "h-m4", owner: "m4", x: 640, y: 1670, color: "#c8f3e6", roof: "#35a98a", door: "#ffd34f", porch: true },
    { id: "h-m1", owner: "m1", x: 1270, y: 1670, color: "#ffe3ef", roof: "#ff8fbf", door: "#9b7bff" },
    { id: "h-m3", owner: "m3", x: 1530, y: 1670, color: "#fff0c9", roof: "#ffb13d", door: "#e84a7f", porch: true },
    { id: "h-m2", owner: "m2", x: 1810, y: 1670, color: "#e3e0ff", roof: "#3d3150", door: "#ff5fa2" },
    { id: "h-m5", owner: "m5", x: 2080, y: 1670, color: "#f3e2cf", roof: "#a8683e", door: "#5a9e7a", porch: true },
    { id: "h-m8", owner: "m8", x: 2520, y: 1160, color: "#d6f5ef", roof: "#2f8f80", door: "#ff6a5a" },
    { id: "h-m11", owner: "m11", x: 2800, y: 1160, color: "#ece4ff", roof: "#6a4fd0", door: "#ffd34f", porch: true },
    { id: "h-m9", owner: "m9", x: 2510, y: 1670, color: "#ffe6d6", roof: "#c4553a", door: "#3f7f62", porch: true },
    { id: "h-m12", owner: "m12", x: 2790, y: 1670, color: "#dde9f2", roof: "#4f6f8a", door: "#a8683e" },
    { id: "h-m13", owner: "m13", x: 3060, y: 1670, color: "#e6f7dc", roof: "#5aa05e", door: "#ff8fbf", porch: true },
  ];
  const CARS = [
    { id: "car1", color: "#ff6b6b", path: [[-200, 535], [3400, 535]], speed: 150 },
    { id: "car2", color: "#6c8cff", path: [[3400, 498], [-200, 498]], speed: 120 },
    { id: "car3", color: "#ffd34f", path: [[-200, 1255], [3400, 1255]], speed: 135 },
    { id: "car4", color: "#c9b4ff", path: [[3400, 1736], [-200, 1736]], speed: 110 },
  ];
  // pond, fountain: not walkable
  const COLLIDERS = [{ cx: 730, cy: 880, r: 78 }, { cx: 1410, cy: 900, r: 92, sx: 1.6 },
    { cx: LAKE.cx, cy: LAKE.cy, r: LAKE.ry - 6, sx: LAKE.rx / LAKE.ry, gap: LAKE.pier, gapY: LAKE.pierTip }];

  function fountain() {
    return svg("0 0 200 170", `${shadow(100, 158, 96, 14, .2)}
      <ellipse cx="100" cy="130" rx="92" ry="34" fill="#d9c6ad" ${st(3)}/><ellipse cx="100" cy="124" rx="80" ry="26" fill="url(#fw)"/>
      <rect x="90" y="56" width="20" height="70" rx="6" fill="#e9dccb" ${st(2.5)}/><ellipse cx="100" cy="60" rx="34" ry="12" fill="#d9c6ad" ${st(2.5)}/>
      <g class="spray2"><path d="M100,52 C90,20 70,30 66,58 M100,52 C110,20 130,30 134,58 M100,52 L100,14" fill="none" stroke="#bfeaff" stroke-width="5" stroke-linecap="round"/>
      <circle cx="66" cy="62" r="4" fill="#dff6ff"/><circle cx="134" cy="62" r="4" fill="#dff6ff"/><circle cx="100" cy="12" r="5" fill="#dff6ff"/></g>
      <defs><radialGradient id="fw"><stop offset="0" stop-color="#cdf1ff"/><stop offset="1" stop-color="#7fc8ea"/></radialGradient></defs>`);
  }

  window.TownMap = { parasolTable, stall, lamp, bench, tree, signpost, PLAYGROUND, TERRACE, LAKE, W, H, PLACES, SPOTS, MASCOT_HANGS, ROAM, ground, props, HOUSES, CARS, COLLIDERS, shop, house, tentHome, carSVG, fountain, PLAZA, PARK };
})();
