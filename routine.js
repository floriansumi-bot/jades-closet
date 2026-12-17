/* routine.js — daily routines (where villagers are by time of day), off days,
 * deeper conversation topics, and the playground kids. Original content. */
(function () {
  const T = (en, fr) => (window.I18N && I18N.lang === "fr" ? fr : en);
  const P2 = a => T(a[0], a[1]);

  // spot by phase: morning / day / dusk / night.  "at:x" = standing outside venue x, "home" = indoors
  const R = {
    m1: ["park", "cafe", "plaza", "home"], m2: ["at:boutique", "at:boutique", "cafe", "home"], m3: ["home", "plaza", "at:bowling", "at:bowling"],
    m4: ["park", "lake", "east", "home"], m5: ["cafe", "cafe", "cafe", "home"], m6: ["plaza", "at:bistro", "at:bistro", "at:bistro"],
    m7: ["at:library", "at:library", "cafe", "home"], m8: ["home", "plaza", "east", "stroll"], m9: ["plaza", "at:bistro", "park", "home"],
    m10: ["at:petshop", "at:petshop", "park", "home"], m11: ["cafe", "at:cinema", "at:cinema", "at:cinema"], m12: ["lake", "lake", "cafe", "lake"],
    m13: ["plaza", "park", "east", "home"], m14: ["cafe", "at:boutique", "plaza", "at:bistro"], m15: ["stroll", "stroll", "cafe", "home"],
  };
  const ALT = ["stroll", "plaza", "park", "east", "lake", "cafe"];
  const PH = ["morning", "day", "dusk", "night"];
  const hasHouse = id => TownMap.HOUSES.some(h => h.owner === id);
  function apply() {
    const ph = PH.indexOf(timeOfDay()), b = baristaId();
    state.present.forEach(id => {
      let sp = (R[id] || ["stroll", "plaza", "cafe", "home"])[ph];
      // some variety: one day in three they break the habit
      if (sp !== "home" && (id.charCodeAt(1) * 7 + id.length * 3 + state.day * 5 + ph) % 3 === 0) sp = ALT[(state.day + id.charCodeAt(id.length - 1) + ph) % ALT.length];
      if (id === b && ph < 3) sp = "cafe";
      state.spots[id] = sp;
    });
    const cafe = state.present.filter(id => state.spots[id] === "cafe" && id !== b);
    cafe.slice(4).forEach(id => { state.spots[id] = "plaza"; });
    if (state.daily.follower) state.spots[state.daily.follower] = state.spots[state.daily.follower] === "home" ? "stroll" : state.spots[state.daily.follower];
  }
  function newDay() {
    const moods = {};
    state.present.forEach(id => { if (rng() < .14) moods[id] = "off"; });
    state.daily.moods = moods;
    apply();
  }
  const off = id => !!(state.daily.moods && state.daily.moods[id] === "off");
  function where(id) {
    const sp = state.spots[id] || "";
    if (sp.startsWith("at:")) { const k = sp.slice(3); const n = { boutique: "Petal & Thread", bistro: "Le Petit Bistro", library: T("the library", "la bibliothèque"), petshop: "Paws & Whiskers", cinema: T("the Moonbeam", "le Moonbeam"), bowling: "Starlight Lanes" }[k] || k; return T(`outside ${n}`, `devant ${n}`); }
    return { cafe: T("at the café", "au café"), plaza: T("at the plaza", "sur la place"), park: T("in the park", "au parc"), stroll: T("out walking", "en balade"), lake: T("by Lake Lumi", "au bord du lac Lumi"), east: T("around Lumi Lane", "du côté de Lumi Lane"), home: T("at home", "à la maison") }[sp] || "";
  }
  function posFor(id, i) {
    const sp = state.spots[id];
    if (!sp || sp === "cafe" || sp === "home") return null;
    if (sp.startsWith("at:")) { const d = TownMap.PLACES[sp.slice(3)]; if (!d) return null; return { x: d.door.x + 70 + (i % 2) * 40, y: 456, r: 26, speed: 30 }; }
    if (sp === "stroll") return { stroll: true };
    const S = TownMap.SPOTS[sp]; if (!S) return { stroll: true };
    const [x, y] = S[i % S.length]; return { x, y, r: 80, speed: 44 };
  }

  /* ---------- off days ---------- */
  const OFF_HELLO = [["…Hey. Sorry. Not really myself today.", "…Salut. Désolé·e. Pas trop dans mon assiette aujourd'hui."], ["Oh. Hi. It's been a day.", "Oh. Salut. Quelle journée."], ["*stares into the middle distance* …Hm? Oh. You.", "*regarde dans le vide* …Hm ? Ah. Toi."]];
  const OFF_WHY = [
    ["I slept maybe two hours. Everything is too loud.", "J'ai dormi deux heures. Tout est trop bruyant."],
    ["I had an argument with someone I care about. I keep replaying it.", "Je me suis disputé·e avec quelqu'un que j'aime. Je me repasse la scène en boucle."],
    ["A thing I worked on for weeks fell apart this morning.", "Un truc sur lequel je bossais depuis des semaines s'est effondré ce matin."],
    ["Honestly? No reason. Some days are just grey.", "Franchement ? Aucune raison. Certains jours sont juste gris."]];
  function offBeat() {
    return { m: "sad", s: P2(OFF_WHY[Math.floor(rng() * OFF_WHY.length)]), c: [
      { t: T("That sounds heavy. I'm listening.", "Ça a l'air lourd. Je t'écoute."), tone: "deep", d: 6, r: T("…Thanks. Nobody else asked today.", "…Merci. Personne d'autre n'a demandé aujourd'hui."), rm: "shy" },
      { t: T("Want company, or want space?", "Tu veux de la compagnie, ou de l'espace ?"), tone: "chill", d: 5, r: T("Company. Quiet company. This is good.", "De la compagnie. Calme. C'est bien, là."), rm: "happy" },
      { t: T("Cheer up! It could be worse!", "Allez, souris ! Ça pourrait être pire !"), tone: "funny", d: -4, r: T("…Right. Thanks for that.", "…Ouais. Merci pour ça."), rm: "meh" },
      { t: T("You should just get over it.", "Tu devrais passer à autre chose."), tone: "bold", d: -7, r: T("Wow. Okay. Noted.", "Waouh. D'accord. C'est noté."), rm: "sad" }] };
  }

  /* ---------- real topics instead of small talk ---------- */
  const TOPICS = [
    { q: ["The mayor wants to pave part of Willow Park for parking. I can't decide what I think.", "La maire veut bétonner une partie du parc pour un parking. Je ne sais pas quoi en penser."], c: [
      [["Keep the park. Towns need places with no purpose.", "Garde le parc. Une ville a besoin de lieux sans but."], "deep"], [["Compromise: bike racks, not cars", "Compromis : des racks à vélos, pas des voitures"], "chill"], [["Chain yourself to a tree. I'll bring snacks.", "Enchaîne-toi à un arbre. J'apporte les snacks."], "bold"]] },
    { q: ["Do you think people can really change? Or do we just get better at hiding?", "Tu crois qu'on peut vraiment changer ? Ou on apprend juste à mieux cacher ?"], c: [
      [["They change — slowly, and only if someone believes in them", "On change — lentement, et seulement si quelqu'un y croit"], "deep"], [["I changed my hairdresser once. Traumatic.", "J'ai changé de coiffeur une fois. Traumatisant."], "funny"], [["Does it matter, if they act better?", "Est-ce que ça compte, si on agit mieux ?"], "chill"]] },
    { q: ["I got offered a job in the city. Triple the pay. I haven't told anyone.", "On m'a proposé un poste en ville. Trois fois le salaire. Je ne l'ai dit à personne."], c: [
      [["What would you miss most here?", "Qu'est-ce qui te manquerait le plus ici ?"], "deep"], [["Take it. You can always come back.", "Prends-le. Tu pourras toujours revenir."], "bold"], [["Selfishly? I'd hate for you to go.", "Égoïstement ? Je détesterais que tu partes."], "sweet"]] },
    { q: ["Someone left an anonymous note on my door. It just said 'thank you'. It's been bothering me all week.", "Quelqu'un a laissé un mot anonyme sur ma porte. Juste « merci ». Ça me travaille depuis une semaine."], c: [
      [["Maybe you helped someone without noticing", "Tu as peut-être aidé quelqu'un sans t'en rendre compte"], "sweet"], [["Let's investigate. I'll question Benji.", "Enquêtons. J'interroge Benji."], "bold"], [["Or it's a very polite burglar", "Ou c'est un cambrioleur très poli"], "funny"]] },
    { q: ["What's something you believed for years that turned out to be wrong?", "Un truc que tu as cru pendant des années et qui s'est révélé faux ?"], c: [
      [["That being busy meant being important", "Qu'être occupé·e voulait dire être important·e"], "deep"], [["That I didn't like olives", "Que je n'aimais pas les olives"], "funny"], [["That I had to have it all figured out", "Qu'il fallait que j'aie tout compris"], "chill"]] },
    { q: ["Old Hugo says the lake light is real. Gaspard says it's swamp gas. Who's right?", "Le vieux Hugo dit que la lumière du lac est réelle. Gaspard dit que c'est du gaz des marais. Qui a raison ?"], c: [
      [["Hugo. Some things should stay a little magic.", "Hugo. Certaines choses doivent rester un peu magiques."], "deep"], [["Let's row out at midnight and find out", "Ramons jusque-là à minuit pour vérifier"], "bold"], [["Gaspard says everything is swamp gas", "Gaspard dit ça de tout"], "funny"]] },
    { q: ["I lent someone money and they haven't mentioned it since. Do I ask?", "J'ai prêté de l'argent à quelqu'un qui n'en a plus reparlé. Je demande ?"], c: [
      [["Ask kindly. Resentment costs more.", "Demande gentiment. La rancune coûte plus cher."], "deep"], [["Let it go, if you can afford to", "Laisse tomber, si tu peux te le permettre"], "chill"], [["Invoice them. With interest. 😏", "Envoie une facture. Avec intérêts. 😏"], "sassy"]] },
    { q: ["If the whole village had to vote on one rule, what would yours be?", "Si tout le village devait voter une seule règle, ce serait quoi la tienne ?"], c: [
      [["One shared dinner a month, everyone invited", "Un dîner commun par mois, tout le monde invité"], "sweet"], [["No leaf blowers before noon", "Pas de souffleur à feuilles avant midi"], "funny"], [["Say the kind thing out loud, not just in your head", "Dire les choses gentilles à voix haute, pas juste dans sa tête"], "deep"]] },
    { q: ["I've started something new and I'm terrible at it. Embarrassingly terrible.", "J'ai commencé un truc nouveau et je suis nul·le. Mais vraiment nul·le."], c: [
      [["Being bad at something is the first step", "Être nul·le, c'est la première étape"], "sweet"], [["Show me. I promise to laugh only a little.", "Montre. Je promets de ne rire qu'un peu."], "funny"], [["What made you start?", "Qu'est-ce qui t'a donné envie ?"], "deep"]] },
    { q: ["Be honest. What did you think of me when we first met?", "Sois honnête. Tu as pensé quoi de moi la première fois ?"], c: [
      [["That you'd be hard to get to know. I was wrong.", "Que tu serais difficile à connaître. J'avais tort."], "deep"], [["That you had great taste. I was right.", "Que tu avais très bon goût. J'avais raison."], "sweet"], [["Honestly? A little intimidating.", "Franchement ? Un peu intimidant·e."], "bold"]] },
  ];
  function topicBeat(n) {
    const t = TOPICS[Math.floor(rng() * TOPICS.length)];
    return { m: "neutral", s: P2(t.q), c: t.c.map(([txt, tone]) => ({ t: P2(txt), tone })) };
  }
  // phase-flavoured openers
  const OPEN = {
    morning: [["Morning. I'm only half a person before coffee.", "Bonjour. Avant le café, je ne suis qu'une moitié de personne."], ["You're up early. Or late?", "Tu es matinal·e. Ou couche-tard ?"]],
    day: [["Good timing — I needed a break from my own head.", "Tu tombes bien — j'avais besoin d'une pause de ma propre tête."], ["Walk with me a second?", "Tu marches une seconde avec moi ?"]],
    dusk: [["This light makes everything look like a memory.", "Cette lumière donne à tout un air de souvenir."], ["Long day. Glad it's you.", "Longue journée. Content·e que ce soit toi."]],
    night: [["Can't sleep either?", "Toi non plus, tu ne dors pas ?"], ["The village is different at night. Quieter. Truer.", "Le village est différent la nuit. Plus calme. Plus vrai."]],
  };
  const opener = () => P2(OPEN[timeOfDay()][Math.floor(rng() * 2)]);
  const offHello = () => P2(OFF_HELLO[Math.floor(rng() * OFF_HELLO.length)]);

  /* ---------- playground kids ---------- */
  const KIDS = [["Mimi", "#ff8fbf", "#5b3a29", "#ffe0c4"], ["Tao", "#6c8cff", "#222", "#e0ac80"], ["Zoé", "#ffd34f", "#b5523b", "#f3c9a0"], ["Léo", "#6fbf73", "#3b2f2a", "#a06a44"]];
  const kidSVG = ([, c, hair, skin], i) => `<svg viewBox="0 0 50 70" width="40" aria-hidden="true"><ellipse cx="25" cy="66" rx="13" ry="3.5" fill="rgba(0,0,0,.18)"/>
    <rect x="17" y="50" width="6" height="14" rx="3" fill="${skin}" stroke="#3f2a3a" stroke-width="1.6"/><rect x="27" y="50" width="6" height="14" rx="3" fill="${skin}" stroke="#3f2a3a" stroke-width="1.6"/>
    <path d="M13,34 Q25,28 37,34 L39,54 L11,54 Z" fill="${c}" stroke="#3f2a3a" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="25" cy="20" r="14" fill="${skin}" stroke="#3f2a3a" stroke-width="2"/>
    <path d="M11,20 Q10,4 25,5 Q40,4 39,20 Q34,10 25,11 Q16,10 11,20 Z" fill="${hair}" stroke="#3f2a3a" stroke-width="1.6"/>
    ${i % 2 ? `<circle cx="9" cy="14" r="5" fill="${hair}" stroke="#3f2a3a" stroke-width="1.6"/><circle cx="41" cy="14" r="5" fill="${hair}" stroke="#3f2a3a" stroke-width="1.6"/>` : ""}
    <circle cx="20" cy="21" r="2" fill="#3f2a3a"/><circle cx="30" cy="21" r="2" fill="#3f2a3a"/><path d="M21,27 q4,4 8,0" stroke="#3f2a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <circle cx="16" cy="25" r="2.4" fill="#ff9fb5" opacity=".7"/><circle cx="34" cy="25" r="2.4" fill="#ff9fb5" opacity=".7"/></svg>`;
  const KID_LINES = [["Tag! You're it!", "Chat ! C'est toi le chat !"], ["Watch me go down the slide!", "Regarde-moi sur le toboggan !"], ["Are you a grown-up? You don't look boring.", "T'es une adulte ? T'as pas l'air ennuyeuse."], ["I found a worm. His name is Kevin.", "J'ai trouvé un ver. Il s'appelle Kevin."], ["Push me on the swing! Higher!", "Pousse-moi sur la balançoire ! Plus haut !"]];
  function actors() {
    if (["night"].includes(timeOfDay()) || state.weather === "rain") return [];
    const pg = TownMap.PLAYGROUND; if (!pg) return [];
    return KIDS.map((k, i) => ({ id: "kid" + i, kind: "kid", cls: "kid-a", x: pg.x + (i - 1.5) * 60, y: pg.y + 60 + (i % 2) * 40, color: k[1], name: k[0], html: kidSVG(k, i),
      wander: { x: pg.x, y: pg.y + 60, r: 130 }, speed: 95 + i * 10, prompt: `👋 ${k[0]}`,
      onTap: () => { if (fx.ow) fx.ow.bubble("kid" + i, P2(KID_LINES[Math.floor(rng() * KID_LINES.length)]), 2400); if (window.Sfx) Sfx.play("squeak"); } }));
  }
  window.Routine = { apply, newDay, off, where, posFor, offBeat, topicBeat, opener, offHello, actors, hasHouse };
})();
