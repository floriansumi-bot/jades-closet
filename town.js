/* town.js — Petalbrook: the town, the mayor, your house, shops and daily tasks.
 * Pure data. app.js runs it. Prices are in 🌸 petals. */
(function () {
  /* ---------------- the mayor (your guide) ---------------- */
  const MAYOR = {
    model: { id: "mayor", name: "Mayor Odile", skin: "#e0ac80", bodyType: "fem", hairStyle: "bun", hairColor: "#d9d4dc",
      eyes: "#5b3a29", facialHair: "none", makeup: { lip: "#c96a7a", blush: "#ef9a9a", lashes: true } },
    items: {
      mz1: { id: "mz1", category: "top", subtype: "blouse", color: "#fff3e0", pattern: "solid", name: "blouse" },
      mz2: { id: "mz2", category: "outerwear", subtype: "cardigan", color: "#8fbf9f", pattern: "solid", name: "cardigan" },
      mz3: { id: "mz3", category: "bottom", subtype: "skirt", color: "#c0566a", pattern: "plaid", name: "skirt" },
      mz4: { id: "mz4", category: "shoes", subtype: "flats", color: "#7a4a2b", pattern: "solid", name: "shoes" },
      mz5: { id: "mz5", category: "accessory", subtype: "glasses", color: "#b07d56", pattern: "solid", name: "glasses" },
    },
    look: { top: "mz1", outerwear: "mz2", bottom: "mz3", shoes: "mz4", accessory: "mz5" },
    color: "#4fb38a",
  };

  /* intro beats. Special beats: {fn:"name"} asks your name, {fn:"look"} opens the look editor */
  const INTRO = [
    { m: "neutral", s: "*The little train hisses to a stop. A wooden sign reads: PETALBROOK — population 6 (soon 7!)*" },
    { m: "surprised", s: "Oh! Oh! You must be our new neighbour! Welcome, welcome to Petalbrook!" },
    { m: "happy", s: "I'm Odile, the mayor. Also the postwoman. Also the gardener. It's a small town." },
    { m: "happy", s: "Now — what should we call you?" },
    { fn: "name" },
    { m: "love", s: "{me}! What a lovely name. It suits you." },
    { m: "neutral", s: "Before you meet everyone, let's make sure you look exactly like YOU." },
    { fn: "look" },
    { m: "happy", s: "Perfect. Now, your new home is just past the plaza. It's, um… a tent. For now. 🏕️" },
    { m: "neutral", s: "What do you think?", c: [
      { t: "A tent? I love camping!", tone: "sweet", r: "That's the spirit! You'll fit right in.", rm: "love" },
      { t: "…A tent?", tone: "funny", r: "A very NICE tent! With a door! Well, a flap.", rm: "laugh" },
      { t: "Tents are cozy. I'll make it cute.", tone: "chill", r: "I have no doubt. Your suitcase looks very stylish.", rm: "happy" }] },
    { m: "happy", s: "Make friends, help around town, and our builders will turn it into a real house. Everything here runs on 🌸 petals — the town's little thank-you tokens." },
    { m: "love", s: "Here's 150 🌸 to get you started. And your suitcase of clothes, of course!" },
    { m: "happy", s: "Everyone hangs out at Café Lumière and the plaza. Go say hi — and dress cute. People notice here!" },
  ];

  /* ---------------- map ---------------- */
  // x/y are % of the map. door = where you walk to.
  const PLACES = {
    hall:     { label: "Town Hall",       emoji: "🏛️", x: 50, y: 15, kind: "building", color: "#8fd3b5", roof: "#3f9f7c" },
    boutique: { label: "Petal & Thread",  emoji: "👗", x: 17, y: 25, kind: "building", color: "#ffc6dd", roof: "#ff5fa2" },
    cafe:     { label: "Café Lumière",    emoji: "☕", x: 83, y: 25, kind: "building", color: "#ffe2b8", roof: "#c98a5a" },
    plaza:    { label: "Plaza",           emoji: "⛲", x: 50, y: 47, kind: "spot" },
    home:     { label: "Home",            emoji: "🏠", x: 17, y: 62, kind: "home" },
    nest:     { label: "Nest Furniture",  emoji: "🛋️", x: 22, y: 86, kind: "building", color: "#cfe3ff", roof: "#6c8cff" },
    park:     { label: "Willow Park",     emoji: "🌳", x: 78, y: 72, kind: "spot" },
    station:  { label: "Station",         emoji: "🚉", x: 54, y: 93, kind: "spot" },
  };
  // where people stand when hanging out at an open-air spot
  const SPOTS = {
    plaza: [[39, 50], [61, 50], [44, 58], [57, 59]],
    park:  [[70, 75], [86, 76], [78, 83], [66, 82]],
  };

  /* ---------------- your house ---------------- */
  const HOUSE = [
    { name: "Tent",        emoji: "🏕️", cols: 4, rows: 2, wall: 2, cost: 0 },
    { name: "Cabin",       emoji: "🛖", cols: 5, rows: 3, wall: 3, cost: 300 },
    { name: "Cottage",     emoji: "🏡", cols: 6, rows: 3, wall: 4, cost: 800 },
    { name: "Dream house", emoji: "🏰", cols: 7, rows: 4, wall: 5, cost: 1800 },
  ];

  /* furniture: w = wall item */
  const FURNI = {
    bed:      { e: "🛏️", name: "Cozy bed", price: 60 },
    sofa:     { e: "🛋️", name: "Velvet sofa", price: 90 },
    chair:    { e: "🪑", name: "Wooden chair", price: 25 },
    monstera: { e: "🪴", name: "Monstera", price: 30 },
    cactus:   { e: "🌵", name: "Tiny cactus", price: 15 },
    tulips:   { e: "🌷", name: "Tulip pot", price: 18 },
    bouquet:  { e: "💐", name: "Bouquet", price: 22 },
    tv:       { e: "📺", name: "Retro TV", price: 95 },
    guitar:   { e: "🎸", name: "Guitar", price: 70 },
    piano:    { e: "🎹", name: "Keyboard", price: 120 },
    teddy:    { e: "🧸", name: "Teddy bear", price: 20 },
    candles:  { e: "🕯️", name: "Candles", price: 12 },
    books:    { e: "📚", name: "Book stack", price: 18 },
    lamp:     { e: "🏮", name: "Paper lantern", price: 28 },
    cake:     { e: "🎂", name: "Cake stand", price: 24 },
    tub:      { e: "🛁", name: "Clawfoot tub", price: 150 },
    disco:    { e: "🪩", name: "Disco ball", price: 110 },
    tree:     { e: "🎄", name: "Little tree", price: 50 },
    computer: { e: "🖥️", name: "Desk computer", price: 100 },
    basket:   { e: "🧺", name: "Laundry basket", price: 15 },
    globe:    { e: "🌍", name: "Globe", price: 35 },
    gift:     { e: "🎁", name: "Gift box", price: 20 },
    painting: { e: "🖼️", name: "Framed painting", price: 35, w: true },
    mirror:   { e: "🪞", name: "Wall mirror", price: 40, w: true },
    clock:    { e: "🕰️", name: "Clock", price: 45, w: true },
    window:   { e: "🪟", name: "Window", price: 55, w: true },
    star:     { e: "🌟", name: "Star light", price: 30, w: true },
    armchair: { e: "💺", name: "Armchair", price: 70 },
    table:    { e: "🍽️", name: "Dining table", price: 110 },
    coffee:   { e: "☕", name: "Coffee table", price: 55 },
    desk:     { e: "🖊️", name: "Study desk", price: 95 },
    bookshelf:{ e: "📚", name: "Bookshelf", price: 85 },
    dresser:  { e: "🪞", name: "Vanity dresser", price: 90 },
    nightstand:{ e: "🛏️", name: "Nightstand", price: 40 },
    lampfloor:{ e: "💡", name: "Floor lamp", price: 45 },
    fridge:   { e: "🧊", name: "Retro fridge", price: 120 },
    stove:    { e: "🍳", name: "Cute stove", price: 100 },
    counter:  { e: "🥣", name: "Kitchen counter", price: 130 },
    aquarium: { e: "🐠", name: "Aquarium", price: 140 },
    record:   { e: "🎶", name: "Record player", price: 85 },
    beanbag:  { e: "🟡", name: "Bean bag", price: 35 },
    catbed:   { e: "🐈", name: "Cat in a bed", price: 75 },
    easel:    { e: "🎨", name: "Easel", price: 60 },
    rug:      { e: "🟣", name: "Round rug", price: 30 },
    shelf:    { e: "🪴", name: "Wall shelf", price: 40, w: true },
    neon:     { e: "💗", name: "Neon heart", price: 70, w: true },
    poster:   { e: "🖼️", name: "Gig poster", price: 25, w: true },
    fairy:    { e: "✨", name: "Fairy lights", price: 35, w: true },
    plush_toffu:     { e: "🧸", svg: "toffu", name: "Toffu plush", price: 45 },
    plush_pebble:    { e: "🧸", svg: "pebble", name: "Pebble plush", price: 45 },
    plush_chamomile: { e: "🧸", svg: "chamomile", name: "Chamomile plush", price: 45 },
    plush_lumi:      { e: "🧸", svg: "lumi", name: "Lumi plush", price: 45 },
    // gifts from friends — can't be bought
    g_m1: { e: "🎨", name: "Mara's portrait of you", price: 0, gift: true, w: true },
    g_m2: { e: "🧵", name: "Yuki's sewing kit", price: 0, gift: true },
    g_m3: { e: "📻", name: "Aïsha's boombox", price: 0, gift: true },
    g_m4: { e: "🏅", name: "Lena's medal", price: 0, gift: true, w: true },
    g_m5: { e: "☕", name: "Théo's espresso machine", price: 0, gift: true },
  };
  const NEST_STOCK = ["bed", "sofa", "armchair", "table", "coffee", "desk", "bookshelf", "dresser", "nightstand", "lampfloor", "fridge", "stove", "counter",
    "aquarium", "record", "beanbag", "catbed", "easel", "rug", "shelf", "neon", "poster", "fairy", "plush_toffu", "plush_pebble", "plush_chamomile", "plush_lumi", "sofa", "chair", "monstera", "cactus", "tulips", "bouquet", "tv", "guitar", "piano", "teddy", "candles",
    "books", "lamp", "cake", "tub", "disco", "tree", "computer", "basket", "globe", "painting", "mirror", "clock", "window", "star"];

  const WALLS = {
    cream:   { name: "Cream",          price: 0,   css: "linear-gradient(#fff8ef,#fbeedd)" },
    stripes: { name: "Candy stripes",  price: 40,  css: "repeating-linear-gradient(90deg,#ffe3ef 0 18px,#fff4f9 18px 36px)" },
    gingham: { name: "Mint gingham",   price: 40,  css: "repeating-linear-gradient(0deg,rgba(79,209,181,.18) 0 12px,transparent 12px 24px),repeating-linear-gradient(90deg,rgba(79,209,181,.18) 0 12px,#f2fffb 12px 24px)" },
    stars:   { name: "Lilac stars",    price: 60,  css: "radial-gradient(circle at 20% 30%,#fff 0 2px,transparent 3px) 0 0/34px 34px,radial-gradient(circle at 70% 70%,#fff 0 1.5px,transparent 2.5px) 0 0/34px 34px,linear-gradient(#cdbdff,#b9a3ff)" },
    hearts:  { name: "Peach hearts",   price: 60,  css: "radial-gradient(circle at 50% 50%,#ffb38a 0 3px,transparent 4px) 0 0/28px 28px,linear-gradient(#fff0e6,#ffe1cf)" },
    night:   { name: "Night sky",      price: 120, css: "radial-gradient(circle at 30% 40%,#fff 0 1.5px,transparent 2px) 0 0/40px 40px,radial-gradient(circle at 80% 20%,#ffe9a8 0 2px,transparent 3px) 0 0/56px 56px,linear-gradient(#2b2350,#4a3a7a)" },
  };
  const FLOORS = {
    wood:    { name: "Honey wood",     price: 0,   css: "repeating-linear-gradient(90deg,#e7c49a 0 46px,#dcb487 46px 48px),#e7c49a" },
    checker: { name: "Pink checker",   price: 40,  css: "conic-gradient(#ffd3e6 25%,#fff 0 50%,#ffd3e6 0 75%,#fff 0) 0 0/44px 44px" },
    grass:   { name: "Grassy rug",     price: 50,  css: "radial-gradient(circle,#9fe0a0 0 2px,transparent 3px) 0 0/14px 14px,#7fcf8a" },
    marble:  { name: "Marble",         price: 90,  css: "linear-gradient(115deg,transparent 40%,rgba(160,150,170,.25) 42%,transparent 46%) 0 0/120px 90px,#f4f1f6" },
    cloud:   { name: "Cloud carpet",   price: 80,  css: "radial-gradient(circle at 30% 40%,#fff 0 14px,transparent 15px) 0 0/48px 40px,#cfe8ff" },
  };

  /* ---------------- boutique clothes ---------------- */
  const BOUTIQUE = [
    ["Lavender hoodie", "top", "sweater", "#b39ddb", "solid", "fall"], ["Cherry blouse", "top", "blouse", "#ffcdd2", "dots", "spring"],
    ["Sunny tee", "top", "tshirt", "#ffe066", "solid", "summer"], ["Striped tank", "top", "tank", "#ffffff", "stripes", "summer"],
    ["Satin cami", "top", "cami", "#f8bbd0", "solid", "all"], ["Forest knit", "top", "sweater", "#5f8f6b", "solid", "winter"],
    ["Cargo pants", "bottom", "pants", "#8d8d6b", "solid", "all"], ["Tennis skirt", "bottom", "skirt", "#ffffff", "solid", "summer"],
    ["Gingham skirt", "bottom", "skirt", "#81c784", "plaid", "spring"], ["Black flares", "bottom", "jeans", "#2b2b2b", "solid", "all"],
    ["Bike shorts", "bottom", "shorts", "#ff80ab", "solid", "summer"], ["Butter maxi", "dress", "maxi", "#fff176", "floral", "summer"],
    ["Velvet gown", "dress", "gown", "#6a1b9a", "solid", "winter"], ["Mint slip dress", "dress", "dress", "#a7e8d0", "solid", "spring"],
    ["Puffer jacket", "outerwear", "jacket", "#ff8a65", "solid", "winter"], ["Cream cardigan", "outerwear", "cardigan", "#fff3e0", "solid", "all"],
    ["Pink trench", "outerwear", "coat", "#f48fb1", "solid", "spring"], ["Platform boots", "shoes", "boots", "#ffffff", "solid", "all"],
    ["Glitter heels", "shoes", "heels", "#e1bee7", "solid", "all"], ["Jelly sandals", "shoes", "sandals", "#80deea", "solid", "summer"],
    ["Strawberry beanie", "headwear", "beanie", "#ef5350", "dots", "winter"], ["Daisy headband", "headwear", "headband", "#fff59d", "floral", "spring"],
    ["Straw sun hat", "headwear", "hat", "#f3d9a4", "solid", "summer"], ["Pearl necklace", "accessory", "necklace", "#fdfbf5", "solid", "all"],
    ["Heart sunnies", "accessory", "glasses", "#ff4f8b", "solid", "summer"], ["Mini bag", "accessory", "bag", "#9575cd", "solid", "all"],
    ["Mint sailor top", "top", "sailor", "#a7e8d0", "solid", "summer"], ["Black pleated mini", "bottom", "pleated", "#222222", "solid", "all"],
    ["Cloud hoodie", "top", "hoodie", "#cfe8ff", "solid", "winter"], ["Indigo wrap top", "top", "wrap", "#3f4f8f", "stripes", "fall"],
    ["Lavender frill dress", "dress", "frilly", "#d7c4ff", "solid", "spring"], ["Checked pinafore", "dress", "pinafore", "#c0566a", "plaid", "fall"],
    ["Navy kimono jacket", "outerwear", "kimono", "#2f3f6f", "dots", "all"], ["White platforms", "shoes", "platforms", "#fdfbf7", "solid", "all"],
    ["Cream wide trousers", "bottom", "wide", "#fff3e0", "solid", "summer"], ["Black beret", "headwear", "beret", "#222222", "solid", "all"],
    ["Star clips", "headwear", "clips", "#ffd34f", "solid", "all"], ["Lilac knee socks", "accessory", "socks", "#d7c4ff", "solid", "all"],
    ["Lace ruffle blouse", "top", "ruffle", "#ffffff", "solid", "all"], ["Brown loafers", "shoes", "loafers", "#7a4a2b", "solid", "fall"],
  ];
  const clothPrice = (cat) => ({ top: 45, bottom: 50, dress: 80, outerwear: 70, shoes: 55, headwear: 35, accessory: 30 }[cat] || 40);

  /* ---------------- daily tasks ---------------- */
  // check(ctx) → true when done. ctx is built by app.js
  const TASKS = [
    { id: "vibe",   text: v => `Wear something ${v.label} ${v.emoji}`, reward: 25, check: c => c.topVibe === c.dayVibe },
    { id: "talk2",  text: () => "Chat with 2 neighbours 💬",            reward: 20, check: c => c.talked >= 2 },
    { id: "treat",  text: () => "Treat someone to a drink 🎁",           reward: 15, check: c => c.treated >= 1 },
    { id: "comp",   text: () => "Compliment a neighbour 💖",             reward: 15, check: c => c.complimented >= 1 },
    { id: "slay",   text: () => "Leave home with a style score of 70+ 💅", reward: 25, check: c => c.outScore >= 70 },
    { id: "park",   text: () => "Take a walk in Willow Park 🌳",          reward: 10, check: c => c.visited.includes("park") },
    { id: "decor",  text: () => "Place a piece of furniture 🛋️",          reward: 15, check: c => c.placedToday >= 1 },
    { id: "look",   text: () => "Save a new look 💾",                    reward: 15, check: c => c.lookSaved },
    { id: "change", text: () => "Change outfits and go out again 👗",     reward: 20, check: c => c.outfitsShown >= 2 },
    { id: "pat",    text: () => "Say hi to a little townsfolk 🌱",         reward: 10, check: c => c.patted >= 1 },
    { id: "favour", text: () => "Do a favour for a neighbour 💭",          reward: 25, check: c => c.favours >= 1 },
  ];
  /* one-time welcome tasks */
  const STARTER = [
    { id: "s_meet",  text: "Meet 3 neighbours",               reward: 40, check: c => c.met >= 3 },
    { id: "s_furni", text: "Buy your first furniture at Nest", reward: 30, check: c => c.furniOwned >= 1 },
    { id: "s_story", text: "Hear someone's story",             reward: 50, check: c => c.chapters >= 1 },
    { id: "s_house", text: "Upgrade your tent into a cabin",   reward: 100, check: c => c.houseLevel >= 1 },
  ];

  const MAYOR_LINES = [
    "Lovely day in Petalbrook, isn't it?", "I heard the café has a new cake. Don't tell my doctor.",
    "The builders are ready whenever you are! Just bring petals.", "Everyone's talking about your outfits, you know.",
    "Did you water anything today? Neither did I.", "Petalbrook gets prettier every day you're here.",
  ];

  window.Town = { MAYOR, INTRO, PLACES, SPOTS, HOUSE, FURNI, NEST_STOCK, WALLS, FLOORS, BOUTIQUE, clothPrice, TASKS, STARTER, MAYOR_LINES };
})();
