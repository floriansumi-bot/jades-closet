/* cinema.js — the Moonbeam Cinema. Six original one-minute shorts (comedy, horror, drama)
 * starring Petalbrook's villagers, played as little animated films: sets, camera moves,
 * weather & lighting effects, subtitles. Watch alone or invite a friend.
 * Lines: [who, en, fr, mood?]  who = villager id · "N" narration · "margot" (flashback). */
(function () {
  const T = (en, fr) => (window.I18N && I18N.lang === "fr" ? fr : en);
  const sfx = k => window.Sfx && Sfx.play(k);
  const S = (set, cast, lines, opt = {}) => ({ set, cast, lines, ...opt });

  const FILMS = [
    { id: "heist", genre: "comedy", e: "🥐", en: "The Great Croissant Heist", fr: "Le Grand Casse du Croissant", cast: ["m6", "m5", "m8", "m10"], shots: [
      S("kitchen", [["m6", "c", "happy"]], [["N", "Petalbrook. 6:02 a.m.", "Petalbrook. 6 h 02."], ["m6", "Forty croissants. Golden. Perfect. My masterpieces.", "Quarante croissants. Dorés. Parfaits. Mes chefs-d'œuvre."]]),
      S("kitchen", [["m6", "c", "surprised"]], [["N", "6:07 a.m.", "6 h 07."], ["m6", "…Thirty-NINE?!", "…Trente-NEUF ?!"]], { fx: ["flash"], cam: "shake" }),
      S("cafe", [["m5", "l", "neutral"], ["m6", "r", "meh"]], [["m6", "Théo. Someone is stealing my croissants.", "Théo. Quelqu'un vole mes croissants."], ["m5", "Have you tried counting slower?", "Tu as essayé de compter plus lentement ?", "laugh"], ["m6", "I have counted FOUR TIMES.", "J'ai compté QUATRE FOIS.", "meh"]]),
      S("plaza", [["m6", "l", "meh"], ["m8", "r", "happy"]], [["m6", "You. Skater. Where were you at 6:04?", "Toi. Le skateur. Où étais-tu à 6 h 04 ?"], ["m8", "Asleep? Like a normal person?", "Au lit ? Comme une personne normale ?", "meh"], ["m6", "Then explain the crumbs on your shoe.", "Alors explique les miettes sur ta chaussure."], ["m8", "That's… a pebble, man.", "C'est… un caillou, mec.", "laugh"]]),
      S("kitchen", [["m6", "l", "shy"], ["m5", "r", "shy"]], [["N", "That night: a stakeout.", "Cette nuit-là : planque."], ["m5", "Why are we whispering in your own kitchen?", "Pourquoi on chuchote dans ta propre cuisine ?"], ["m6", "Because the thief has EARS, Théo.", "Parce que le voleur a des OREILLES, Théo."]], { fx: ["dark"] }),
      S("kitchen", [["m6", "l", "surprised"], ["m5", "r", "surprised"]], [["N", "Crunch… crunch… crunch…", "Crunch… crunch… crunch…"], ["m6", "THERE! Behind the flour!", "LÀ ! Derrière la farine !"]], { fx: ["dark"], cam: "shake", props: [["🥐", 50, 82, 42, "wobble"]] }),
      S("kitchen", [["m10", "r", "surprised"]], [["N", "A tiny hamster, cheeks full of croissant, freezes in the torchlight.", "Un minuscule hamster, joues pleines de croissant, se fige dans la lumière."], ["m10", "BISCUIT! There you are!", "BISCUIT ! Te voilà !", "love"]], { cam: "zoom", props: [["🐹", 34, 80, 70, "bob"], ["🥐", 44, 84, 34, ""]] }),
      S("kitchen", [["m6", "l", "meh"], ["m10", "r", "shy"]], [["m10", "He escapes every morning… I never knew where he went.", "Il s'échappe tous les matins… je ne savais pas où il allait."], ["m6", "Thirty-one croissants this month. THIRTY-ONE.", "Trente et un croissants ce mois-ci. TRENTE ET UN.", "meh"]]),
      S("cafe", [["m5", "l", "laugh"], ["m6", "r", "happy"]], [["N", "One week later…", "Une semaine plus tard…"], ["m6", "Fine. He gets ONE. On Sundays.", "Bon. Il en a UN. Le dimanche."], ["m5", "You named a pastry after him, didn't you?", "Tu as donné son nom à une pâtisserie, hein ?", "laugh"], ["m6", "…'The Biscuit'. It's selling very well.", "…« Le Biscuit ». Il se vend très bien.", "laugh"]], { props: [["🐹", 50, 84, 46, "bob"]] }),
    ] },
    { id: "lantern", genre: "horror", e: "🏮", en: "The Lantern Below", fr: "La Lanterne d'en bas", cast: ["m7", "m11", "m12", "m15"], shots: [
      S("library", [["m7", "c", "neutral"]], [["N", "The library closes at nine. Noor always stays later.", "La bibliothèque ferme à neuf heures. Noor reste toujours plus tard."], ["m7", "Just one more shelf…", "Encore une étagère…"]], { fx: ["flicker"] }),
      S("library", [["m7", "c", "surprised"]], [["N", "A knock. From the floor below.", "Un coup. Venu de l'étage du dessous."], ["m7", "…We don't HAVE a floor below.", "…On n'A PAS d'étage en dessous.", "surprised"]], { fx: ["flicker"], cam: "shake", sound: "door" }),
      S("street", [["m11", "l", "meh"], ["m7", "r", "sad"]], [["m11", "You called me at midnight to say your FLOOR is knocking?", "Tu m'appelles à minuit pour me dire que ton SOL frappe ?"], ["m7", "Three knocks. Then a light under the boards.", "Trois coups. Puis une lumière sous les planches."]], { fx: ["rain", "lightning"] }),
      S("basement", [["m11", "l", "shy"], ["m7", "r", "shy"]], [["N", "Behind the atlas shelf: a trapdoor nobody remembers.", "Derrière les atlas : une trappe dont personne ne se souvient."], ["m11", "In every film I've ever shown, this is where they split up.", "Dans tous les films que j'ai projetés, c'est là qu'ils se séparent."], ["m7", "Let's NOT split up.", "Ne nous séparons PAS."]], { fx: ["fog", "flicker"] }),
      S("basement", [], [["N", "At the bottom of the stairs, a lantern burns. Nobody lit it.", "En bas de l'escalier, une lanterne brûle. Personne ne l'a allumée."], ["m11", "Noor… whose lantern is that?", "Noor… à qui est cette lanterne ?"]], { fx: ["dark"], cam: "zoom", props: [["🏮", 50, 60, 90, "glow"]] }),
      S("basement", [["m12", "c", "meh"]], [["m12", "Mine.", "À moi."], ["N", "They scream so loud the whole of Lumi Lane wakes up.", "Elles hurlent si fort que tout Lumi Lane se réveille."]], { fx: ["lightning", "dark"], cam: "shake", sound: "sad" }),
      S("basement", [["m7", "l", "surprised"], ["m12", "c", "happy"], ["m11", "r", "surprised"]], [["m12", "Sorry! Sorry. I keep my old fishing gear down here.", "Pardon ! Pardon. Je range mon vieux matériel de pêche ici."], ["m7", "You… have a KEY?", "Tu… as une CLÉ ?"], ["m12", "Margot gave it to me. Forty years ago.", "Margot me l'a donnée. Il y a quarante ans."]]),
      S("basement", [["m11", "l", "happy"], ["m12", "r", "meh"]], [["m11", "So the knocking was you.", "Donc les coups, c'était toi."], ["m12", "Knocking? I only got here five minutes ago.", "Des coups ? Je suis arrivé il y a cinq minutes."]]),
      S("basement", [["m7", "l", "surprised"], ["m12", "c", "surprised"], ["m11", "r", "surprised"]], [["N", "Knock. Knock. Knock.", "Toc. Toc. Toc."], ["N", "Above them, the trapdoor creaks open…", "Au-dessus d'eux, la trappe s'ouvre en grinçant…"]], { fx: ["flicker", "fog"], cam: "zoom", sound: "door" }),
      S("basement", [["m15", "c", "laugh"]], [["m15", "Parcel for… 'the basement'? Weirdest address of my career.", "Colis pour… « la cave » ? Adresse la plus bizarre de ma carrière."], ["N", "THE END… or is it?", "FIN… vraiment ?"]], { props: [["📦", 68, 76, 54, ""]], fx: ["flicker"] }),
    ] },
    { id: "letters", genre: "drama", e: "💌", en: "Letters to Nobody", fr: "Lettres à personne", cast: ["m15", "m9", "m1"], shots: [
      S("station", [["m15", "c", "sad"]], [["N", "Every postman keeps a box of letters that couldn't be delivered.", "Chaque facteur garde une boîte de lettres impossibles à livrer."], ["m15", "Mine has forty-two. This one is from 1987.", "La mienne en a quarante-deux. Celle-ci date de 1987."]], { props: [["✉️", 66, 70, 44, "bob"]] }),
      S("house", [["m15", "c", "shy"]], [["N", "No stamp. No address. Just: 'To the girl who sang at the festival.'", "Pas de timbre. Pas d'adresse. Juste : « À la fille qui chantait à la fête. »"], ["m15", "Someone wrote this… and never sent it.", "Quelqu'un a écrit ça… et ne l'a jamais envoyé."]], { fx: ["sepia"] }),
      S("cafe", [["m1", "l", "happy"], ["m15", "r", "neutral"]], [["m1", "The festival? There hasn't been one in eleven years.", "La fête ? Il n'y en a pas eu depuis onze ans."], ["m15", "Nonna Pia would remember. She remembers everything.", "Nonna Pia s'en souviendrait. Elle se souvient de tout."]]),
      S("kitchen", [["m9", "c", "surprised"]], [["m9", "Give me that.", "Donne-moi ça."], ["N", "Her hands tremble on the old envelope.", "Ses mains tremblent sur la vieille enveloppe."], ["m9", "This is my sister's handwriting.", "C'est l'écriture de ma sœur.", "sad"]]),
      S("kitchen", [["m9", "c", "sad"]], [["m9", "She sang at the first Moonlight Festival. A boy left the next morning.", "Elle a chanté à la première fête du Clair de lune. Un garçon est parti le lendemain."], ["m9", "She waited all summer for his letter. It never came.", "Elle a attendu sa lettre tout l'été. Elle n'est jamais venue."]], { fx: ["sepia"] }),
      S("lake", [["m9", "c", "sad"]], [["N", "She reads it alone, by the lake.", "Elle la lit seule, au bord du lac."], ["m9", "'I was too afraid to say it. So I'm writing it — and tomorrow I'll be braver.'", "« J'avais trop peur de le dire. Alors je l'écris — et demain je serai plus courageux. »"]], { fx: ["sepia", "petals"] }),
      S("house", [["m15", "l", "sad"], ["m9", "r", "sad"]], [["m15", "I'm sorry. I should have found it sooner.", "Je suis désolé. J'aurais dû la trouver plus tôt."], ["m9", "No, caro. You found it exactly in time.", "Non, caro. Tu l'as trouvée exactement à temps.", "shy"]]),
      S("station", [["m9", "c", "happy"]], [["N", "The next morning she posts it to Bologna. Forty years late. Stamped, this time.", "Le lendemain, elle l'envoie à Bologne. Quarante ans de retard. Timbrée, cette fois."]], { fx: ["rain"], props: [["💌", 64, 70, 46, "bob"]] }),
      S("station", [["m15", "c", "love"]], [["m15", "Delivered.", "Livrée."], ["N", "Some letters take the long way.", "Certaines lettres prennent le chemin le plus long."]], { fx: ["petals"], cam: "zoom" }),
    ] },
    { id: "runway", genre: "comedy", e: "👠", en: "Runway Rumble", fr: "Bagarre sur le podium", cast: ["m14", "m2", "m3", "m4"], shots: [
      S("runway", [["m3", "c", "laugh"]], [["m3", "Petalbrook! Tonight! Two designers! ONE runway!", "Petalbrook ! Ce soir ! Deux créatrices ! UN podium !"]], { fx: ["spot"] }),
      S("runway", [["m14", "l", "meh"], ["m2", "r", "meh"]], [["m14", "My collection is called 'Elegance'.", "Ma collection s'appelle « Élégance »."], ["m2", "Mine is called 'Better Elegance'.", "La mienne s'appelle « Meilleure Élégance »."]]),
      S("runway", [["m4", "c", "surprised"]], [["N", "Lena agreed to model for both. At the same time.", "Lena a accepté de défiler pour les deux. En même temps."], ["m4", "Nobody told me there'd be TWO outfits!", "Personne ne m'a dit qu'il y aurait DEUX tenues !"]], { cam: "shake" }),
      S("runway", [["m14", "c", "happy"]], [["m14", "Walk, cara. Walk like the floor owes you money.", "Marche, cara. Marche comme si le sol te devait de l'argent."]], { cam: "zoom", fx: ["spot"] }),
      S("runway", [["m2", "c", "happy"]], [["m2", "Ignore her. Walk like you INVENTED walking.", "Ignore-la. Marche comme si tu avais INVENTÉ la marche."]], { cam: "zoom", fx: ["spot"] }),
      S("runway", [["m4", "c", "surprised"]], [["N", "Lena changes outfits fourteen times in four minutes.", "Lena change de tenue quatorze fois en quatre minutes."], ["m4", "I've run marathons. This is HARDER.", "J'ai couru des marathons. C'est PLUS DUR."]], { fx: ["flash"], cam: "shake" }),
      S("runway", [["m14", "l", "surprised"], ["m2", "r", "surprised"]], [["N", "Final look. Both designers gasp.", "Dernier passage. Les deux créatrices en ont le souffle coupé."], ["m14", "She's wearing… my jacket.", "Elle porte… ma veste."], ["m2", "…With MY skirt.", "…Avec MA jupe."]], { fx: ["spot"] }),
      S("runway", [["m3", "c", "love"]], [["m3", "And the crowd. Goes. WILD!", "Et le public. Devient. FOU !"]], { fx: ["confetti"], cam: "zoom" }),
      S("runway", [["m14", "l", "shy"], ["m2", "r", "shy"]], [["m14", "…It works.", "…Ça marche."], ["m2", "It REALLY works.", "Ça marche VRAIMENT."], ["m14", "Coffee? To discuss a… collaboration?", "Un café ? Pour parler d'une… collaboration ?"], ["m2", "Only if I pick the café.", "Seulement si je choisis le café.", "laugh"]]),
    ] },
    { id: "footsteps", genre: "horror", e: "👣", en: "Footsteps in Willow Park", fr: "Des pas dans le parc", cast: ["m4", "m13", "m1", "m8"], shots: [
      S("park", [["m4", "c", "happy"]], [["N", "11:58 p.m. Lena's last lap of the night.", "23 h 58. Le dernier tour de Lena."], ["m4", "Personal best incoming…", "Record perso en approche…"]], { fx: ["fog"] }),
      S("park", [["m4", "c", "surprised"]], [["N", "Footsteps. Matching hers. Step… for step.", "Des pas. Calés sur les siens. Pas… pour pas."], ["m4", "Hello? Kai, if that's you, it's NOT funny.", "Allô ? Kai, si c'est toi, c'est PAS drôle."]], { fx: ["fog"], sound: "blip" }),
      S("park", [["m4", "c", "sad"]], [["N", "She stops. The footsteps don't.", "Elle s'arrête. Les pas, non."]], { fx: ["fog", "flicker"], cam: "shake" }),
      S("park", [["m13", "c", "neutral"]], [["m13", "Shhh. You'll wake them.", "Chut. Tu vas les réveiller."], ["m4", "Wake WHO?!", "Réveiller QUI ?!"]], { fx: ["fog"], cam: "zoom", props: [["🌼", 30, 84, 38, "glow"], ["🌼", 70, 86, 34, "glow"]] }),
      S("park", [["m13", "l", "happy"], ["m4", "r", "shy"]], [["m13", "The moonflowers. They only open when it's quiet.", "Les fleurs de lune. Elles ne s'ouvrent que dans le silence."], ["m4", "Sora, it's midnight and you're whispering to plants.", "Sora, il est minuit et tu chuchotes à des plantes."], ["m13", "And you're running in circles in the dark. We all have hobbies.", "Et toi tu cours en rond dans le noir. Chacun ses loisirs.", "laugh"]], { props: [["🌼", 50, 88, 36, "glow"]] }),
      S("park", [["m13", "l", "surprised"], ["m4", "r", "surprised"]], [["N", "Snap. A branch breaks behind them.", "Crac. Une branche casse derrière elles."]], { fx: ["flicker"], cam: "shake", sound: "sad" }),
      S("park", [["m1", "c", "surprised"]], [["m1", "Don't MOVE. The light on your faces is perfect.", "Ne BOUGEZ pas. La lumière sur vos visages est parfaite."], ["m4", "MARA?! Were the footsteps YOU?", "MARA ?! C'était TOI, les pas ?"], ["m1", "Footsteps? I've been sitting here for an hour.", "Des pas ? Je suis assise ici depuis une heure."]], { cam: "zoom", props: [["🎨", 76, 78, 50, ""]] }),
      S("park", [["m4", "l", "surprised"], ["m1", "c", "surprised"], ["m13", "r", "surprised"]], [["N", "Then whose footsteps were they?", "Alors, à qui étaient ces pas ?"]], { fx: ["fog", "flicker"] }),
      S("park", [["m8", "c", "laugh"]], [["m8", "…Okay, it WAS me. I've been trying to scare Lena all week.", "…Ok, c'ÉTAIT moi. J'essaie de faire peur à Lena depuis une semaine."], ["m4", "KAI!!", "KAI !!", "meh"]], { props: [["🛼", 50, 88, 40, ""]] }),
      S("park", [], [["N", "But Kai was wearing skates. And the footsteps were barefoot.", "Mais Kai portait des rollers. Et les pas étaient pieds nus."], ["N", "THE END?", "FIN ?"]], { fx: ["fog", "flicker"], cam: "zoom", props: [["👣", 50, 82, 50, "fade"]] }),
    ] },
    { id: "moonlight", genre: "drama", e: "🌙", en: "Moonlight on Lake Lumi", fr: "Clair de lune sur le lac Lumi", cast: ["m12", "m13", "m6"], shots: [
      S("lake", [["m12", "c", "sad"]], [["N", "Old Hugo fishes every night. He never keeps a single fish.", "Le vieux Hugo pêche chaque nuit. Il ne garde jamais un seul poisson."]]),
      S("lake", [["m12", "l", "happy"], ["margot", "r", "happy"]], [["N", "Fifty years earlier.", "Cinquante ans plus tôt."], ["margot", "If you catch the Moon sturgeon, you have to make a wish.", "Si tu attrapes l'esturgeon lunaire, tu dois faire un vœu."], ["m12", "And if I never catch it?", "Et si je ne l'attrape jamais ?"], ["margot", "Then you keep trying. That's the wish.", "Alors tu continues d'essayer. C'est ça, le vœu.", "love"]], { fx: ["sepia", "petals"] }),
      S("lake", [["m12", "c", "sad"]], [["m12", "Still trying, Margot.", "J'essaie toujours, Margot."]], { cam: "zoom" }),
      S("lake", [["m13", "l", "neutral"], ["m12", "r", "surprised"]], [["m13", "I planted something for you. Don't laugh.", "J'ai planté quelque chose pour toi. Ne ris pas."], ["N", "Along the pier, white moonflowers open one by one.", "Le long du ponton, des fleurs de lune blanches s'ouvrent une à une."]], { props: [["🌼", 20, 88, 34, "glow"], ["🌼", 50, 90, 30, "glow"], ["🌼", 80, 88, 34, "glow"]] }),
      S("lake", [["m12", "l", "sad"], ["m13", "r", "shy"]], [["m12", "She used to plant these. Every spring.", "Elle les plantait. Chaque printemps."], ["m13", "I know. I found her seed tin in the old greenhouse.", "Je sais. J'ai trouvé sa boîte de graines dans la vieille serre."]], { props: [["🌼", 50, 90, 30, "glow"]] }),
      S("lake", [["m12", "l", "surprised"], ["m6", "r", "meh"]], [["m6", "Soup. Don't argue. It's cold and you're old.", "De la soupe. Pas de discussion. Il fait froid et tu es vieux."], ["m12", "…You sound like her.", "…Tu parles comme elle."], ["m6", "I'll take that as a compliment.", "Je prends ça comme un compliment.", "happy"]], { props: [["🍲", 74, 80, 40, ""]] }),
      S("lake", [["m12", "c", "love"]], [["N", "Something huge and silver turns beneath the water.", "Quelque chose d'immense et d'argenté tourne sous l'eau."], ["m12", "There you are.", "Te voilà."]], { fx: ["sparkle"], cam: "zoom", props: [["🐟", 50, 92, 60, "fade"]] }),
      S("lake", [["m13", "l", "happy"], ["m12", "c", "happy"], ["m6", "r", "happy"]], [["N", "He doesn't cast. He just watches it swim away — and smiles.", "Il ne lance pas. Il le regarde s'éloigner — et sourit."], ["m12", "Wish made.", "Vœu exaucé."]], { fx: ["petals"] }),
    ] },
  ];
  const GENRE = { comedy: ["😂", "Comedy", "Comédie"], horror: ["👻", "Horror", "Horreur"], drama: ["🎭", "Drama", "Drame"] };
  const MARGOT = { id: "margot", name: "Margot", skin: "#f3c9a0", bodyType: "fem", hairStyle: "bun", hairColor: "#c69a4c", eyes: "#3b5a7a", makeup: { lip: "#e0798f", lashes: true } };
  const MARGOT_LOOK = { items: { mg1: { id: "mg1", category: "dress", subtype: "dress", color: "#fff3b0", pattern: "dots" } }, look: { dress: "mg1" } };
  const filmsToday = () => [FILMS[state.day % FILMS.length], FILMS[(state.day + 3) % FILMS.length]];
  const likes = (n, genre) => { const t = n.tones || {}; return genre === "comedy" ? (t.funny ?? 2) >= 4 : genre === "horror" ? (t.bold ?? 2) >= 4 || n.id === "m8" || n.id === "m11" : ((t.deep ?? 2) + (t.sweet ?? 2)) / 2 >= 4; };

  /* ---------------- lobby ---------------- */
  function open() {
    const pals = state.present.map(npcById).filter(n => n && rel(n.id).aff >= 20);
    const watched = state.life.film || {};
    modal(`<div class="shop cinema"><div class="shop-head"><span class="shop-ico">🎬</span><div><h2>Moonbeam Cinema</h2><p class="muted">${T("Two shorts today · ticket 8 🌸, two seats 16 🌸", "Deux courts-métrages aujourd'hui · place 8 🌸, deux places 16 🌸")} · <b>${state.petals} 🌸</b></p></div></div>
      <div class="posters">${filmsToday().map(f => `<div class="poster g-${f.genre}"><div class="pe">${f.e}</div><b>${T(f.en, f.fr)}</b><small>${GENRE[f.genre][0]} ${T(GENRE[f.genre][1], GENRE[f.genre][2])} · ${f.cast.map(id => (npcById(id) || {}).name).filter(Boolean).join(", ")}</small>
        <div class="buyrow"><button class="btn primary sm" data-film="${f.id}" data-with="">🍿 8 🌸</button>${watched[f.id] ? `<em>✓ ${T("seen", "vu")}</em>` : ""}</div></div>`).join("")}</div>
      ${pals.length ? `<h3>${T("Invite a friend", "Inviter quelqu'un")}</h3><div class="rows">${pals.map(n => `<div class="row">${bust(n, state.npcLooks[n.id], "happy")}<div class="grow"><b>${esc(n.name)}</b><small>${Life.persLabel(n.id)}</small></div>
        ${filmsToday().map(f => `<button class="btn sm" data-film="${f.id}" data-with="${n.id}" ${rel(n.id).t.film ? "disabled" : ""}>${f.e} 16 🌸</button>`).join("")}</div>`).join("")}</div>` : ""}
      <button class="btn ghost" data-close>${T("Leave", "Sortir")}</button></div>`, { cls: "sheet" });
    document.querySelectorAll("[data-film]").forEach(b => b.onclick = () => {
      const f = FILMS.find(x => x.id === b.dataset.film), w = b.dataset.with, cost = w ? 16 : 8;
      if (state.petals < cost) return toast(T("Not enough petals.", "Pas assez de pétales."));
      state.petals -= cost; if (w) rel(w).t.film = true; save(); closeModal(true);
      play(f, w ? npcById(w) : null);
    });
  }

  /* ---------------- player ---------------- */
  let ov = null, timer = 0, paused = false;
  function play(film, pal) {
    const map = itemsMap();
    ov = document.createElement("div");
    ov.className = `cine g-${film.genre}`;
    ov.innerHTML = `<div class="cine-top"><span>🎬 ${T(film.en, film.fr)}</span><div><button class="cbtn" data-c="pause">⏸</button><button class="cbtn" data-c="skip">⏭</button></div></div>
      <div class="cine-screen"><div class="set"></div><div class="fx"></div><div class="title-card"></div></div>
      <div class="cine-sub"><b></b><span></span></div>
      <div class="seats"><div class="seat me">${Avatar.renderAvatar(state.player, state.outfit, map, { crop: "bust", mood: "happy", blink: false })}</div>${pal ? `<div class="seat pal">${Avatar.renderAvatar(pal, state.npcLooks[pal.id], map, { crop: "bust", mood: "happy", blink: false })}<div class="pbub"></div></div>` : ""}<div class="row-dark"></div></div>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add("in"));
    const $ = s => ov.querySelector(s);
    let shotI = -1, lineI = 0, done = false;
    const figure = (id, mood) => {
      if (id === "margot") return Avatar.renderAvatar(MARGOT, MARGOT_LOOK.look, MARGOT_LOOK.items, { flat: true, mood, blink: false });
      const n = npcById(id); if (!n) return "";
      return Avatar.renderAvatar(n, state.npcLooks[id], map, { flat: true, mood, blink: false });
    };
    const nameOf = id => id === "margot" ? "Margot" : (npcById(id) || {}).name || "";
    const setShot = sh => {
      const set = $(".set");
      set.className = `set set-${sh.set} ${sh.cam ? "cam-" + sh.cam : ""}`;
      void set.offsetWidth;
      set.innerHTML = `<div class="bgart"></div>${(sh.props || []).map(([e, x, y, s, c]) => `<span class="prop ${c}" style="left:${x}%;top:${y}%;font-size:${s}px">${e}</span>`).join("")}
        ${sh.cast.map(([id, pos, mood]) => `<div class="actor-f pos-${pos}" data-id="${id}">${figure(id, mood)}</div>`).join("")}`;
      $(".fx").className = "fx " + (sh.fx || []).map(f => "fx-" + f).join(" ");
      ov.classList.toggle("sepia", (sh.fx || []).includes("sepia"));
      if (sh.sound) sfx(sh.sound);
      if ((sh.fx || []).includes("confetti") && window.confetti) confetti();
    };
    const say = (sh, ln) => {
      const [who, en, fr, mood] = ln, txt = T(en, fr);
      const sub = $(".cine-sub");
      sub.classList.toggle("narr", who === "N");
      $(".cine-sub b").textContent = who === "N" ? "" : nameOf(who);
      $(".cine-sub span").textContent = txt;
      sub.classList.remove("pop"); void sub.offsetWidth; sub.classList.add("pop");
      ov.querySelectorAll(".actor-f").forEach(a => a.classList.toggle("talk", a.dataset.id === who));
      if (mood && who !== "N") { const a = ov.querySelector(`.actor-f[data-id="${who}"]`); if (a) a.innerHTML = figure(who, mood); }
      if (pal && rng() < .22) palReact(film.genre);
      return 1500 + txt.length * 48;
    };
    const palReact = genre => {
      const b = $(".pbub"); if (!b) return;
      const L = { comedy: [["Ha!", "Ha !"], ["😂", "😂"], ["Classic Gaspard.", "Du Gaspard tout craché."]], horror: [["Nope. Nope.", "Non. Non."], ["*grabs your arm*", "*t'agrippe le bras*"], ["Don't go down there!", "Ne descends pas !"]],
        drama: [["*sniff*", "*renifle*"], ["Oh no…", "Oh non…"], ["This is so sweet.", "C'est trop beau."]] }[genre];
      const l = L[Math.floor(rng() * L.length)];
      b.textContent = T(l[0], l[1]); b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 1400);
    };
    const next = () => {
      if (done || paused) return;
      const film_ = film.shots;
      if (shotI < 0 || lineI >= film_[shotI].lines.length) {
        shotI += 1; lineI = 0;
        if (shotI >= film_.length) return credits();
        setShot(film_[shotI]);
      }
      const ms = say(film_[shotI], film_[shotI].lines[lineI]); lineI += 1;
      timer = setTimeout(next, ms);
    };
    const titleCard = () => {
      const tc = $(".title-card");
      tc.innerHTML = `<small>${T("Moonbeam Cinema presents", "Le Cinéma Moonbeam présente")}</small><h1>${film.e} ${T(film.en, film.fr)}</h1><em>${GENRE[film.genre][0]} ${T(GENRE[film.genre][1], GENRE[film.genre][2])}</em>
        <p>${T("starring", "avec")} ${film.cast.map(nameOf).filter(Boolean).join(" · ")}</p>`;
      tc.classList.add("on");
      sfx("chime");
      timer = setTimeout(() => { tc.classList.remove("on"); next(); }, 3200);
    };
    const credits = () => {
      done = true;
      const tc = $(".title-card");
      $(".cine-sub span").textContent = ""; $(".cine-sub b").textContent = "";
      tc.innerHTML = `<div class="roll"><h1>${T("THE END", "FIN")}</h1>${film.cast.map(id => `<p><b>${esc(nameOf(id))}</b> ${T("as", "dans le rôle de")} ${esc(nameOf(id))}</p>`).join("")}
        <p>${T("Projection", "Projection")} · Ines</p><p>${T("Popcorn", "Popcorn")} · Théo</p><p>${T("No hamsters were harmed.", "Aucun hamster n'a été maltraité.")}</p></div>`;
      tc.classList.add("on", "credits");
      timer = setTimeout(end, 4200);
    };
    const end = () => {
      clearTimeout(timer);
      state.life.film = state.life.film || {}; const first = !state.life.film[film.id]; state.life.film[film.id] = true;
      if (first) state.petals += 5;
      save();
      if (!pal) { close(); toast(T(`🍿 What a film!${first ? " +5 🌸 for a new watch" : ""}`, `🍿 Quel film !${first ? " +5 🌸 pour une première fois" : ""}`)); return; }
      close(); afterChat(film, pal);
    };
    const close = () => { clearTimeout(timer); if (ov) { ov.remove(); ov = null; } render(); };
    ov.addEventListener("click", e => {
      const c = e.target.closest("[data-c]");
      if (c && c.dataset.c === "skip") { e.stopPropagation(); return done ? end() : (clearTimeout(timer), credits()); }
      if (c && c.dataset.c === "pause") { e.stopPropagation(); paused = !paused; c.textContent = paused ? "▶" : "⏸"; ov.classList.toggle("paused", paused); if (!paused) next(); else clearTimeout(timer); return; }
      if (done) return end();
      if (!paused && shotI >= 0) { clearTimeout(timer); next(); }
    });
    titleCard();
  }

  function afterChat(film, n) {
    const loved = likes(n, film.genre), g = film.genre;
    const q = { comedy: T("Okay, the hamster. THE HAMSTER. What did you think?", "Bon, le hamster. LE HAMSTER. T'en as pensé quoi ?"), horror: T("Be honest… were you scared?", "Sois honnête… t'as eu peur ?"), drama: T("I'm not crying. What did you think?", "Je ne pleure pas. T'en as pensé quoi ?") }[g];
    const lead = loved ? { comedy: T("I haven't laughed like that in ages!", "Je n'avais pas ri comme ça depuis longtemps !"), horror: T("That was SO good. I loved every scream.", "C'était TROP bien. J'ai adoré chaque cri."), drama: T("That was beautiful. I'm still thinking about it.", "C'était magnifique. J'y pense encore.") }[g]
      : { comedy: T("Hm. Not really my kind of humour… but fun company.", "Hm. Pas trop mon humour… mais bonne compagnie."), horror: T("I spent half of it behind my popcorn. Never again.", "J'ai passé la moitié derrière mon popcorn. Plus jamais."), drama: T("A bit slow for me. But I'm glad we went.", "Un peu lent pour moi. Mais contente qu'on y soit allés.") }[g];
    runScene({ npc: n, scene: "cinema", title: `🎬 ${T(film.en, film.fr)}`, hangout: true, beats: [
      { m: loved ? "love" : "meh", s: lead },
      { m: "happy", s: q, c: [
        { t: T("Best thing I've seen all year.", "Le meilleur truc que j'aie vu cette année."), tone: loved ? "sweet" : "bold" },
        { t: T("The villagers should get paid for this.", "Les villageois devraient être payés pour ça."), tone: "funny" },
        { t: g === "horror" ? T("Scared? I was holding YOUR hand.", "Peur ? C'est moi qui te tenais la main.") : T("It made me think about this town.", "Ça m'a fait penser à cette ville."), tone: g === "horror" ? "flirty" : "deep" }] },
      { m: "happy", s: T("Same time next week? I'll bring the snacks.", "La semaine prochaine ? J'apporte les snacks.") },
    ], onDone: () => { gain(n.id, loved ? 6 : 2); if (!rel(n.id).places.includes("cinema")) { rel(n.id).places.push("cinema"); addMemory(n.id, T(`Movie night with ${n.name}: ${film.en} ${film.e}`, `Soirée ciné avec ${n.name} : ${film.fr} ${film.e}`), "cinema"); } save(); } });
  }

  window.Cinema = { FILMS, open, play };
})();
