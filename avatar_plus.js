/* avatar_plus.js — extends avatar.js (loaded right after it).
 * New garment types (Tokyo / Milano / streetwear), 44 extra hairstyles built from
 * new backs, fringes and accessories, dip-dye & streak hair colours, eye shapes,
 * freckles and beauty marks. Everything is redrawn through the same globals that
 * renderAvatar() calls, so the paper-doll stays one consistent illustration. */
(function () {
  const O = OUTLINE;
  const ink = inkStroke;
  const hc = c => `fill="${hairPaint(c)}" ${hairInk}`;

  /* ======================= GARMENTS ======================= */
  const _sleeveKind = sleeveKind, _topHem = topHem, _topGarment = topGarment, _bottomHem = bottomHem, _bottomGarment = bottomGarment,
    _dressHem = dressHem, _dressGarment = dressGarment, _outer = outerGarment, _shoe = shoeGarment, _head = headGarment, _acc = accessoryGarment, _icon = renderItemIcon;

  sleeveKind = function (sub) {
    if (["turtleneck", "knitdress"].includes(sub)) return "long";
    if (["jersey", "yukata"].includes(sub)) return "wide";
    if (["polo", "graphic", "knitvest", "shirtdress"].includes(sub)) return "short";
    return _sleeveKind(sub);
  };
  topHem = function (item) {
    if (["graphic", "jersey"].includes(item.subtype) && !/crop/i.test(item.name || "")) return 318;
    if (item.subtype === "turtleneck") return 314;
    return _topHem(item);
  };
  const motif = (name, col) => {
    const k = (String(name).length * 7) % 4, m = isLight(col) ? "#3f2a3a" : "#fdfbf7", acc = ["#ff5fa2", "#ffd34f", "#6c8cff", "#7ed6a0"][k];
    if (/heart|cœur|kawaii/i.test(name)) return `<path d="M150,252 c-14,-9 -18,-20 -10,-25 c5,-3 9,0 10,4 c1,-4 5,-7 10,-4 c8,5 4,16 -10,25 Z" fill="${acc}" ${ink}/>`;
    if (/smiley/i.test(name)) return `<circle cx="150" cy="236" r="17" fill="#ffd34f" ${ink}/><circle cx="144" cy="232" r="2.2" fill="${O}"/><circle cx="156" cy="232" r="2.2" fill="${O}"/><path d="M142,240 q8,8 16,0" fill="none" stroke="${O}" stroke-width="2"/>`;
    if (/skate/i.test(name)) return `<rect x="128" y="230" width="44" height="10" rx="5" fill="${acc}" ${ink}/><circle cx="136" cy="244" r="4" fill="${m}"/><circle cx="164" cy="244" r="4" fill="${m}"/>`;
    if (/logo/i.test(name)) return `<text x="150" y="240" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="800" font-size="17" fill="${m}">PTLBK</text><path d="M128,246 h44" stroke="${acc}" stroke-width="3"/>`;
    return `<path d="M150,218 l5,11 12,1 -9,8 3,12 -11,-6 -11,6 3,-12 -9,-8 12,-1 Z" fill="${acc}" ${ink}/><text x="150" y="268" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="800" font-size="10" fill="${m}">東京</text>`;
  };
  const shirtUnder = () => garment(`M150,160 C146,151 139,150 132,150 ${shoulderSleeve("short")} C120,238 119,250 118,310 L150,310 Z`, "#fdfbf7")
    + both(`<path d="M150,154 L132,150 L136,172 L150,162 Z" fill="#fdfbf7" ${ink}/>`);
  topGarment = function (item) {
    if (!item || !["turtleneck", "polo", "knitvest", "jersey", "graphic"].includes(item.subtype)) return _topGarment(item);
    const f = fill(item), col = item.color, sub = item.subtype, hemY = topHem(item), kind = sleeveKind(sub);
    const loose = sub === "jersey" || sub === "graphic" ? 4 : 0;
    const ua = { long: 210, wide: 214, short: 214 }[kind] || 214;
    let out = "", L = [], C = [];
    if (sub === "knitvest") {
      out += shirtUnder();
      const half = `M150,206 L134,154 C128,152 124,160 123,172 C121,190 120,214 120,236 C120,262 ${119},290 118,${hemY} L150,${hemY} Z`;
      out += garment(half, f);
      const rib = shade(col, -0.16);
      L.push(`<path d="M150,206 L134,154" stroke="${rib}" stroke-width="5"/>`, `<path d="M118,${hemY - 12} L150,${hemY - 12} L150,${hemY} L118,${hemY} Z" fill="${rib}" ${ink}/>`);
      if (item.pattern !== "plaid") L.push(`<path d="M128,226 l8,12 -8,12 -8,-12 Z M138,262 l7,11 -7,11 -7,-11 Z" fill="none" stroke="${shade(col, -0.25)}" stroke-width="1.6"/>`);
      C.push(`<path d="M150,160 L144,176 L150,184 L156,176 Z" fill="#e84a5f" ${ink}/>`);
      return out + both(L.join("")) + C.join("");
    }
    const half = `M150,160 C146,151 139,150 132,150 ${shoulderSleeve(kind)} C120,${ua + 24} ${119 - loose},250 ${118 - loose},${hemY} L150,${hemY} Z`;
    out = garment(half, f);
    L.push(fold(`M128,${hemY - 26} q8,-6 15,0`, col, .35));
    if (sub === "turtleneck") {
      const rib = shade(col, -0.12);
      C.push(`<path d="M134,124 C134,118 166,118 166,124 L168,156 C160,162 140,162 132,156 Z" fill="${f}" ${ink}/><path d="M134,124 C134,118 166,118 166,124 L168,156 C160,162 140,162 132,156 Z" fill="url(#gShade)"/>`
        + [139, 145, 150, 155, 161].map(x => `<line x1="${x}" y1="126" x2="${x}" y2="156" stroke="${shade(col, -0.25)}" stroke-width="1.1"/>`).join(""));
      L.push(`<path d="M84,292 L106,298 L106,306 L84,302 Z" fill="${rib}" ${ink}/>`, `<path d="M118,${hemY - 10} L150,${hemY - 10}" stroke="${rib}" stroke-width="4"/>`);
    } else if (sub === "polo") {
      const t = shade(col, -0.18);
      L.push(`<path d="M150,154 L132,148 L128,166 L146,170 Z" fill="${shade(col, 0.12)}" ${ink}/>`, `<path d="M88,204 L117,209" stroke="${t}" stroke-width="3.4"/>`);
      C.push(`<path d="M144,156 L156,156 L156,198 L144,198 Z" fill="${shade(col, -0.06)}" ${ink}/>` + [168, 184].map(y => `<circle cx="150" cy="${y}" r="2.4" fill="${shade(col, 0.45)}" ${ink}/>`).join(""));
    } else if (sub === "jersey") {
      const t = isLight(col) ? "#2f3f6f" : "#fdfbf7";
      C.push(`<path d="M134,151 L150,178 L166,151" fill="none" stroke="${t}" stroke-width="5"/>`);
      L.push(`<path d="M72,252 C82,262 100,262 108,252" fill="none" stroke="${t}" stroke-width="4"/>`);
      C.push(`<text x="150" y="246" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="800" font-size="34" fill="${t}" stroke="${O}" stroke-width="1.2">${(String(item.name || "").length * 3) % 90 + 7}</text>`);
    } else {
      C.push(`<path d="M136,151 Q150,167 164,151" fill="none" stroke="${shade(col, -0.2)}" stroke-width="3"/>`, motif(item.name, col));
      L.push(`<path d="M88,206 L117,210" stroke="${shade(col, -0.18)}" stroke-width="2.4"/>`);
    }
    return out + both(L.join("")) + C.join("");
  };

  bottomHem = function (item) { return { midi: 446, culottes: 436 }[item.subtype] || _bottomHem(item); };
  bottomGarment = function (item) {
    if (!item || !["cargo", "joggers", "midi", "culottes"].includes(item.subtype)) return _bottomGarment(item);
    const f = fill(item), col = item.color, sub = item.subtype;
    const band = `<path d="M110,298 L190,298 L189,320 L111,320 Z" fill="${shade(col, -0.12)}" ${ink}/>`;
    if (sub === "midi") {
      const sk = shaded(`<path d="M114,300 L186,300 C198,342 204,400 206,446 C176,458 124,458 94,446 C96,400 102,342 114,300 Z" fill="${f}" ${ink}/>`);
      return sk + both(fold("M128,322 C124,370 118,410 112,448", col) + fold("M140,326 L138,454", col, .35))
        + `<path d="M114,300 L186,300 L186,312 L114,312 Z" fill="${shade(col, -0.14)}" ${ink}/><path d="M166,420 L170,452" stroke="${O}" stroke-width="2"/>`;
    }
    if (sub === "culottes") {
      const leg = shaded(`<path d="M110,306 C104,350 96,396 90,436 L150,436 C151,390 151,350 150,304 Z" fill="${f}" ${ink}/>`, "gShade");
      return both(leg + fold("M124,330 C120,370 114,404 108,434", col) + fold("M140,334 L140,434", col, .35)) + band;
    }
    const slim = sub === "joggers";
    const leg = `<path d="M110,306 C${slim ? 110 : 106},360 ${slim ? 114 : 108},412 ${slim ? 120 : 114},502 L150,502 C151,412 151,360 150,304 Z" fill="${f}" ${ink}/>`;
    let det = "";
    if (sub === "cargo") det = `<path d="M106,370 L132,370 L132,408 L108,408 Z" fill="${shade(col, -0.06)}" ${ink}/><path d="M106,370 L132,370 L132,380 L106,380 Z" fill="${shade(col, -0.16)}" ${ink}/>`
      + fold("M132,324 L134,498", col, .4) + `<path d="M114,476 L150,476" stroke="${shade(col, -0.25)}" stroke-width="2"/>`;
    else det = `<path d="M118,486 L150,486 L150,502 L120,502 Z" fill="${shade(col, -0.14)}" ${ink}/>` + gloss("M122,330 C122,390 124,440 128,480")
      + (item.pattern === "stripes" ? "" : `<path d="M112,330 C114,400 116,450 120,484" stroke="#fdfbf7" stroke-width="3" opacity=".6"/>`);
    const tie = sub === "joggers" ? `<path d="M146,308 q-4,16 -8,22 M154,308 q4,16 8,22" stroke="${shade(col, 0.45)}" stroke-width="1.8" fill="none"/>` : stitch("M150,322 C146,332 146,340 150,346", col);
    return band + both(shaded(leg, "gShade") + det) + tie;
  };

  dressHem = function (item) { return { yukata: 484, knitdress: 424, shirtdress: 406 }[item.subtype] || _dressHem(item); };
  dressGarment = function (item) {
    if (!item || !["yukata", "knitdress", "shirtdress"].includes(item.subtype)) return _dressGarment(item);
    const f = fill(item), col = item.color, sub = item.subtype, kind = sleeveKind(sub);
    const ua = kind === "long" ? 210 : 214;
    const flare = sub === "yukata" ? "C118,360 116,420 114,484 C126,488 140,490 150,490"
      : sub === "knitdress" ? "C118,340 116,384 116,424 C128,428 140,428 150,428" : "C108,336 102,366 98,404 C116,412 134,414 150,414";
    const half = `M150,160 C146,151 139,150 132,150 ${shoulderSleeve(kind)} C120,${ua + 24} 121,262 120,292 ${flare} Z`;
    let out = garment(half, f);
    const L = [], C = [];
    if (sub === "yukata") {
      const t = isLight(col) ? shade(col, -0.4) : shade(col, 0.45), obi = isLight(col) ? "#e84a5f" : "#ffd34f";
      C.push(`<path d="M134,150 L170,250 L160,250 L128,156 Z" fill="${t}" ${ink}/><path d="M166,150 L146,206" stroke="${t}" stroke-width="4"/>`);
      C.push(`<path d="M118,250 L182,250 L183,290 L117,290 Z" fill="${obi}" ${ink}/><path d="M118,270 L182,270" stroke="${shade(obi, -0.3)}" stroke-width="2"/>
        <path d="M150,270 q-12,4 -16,16 M150,270 q12,4 16,16" stroke="${shade(obi, 0.4)}" stroke-width="2.4" fill="none"/>`);
      L.push(`<path d="M68,262 C82,272 100,272 108,262" fill="none" stroke="${t}" stroke-width="3"/>` + fold("M134,300 C130,370 126,430 124,486", col, .4));
    } else if (sub === "knitdress") {
      L.push([126, 134, 142].map(x => `<path d="M${x},170 C${x - 2},260 ${x - 2},350 ${x - 4},424" stroke="${shade(col, -0.2)}" stroke-width="1.3" fill="none" opacity=".7"/>`).join(""),
        `<path d="M84,292 L106,298 L106,306 L84,302 Z" fill="${shade(col, -0.12)}" ${ink}/>`);
      C.push(`<path d="M134,151 Q150,168 166,151" fill="none" stroke="${shade(col, -0.18)}" stroke-width="5"/>`);
    } else {
      L.push(`<path d="M150,154 L132,148 L128,166 L146,170 Z" fill="${shade(col, 0.12)}" ${ink}/>`, fold("M132,306 C126,340 116,372 110,404", col));
      C.push(`<path d="M150,156 L150,404" stroke="${shade(col, -0.15)}" stroke-width="2"/>` + [182, 212, 242, 330, 360].map(y => `<circle cx="150" cy="${y}" r="2.6" fill="${shade(col, -0.3)}"/>`).join(""),
        `<path d="M118,286 L182,286 L182,298 L118,298 Z" fill="${shade(col, -0.25)}" ${ink}/><rect x="144" y="284" width="12" height="16" rx="2" fill="none" stroke="#d4af37" stroke-width="2.2"/>`);
    }
    return out + both(L.join("")) + C.join("");
  };

  outerGarment = function (item) {
    if (!item || !["blazer", "trench", "puffer", "bomber", "varsity"].includes(item.subtype)) return _outer(item);
    const f = fill(item), col = item.color, sub = item.subtype;
    const hemY = { blazer: 314, trench: 430, puffer: 306, bomber: 300, varsity: 302 }[sub];
    const puff = sub === "puffer" ? 6 : 0;
    const panel = `<path d="M150,152 C128,148 ${108 - puff},152 ${100 - puff},170 C${92 - puff},210 ${92 - puff},260 ${96 - puff},${hemY} L146,${hemY} L146,${sub === "blazer" || sub === "trench" ? 220 : 160} L150,152 Z" fill="${f}" ${ink}/>`;
    const sleeveCol = sub === "varsity" ? (isLight(col) ? "#2f3f6f" : "#fdfbf7") : f;
    const sleeve = `<path d="M${100 - puff},170 C${86 - puff},210 ${80 - puff},262 ${82 - puff},306 C${82 - puff},318 ${100},320 108,310 C114,264 120,218 128,186 Z" fill="${sleeveCol}" ${ink}/>`;
    const L = [shaded(panel, "gShade"), shaded(sleeve, "gShade")];
    const rib = shade(col, -0.2);
    if (sub === "blazer") {
      L.push(`<path d="M150,152 L124,150 L130,176 L122,182 L144,232 L146,222 Z" fill="${shade(col, 0.12)}" ${ink}/>`,
        `<path d="M110,262 L134,262" stroke="${shade(col, -0.25)}" stroke-width="2.4"/><path d="M112,190 L128,190" stroke="${shade(col, -0.25)}" stroke-width="2"/>`,
        `<circle cx="140" cy="252" r="3.2" fill="${shade(col, -0.4)}" ${ink}/><circle cx="140" cy="282" r="3.2" fill="${shade(col, -0.4)}" ${ink}/>`, `<path d="M82,296 L108,302" stroke="${rib}" stroke-width="3"/>`);
    } else if (sub === "trench") {
      L.push(`<path d="M150,152 L122,148 L128,178 L118,186 L142,226 L146,214 Z" fill="${shade(col, 0.1)}" ${ink}/>`,
        `<path d="M96,284 L150,284 L150,298 L96,298 Z" fill="${shade(col, -0.12)}" ${ink}/>`,
        [236, 266, 316, 346].map(y => `<circle cx="134" cy="${y}" r="3" fill="${shade(col, -0.4)}" ${ink}/>`).join(""),
        `<path d="M100,176 L118,186 L112,214 L98,206 Z" fill="${shade(col, -0.06)}" ${ink}/>` + fold("M118,316 C114,370 110,404 108,428", col, .4), `<path d="M82,292 L108,298" stroke="${rib}" stroke-width="3.4"/>`);
    } else if (sub === "puffer") {
      L.push([186, 222, 258, 290].map(y => `<path d="M${96 - puff},${y} C112,${y + 6} 132,${y + 6} 146,${y + 2}" stroke="${shade(col, -0.22)}" stroke-width="2" fill="none"/>`).join(""),
        [214, 252, 288].map(y => `<path d="M${86 - puff},${y} q12,6 24,2" stroke="${shade(col, -0.22)}" stroke-width="2" fill="none"/>`).join(""),
        `<path d="M150,128 L130,130 L128,156 L150,160 Z" fill="${f}" ${ink}/>` + gloss("M108,196 C104,230 102,260 102,290"));
    } else {
      L.push(`<path d="M96,${hemY - 14} L146,${hemY - 14} L146,${hemY} L96,${hemY} Z" fill="${rib}" ${ink}/>` + [104, 114, 124, 134].map(x => `<line x1="${x}" y1="${hemY - 13}" x2="${x}" y2="${hemY - 1}" stroke="${shade(rib, -0.3)}" stroke-width="1.2"/>`).join(""),
        `<path d="M82,296 L108,302 L108,312 L82,306 Z" fill="${rib}" ${ink}/>`, `<path d="M150,152 L128,150 C130,160 140,164 150,164 Z" fill="${rib}" ${ink}/>`);
      if (sub === "varsity") L.push(`<path d="M104,170 C112,186 126,190 140,186" stroke="${sleeveCol}" stroke-width="0"/>`);
    }
    let C = sub === "bomber" || sub === "puffer" ? `<path d="M150,${sub === "puffer" ? 130 : 158} L150,${hemY}" stroke="${shade(col, -0.35)}" stroke-width="2.4"/><rect x="146" y="${sub === "puffer" ? 140 : 166}" width="8" height="12" rx="2" fill="#c9ccd2" ${ink}/>` : "";
    if (sub === "varsity") C += `<text x="132" y="216" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="800" font-size="26" fill="${sleeveCol}" stroke="${O}" stroke-width="1.4">P</text>`;
    return both(L.join("")) + C;
  };

  shoeGarment = function (item) {
    if (!item || !["hightops", "mules", "geta"].includes(item.subtype)) return _shoe(item);
    const f = fill(item), col = item.color, sub = item.subtype;
    let shoe;
    if (sub === "hightops") shoe = `<path d="M118,470 L150,470 L150,512 L122,512 C112,512 110,502 116,498 Z" fill="${f}" ${ink}/>
      <path d="M112,510 L150,510 L150,519 L116,519 C112,519 110,515 112,510 Z" fill="#fdfbf7" ${ink}/>
      <circle cx="124" cy="482" r="5" fill="${isLight(col) ? "#c0392b" : "#fdfbf7"}" ${ink}/>
      ${[478, 486, 494, 502].map(y => `<path d="M134,${y} L148,${y + 2}" stroke="${shade(col, isLight(col) ? -0.35 : 0.5)}" stroke-width="1.6"/>`).join("")}`;
    else if (sub === "mules") shoe = `<path d="M124,506 C126,498 136,496 150,498 L150,516 L126,516 C118,516 118,510 124,506 Z" fill="${f}" ${ink}/>
      <path d="M118,514 L126,514 L124,522 L120,522 Z" fill="${shade(col, -0.3)}" ${ink}/>` + gloss("M130,503 L146,502");
    else shoe = `<rect x="114" y="510" width="38" height="8" rx="2" fill="#c08b5a" ${ink}/><rect x="118" y="518" width="6" height="7" fill="#8a5d3e" ${ink}/><rect x="140" y="518" width="6" height="7" fill="#8a5d3e" ${ink}/>
      <path d="M124,510 L136,500 L148,510" fill="none" stroke="${col === "#c08b5a" ? "#e84a5f" : f}" stroke-width="3.4" stroke-linecap="round"/>`;
    return both(shoe);
  };
  headGarment = function (item) {
    if (!item || !["bandana", "kanzashi", "ears"].includes(item.subtype)) return _head(item);
    const f = fill(item), col = item.color, sub = item.subtype;
    if (sub === "bandana") return `<path d="M106,76 C108,40 192,40 194,76 C176,66 124,66 106,76 Z" fill="${f}" ${ink}/>
      <path d="M190,70 L208,82 L200,66 L212,62 L194,62 Z" fill="${f}" ${ink}/>
      ${[[130, 56], [150, 50], [170, 56], [140, 64], [160, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${shade(col, 0.55)}"/>`).join("")}`;
    if (sub === "kanzashi") return `${[[186, 56], [176, 48], [194, 46]].map(([x, y], i) => `<g>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${x + Math.cos(a * Math.PI / 180) * 5}" cy="${y + Math.sin(a * Math.PI / 180) * 5}" rx="4" ry="3" transform="rotate(${a} ${x + Math.cos(a * Math.PI / 180) * 5} ${y + Math.sin(a * Math.PI / 180) * 5})" fill="${i ? shade(col, 0.35) : f}" stroke="${O}" stroke-width="1"/>`).join("")}<circle cx="${x}" cy="${y}" r="2.2" fill="#ffd34f"/></g>`).join("")}
      <path d="M190,60 L192,92 M196,58 L200,86" stroke="#d4af37" stroke-width="1.4"/><circle cx="192" cy="94" r="2.4" fill="${f}"/><circle cx="200" cy="88" r="2.4" fill="${f}"/>`;
    return `<path d="M108,72 C114,40 186,40 192,72" fill="none" stroke="${shade(col, -0.1)}" stroke-width="6" stroke-linecap="round"/>
      ${[-1, 1].map(s => `<path d="M${150 + s * 26},48 L${150 + s * 40},14 L${150 + s * 46},56 Z" fill="${f}" ${ink}/><path d="M${150 + s * 31},46 L${150 + s * 40},24 L${150 + s * 42},50 Z" fill="#ffb3c7"/>`).join("")}`;
  };
  accessoryGarment = function (item) {
    if (!item || !["pearls", "chain", "headphones"].includes(item.subtype)) return _acc(item);
    const col = item.color, sub = item.subtype;
    if (sub === "pearls") return Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = 134 + t * 32, y = 150 + Math.sin(t * Math.PI) * 22;
      return `<circle cx="${x}" cy="${y}" r="3.2" fill="${col}" stroke="${shade(col, -0.35)}" stroke-width="1"/><circle cx="${x - 1}" cy="${y - 1}" r="1" fill="#fff"/>`; }).join("");
    if (sub === "chain") return Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = 132 + t * 36, y = 152 + Math.sin(t * Math.PI) * 28;
      return `<ellipse cx="${x}" cy="${y}" rx="${i % 2 ? 3 : 5}" ry="${i % 2 ? 5 : 3}" fill="none" stroke="${col}" stroke-width="2.6"/>`; }).join("");
    return `<path d="M126,150 C126,166 174,166 174,150" fill="none" stroke="${shade(col, -0.2)}" stroke-width="5"/>
      ${[-1, 1].map(s => `<ellipse cx="${150 + s * 27}" cy="152" rx="10" ry="12" fill="${col}" ${ink}/><ellipse cx="${150 + s * 27}" cy="152" rx="5" ry="7" fill="${shade(col, -0.25)}"/>`).join("")}`;
  };
  const BOX = {
    turtleneck: "76 116 148 210", jersey: "60 140 180 186", graphic: "74 140 152 186", knitvest: "78 140 144 176",
    midi: "80 290 140 170", culottes: "84 284 132 158", cargo: "80 290 140 222", joggers: "80 290 140 222",
    yukata: "60 140 180 356", knitdress: "76 130 148 300", shirtdress: "76 140 148 278",
    blazer: "76 140 148 180", trench: "76 140 148 296", puffer: "70 120 160 200", bomber: "76 140 148 172", varsity: "76 140 148 172",
    hightops: "106 462 88 62", mules: "110 490 80 36", geta: "108 492 88 36",
    bandana: "98 36 120 56", kanzashi: "164 34 48 64", ears: "96 6 108 74",
    pearls: "126 140 48 40", chain: "124 140 52 46", headphones: "112 136 76 34",
  };
  renderItemIcon = function (item) {
    const svg = _icon(item), b = BOX[item.subtype];
    return b ? svg.replace(/viewBox="[^"]*"/, `viewBox="${b}"`) : svg;
  };

  /* ======================= HAIR ======================= */
  let _tip = null;
  const _hairPaint = hairPaint;
  hairPaint = function (c) {
    if (!_tip) return _hairPaint(c);
    const id = "hairt-" + String(c + _tip).replace(/[^0-9a-z]/gi, "");
    registerDef(id, `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${shade(c, 0.14)}"/><stop offset=".42" stop-color="${c}"/>
      <stop offset=".64" stop-color="${c}"/><stop offset="1" stop-color="${_tip}"/></linearGradient>`);
    return `url(#${id})`;
  };
  const _hairBack = hairBack, _hairFront = hairFront;
  const cap = c => `<path d="M112,70 C104,92 104,112 110,124 L190,124 C196,112 196,92 188,70 C170,48 130,48 112,70 Z" ${hc(c)}/>`;
  const mass = (c, bottom, spread = 12, jag = 12) => {
    let d = `M110,66 C${98 - spread},120 ${96 - spread},${Math.min(190, bottom - 30)} ${100 - spread},${bottom - 6}`;
    const xs = [100 - spread, 114, 128, 142, 158, 172, 186, 200 + spread];
    xs.forEach((x, i) => { if (i) d += ` L${(xs[i - 1] + x) / 2},${bottom + (i % 2 ? jag : -4)} L${x},${bottom - (i % 2 ? 2 : 8)}`; });
    d += ` C${204 + spread},${Math.min(190, bottom - 30)} ${202 + spread},120 190,66 C172,44 128,44 110,66 Z`;
    return `<path d="${d}" ${hc(c)}/>` + strands(c, [`M112,110 C106,140 106,${bottom - 40} 108,${bottom - 14}`, `M188,110 C194,140 194,${bottom - 40} 192,${bottom - 14}`]);
  };
  const ropes = (c, bottom, n, w, braid) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const x = 102 + i * (96 / (n - 1)), sway = (i % 3 - 1) * 4, by = bottom - (i % 2) * 10 - (Math.abs(i - n / 2) < 2 ? 0 : 6);
      const d = `M${150 + (x - 150) * .55},70 C${x},110 ${x + sway},${(by + 110) / 2} ${x - sway},${by}`;
      s += `<path d="${d}" stroke="${O}" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${hairPaint(c)}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
      if (braid) s += `<path d="${d}" stroke="${shade(c, -0.35)}" stroke-width="${w - 2.5}" stroke-dasharray="2.4 3.2" fill="none" opacity=".75"/>`;
      else s += `<circle cx="${x - sway}" cy="${by}" r="${w / 2 - .5}" fill="${shade(c, 0.12)}"/>`;
    }
    return s;
  };
  const BACKS = {
    lob: c => mass(c, 178, 10, 6),
    shag: c => mass(c, 196, 16, 16) + both(`<path d="M104,150 C96,160 92,170 90,182 C100,178 106,170 110,160 Z" ${hc(c)}/>`),
    longmasc: c => mass(c, 184, 6, 8),
    mullet: c => `<path d="M114,70 C106,100 108,130 112,168 L124,178 L136,170 L150,180 L164,170 L176,178 L188,168 C192,130 194,100 186,70 C170,48 130,48 114,70 Z" ${hc(c)}/>`,
    lowtwin: c => cap(c) + both(`<path d="M114,104 C100,116 96,150 98,190 C100,214 96,232 92,246 C104,244 110,236 112,226 C114,236 118,242 122,246 C122,226 124,200 122,170 C120,140 122,118 122,106 Z" ${hc(c)}/>`)
      + both(`<rect x="110" y="104" width="14" height="6" rx="3" fill="#ff8fbf" ${hairInk}/>`),
    afropuff: c => { let b = ""; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; b += `<circle cx="${(150 + Math.cos(a) * 26).toFixed(1)}" cy="${(16 + Math.sin(a) * 20).toFixed(1)}" r="13"/>`; }
      return `<g fill="${hairPaint(c)}" ${hairInk}>${b}</g><ellipse cx="150" cy="16" rx="28" ry="20" fill="${hairPaint(c)}"/>` + cap(c); },
    curlysm: c => { let b = ""; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b += `<circle cx="${(150 + Math.cos(a) * 40).toFixed(1)}" cy="${(84 + Math.sin(a) * 36).toFixed(1)}" r="16"/>`; }
      return `<g fill="${hairPaint(c)}" ${hairInk}>${b}</g><circle cx="150" cy="84" r="40" fill="${hairPaint(c)}"/>`; },
    locs: c => cap(c) + ropes(c, 236, 11, 8, false),
    boxbraids: c => cap(c) + ropes(c, 262, 13, 6.5, true),
    shortlocs: c => cap(c) + ropes(c, 158, 9, 8, false),
  };
  const fr = (c, tips, opt) => bangs(c, tips, opt);
  const crownS = c => strands(c, ["M132,44 C126,56 124,66 124,74", "M168,44 C174,56 176,66 176,74"]);
  const FRONTS = {
    std: c => bangs(c, STD_TIPS) + crownS(c) + shine(c),
    swept: c => bangs(c, SWEPT_TIPS) + crownS(c) + shine(c),
    part: c => bangs(c, PART_TIPS, { valley: 64 }) + strands(c, ["M150,38 L150,62"]) + shine(c, 50, 22),
    blunt: c => `<path d="M111,94 C106,54 128,34 150,34 C172,34 194,54 189,94 L189,84 C170,88 130,88 111,84 Z" ${hc(c)}/><path d="M112,84 C130,88 170,88 188,84" fill="none" stroke="${O}" stroke-width="2.3"/>`
      + strands(c, ["M130,50 L128,82", "M150,40 L150,84", "M170,50 L172,82"]) + shine(c),
    wispy: c => fr(c, [[114, 96], [121, 88], [128, 98], [135, 86], [142, 96], [150, 84], [158, 96], [165, 86], [172, 98], [179, 88], [186, 96]], { valley: 72 }) + crownS(c) + shine(c),
    side: c => fr(c, [[116, 74], [126, 70], [138, 76], [150, 82], [162, 90], [174, 98], [184, 106]], { valley: 62 }) + crownS(c) + shine(c, 48, 22),
    center: c => fr(c, [[116, 84], [124, 78], [134, 72], [146, 60], [154, 60], [166, 72], [176, 78], [184, 84]], { valley: 56, sideY: 90 }) + shine(c, 46, 20),
    none: c => `<path d="M112,88 C108,48 132,36 150,36 C168,36 192,48 188,88 C182,66 166,58 150,58 C134,58 118,66 112,88 Z" ${hc(c)}/>` + strands(c, ["M130,60 C134,50 142,44 150,42", "M170,60 C166,50 158,44 150,42", "M150,58 L150,40"]) + shine(c, 46, 20),
    slick: c => `<path d="M114,84 C110,48 132,34 152,34 C172,34 190,46 186,84 C180,64 166,56 150,56 C134,56 120,64 114,84 Z" ${hc(c)}/>` + strands(c, ["M124,62 C134,46 150,40 170,42", "M130,56 C142,46 156,44 176,50", "M120,72 C128,56 142,50 160,50"]) + shine(c, 44, 18),
    undercut: c => both(`<path d="M114,88 C114,80 117,74 120,72 L121,102 C117,100 114,94 114,88 Z" fill="${shade(c, 0.4)}" opacity=".85"/>`)
      + `<path d="M118,74 C112,44 140,30 164,32 C182,34 192,48 190,62 C182,56 172,56 166,58 C178,64 184,74 184,84 C170,70 150,66 136,70 C128,72 122,76 118,74 Z" ${hc(c)}/>`
      + strands(c, ["M130,54 C146,40 166,40 182,48", "M128,64 C142,54 160,52 176,58"]) + shine(c, 40, 18),
    cornrows: c => `<path d="M114,86 C110,48 132,36 150,36 C168,36 190,48 186,86 C180,66 166,58 150,58 C134,58 120,66 114,86 Z" ${hc(c)}/>`
      + [-24, -12, 0, 12, 24].map(dx => `<path d="M${150 + dx * .9},58 C${150 + dx},48 ${150 + dx * 1.1},40 ${150 + dx * 1.2},34" stroke="${shade(c, -0.4)}" stroke-width="1.6" fill="none"/>`).join(""),
    bobsides: c => both(`<path d="M112,74 C100,100 102,126 118,136 C128,140 134,132 126,128 C118,120 118,100 122,84 Z" ${hc(c)}/>`),
    pixieside: c => fr(c, [[116, 70], [128, 66], [140, 72], [152, 78], [164, 86], [176, 92], [184, 98]], { valley: 58 }) + both(`<path d="M112,80 C108,92 110,102 116,108 L118,96 Z" ${hc(c)}/>`) + shine(c, 48, 20),
  };
  const LOCKS = len => c => sideLocks(c, len);
  const pk = (c, x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${hairInk}/>`;
  const EXTRAS = {
    bow: () => `<path d="M176,48 L160,36 L162,60 Z M176,48 L192,36 L190,60 Z" fill="#ff5fa2" ${hairInk}/>${pk("#e0337a", 176, 48, 5)}<path d="M174,52 L170,66 M178,52 L184,64" stroke="#ff5fa2" stroke-width="3" stroke-linecap="round"/>`,
    flower: () => `<g>${[0, 72, 144, 216, 288].map(a => `<circle cx="${186 + Math.cos(a * Math.PI / 180) * 6}" cy="${60 + Math.sin(a * Math.PI / 180) * 6}" r="5.4" fill="#fff" stroke="${O}" stroke-width="1.4"/>`).join("")}${pk("#ffd34f", 186, 60, 4)}</g>`,
    headband: () => `<path d="M110,72 C116,40 184,40 190,72" fill="none" stroke="#ff8fbf" stroke-width="7" stroke-linecap="round"/><path d="M110,72 C116,40 184,40 190,72" fill="none" stroke="${O}" stroke-width="1.2" opacity=".5"/>`,
    clips: () => [[174, 60], [184, 68]].map(([x, y]) => `<path d="M${x},${y - 6} l2,4 4,1 -3,3 1,4 -4,-2 -4,2 1,-4 -3,-3 4,-1 Z" fill="#ffd34f" stroke="${O}" stroke-width="1.2"/>`).join(""),
    lowpony: c => `<path d="M182,112 C198,128 206,160 204,196 C202,216 194,228 186,234 C188,212 190,190 186,166 C184,146 180,128 174,118 Z" ${hc(c)}/>` + strands(c, ["M190,130 C198,160 198,190 192,220"]) + pk("#ff8fbf", 180, 114, 5),
    sidebraid: c => `<g fill="${hairPaint(c)}" ${hairInk}>${[118, 140, 162, 184, 206, 228].map((y, i) => `<ellipse cx="${112 - i * 1.4}" cy="${y}" rx="${11 - i * .5}" ry="13"/>`).join("")}</g>
      <path d="M102,242 q5,12 0,18 q-5,-6 0,-18 Z" fill="${hairPaint(c)}" ${hairInk}/>${pk("#ff8fbf", 103, 240, 4)}`,
    crownbraid: c => `<g fill="${hairPaint(c)}" ${hairInk}>${Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * Math.PI, x = 150 + Math.cos(a) * 38, y = 70 + Math.sin(a) * 30;
      return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="8" ry="6" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join("")}</g>`,
    sidebun: c => `<circle cx="188" cy="52" r="16" ${hc(c)}/><path d="M178,48 q10,-8 20,0 M178,56 q10,8 20,0" fill="none" stroke="${shade(c, -0.3)}" stroke-width="1.4"/>`,
    topbun: c => `<circle cx="150" cy="28" r="17" ${hc(c)}/><path d="M138,26 q12,-8 24,0 M138,34 q12,8 24,0" fill="none" stroke="${shade(c, -0.3)}" stroke-width="1.4"/><path d="M136,42 Q150,48 164,42" stroke="${O}" stroke-width="3" fill="none"/>`,
    bunribbons: () => both(`<path d="M120,58 L112,76 L118,74 L122,82 Z" fill="#ff5fa2" ${hairInk}/>`),
  };
  const V = {
    "long-blunt": ["long", ["blunt", LOCKS(146)]], "long-side": ["long", ["side", LOCKS(146)]], "long-wispy": ["long", ["wispy", LOCKS(146)]],
    "long-flower": ["long", ["std", LOCKS(146)], ["flower"]], "long-sidebraid": ["long", ["part"], ["sidebraid"]], "long-crown": ["long", ["part", LOCKS(146)], ["crownbraid"]],
    "long-headband": ["long", ["none", LOCKS(146)], ["headband"]], "hime-bow": ["hime", ["_hime"], ["bow"]], "straight-part": ["hime", ["part", LOCKS(150)]],
    "wavy-part": ["wavy", ["part", LOCKS(150)]], "wavy-blunt": ["wavy", ["blunt", LOCKS(150)]], "wavy-halfup": ["wavy", ["_halfup"]], "wavy-flower": ["wavy", ["swept", LOCKS(150)], ["flower"]],
    "wolf-part": ["wolf", ["part"]], lob: ["lob", ["std", LOCKS(126)]], "lob-part": ["lob", ["part", LOCKS(126)]], "lob-blunt": ["lob", ["blunt", LOCKS(126)]], "lob-clips": ["lob", ["side", LOCKS(126)], ["clips"]],
    shag: ["shag", ["wispy", LOCKS(136)]], "shag-part": ["shag", ["part", LOCKS(136)]], "bob-blunt": ["bob", ["bobsides", "blunt"]], "bob-side": ["bob", ["bobsides", "side"]],
    "pixie-side": [null, ["pixieside"]], lowpony: ["bob", ["part"], ["lowpony"]], "lowpony-side": ["bob", ["side"], ["lowpony"]], "pony-bow": ["pony", ["_pony"], ["bow"]],
    sidebun: ["bob", ["swept"], ["sidebun"]], topknot: ["bob", ["none"], ["topbun"]], "low-twintails": ["lowtwin", ["std"]], fishtail: ["bob", ["side"], ["sidebraid"]],
    "spacebuns-ribbon": ["spacebuns", ["_spacebuns"], ["bunribbons"]], afropuff: ["afropuff", ["none"]], "afro-band": ["afro", ["_afro"], ["headband"]], "curly-bob": ["curlysm", ["_curly"]],
    locs: ["locs", ["none"]], "locs-band": ["locs", ["none"], ["headband"]], boxbraids: ["boxbraids", ["none"]], "masc-part": [null, ["center", LOCKS(118)]],
    undercut: [null, ["undercut"]], slickback: [null, ["slick"]], mullet: ["mullet", ["_shortmasc"]], longmasc: ["longmasc", ["center", LOCKS(140)]], shortlocs: ["shortlocs", ["none"]], cornrows: [null, ["cornrows"]],
  };
  hairBack = function (model) {
    const c = model.hairColor || "#5b3a29";
    _tip = model.hairTip || null;
    try {
      const v = V[model.hairStyle];
      if (!v) return _hairBack(model);
      const b = v[0]; if (!b) return "";
      return BACKS[b] ? BACKS[b](c) : _hairBack({ ...model, hairStyle: b });
    } finally { _tip = null; }
  };
  hairFront = function (model) {
    const c = model.hairColor || "#5b3a29", v = V[model.hairStyle];
    let out = "";
    if (!v) out = _hairFront(model);
    else {
      out = v[1].map(f => typeof f === "function" ? f(c) : f[0] === "_" ? _hairFront({ ...model, hairStyle: f.slice(1) }) : FRONTS[f](c)).join("");
      out += (v[2] || []).map(x => EXTRAS[x](c)).join("");
    }
    if (model.hairStreak) out += `<path d="M126,40 C120,60 118,80 120,100 L128,98 C126,80 128,60 134,40 Z" fill="${model.hairStreak}" stroke="${O}" stroke-width="1.4" opacity=".92"/>`;
    return out;
  };

  /* ======================= FACE EXTRAS ======================= */
  const _face = face;
  face = function (model, mood) {
    let s = _face(model, mood);
    const skin = model.skin || "#f3c9a0", shape = model.eyeShape || "round", m = MOODS.includes(mood) ? mood : "neutral";
    const open = !["laugh", "love"].includes(m);
    if (open && shape === "cat") s += both(`<path d="M126,86.5 L118.5,81.5" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`);
    if (open && shape === "sleepy" && !["meh", "shy"].includes(m)) s += both(`<path d="M124,76 L149,76 L149,87.6 Q136.5,85 124,87.6 Z" fill="${skin}"/><path d="M125.5,87.6 Q136.5,85 147.5,87.6" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>`);
    if (open && shape === "doe") s += both(`<path d="M127,99 q-3,1 -5,4 M131,100.6 q-2,1.6 -3,4" stroke="${O}" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`);
    if (model.freckles) s += both([[124, 101], [129, 104], [121, 105], [127, 98], [133, 102]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${shade(skin, -0.38)}" opacity=".8"/>`).join(""))
      + `<circle cx="147" cy="99" r=".9" fill="${shade(skin, -0.38)}"/><circle cx="153" cy="99.6" r=".9" fill="${shade(skin, -0.38)}"/>`;
    if (model.mole) s += `<circle cx="${model.mole === "lip" ? 160 : 163}" cy="${model.mole === "lip" ? 112 : 102}" r="1.5" fill="${shade(skin, -0.6)}"/>`;
    // soft highlights that make faces read rounder
    s += both(`<ellipse cx="128" cy="102" rx="3.4" ry="1.8" fill="#fff" opacity=".28"/>`) + `<path d="M149,99 l.6,-3" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".35"/>`;
    return s;
  };

  const GROUPS = [
    ["Long", "Longs", ["long", "long-blunt", "long-side", "long-wispy", "long-flower", "long-crown", "long-headband", "curtain", "straight-part", "hime", "hime-bow", "wavy", "wavy-part", "wavy-blunt", "wavy-flower", "wolf", "wolf-part", "longmasc"]],
    ["Medium", "Mi-longs", ["lob", "lob-part", "lob-blunt", "lob-clips", "shag", "shag-part", "bob", "bob-blunt", "bob-side", "mullet"]],
    ["Short", "Courts", ["pixie", "pixie-side", "shortmasc", "masc-part", "fade", "undercut", "quiff", "slickback", "buzz"]],
    ["Updos & tails", "Attachés", ["halfup", "wavy-halfup", "bun", "topknot", "sidebun", "pony", "pony-bow", "lowpony", "lowpony-side", "twintails", "low-twintails", "spacebuns", "spacebuns-ribbon", "braids", "long-sidebraid", "fishtail", "manbun"]],
    ["Curls, coils & locs", "Boucles, frisés & locks", ["curly", "curly-bob", "afro", "afro-band", "afropuff", "curlymasc", "locs", "locs-band", "boxbraids", "shortlocs", "cornrows", "headscarf"]],
  ];
  const WORDS = { long: ["long", "long"], blunt: ["blunt", "droite"], side: ["side", "côté"], wispy: ["wispy", "effilée"], flower: ["flower", "fleur"], crown: ["crown", "couronne"], headband: ["band", "bandeau"],
    straight: ["straight", "lisse"], part: ["part", "raie"], hime: ["hime", "hime"], bow: ["bow", "nœud"], wavy: ["wavy", "ondulé"], wolf: ["wolf", "wolf"], lob: ["lob", "carré long"], clips: ["clips", "barrettes"],
    shag: ["shag", "shag"], bob: ["bob", "carré"], pixie: ["pixie", "pixie"], halfup: ["half-up", "semi-attaché"], bun: ["bun", "chignon"], topknot: ["top knot", "chignon haut"], sidebun: ["side bun", "chignon côté"],
    pony: ["pony", "queue"], lowpony: ["low pony", "queue basse"], twintails: ["twin tails", "couettes"], low: ["low", "basses"], spacebuns: ["space buns", "macarons"], ribbon: ["ribbons", "rubans"],
    braids: ["braids", "tresses"], sidebraid: ["side braid", "tresse"], fishtail: ["fishtail", "épi de blé"], manbun: ["man bun", "chignon"], curly: ["curly", "bouclé"], afro: ["afro", "afro"], band: ["band", "bandeau"],
    afropuff: ["afro puff", "afro puff"], curlymasc: ["curly short", "boucles courtes"], locs: ["locs", "locks"], boxbraids: ["box braids", "box braids"], shortlocs: ["short locs", "locks courtes"], cornrows: ["cornrows", "nattes collées"],
    headscarf: ["headscarf", "foulard"], shortmasc: ["short", "court"], masc: ["curtains", "raie milieu"], fade: ["fade", "dégradé"], undercut: ["undercut", "undercut"], quiff: ["quiff", "banane"], slickback: ["slick back", "plaqué"],
    buzz: ["buzz", "rasé"], mullet: ["mullet", "mulet"], longmasc: ["long curtains", "mi-long raie"], curtain: ["curtain", "frange rideau"], "curly-bob": ["curly bob", "carré bouclé"] };
  const label = (k, frl) => { if (WORDS[k]) return WORDS[k][frl ? 1 : 0]; return k.split("-").map(w => (WORDS[w] || [w, w])[frl ? 1 : 0]).join(" · "); };

  Object.assign(window.Avatar, { renderItemIcon, HAIR_GROUPS: GROUPS, hairLabel: label, HAIR_ALL: GROUPS.flatMap(g => g[2]), EYE_SHAPES: ["round", "doe", "cat", "sleepy"] });
})();
