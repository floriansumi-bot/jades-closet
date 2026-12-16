/* mascots.js — Petalbrook's tiny townsfolk. Original characters, pure SVG.
 *  Toffu     — a soft tofu block with a sprout on its head
 *  Pebble    — a sleepy mossy stone who naps by the pond
 *  Chamomile — a snail who carries a teacup for a shell
 *  Lumi      — a fuzzy peach moth who carries a tiny lantern
 */
(function () {
  const O = "#5a3a4e";
  const st = `stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const cheeks = (y, x1, x2) => `<ellipse cx="${x1}" cy="${y}" rx="6" ry="3.6" fill="#ff9fbf" opacity=".75"/><ellipse cx="${x2}" cy="${y}" rx="6" ry="3.6" fill="#ff9fbf" opacity=".75"/>`;
  const eye = (x, y) => `<g class="m-eye"><ellipse cx="${x}" cy="${y}" rx="3.4" ry="4.2" fill="${O}"/><circle cx="${x + 1.2}" cy="${y - 1.6}" r="1.3" fill="#fff"/></g>`;

  const DRAW = {
    toffu: () => `
      <ellipse cx="50" cy="92" rx="28" ry="5" fill="#000" opacity=".1"/>
      <path d="M50,36 C49,28 50,22 52,16" fill="none" ${st}/>
      <path d="M52,18 C42,8 32,14 34,20 C40,24 48,22 52,18 Z" fill="#7ed6a0" ${st}/>
      <path d="M52,18 C60,6 72,10 70,17 C64,22 56,21 52,18 Z" fill="#9ee6b6" ${st}/>
      <rect x="20" y="34" width="60" height="54" rx="14" fill="#fffaf0" ${st}/>
      <path d="M24,44 C36,38 64,38 76,44" fill="none" stroke="#f1e6d6" stroke-width="5" stroke-linecap="round"/>
      ${eye(40, 60)}${eye(60, 60)}${cheeks(68, 33, 67)}
      <path d="M45,67 q2.5,3 5,0 q2.5,3 5,0" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="28" y="86" width="10" height="5" rx="2.5" fill="#fffaf0" ${st}/><rect x="62" y="86" width="10" height="5" rx="2.5" fill="#fffaf0" ${st}/>`,
    pebble: () => `
      <ellipse cx="50" cy="92" rx="34" ry="5" fill="#000" opacity=".1"/>
      <path d="M16,70 C14,46 32,34 50,34 C70,34 86,46 84,70 C83,84 68,90 50,90 C32,90 17,84 16,70 Z" fill="#aebdd0" ${st}/>
      <path d="M24,48 C30,32 70,30 78,48 C70,44 62,48 56,44 C50,48 42,42 36,47 C32,44 28,48 24,48 Z" fill="#86c97a" ${st}/>
      <circle cx="62" cy="36" r="4.5" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="62" cy="36" r="1.8" fill="#ffd34f"/>
      <g fill="#93a3b8"><circle cx="28" cy="74" r="2.2"/><circle cx="72" cy="78" r="2.6"/><circle cx="66" cy="70" r="1.6"/></g>
      <path d="M36,64 q5,4 10,0 M54,64 q5,4 10,0" fill="none" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>
      ${cheeks(71, 35, 65)}
      <path d="M47,73 q3,2 6,0" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>
      <text x="76" y="30" font-size="11" font-family="sans-serif" fill="#8a7ab8" font-weight="700">z</text>`,
    chamomile: () => `
      <ellipse cx="50" cy="92" rx="38" ry="5" fill="#000" opacity=".1"/>
      <path d="M10,86 C10,72 24,68 36,72 L70,72 C82,72 90,78 90,86 C90,90 86,91 80,91 L16,91 C12,91 10,90 10,86 Z" fill="#ffe08a" ${st}/>
      <path d="M22,72 L22,50" ${st} fill="none"/><path d="M32,72 L33,48" ${st} fill="none"/>
      <circle cx="22" cy="48" r="5" fill="#ffe08a" ${st}/><circle cx="33" cy="46" r="5" fill="#ffe08a" ${st}/>
      <circle cx="23" cy="48" r="2" fill="${O}"/><circle cx="34" cy="46" r="2" fill="${O}"/>
      <ellipse cx="62" cy="74" rx="26" ry="5" fill="#fff" ${st}/>
      <path d="M42,44 L82,44 C82,60 76,72 62,72 C48,72 42,60 42,44 Z" fill="#fff" ${st}/>
      <path d="M43,50 L81,50" stroke="#ff8fbf" stroke-width="5"/>
      <ellipse cx="62" cy="44" rx="20" ry="4.5" fill="#d9a05b" ${st}/>
      <path d="M82,50 C94,50 94,64 80,62" fill="none" ${st}/>
      <circle cx="54" cy="60" r="2.5" fill="#ff8fbf"/><circle cx="66" cy="62" r="2.5" fill="#ff8fbf"/><circle cx="74" cy="58" r="2" fill="#ff8fbf"/>
      <path d="M56,36 q-4,-6 0,-12 M66,36 q-4,-6 0,-12" fill="none" stroke="#c9b4c4" stroke-width="2.4" stroke-linecap="round"/>
      ${cheeks(82, 16, 40)}
      <path d="M24,80 q4,3 8,0" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>`,
    lumi: () => `
      <ellipse cx="50" cy="93" rx="26" ry="5" fill="#000" opacity=".1"/>
      <path d="M44,40 C20,14 4,30 12,50 C18,64 34,62 44,54 Z" fill="#cdb6ff" ${st}/>
      <path d="M56,40 C80,14 96,30 88,50 C82,64 66,62 56,54 Z" fill="#cdb6ff" ${st}/>
      <circle cx="24" cy="40" r="5" fill="#fff" opacity=".8"/><circle cx="76" cy="40" r="5" fill="#fff" opacity=".8"/>
      <path d="M44,28 C40,16 32,12 28,14 M56,28 C60,16 68,12 72,14" fill="none" ${st}/>
      <path d="M30,15 l-4,-3 M33,17 l-3,-5 M70,15 l4,-3 M67,17 l3,-5" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="50" cy="64" rx="22" ry="26" fill="#ffcfa8" ${st}/>
      <g fill="#fff4ea" ${st}><circle cx="36" cy="44" r="7"/><circle cx="46" cy="40" r="7"/><circle cx="56" cy="40" r="7"/><circle cx="65" cy="44" r="7"/></g>
      <ellipse cx="42" cy="60" rx="5" ry="6" fill="${O}"/><ellipse cx="58" cy="60" rx="5" ry="6" fill="${O}"/>
      <circle cx="44" cy="58" r="2" fill="#fff"/><circle cx="60" cy="58" r="2" fill="#fff"/>
      ${cheeks(70, 36, 64)}
      <path d="M47,71 q3,3 6,0" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M72,72 L78,80" ${st}/>
      <rect x="72" y="80" width="14" height="13" rx="4" fill="#ffe27a" ${st}/>
      <circle cx="79" cy="86.5" r="3" fill="#fff6c8"/>`,
  };

  const MASCOTS = {
    toffu:     { name: "Toffu",     color: "#9ee6b6", blurb: "A soft little tofu block. Very wobbly, very polite.",
      lines: ["*Toffu wiggles its sprout at you.*", "*Toffu does a tiny hop. Wobble wobble.*", "*Toffu is trying to photosynthesise. It's going okay.*", "*Toffu admires your outfit, sprout trembling.*"] },
    pebble:    { name: "Pebble",    color: "#aebdd0", blurb: "Naps by the pond. Has never once been in a hurry.",
      lines: ["*Pebble opens one eye. Then closes it. Approval.*", "*Pebble is napping. A ladybird is napping on Pebble.*", "*Pebble yawns a tiny yawn.*", "*Pebble's moss has a new flower today.*"] },
    chamomile: { name: "Chamomile", color: "#ffe08a", blurb: "A snail with a teacup shell. Always slightly steaming.",
      lines: ["*Chamomile offers you a sip from its shell. It's… chamomile.*", "*Chamomile is going somewhere. Slowly. Very slowly.*", "*Chamomile's teacup steams happily.*", "*Chamomile blinks its stalky eyes at your shoes.*"] },
    lumi:      { name: "Lumi",      color: "#cdb6ff", blurb: "A fuzzy moth with a tiny lantern. Loves anything that sparkles.",
      lines: ["*Lumi flutters around your head, lantern glowing.*", "*Lumi lands on your shoulder. It tickles.*", "*Lumi is very interested in your earrings.*", "*Lumi holds up its lantern so you can see your outfit better.*"] },
  };
  // where mascots can turn up on the map (% of map)
  const HANGS = [[32, 46], [66, 44], [88, 63], [62, 86], [40, 73], [8, 44], [92, 92], [36, 95]];

  function svg(key, cls = "") {
    const d = DRAW[key]; if (!d) return "";
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="mascot-svg ${cls}" aria-label="${MASCOTS[key].name}">${d()}</svg>`;
  }

  window.Mascots = { MASCOTS, HANGS, svg, keys: Object.keys(MASCOTS) };
})();
