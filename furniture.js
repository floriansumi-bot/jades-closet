/* furniture.js — hand-drawn SVG furniture for your home (front 3/4 view).
 * Each drawing sits in a 100×100 box (2-tile items: 200×100) with its
 * floor contact at y≈96. Furniture.draw(id) returns an <svg>. */
(function () {
  const O = "#4a3346";
  const st = (w = 2.6) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const sh = (c, a) => window.Avatar ? Avatar.shade(c, a) : c;
  const shadow = (cx, rx, y = 96) => `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="4" fill="#3a2040" opacity=".18"/>`;
  const leg = (x, y, h, c = "#8a5d3e") => `<rect x="${x}" y="${y}" width="5" height="${h}" rx="1.5" fill="${c}" ${st(2)}/>`;
  const wood = "#c98a5a", woodD = "#a0683e";

  const D = {
    bed: () => `${shadow(100, 90)}<rect x="10" y="22" width="34" height="70" rx="6" fill="${wood}" ${st()}/>
      <rect x="14" y="58" width="180" height="26" rx="6" fill="${woodD}" ${st()}/>
      <rect x="40" y="46" width="152" height="22" rx="8" fill="#fffaf6" ${st()}/>
      <path d="M86,44 L190,44 C194,44 196,48 196,52 L196,70 L86,70 Z" fill="#ff9ec7" ${st()}/>
      <path d="M86,56 L196,56" stroke="#ff7eb6" stroke-width="2"/><path d="M110,44 L104,70 M140,44 L134,70 M170,44 L164,70" stroke="#ffc6dd" stroke-width="2"/>
      <rect x="44" y="34" width="40" height="18" rx="8" fill="#fff" ${st()}/><rect x="186" y="56" width="10" height="36" rx="3" fill="${wood}" ${st()}/>
      ${leg(18, 84, 10)}${leg(186, 84, 10)}`,
    sofa: () => `${shadow(100, 88)}<rect x="22" y="22" width="156" height="40" rx="14" fill="#8a7ad8" ${st()}/>
      <rect x="10" y="44" width="34" height="42" rx="12" fill="#9b8ce3" ${st()}/><rect x="156" y="44" width="34" height="42" rx="12" fill="#9b8ce3" ${st()}/>
      <rect x="40" y="52" width="58" height="26" rx="8" fill="#a99bef" ${st()}/><rect x="102" y="52" width="58" height="26" rx="8" fill="#a99bef" ${st()}/>
      <rect x="34" y="78" width="132" height="10" rx="4" fill="#7a6ac8" ${st()}/><rect x="50" y="30" width="22" height="22" rx="6" fill="#ffd34f" ${st(2)} transform="rotate(-10 61 41)"/>
      ${leg(22, 86, 8, "#5a4a3a")}${leg(172, 86, 8, "#5a4a3a")}`,
    armchair: () => `${shadow(50, 40)}<rect x="18" y="18" width="64" height="40" rx="14" fill="#ff9ec7" ${st()}/>
      <rect x="8" y="42" width="20" height="44" rx="9" fill="#ffb3d1" ${st()}/><rect x="72" y="42" width="20" height="44" rx="9" fill="#ffb3d1" ${st()}/>
      <rect x="26" y="54" width="48" height="24" rx="8" fill="#ffc6dd" ${st()}/>${leg(14, 86, 8, "#5a4a3a")}${leg(80, 86, 8, "#5a4a3a")}`,
    chair: () => `${shadow(50, 26)}<rect x="30" y="10" width="40" height="44" rx="6" fill="${wood}" ${st()}/><path d="M38,18 L62,18 M38,28 L62,28 M38,38 L62,38" stroke="${woodD}" stroke-width="3"/>
      <rect x="24" y="54" width="52" height="10" rx="3" fill="${sh(wood, .1)}" ${st()}/>${leg(28, 64, 30)}${leg(66, 64, 30)}`,
    table: () => `${shadow(100, 80)}<ellipse cx="100" cy="44" rx="86" ry="16" fill="${wood}" ${st()}/><ellipse cx="100" cy="40" rx="86" ry="14" fill="${sh(wood, .12)}" ${st()}/>
      ${leg(40, 50, 44, woodD)}${leg(156, 50, 44, woodD)}<rect x="80" y="20" width="10" height="18" rx="3" fill="#fff" ${st(2)}/><path d="M85,20 q0,-8 6,-10" stroke="#c9b4c4" stroke-width="2" fill="none"/>
      <ellipse cx="128" cy="34" rx="16" ry="5" fill="#fff" ${st(2)}/><circle cx="124" cy="31" r="4" fill="#ff6b6b"/><circle cx="132" cy="31" r="4" fill="#ffd34f"/>`,
    coffee: () => `${shadow(50, 42)}<rect x="8" y="56" width="84" height="12" rx="4" fill="${wood}" ${st()}/>${leg(14, 66, 28, woodD)}${leg(80, 66, 28, woodD)}
      <rect x="16" y="80" width="68" height="6" rx="2" fill="${woodD}" ${st(2)}/><rect x="30" y="44" width="16" height="12" rx="3" fill="#fff" ${st(2)}/><rect x="56" y="48" width="22" height="8" rx="2" fill="#7b6cff" ${st(2)}/>`,
    desk: () => `${shadow(100, 86)}<rect x="12" y="44" width="176" height="12" rx="3" fill="#f3e6d6" ${st()}/>
      <rect x="130" y="56" width="52" height="38" rx="3" fill="#ead9c4" ${st()}/><path d="M134,72 L178,72" stroke="${O}" stroke-width="2"/><circle cx="156" cy="64" r="2" fill="${O}"/><circle cx="156" cy="82" r="2" fill="${O}"/>
      ${leg(18, 56, 38, "#b8a48c")}<rect x="40" y="14" width="56" height="30" rx="4" fill="#3a3a48" ${st()}/><rect x="44" y="18" width="48" height="22" rx="2" fill="#8fd3ff"/>
      <rect x="64" y="40" width="8" height="6" fill="#3a3a48"/><path d="M104,40 L112,22 L120,40 Z" fill="#ffd34f" ${st(2)}/><rect x="106" y="40" width="14" height="4" fill="#4a4a5a"/>`,
    bookshelf: () => `${shadow(50, 40)}<rect x="10" y="4" width="80" height="90" rx="3" fill="${wood}" ${st()}/>
      ${[8, 34, 60].map(y => `<rect x="15" y="${y + 2}" width="70" height="22" fill="${woodD}"/>`).join("")}
      ${[8, 34, 60].map((y, r) => [0, 1, 2, 3, 4, 5].map(i => `<rect x="${17 + i * 11}" y="${y + 6 + (i + r) % 3}" width="9" height="${18 - (i + r) % 3}" rx="1" fill="${["#ff8fbf", "#7b6cff", "#7ed6a0", "#ffd34f", "#ff9f43", "#6ec6ff"][(i + r * 2) % 6]}" ${st(1.4)}/>`).join("")).join("")}`,
    dresser: () => `${shadow(50, 42)}<rect x="10" y="30" width="80" height="58" rx="4" fill="#fff3e6" ${st()}/>
      ${[38, 56, 74].map(y => `<rect x="16" y="${y}" width="68" height="14" rx="3" fill="#ffe6d6" ${st(2)}/><circle cx="50" cy="${y + 7}" r="2.5" fill="#d4af37"/>`).join("")}
      ${leg(14, 88, 7)}${leg(80, 88, 7)}<ellipse cx="50" cy="16" rx="22" ry="16" fill="#dff6ff" ${st()}/><path d="M38,10 L46,6" stroke="#fff" stroke-width="3"/><rect x="47" y="30" width="6" height="2" fill="${O}"/>`,
    nightstand: () => `${shadow(50, 28)}<rect x="24" y="50" width="52" height="38" rx="4" fill="#fff3e6" ${st()}/><rect x="30" y="58" width="40" height="12" rx="3" fill="#ffe6d6" ${st(2)}/>
      ${leg(28, 88, 7)}${leg(66, 88, 7)}<rect x="44" y="34" width="6" height="16" fill="#c9b4c4"/><path d="M34,36 L60,36 L54,18 L40,18 Z" fill="#fff6c8" ${st()}/>`,
    lampfloor: () => `${shadow(50, 18)}<rect x="47" y="30" width="6" height="62" fill="#4a4a5a"/><ellipse cx="50" cy="92" rx="16" ry="4" fill="#4a4a5a"/>
      <path d="M30,32 L70,32 L62,6 L38,6 Z" fill="#ffe9b8" ${st()}/><circle class="glow" cx="50" cy="20" r="34" fill="url(#lgF)"/>
      <defs><radialGradient id="lgF"><stop offset="0" stop-color="#fff2a8" stop-opacity=".6"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient></defs>`,
    fridge: () => `${shadow(50, 30)}<rect x="22" y="4" width="56" height="90" rx="8" fill="#cfeaff" ${st()}/><path d="M22,38 L78,38" stroke="${O}" stroke-width="2.4"/>
      <rect x="66" y="14" width="4" height="16" rx="2" fill="#8aa"/><rect x="66" y="46" width="4" height="22" rx="2" fill="#8aa"/>
      <circle cx="34" cy="16" r="4" fill="#ff8fbf"/><rect x="38" y="52" width="14" height="10" fill="#fff" ${st(1.4)} transform="rotate(-6 45 57)"/>`,
    stove: () => `${shadow(50, 38)}<rect x="12" y="34" width="76" height="58" rx="4" fill="#fffaf6" ${st()}/><rect x="20" y="52" width="60" height="32" rx="3" fill="#3a3a48" ${st(2)}/>
      <rect x="10" y="28" width="80" height="8" rx="2" fill="#e0e0ea" ${st(2)}/>${[30, 46, 62].map(x => `<circle cx="${x}" cy="44" r="3" fill="${O}"/>`).join("")}
      <path d="M40,24 C40,10 62,10 62,24 Z" fill="#ff8fbf" ${st(2)}/><rect x="38" y="22" width="26" height="6" rx="2" fill="#ff7eb6" ${st(2)}/>`,
    counter: () => `${shadow(100, 90)}<rect x="10" y="40" width="180" height="54" rx="3" fill="#7ed6a0" ${st()}/><rect x="6" y="34" width="188" height="10" rx="2" fill="#fffaf6" ${st()}/>
      ${[16, 62, 108, 154].map(x => `<rect x="${x}" y="50" width="36" height="38" rx="3" fill="#8fe0ae" ${st(2)}/><rect x="${x + 14}" y="54" width="8" height="3" rx="1.5" fill="${O}"/>`).join("")}
      <rect x="30" y="16" width="18" height="18" rx="3" fill="#fff" ${st(2)}/><path d="M120,34 L120,14 Q132,6 140,20" fill="none" ${st(3)}/><rect x="150" y="22" width="26" height="12" rx="3" fill="#ffd34f" ${st(2)}/>`,
    monstera: () => `${shadow(50, 22)}<path d="M34,70 L66,70 L62,94 L38,94 Z" fill="#c9764e" ${st()}/>
      <path d="M50,70 C40,50 18,46 12,28 C30,26 44,38 50,58 M50,70 C58,46 78,40 88,22 C70,22 56,36 50,58 M50,66 C50,40 46,20 54,4 C62,22 56,44 50,66" fill="#4f9e5a" ${st(2.2)}/>
      <path d="M22,32 L34,44 M78,28 L66,42 M52,12 L52,30" stroke="#7ecb7a" stroke-width="2"/>`,
    cactus: () => `${shadow(50, 16)}<path d="M38,72 L62,72 L58,94 L42,94 Z" fill="#ff9f73" ${st()}/><rect x="42" y="34" width="16" height="40" rx="8" fill="#7ecb7a" ${st()}/>
      <path d="M42,52 L32,52 L32,40" fill="none" stroke="#7ecb7a" stroke-width="8" stroke-linecap="round"/><path d="M58,46 L66,46 L66,36" fill="none" stroke="#7ecb7a" stroke-width="8" stroke-linecap="round"/>
      <circle cx="50" cy="32" r="5" fill="#ff8fbf" ${st(1.5)}/>`,
    tulips: () => `${shadow(50, 18)}<path d="M36,66 L64,66 L60,94 L40,94 Z" fill="#7b6cff" ${st()}/>
      ${[[38, 40, "#ff6b6b"], [50, 30, "#ffd34f"], [62, 40, "#ff8fbf"]].map(([x, y, c]) => `<path d="M50,66 L${x},${y + 10}" stroke="#4f9e5a" stroke-width="3"/><path d="M${x - 7},${y} q7,-10 14,0 q0,12 -7,12 q-7,0 -7,-12 Z" fill="${c}" ${st(1.8)}/>`).join("")}`,
    bouquet: () => `${shadow(50, 16)}<path d="M40,58 C40,90 60,90 60,58 Z" fill="#dff6ff" opacity=".8" ${st()}/>
      ${[[38, 36, "#fff"], [50, 28, "#ff8fbf"], [62, 36, "#ffd34f"], [44, 46, "#c9b4ff"], [58, 46, "#ff6b6b"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}" ${st(1.6)}/><circle cx="${x}" cy="${y}" r="3" fill="#ffd34f"/>`).join("")}`,
    tv: () => `${shadow(50, 40)}<rect x="12" y="16" width="76" height="58" rx="10" fill="#d9a46a" ${st()}/><rect x="20" y="22" width="52" height="44" rx="8" fill="#3a3a48" ${st(2)}/>
      <rect x="24" y="26" width="44" height="36" rx="6" fill="#8fd3ff"/><circle cx="80" cy="34" r="4" fill="${O}"/><circle cx="80" cy="48" r="4" fill="${O}"/>
      <path d="M36,16 L28,2 M64,16 L72,2" ${st(2)}/>${leg(22, 74, 18)}${leg(74, 74, 18)}<path d="M28,30 L40,30 L28,42 Z" fill="#fff" opacity=".6"/>`,
    guitar: () => `${shadow(50, 18)}<rect x="46" y="4" width="8" height="48" rx="2" fill="#8a5d3e" ${st(2)}/><rect x="43" y="0" width="14" height="10" rx="3" fill="#5a3a2a" ${st(2)}/>
      <path d="M50,48 C30,46 28,64 36,70 C26,78 32,96 50,94 C68,96 74,78 64,70 C72,64 70,46 50,48 Z" fill="#ff9f43" ${st()}/><circle cx="50" cy="70" r="6" fill="#3a2a2a"/>`,
    piano: () => `${shadow(100, 86)}<rect x="18" y="10" width="164" height="52" rx="6" fill="#2f2f3a" ${st()}/><rect x="12" y="58" width="176" height="16" rx="3" fill="#fff" ${st()}/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="${30 + i * 13}" y="58" width="7" height="9" fill="#2f2f3a"/>`).join("")}
      ${leg(24, 74, 20, "#2f2f3a")}${leg(172, 74, 20, "#2f2f3a")}<rect x="80" y="18" width="40" height="26" rx="2" fill="#fffaf6" ${st(2)}/><path d="M86,26 L114,26 M86,32 L110,32 M86,38 L112,38" stroke="${O}" stroke-width="1.4"/>`,
    teddy: () => `${shadow(50, 22)}<circle cx="34" cy="30" r="9" fill="#c98a5a" ${st()}/><circle cx="66" cy="30" r="9" fill="#c98a5a" ${st()}/>
      <ellipse cx="50" cy="74" rx="24" ry="20" fill="#c98a5a" ${st()}/><circle cx="50" cy="42" r="20" fill="#d9a06b" ${st()}/>
      <ellipse cx="50" cy="48" rx="8" ry="6" fill="#f3d2b0"/><circle cx="43" cy="40" r="2.4" fill="${O}"/><circle cx="57" cy="40" r="2.4" fill="${O}"/><circle cx="50" cy="46" r="2.2" fill="${O}"/>
      <path d="M44,62 L56,62 L50,70 Z" fill="#ff8fbf" ${st(1.6)}/>`,
    candles: () => `${shadow(50, 22)}${[[34, 54, 40], [50, 44, 50], [66, 60, 34]].map(([x, y, h]) => `<rect x="${x - 6}" y="${y}" width="12" height="${h}" rx="3" fill="#fff6ea" ${st(2)}/>
      <path d="M${x},${y - 2} q-4,-8 0,-14 q4,6 0,14 Z" fill="#ffb13d"/><circle class="glow" cx="${x}" cy="${y - 8}" r="12" fill="#fff2a8" opacity=".4"/>`).join("")}`,
    books: () => `${shadow(50, 26)}${[[22, 82, "#ff8fbf"], [26, 70, "#7b6cff"], [20, 58, "#7ed6a0"], [28, 46, "#ffd34f"]].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="56" height="12" rx="2" fill="${c}" ${st(2)}/><path d="M${x + 6},${y + 6} L${x + 50},${y + 6}" stroke="#fff" stroke-width="1.6" opacity=".7"/>`).join("")}
      <rect x="40" y="34" width="14" height="12" rx="3" fill="#fff" ${st(2)}/>`,
    lamp: () => `${shadow(50, 16)}<path d="M50,4 L50,14" ${st(2)}/><ellipse cx="50" cy="40" rx="28" ry="26" fill="#fff0e6" ${st()}/>
      <path d="M24,34 Q50,30 76,34 M22,46 Q50,42 78,46" stroke="#ffb38a" stroke-width="2" fill="none"/><circle class="glow" cx="50" cy="40" r="40" fill="#fff2a8" opacity=".25"/>
      <rect x="44" y="66" width="12" height="26" fill="#8a5d3e"/>`,
    cake: () => `${shadow(50, 24)}<rect x="46" y="70" width="8" height="20" fill="#e0e0ea" ${st(2)}/><ellipse cx="50" cy="92" rx="18" ry="4" fill="#e0e0ea" ${st(2)}/>
      <ellipse cx="50" cy="68" rx="32" ry="7" fill="#fff" ${st(2)}/><rect x="26" y="40" width="48" height="26" rx="6" fill="#ffc6dd" ${st()}/>
      <path d="M26,46 q6,8 12,0 q6,8 12,0 q6,8 12,0 q6,8 12,0" fill="#fff" ${st(1.8)}/><circle cx="50" cy="34" r="6" fill="#ff4f6b" ${st(1.6)}/>`,
    tub: () => `${shadow(100, 86)}<path d="M14,40 L186,40 C186,74 160,86 100,86 C40,86 14,74 14,40 Z" fill="#fffaf6" ${st()}/>
      <ellipse cx="100" cy="40" rx="86" ry="8" fill="#bfeaff" ${st(2)}/>${[[60, 34], [80, 30], [130, 32], [150, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff" ${st(1.4)}/>`).join("")}
      ${[30, 170].map(x => `<path d="M${x},84 l-4,10 h12 l-4,-10 Z" fill="#d4af37" ${st(1.6)}/>`).join("")}<path d="M176,40 L176,18 Q186,10 194,18" fill="none" ${st(3)}/>
      <circle cx="104" cy="30" r="8" fill="#ffd34f" ${st(1.6)}/><path d="M110,28 l6,-2" stroke="#ff9f43" stroke-width="3"/>`,
    disco: () => `<path d="M50,0 L50,16" ${st(2)}/><circle cx="50" cy="44" r="28" fill="#cfd2e0" ${st()}/>
      ${[[-1, 0], [0, 0], [1, 0], [0, -1], [0, 1], [-1, 1], [1, -1]].map(([i, j]) => `<rect x="${44 + i * 12}" y="${38 + j * 12}" width="10" height="10" fill="${["#fff", "#ffc6dd", "#c9b4ff", "#bfeaff"][(i + j + 4) % 4]}" opacity=".9"/>`).join("")}
      <circle cx="40" cy="34" r="5" fill="#fff"/><g class="glow">${[[14, 70], [86, 70], [20, 86], [80, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#ff8fbf"/>`).join("")}</g>`,
    tree: () => `${shadow(50, 24)}<rect x="44" y="76" width="12" height="16" fill="#8a5d3e" ${st(2)}/><path d="M50,8 L80,50 L66,50 L86,78 L14,78 L34,50 L20,50 Z" fill="#3f8f5a" ${st()}/>
      <path d="M50,0 l3,7 8,1 -6,5 2,8 -7,-4 -7,4 2,-8 -6,-5 8,-1 Z" fill="#ffd34f" ${st(1.4)}/>${[[40, 40, "#ff6b6b"], [60, 54, "#6ec6ff"], [36, 66, "#ffd34f"], [64, 70, "#ff8fbf"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}" ${st(1.2)}/>`).join("")}`,
    computer: () => D.desk(),
    basket: () => `${shadow(50, 28)}<path d="M20,46 L80,46 L74,92 L26,92 Z" fill="#d9b07a" ${st()}/>${[56, 68, 80].map(y => `<path d="M22,${y} L78,${y}" stroke="#b38a55" stroke-width="2"/>`).join("")}
      <path d="M28,46 C28,30 40,26 50,34 C56,24 72,28 72,46" fill="#ff8fbf" ${st(2)}/><path d="M40,46 C44,36 60,36 62,46" fill="#7ed6a0" ${st(2)}/>`,
    globe: () => `${shadow(50, 18)}<path d="M28,30 A30,30 0 0 0 72,74" fill="none" ${st(3)}/><circle cx="50" cy="48" r="24" fill="#6ec6ff" ${st()}/>
      <path d="M36,36 q10,-4 14,6 q-6,6 -2,12 q-10,2 -12,-8 Z M58,50 q10,-2 10,10 q-8,4 -12,-2 Z" fill="#7ed6a0"/><rect x="46" y="76" width="8" height="10" fill="#8a5d3e"/><ellipse cx="50" cy="90" rx="16" ry="4" fill="#8a5d3e" ${st(2)}/>`,
    gift: () => `${shadow(50, 26)}<rect x="22" y="44" width="56" height="48" rx="4" fill="#ff8fbf" ${st()}/><rect x="18" y="36" width="64" height="14" rx="3" fill="#ff7eb6" ${st()}/>
      <rect x="45" y="36" width="10" height="56" fill="#ffd34f" ${st(2)}/><path d="M50,36 C36,20 28,32 40,36 Z M50,36 C64,20 72,32 60,36 Z" fill="#ffd34f" ${st(2)}/>`,
    aquarium: () => `${shadow(50, 40)}<rect x="10" y="20" width="80" height="54" rx="4" fill="#bfeaff" opacity=".9" ${st()}/><rect x="10" y="62" width="80" height="12" fill="#e8d9b5"/>
      <path d="M30,62 q-4,-14 2,-24 q6,10 -2,24 M70,62 q4,-18 -2,-28" stroke="#4f9e5a" stroke-width="3" fill="none"/>
      <path d="M44,40 q8,-6 14,0 q-6,6 -14,0 Z M58,40 l5,-4 v8 Z" fill="#ff9f43" ${st(1.4)}/><circle cx="66" cy="30" r="2" fill="#fff"/><circle cx="62" cy="24" r="1.5" fill="#fff"/>
      <rect x="8" y="74" width="84" height="18" rx="3" fill="${wood}" ${st()}/>`,
    record: () => `${shadow(50, 34)}<rect x="14" y="54" width="72" height="38" rx="4" fill="${wood}" ${st()}/><rect x="16" y="36" width="68" height="20" rx="3" fill="#ffe6d6" ${st()}/>
      <ellipse cx="44" cy="46" rx="20" ry="7" fill="#2f2f3a" ${st(2)}/><ellipse cx="44" cy="46" rx="6" ry="2" fill="#ff8fbf"/><path d="M74,40 L58,46" ${st(2)}/>
      <g class="glow"><path d="M80,22 q4,-6 0,-12 M88,26 q6,-8 0,-16" fill="none" stroke="#9b7bff" stroke-width="2.4"/></g>`,
    beanbag: () => `${shadow(50, 38)}<path d="M14,86 C8,60 22,34 50,34 C78,34 92,60 86,86 C70,94 30,94 14,86 Z" fill="#ffd34f" ${st()}/>
      <path d="M30,52 C40,44 60,44 70,52" stroke="#e6b800" stroke-width="2.4" fill="none"/>`,
    catbed: () => `${shadow(50, 38)}<ellipse cx="50" cy="80" rx="40" ry="14" fill="#c9b4ff" ${st()}/><ellipse cx="50" cy="76" rx="30" ry="9" fill="#efe9ff"/>
      <path d="M30,76 C30,58 70,58 70,76 Z" fill="#f2a65a" ${st(2.2)}/><path d="M34,62 l2,-8 6,6 M58,60 l6,-6 2,8" fill="#f2a65a" ${st(2)}/>
      <path d="M40,68 q3,2 6,0 M54,68 q3,2 6,0" stroke="${O}" stroke-width="1.6" fill="none"/><path d="M68,74 q12,-4 10,-14" stroke="#f2a65a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    easel: () => `${shadow(50, 26)}<path d="M30,94 L46,10 M70,94 L54,10 M50,10 L50,94" ${st(3)} stroke="#8a5d3e"/><rect x="24" y="22" width="52" height="40" rx="2" fill="#fffaf6" ${st()}/>
      <circle cx="40" cy="40" r="8" fill="#ff8fbf"/><path d="M30,56 q12,-14 22,-4 q8,-10 18,2" fill="#7ed6a0"/><circle cx="62" cy="32" r="5" fill="#ffd34f"/><rect x="24" y="62" width="52" height="5" fill="#8a5d3e"/>`,
    rug: () => `<ellipse cx="50" cy="80" rx="46" ry="14" fill="#ffb3d1" ${st(2)}/><ellipse cx="50" cy="80" rx="34" ry="9" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 4"/>`,
    // wall pieces
    painting: () => `<rect x="14" y="14" width="72" height="56" rx="3" fill="#d4af37" ${st()}/><rect x="22" y="22" width="56" height="40" fill="#bfeaff"/>
      <path d="M22,62 L40,40 L52,52 L62,44 L78,62 Z" fill="#7ed6a0"/><circle cx="64" cy="32" r="6" fill="#ffd34f"/>`,
    mirror: () => `<ellipse cx="50" cy="44" rx="28" ry="36" fill="#d4af37" ${st()}/><ellipse cx="50" cy="44" rx="22" ry="30" fill="#dff6ff"/><path d="M38,30 L48,22" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    clock: () => `<circle cx="50" cy="44" r="30" fill="#fffaf6" ${st()}/><circle cx="50" cy="44" r="25" fill="none" stroke="#ff8fbf" stroke-width="3"/>
      <path d="M50,44 L50,26 M50,44 L62,50" ${st(3)}/>${[0, 90, 180, 270].map(a => `<circle cx="${50 + Math.sin(a * Math.PI / 180) * 20}" cy="${44 - Math.cos(a * Math.PI / 180) * 20}" r="2" fill="${O}"/>`).join("")}`,
    window: () => `<rect x="14" y="10" width="72" height="66" rx="6" fill="#fffaf6" ${st()}/><rect x="20" y="16" width="60" height="54" fill="#bfeaff"/>
      <circle cx="66" cy="30" r="7" fill="#fff6c8"/><path d="M20,58 q12,-10 24,0 q12,-10 36,0 L80,70 L20,70 Z" fill="#9fdb86"/><path d="M50,16 L50,70 M20,43 L80,43" ${st(3)} stroke="#fffaf6"/>
      <path d="M10,10 C20,30 18,56 12,80 L22,80 C26,56 24,30 20,10 Z M90,10 C80,30 82,56 88,80 L78,80 C74,56 76,30 80,10 Z" fill="#ff9ec7" ${st(2)}/>`,
    star: () => `<path d="M50,8 l11,24 26,3 -19,18 5,26 -23,-13 -23,13 5,-26 -19,-18 26,-3 Z" fill="#ffd34f" ${st()}/><circle class="glow" cx="50" cy="44" r="40" fill="#fff2a8" opacity=".3"/>`,
    shelf: () => `<rect x="8" y="56" width="84" height="8" rx="2" fill="${wood}" ${st()}/><path d="M18,64 L18,74 L28,64 M82,64 L82,74 L72,64" ${st(2)}/>
      <path d="M20,56 L28,56 L26,42 L22,42 Z" fill="#ff9f73" ${st(1.8)}/><path d="M24,42 C18,30 20,24 24,22 C28,24 30,30 24,42" fill="#4f9e5a"/>
      ${[[40, "#7b6cff"], [48, "#ff8fbf"], [56, "#7ed6a0"]].map(([x, c]) => `<rect x="${x}" y="36" width="7" height="20" rx="1" fill="${c}" ${st(1.4)}/>`).join("")}<circle cx="78" cy="48" r="8" fill="#fff" ${st(2)}/>`,
    neon: () => `<g class="glow"><path d="M50,74 C20,52 18,28 34,22 C44,18 50,28 50,32 C50,28 56,18 66,22 C82,28 80,52 50,74 Z" fill="none" stroke="#ff4f8b" stroke-width="7" stroke-linejoin="round"/></g>
      <path d="M50,74 C20,52 18,28 34,22 C44,18 50,28 50,32 C50,28 56,18 66,22 C82,28 80,52 50,74 Z" fill="none" stroke="#ffd6e8" stroke-width="2.5"/>`,
    poster: () => `<rect x="20" y="8" width="60" height="76" rx="2" fill="#efe9ff" ${st()}/><circle cx="50" cy="36" r="16" fill="#ff8fbf"/><path d="M28,72 L72,72 M32,78 L68,78" stroke="#7b6cff" stroke-width="3"/>
      <circle cx="26" cy="12" r="3" fill="#ff4f6b"/><circle cx="74" cy="12" r="3" fill="#ff4f6b"/><text x="50" y="62" font-size="11" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" fill="${O}">LIVE</text>`,
    fairy: () => `<path d="M4,20 Q27,40 50,22 Q73,40 96,20" fill="none" stroke="#6b5a4a" stroke-width="2"/>${[[12, 27], [27, 33], [41, 27], [58, 28], [73, 33], [88, 27]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="${["#fff2a8", "#ffc6dd", "#bfeaff"][i % 3]}" class="glow"/>`).join("")}`,
  };
  // friend gifts reuse drawings with a twist
  D.g_m1 = () => `<rect x="14" y="10" width="72" height="64" rx="3" fill="#ff8fbf" ${st()}/><rect x="22" y="18" width="56" height="48" fill="#fff6ea"/>
    <circle cx="50" cy="38" r="12" fill="#f3c9a0" ${st(1.6)}/><path d="M38,34 C38,20 62,20 62,34" fill="#3b2f2a"/><path d="M34,66 C34,52 66,52 66,66" fill="#ff9ec7" ${st(1.6)}/><text x="74" y="72" font-size="8" fill="${O}">M.</text>`;
  D.g_m2 = () => `${shadow(50, 30)}<rect x="16" y="62" width="68" height="30" rx="6" fill="#7b6cff" ${st()}/><path d="M24,62 C24,30 64,26 70,46 L70,62" fill="none" ${st(5)} stroke="#e0e0ea"/>
    <rect x="62" y="44" width="14" height="22" rx="3" fill="#e0e0ea" ${st(2)}/><path d="M70,66 L70,76" ${st(2)}/><circle cx="30" cy="76" r="6" fill="#ff8fbf" ${st(1.4)}/>`;
  D.g_m3 = () => `${shadow(50, 40)}<rect x="10" y="36" width="80" height="50" rx="8" fill="#ffb13d" ${st()}/><circle cx="32" cy="61" r="14" fill="#3a3a48" ${st(2)}/><circle cx="68" cy="61" r="14" fill="#3a3a48" ${st(2)}/>
    <circle cx="32" cy="61" r="5" fill="#ff8fbf"/><circle cx="68" cy="61" r="5" fill="#ff8fbf"/><path d="M24,36 C24,18 76,18 76,36" fill="none" ${st(4)}/><rect x="42" y="42" width="16" height="8" rx="2" fill="#8fd3ff"/>`;
  D.g_m4 = () => `<path d="M38,6 L50,30 L62,6" fill="none" stroke="#6c8cff" stroke-width="8"/><circle cx="50" cy="48" r="22" fill="#ffd34f" ${st()}/><circle cx="50" cy="48" r="15" fill="none" stroke="#e6b800" stroke-width="3"/>
    <text x="50" y="54" font-size="16" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" fill="${O}">1</text>`;
  D.g_m5 = () => `${shadow(50, 32)}<rect x="22" y="20" width="56" height="64" rx="8" fill="#c0c4cc" ${st()}/><rect x="30" y="28" width="40" height="18" rx="4" fill="#3a3a48"/>
    <rect x="40" y="48" width="20" height="8" rx="2" fill="#3a3a48"/><rect x="38" y="66" width="24" height="16" rx="3" fill="#fff" ${st(2)}/><path d="M44,64 q0,-6 4,-8 M54,64 q0,-6 4,-8" stroke="#c9b4c4" stroke-width="2" fill="none"/>`;
  D.computer = () => `${shadow(50, 32)}<rect x="14" y="14" width="72" height="48" rx="5" fill="#3a3a48" ${st()}/><rect x="19" y="19" width="62" height="38" rx="2" fill="#bfeaff"/>
    <rect x="44" y="62" width="12" height="14" fill="#3a3a48"/><rect x="28" y="76" width="44" height="8" rx="3" fill="#3a3a48" ${st(2)}/><path d="M24,26 L50,26 M24,34 L44,34" stroke="#7b6cff" stroke-width="3"/>`;

  const WIDE = { bed: 2, sofa: 2, table: 2, desk: 2, piano: 2, tub: 2, counter: 2 };
  function draw(id) {
    const f = D[id]; if (!f) return "";
    const w = (WIDE[id] || 1) * 100;
    return `<svg class="furni-svg" viewBox="0 -6 ${w} 106" aria-hidden="true">${f()}</svg>`;
  }
  window.Furniture = { draw, has: id => !!D[id], WIDE };
})();
