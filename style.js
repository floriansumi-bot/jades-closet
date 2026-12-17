/* style.js — the "vibe" engine.
 * Every clothing item gets a little vibe profile (cute, chic, cozy…) worked out
 * from its type, colour, pattern and name. An outfit's vibes are the sum of its
 * pieces, and its style score rewards complete, coherent, harmonious looks.
 * Café regulars use these vibes to decide how much they love your outfit. */
(function () {
  const VIBES = {
    cute:   { label: "Cute",   emoji: "🎀", color: "#ff7eb6" },
    chic:   { label: "Chic",   emoji: "🖤", color: "#6c5ce7" },
    cozy:   { label: "Cozy",   emoji: "☁️", color: "#e0a85e" },
    edgy:   { label: "Edgy",   emoji: "⚡", color: "#3d3150" },
    glam:   { label: "Glam",   emoji: "💎", color: "#e84a7f" },
    sporty: { label: "Sporty", emoji: "👟", color: "#2bb3a3" },
    boho:   { label: "Boho",   emoji: "🌼", color: "#c08b4a" },
  };
  const VIBE_KEYS = Object.keys(VIBES);

  const BASE = {
    tshirt: { sporty: 1, cozy: .5 }, tank: { sporty: 1, edgy: .5 }, cami: { cute: 1, glam: .5 },
    blouse: { chic: 1.5, cute: .5 }, longsleeve: { cozy: .5, chic: .5, sporty: .5 }, sweater: { cozy: 2 },
    pants: { chic: 1.5 }, jeans: { edgy: .5, sporty: .5, cozy: .5 }, leggings: { sporty: 1.5, cozy: 1 },
    skirt: { cute: 1, chic: .5 }, shorts: { sporty: 1, boho: .5 },
    dress: { cute: 1.5 }, maxi: { boho: 2 }, gown: { glam: 2.5 },
    jacket: { edgy: 1, chic: .5 }, cardigan: { cozy: 1.5, cute: .5 }, coat: { chic: 2, cozy: .5 },
    sneakers: { sporty: 2 }, flats: { cute: 1.5, chic: .5 }, boots: { edgy: 1, cozy: .5 },
    heels: { glam: 1.5, chic: 1 }, sandals: { boho: 1.5 },
    hat: { boho: 1.5 }, beanie: { cozy: 1.5 }, cap: { sporty: 1.5 }, headband: { cute: 1.5 }, headscarf: { boho: 1, chic: .5 },
    sailor: { cute: 1.3, chic: .4 }, hoodie: { cozy: 1.3, sporty: .6, edgy: .3 }, wrap: { boho: .9, chic: .8 }, ruffle: { cute: 1.7 },
    pleated: { cute: 1.1, chic: .5, sporty: .2 }, wide: { chic: 1, boho: .6 }, pinafore: { cute: 1.4, boho: .3 }, frilly: { cute: 2.1 },
    kimono: { boho: 1.2, chic: .5 }, platforms: { edgy: .8, cute: .6 }, loafers: { chic: 1, cute: .6 },
    beret: { chic: 1, cute: .5 }, bucket: { sporty: .6, edgy: .4, cute: .3 }, clips: { cute: 1.4 }, socks: { cute: 1, sporty: .3 },
    necklace: { glam: 1, chic: .5 },
    turtleneck: { chic: 1.4, cozy: .6 }, polo: { sporty: .8, chic: .7 }, knitvest: { cute: .8, chic: .6, cozy: .4 }, jersey: { sporty: 1.6, edgy: .4 }, graphic: { edgy: .8, sporty: .6, cozy: .3 },
    cargo: { edgy: 1, sporty: .7 }, joggers: { sporty: 1.2, cozy: 1 }, midi: { chic: 1.3, boho: .4 }, culottes: { chic: 1, boho: .6 },
    yukata: { boho: .8, cute: .6, chic: .4 }, shirtdress: { chic: 1.2, boho: .4 }, knitdress: { cozy: 1.2, chic: .7 },
    blazer: { chic: 2 }, trench: { chic: 1.8, cozy: .3 }, puffer: { cozy: 1.3, sporty: .6, edgy: .3 }, bomber: { edgy: 1.2, sporty: .5 }, varsity: { sporty: 1.2, cute: .4, edgy: .4 },
    hightops: { sporty: 1, edgy: .8 }, mules: { chic: 1.3, glam: .4 }, geta: { boho: 1, cute: .4 },
    bandana: { edgy: .8, boho: .6 }, kanzashi: { cute: .8, chic: .6, glam: .3 }, ears: { cute: 1.8 },
    pearls: { glam: 1, chic: 1 }, chain: { edgy: 1.2, glam: .5 }, headphones: { sporty: .6, edgy: .6, cozy: .3 }, earrings: { glam: 1.5 }, scarf: { cozy: 1, boho: .5 },
    glasses: { chic: 1, edgy: .3 }, belt: { chic: 1 }, bag: { chic: .5, boho: .5 },
  };
  const PATTERN = { floral: { boho: 1, cute: .5 }, dots: { cute: 1 }, plaid: { edgy: .5, cozy: .5 }, stripes: { chic: .5, sporty: .3 } };
  const WORDS = [
    [/leather|combat|studded|punk/i, { edgy: 1 }], [/knit|wool|fleece|fluffy/i, { cozy: 1 }],
    [/silk|satin|sequin|velvet/i, { glam: .8 }], [/crop/i, { edgy: .4, cute: .4 }],
    [/linen|crochet|peasant/i, { boho: .8 }], [/bow|frill|lace|heart/i, { cute: .8 }],
    [/blazer|tailor|pleat/i, { chic: .6 }], [/gym|track|running|hoodie/i, { sporty: .8 }],
  ];

  function hsl(hex) {
    const h = (hex || "#888888").replace("#", "");
    const f = h.length === 3 ? h.split("").map(c => c + c).join("") : h;
    const r = parseInt(f.slice(0, 2), 16) / 255, g = parseInt(f.slice(2, 4), 16) / 255, b = parseInt(f.slice(4, 6), 16) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    let hue = 0, s = 0;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      hue = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      hue *= 60;
    }
    return { h: hue, s, l };
  }

  function add(into, from, k = 1) { for (const v in from) into[v] = (into[v] || 0) + from[v] * k; }

  function itemVibes(item) {
    const out = {};
    if (!item) return out;
    add(out, BASE[item.subtype] || {});
    add(out, PATTERN[item.pattern] || {});
    for (const [re, v] of WORDS) if (re.test(item.name || "")) add(out, v);
    const { h, s, l } = hsl(item.color);
    const isGold = Math.abs(h - 46) < 10 && s > .5 && l > .4 && l < .65;
    if (l < .2) add(out, { edgy: 1, chic: .5 });
    else if (s < .18 && l > .55) add(out, { chic: .6 });
    else if (isGold) add(out, { glam: 1.2 });
    else if ((h >= 300 || h < 15) && l > .62 && s > .3) add(out, { cute: 1.1 });
    else if (h >= 255 && h < 300 && l > .6) add(out, { cute: .6, boho: .2 });
    else if (h >= 18 && h < 65 && s < .65 && l > .3 && l < .75) add(out, { boho: .7, cozy: .4 });
    else if ((h >= 345 || h < 12) && s > .5 && l >= .3 && l <= .62) add(out, { glam: 1 });
    else if (s > .55 && l > .42 && l < .62) add(out, { sporty: .5 });
    return out;
  }

  function outfitItems(outfit, itemsById) {
    return Object.values(outfit || {}).map(id => itemsById[id]).filter(Boolean);
  }

  function outfitVibes(outfit, itemsById) {
    const out = {};
    outfitItems(outfit, itemsById).forEach(i => add(out, itemVibes(i)));
    return out;
  }

  /* shares: {vibe: 0..1}, sorted list of [vibe, share] */
  function vibeShares(v) {
    const total = VIBE_KEYS.reduce((a, k) => a + Math.max(0, v[k] || 0), 0) || 1;
    return VIBE_KEYS.map(k => [k, Math.max(0, v[k] || 0) / total])
      .filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]);
  }

  function outfitScore(outfit, itemsById) {
    const its = outfitItems(outfit, itemsById);
    if (!its.length) return { score: 0, parts: { base: 0, flow: 0, colour: 0 } };
    const has = c => its.some(i => i.category === c);
    let base = 0;
    if (has("dress") || (has("top") && has("bottom"))) base += 25;
    else if (has("top") || has("bottom")) base += 8;
    if (has("shoes")) base += 10;
    base += Math.min(2, ["outerwear", "accessory", "headwear"].filter(has).length) * 5;

    const sh = vibeShares(outfitVibes(outfit, itemsById));
    const top = sh.length ? sh[0][1] : 0;
    const flow = Math.round(35 * Math.max(0, Math.min(1, (top - .18) / .32)));

    const fams = new Set();
    its.forEach(i => {
      const { h, s, l } = hsl(i.color);
      if (s > .25 && l > .15 && l < .9) fams.add(Math.floor(((h + 15) % 360) / 30));
    });
    let colour = fams.size <= 2 ? 20 : fams.size === 3 ? 13 : 6;
    if (its.filter(i => i.pattern && i.pattern !== "solid").length > 1) colour -= 6;
    colour = Math.max(0, colour);
    return { score: Math.min(100, base + flow + colour), parts: { base, flow, colour } };
  }

  function grade(score) {
    if (score >= 90) return { label: "ICONIC", emoji: "👑" };
    if (score >= 75) return { label: "Slay", emoji: "💅" };
    if (score >= 55) return { label: "Serving", emoji: "✨" };
    if (score >= 35) return { label: "Cute", emoji: "🌸" };
    if (score > 0) return { label: "Getting there", emoji: "🧦" };
    return { label: "Undressed", emoji: "🫣" };
  }

  /* how much someone with these tastes likes an outfit: roughly -1..+1 */
  function tasteMatch(likes, outfit, itemsById) {
    const sh = vibeShares(outfitVibes(outfit, itemsById));
    let m = 0;
    sh.forEach(([k, s]) => { m += s * (likes[k] || 0); });
    return m;
  }

  window.Style = { VIBES, VIBE_KEYS, itemVibes, outfitVibes, vibeShares, outfitScore, grade, tasteMatch, hsl };
})();
