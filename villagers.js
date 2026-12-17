/* villagers.js — ten more Petalbrook residents (original characters), bilingual.
 * Loaded after i18n.js (so the language is known) and before app.js.
 * Each text is [english, français]; the right one is picked at load. */
(function () {
  const FR = window.I18N && I18N.lang === "fr";
  const L = v => Array.isArray(v) && typeof v[0] === "string" && v.length === 2 && typeof v[1] === "string" ? (FR ? v[1] : v[0]) : v;
  const S = (m, s) => ({ m, s: L(s) });
  const C = (m, s, c) => ({ m, s: L(s), c: c.map(([t, tone, r, rm, d]) => ({ t: L(t), tone, r: r && L(r), rm, d })) });
  const LL = arr => arr.map(L);

  const V = {
    m6: {
      name: "Gaspard", role: ["Chef", "Chef"], emoji: "👨‍🍳", color: "#9c2f3f",
      bio: ["Runs Le Petit Bistro. Grumbles at everyone, secretly feeds the stray cats.", "Tient Le Petit Bistro. Râle sur tout le monde, nourrit les chats errants en cachette."],
      likes: { chic: 1, cozy: .5, sporty: -.6 }, drink: "coffee", tones: { bold: 5, funny: 3, deep: 3, chill: 1, sweet: -1 },
      pers: { k: "sassy", sass: 4, gossip: 2, romance: 1, date: "bistro" },
      taste: { love: ["savory", "coffee", "rare"], like: ["fish", "spicy", "art"], dislike: ["sweet", "cute"], hate: ["junk"] },
      look: { skin: 1, bodyType: "masc", hairStyle: "shortmasc", hairColor: 5, eyes: 0, facialHair: "moustache" },
      house: null,
      hello: { love: [["Hm. You clean up well. Don't let it go to your head.", "Hm. Tu présentes bien. Que ça ne te monte pas à la tête."]], like: [["Acceptable outfit. Barely.", "Tenue acceptable. De justesse."]], meh: [["Did you get dressed in the dark?", "Tu t'es habillé·e dans le noir ?"]] },
      react: { good: [["Ha! Finally, someone with opinions.", "Ha ! Enfin quelqu'un qui a des opinions."], ["Not bad. Not bad at all.", "Pas mal. Pas mal du tout."]], ok: [["Mm. Fine.", "Mm. Soit."]], bad: [["Ugh. Spare me.", "Pff. Épargne-moi ça."]] },
      compliment: [["…Thank you. Now leave before I get emotional.", "…Merci. Maintenant file avant que je m'émeuve."]],
      small: [
        C("meh", ["Butter or olive oil. Choose carefully.", "Beurre ou huile d'olive. Choisis bien."], [
          [["Butter. Always butter.", "Le beurre. Toujours."], "bold"], [["Both, obviously", "Les deux, évidemment"], "funny"], [["Whatever you recommend, chef", "Ce que vous conseillez, chef"], "sweet"]]),
        C("neutral", ["Everyone thinks cooking is about recipes. It's about patience.", "Tout le monde croit que cuisiner, c'est des recettes. C'est de la patience."], [
          [["Like most good things", "Comme la plupart des bonnes choses"], "deep"], [["So… microwave is out?", "Donc… le micro-ondes, c'est non ?"], "funny"], [["Teach me sometime?", "Tu m'apprendras un jour ?"], "bold"]]),
      ],
      story: [
        { title: ["The burnt soufflé", "Le soufflé brûlé"], memory: ["Gaspard's ruined soufflé 🔥", "Le soufflé raté de Gaspard 🔥"], scene: "bistro", beats: [
          S("sad", ["*Smoke drifts out of the kitchen.* Don't. Say. Anything.", "*De la fumée sort de la cuisine.* Ne. Dis. Rien."]),
          C("meh", ["Thirty years and I still burn soufflés. Ridiculous.", "Trente ans et je brûle encore des soufflés. Ridicule."], [
            [["Even chefs are allowed bad days", "Même les chefs ont droit à de mauvais jours"], "sweet", ["…Hmph. Maybe.", "…Hmph. Peut-être."], "shy", 5],
            [["It's a 'crispy' soufflé. Very modern.", "C'est un soufflé « croustillant ». Très moderne."], "funny", ["Ha! I'll put it on the menu. Twice the price.", "Ha ! Je le mets à la carte. Prix double."], "laugh", 6],
            [["Try again. I'll wait.", "Recommence. J'attends."], "bold", ["…Fine. Sit. Watch a master.", "…Bon. Assieds-toi. Regarde un maître."], "happy", 6]]),
        ] },
        { title: ["The cats", "Les chats"], memory: ["Feeding the bistro cats 🐈", "Nourrir les chats du bistro 🐈"], scene: "park", beats: [
          S("surprised", ["*You catch him behind the bistro, crouched, feeding three scruffy cats.* This is not what it looks like.", "*Tu le surprends derrière le bistro, accroupi, nourrissant trois chats.* Ce n'est pas ce que tu crois."]),
          C("shy", ["They're… staff. Pest control. Very professional.", "Ce sont… du personnel. Anti-souris. Très professionnels."], [
            [["Your secret's safe with me", "Ton secret est bien gardé"], "sweet", ["…Good. That one's called Bouillon.", "…Bien. Celui-là s'appelle Bouillon."], "love", 7],
            [["Gaspard has a soft side!", "Gaspard a un cœur tendre !"], "bold", ["Say that louder and I'll burn your dinner.", "Dis-le plus fort et je brûle ton dîner."], "laugh", 4]]),
        ] },
        { title: ["Grandmother's recipe", "La recette de grand-mère"], memory: ["Gaspard's grandmother's stew 🍲", "Le ragoût de la grand-mère de Gaspard 🍲"], scene: "bistro", beats: [
          S("neutral", ["My grandmother cooked this stew every winter in Lyon. I never wrote it down.", "Ma grand-mère faisait ce ragoût chaque hiver à Lyon. Je ne l'ai jamais noté."]),
          S("shy", ["*He sets a steaming bowl in front of you.* You're the first person I've made it for.", "*Il pose un bol fumant devant toi.* Tu es la première personne pour qui je le fais."]),
          C("love", ["Well? Honestly.", "Alors ? Honnêtement."], [
            [["It tastes like home", "Ça a le goût de chez soi"], "deep", ["…That's exactly what it's supposed to taste like.", "…C'est exactement le goût qu'il doit avoir."], "love", 8],
            [["Write it down. Today. For both of us.", "Écris-la. Aujourd'hui. Pour nous deux."], "sweet", ["*He pulls out a notebook.* …You're right.", "*Il sort un carnet.* …Tu as raison."], "happy", 7]]),
        ] },
      ],
    },
    m7: {
      name: "Noor", role: ["Librarian", "Bibliothécaire"], emoji: "📚", color: "#4f7fbf",
      bio: ["Knows where every book in Petalbrook is. Reads three at once.", "Sait où se trouve chaque livre de Petalbrook. En lit trois à la fois."],
      likes: { cozy: 1, chic: .6, boho: .4, edgy: -.4 }, drink: "chai", tones: { deep: 6, sweet: 4, chill: 3, funny: 2, bold: -1 },
      pers: { k: "calm", sass: -4, gossip: -3, romance: 1, date: "cafe" },
      taste: { love: ["art", "cozy"], like: ["sweet", "flowers", "coffee"], dislike: ["spicy", "sporty"], hate: ["junk", "slimy"] },
      look: { skin: 3, bodyType: "fem", hairStyle: "headscarf", hairColor: 0, eyes: 1, facialHair: "none" }, house: null,
      hello: { love: [["You look like the main character today.", "Tu as l'air du personnage principal aujourd'hui."]], like: [["What a lovely outfit.", "Quelle jolie tenue."]], meh: [["Oh, hello. Rough morning?", "Oh, bonjour. Matinée difficile ?"]] },
      react: { good: [["That's beautifully put.", "C'est joliment dit."], ["I'm writing that down.", "Je le note."]], ok: [["Mm, perhaps.", "Mm, peut-être."]], bad: [["Oh. Hm.", "Oh. Hm."]] },
      compliment: [["Oh! Thank you — that's very kind.", "Oh ! Merci — c'est très gentil."]],
      small: [
        C("happy", ["If you could live inside one book, which?", "Si tu pouvais vivre dans un livre, lequel ?"], [
          [["Something with dragons", "Un livre avec des dragons"], "bold"], [["A cookbook. Endless snacks.", "Un livre de cuisine. Snacks infinis."], "funny"], [["A quiet one, by the sea", "Un livre calme, au bord de la mer"], "deep"]]),
        C("neutral", ["Do you prefer rain or sunshine for reading?", "Tu préfères lire sous la pluie ou au soleil ?"], [
          [["Rain, with tea", "La pluie, avec du thé"], "chill"], [["Sunshine, in the park", "Le soleil, au parc"], "sweet"], [["I'm more of a movie person 😅", "Je suis plutôt films 😅"], "funny"]]),
      ],
      story: [
        { title: ["The overdue book", "Le livre en retard"], memory: ["The 40-year-overdue book 📕", "Le livre en retard de 40 ans 📕"], scene: "library", beats: [
          S("surprised", ["Someone returned a book last night. It was due in… 1984.", "Quelqu'un a rendu un livre hier soir. Il était dû en… 1984."]),
          C("happy", ["There's a note inside. Should we read it?", "Il y a un mot dedans. On le lit ?"], [
            [["Of course! A mystery!", "Bien sûr ! Un mystère !"], "bold", ["*'Sorry it took so long. It got me through a hard year.'*", "*« Désolé pour le retard. Il m'a aidé à traverser une année difficile. »*"], "love", 6],
            [["Maybe it's private…", "C'est peut-être privé…"], "deep", ["You're right. I'll keep it safe, unread.", "Tu as raison. Je le garde, sans le lire."], "shy", 6]]),
        ] },
        { title: ["The reading nook", "Le coin lecture"], memory: ["Building the kids' reading nook 🧸", "Le coin lecture des enfants 🧸"], scene: "library", beats: [
          S("neutral", ["I want to build a reading nook. Cushions, fairy lights, a tent made of blankets.", "Je veux créer un coin lecture. Coussins, guirlandes, une tente en couvertures."]),
          C("happy", ["Will you help me make it cosy?", "Tu m'aides à le rendre cosy ?"], [
            [["Fairy lights are my specialty ✨", "Les guirlandes, c'est ma spécialité ✨"], "sweet", ["Then you're hired. Unpaid. In tea.", "Alors tu es engagé·e. Payé·e en thé."], "laugh", 6],
            [["Only if there's a secret door", "Seulement s'il y a une porte secrète"], "funny", ["A secret door… behind the atlas shelf. Yes.", "Une porte secrète… derrière les atlas. Oui."], "happy", 6]]),
        ] },
        { title: ["Noor's story", "L'histoire de Noor"], memory: ["Noor read me her first chapter 📖", "Noor m'a lu son premier chapitre 📖"], scene: "library", beats: [
          S("shy", ["I've been writing a novel. Nobody knows. Not even my sister.", "J'écris un roman. Personne ne le sait. Même pas ma sœur."]),
          S("shy", ["*She reads you the first page. Her voice shakes, then steadies.*", "*Elle te lit la première page. Sa voix tremble, puis s'affermit.*"]),
          C("love", ["…Well?", "…Alors ?"], [
            [["I need page two. Immediately.", "Il me faut la page deux. Tout de suite."], "bold", ["*She laughs, eyes shining.* Tomorrow. I promise.", "*Elle rit, les yeux brillants.* Demain. Promis."], "love", 8],
            [["It's wonderful, Noor.", "C'est magnifique, Noor."], "sweet", ["Thank you for listening. Really listening.", "Merci d'avoir écouté. Vraiment écouté."], "love", 8]]),
        ] },
      ],
    },
    m8: {
      name: "Kai", role: ["Skater & street artist", "Skateur & graffeur"], emoji: "🛹", color: "#2fb7a3",
      bio: ["Paints murals at night, skates the plaza by day. Swears the murals aren't his.", "Peint des fresques la nuit, skate sur la place le jour. Jure que ce n'est pas lui."],
      likes: { edgy: 1, sporty: .8, cozy: .2, glam: -.6 }, drink: "boba", tones: { funny: 6, bold: 5, chill: 4, sweet: -1, deep: 1 },
      pers: { k: "sassy", sass: 5, gossip: 3, romance: 1, date: "picnic", thief: 1 },
      taste: { love: ["art", "sporty", "music"], like: ["spicy", "savory", "rare"], dislike: ["glam", "pretty"], hate: ["junk"] },
      look: { skin: 2, bodyType: "masc", hairStyle: "curlymasc", hairColor: 5, eyes: 0, facialHair: "none" }, house: "h-m8",
      hello: { love: [["Yo, that fit goes HARD.", "Yo, ta tenue déchire grave."]], like: [["Clean look, I see you.", "Joli look, je vois."]], meh: [["Bold choice. Wrong, but bold.", "Choix osé. Raté, mais osé."]] },
      react: { good: [["HA! Okay, you're cool.", "HA ! Ok, t'es cool."], ["Respect.", "Respect."]], ok: [["Sure, sure.", "Ouais, ouais."]], bad: [["Cringe. Sorry.", "Gênant. Désolé."]] },
      compliment: [["Obviously. But thanks. 😎", "Évidemment. Mais merci. 😎"]],
      small: [
        C("laugh", ["Rate my last kickflip. Be honest.", "Note mon dernier kickflip. Sois honnête."], [
          [["10/10, no notes", "10/10, rien à dire"], "sweet"], [["6/10, you nearly ate the fountain", "6/10, t'as failli manger la fontaine"], "funny"], [["Teach me or I'll tell everyone about the murals", "Apprends-moi ou je parle des fresques"], "sassy"]]),
        C("neutral", ["If Petalbrook had a theme song, what would it be?", "Si Petalbrook avait une chanson, ce serait quoi ?"], [
          [["Lo-fi beats to fish to", "Du lo-fi pour pêcher"], "chill"], [["Something with a sick bass drop", "Un truc avec un gros drop de basse"], "bold"], [["A lullaby, honestly", "Une berceuse, franchement"], "deep"]]),
      ],
      story: [
        { title: ["The mystery mural", "La fresque mystère"], memory: ["Caught Kai painting at midnight 🎨", "Kai pris en flagrant délit à minuit 🎨"], scene: "park", beats: [
          S("surprised", ["*Midnight. A figure with a spray can freezes.* …Okay, this looks bad.", "*Minuit. Une silhouette avec une bombe de peinture se fige.* …Ok, ça a l'air louche."]),
          C("shy", ["You gonna tell the mayor?", "Tu vas le dire à la maire ?"], [
            [["Only if you paint me in it", "Seulement si tu me peins dedans"], "funny", ["Deal. You'll be the one riding a giant koi.", "Marché conclu. Tu seras sur une carpe géante."], "laugh", 6],
            [["It's beautiful. Ask her for a real wall.", "C'est beau. Demande-lui un vrai mur."], "deep", ["…She'd never say yes to me. Would she?", "…Elle ne me dirait jamais oui. Si ?"], "shy", 6]]),
        ] },
        { title: ["The pitch", "Le pitch"], memory: ["Kai's pitch to Mayor Odile 🗣️", "Le pitch de Kai à la maire 🗣️"], scene: "station", beats: [
          S("sad", ["I've rewritten this speech nine times. My hands are literally shaking.", "J'ai réécrit ce discours neuf fois. Mes mains tremblent."]),
          C("sad", ["Just stand next to me in there?", "Tu restes à côté de moi là-dedans ?"], [
            [["The whole time.", "Tout le temps."], "sweet", ["*He breathes out.* Okay. Okay. Let's go.", "*Il souffle.* Ok. Ok. On y va."], "happy", 7],
            [["Skip the speech, show her the sketches", "Oublie le discours, montre les croquis"], "bold", ["…That's genius. Why didn't I think of that?", "…C'est génial. Pourquoi j'y ai pas pensé ?"], "surprised", 6]]),
        ] },
        { title: ["Unveiling", "L'inauguration"], memory: ["The station mural unveiling 🌈", "L'inauguration de la fresque de la gare 🌈"], scene: "station", beats: [
          S("happy", ["*The sheet drops. The whole town is on the station wall — and there you are, riding a giant koi.*", "*Le drap tombe. Toute la ville est sur le mur de la gare — et toi, sur une carpe géante.*"]),
          C("love", ["Told you I'd paint you in. Do you hate it?", "Je t'avais dit que je te peindrais. Tu détestes ?"], [
            [["It's the best thing in Petalbrook", "C'est la plus belle chose de Petalbrook"], "sweet", ["Second best. You're standing in front of the best.", "La deuxième. La meilleure est devant toi."], "love", 8],
            [["My koi needs a crown", "Ma carpe mérite une couronne"], "funny", ["Coming tonight. Gold paint. Shh.", "Ce soir. Peinture dorée. Chut."], "laugh", 7]]),
        ] },
      ],
    },
    m9: {
      name: "Nonna Pia", role: ["Pasta maker", "Faiseuse de pâtes"], emoji: "🍝", color: "#e8714f",
      bio: ["Moved from Bologna forty years ago. Thinks everyone is too thin. Knows ALL the gossip.", "Arrivée de Bologne il y a quarante ans. Trouve tout le monde trop maigre. Connaît TOUS les ragots."],
      likes: { cozy: 1, boho: .6, chic: .4, edgy: -.5 }, drink: "coffee", tones: { sweet: 6, funny: 5, chill: 3, deep: 2, bold: 1 },
      pers: { k: "cheerful", sass: 1, gossip: 6, romance: 0, date: "bistro" },
      taste: { love: ["food", "flowers"], like: ["sweet", "cozy", "coffee"], dislike: ["glam"], hate: ["junk"] },
      look: { skin: 1, bodyType: "fem", hairStyle: "bun", hairColor: 9, eyes: 1, facialHair: "none" }, house: "h-m9",
      hello: { love: [["Bellissima! Turn around, let me see!", "Bellissima ! Tourne-toi, que je voie !"]], like: [["Ah, so elegant! Did you eat?", "Ah, quelle élégance ! T'as mangé ?"]], meh: [["Hm. Sit. I'll make you something.", "Hm. Assieds-toi. Je te prépare un truc."]] },
      react: { good: [["Ahh, che bello! You make an old woman happy.", "Ahh, che bello ! Tu rends une vieille dame heureuse."]], ok: [["Eh, okay, okay.", "Eh, bon, bon."]], bad: [["Mamma mia…", "Mamma mia…"]] },
      compliment: [["Stop it, I'm blushing! Take a biscotto.", "Arrête, je rougis ! Prends un biscotto."]],
      small: [
        C("laugh", ["Pineapple on pizza. Yes or no. Think carefully.", "Ananas sur la pizza. Oui ou non. Réfléchis bien."], [
          [["Absolutely not, Nonna", "Absolument pas, Nonna"], "sweet"], [["Yes, and I'll fight about it", "Oui, et je me battrai pour"], "bold"], [["What's pizza? 😇", "C'est quoi, une pizza ? 😇"], "funny"]]),
        C("happy", ["When I was your age I danced every night in the piazza. Do you dance?", "À ton âge, je dansais chaque soir sur la piazza. Tu danses ?"], [
          [["Only in the kitchen", "Seulement dans la cuisine"], "funny"], [["Teach me, Nonna!", "Apprends-moi, Nonna !"], "sweet"], [["Badly, but with feeling", "Mal, mais avec cœur"], "chill"]]),
      ],
      story: [
        { title: ["Sunday pasta", "Les pâtes du dimanche"], memory: ["Making tortellini with Nonna Pia 🥟", "Tortellini avec Nonna Pia 🥟"], scene: "counter", beats: [
          S("happy", ["Wash your hands, roll up your sleeves. Today you learn tortellini.", "Lave-toi les mains, relève tes manches. Aujourd'hui, tu apprends les tortellini."]),
          C("laugh", ["*Your first one looks like a sad hat.* Eh! What is this?", "*Ton premier ressemble à un chapeau triste.* Eh ! C'est quoi ça ?"], [
            [["Modern art, Nonna", "De l'art moderne, Nonna"], "funny", ["Modern art! Ha! Again. Smaller fingers.", "De l'art moderne ! Ha ! Recommence. Petits doigts."], "laugh", 6],
            [["Show me one more time?", "Tu me remontres ?"], "sweet", ["Good, you listen. Like this, see? Fold, twist, kiss.", "Bien, tu écoutes. Comme ça, tu vois ? Plier, tourner, bisou."], "love", 7]]),
        ] },
        { title: ["The letter from Bologna", "La lettre de Bologne"], memory: ["Nonna Pia's letter home 💌", "La lettre de Nonna Pia 💌"], scene: "window", beats: [
          S("sad", ["My sister in Bologna is turning 90. I haven't written in years. We argued about… nothing. Pride.", "Ma sœur à Bologne va avoir 90 ans. Je ne lui ai pas écrit depuis des années. On s'est disputées pour… rien. L'orgueil."]),
          C("sad", ["Help an old fool write a letter?", "Tu aides une vieille sotte à écrire une lettre ?"], [
            [["Start with 'I miss you'", "Commence par « tu me manques »"], "deep", ["…Three words. Forty years. Why was it so hard?", "…Trois mots. Quarante ans. Pourquoi c'était si dur ?"], "shy", 7],
            [["Send pasta. Pasta says sorry.", "Envoie des pâtes. Les pâtes disent pardon."], "funny", ["Ha! You're right. I'll send the good ones.", "Ha ! T'as raison. J'enverrai les bonnes."], "laugh", 6]]),
        ] },
        { title: ["A call from Italy", "Un appel d'Italie"], memory: ["Nonna Pia's sister called 📞", "La sœur de Nonna Pia a appelé 📞"], scene: "window", beats: [
          S("love", ["She called! My sister called! We cried for an hour and then argued about sauce. Like old times!", "Elle a appelé ! Ma sœur a appelé ! On a pleuré une heure puis on s'est disputées sur la sauce. Comme avant !"]),
          C("love", ["You did this, you know. You're family now. No arguing.", "C'est grâce à toi, tu sais. Tu fais partie de la famille. Pas de discussion."], [
            [["Then I'm coming for Sunday lunch", "Alors je viens au déjeuner du dimanche"], "sweet", ["Every Sunday! Bring a big appetite.", "Tous les dimanches ! Viens affamé·e."], "love", 8],
            [["Does family get free tortellini?", "La famille a droit aux tortellini gratuits ?"], "funny", ["Family gets ALL the tortellini.", "La famille a TOUS les tortellini."], "laugh", 7]]),
        ] },
      ],
    },
    m10: {
      name: "Felix", role: ["Vet & pet shop", "Vétérinaire & animalerie"], emoji: "🐾", color: "#f0a43b",
      bio: ["Runs Paws & Whiskers. Has never met an animal he didn't name.", "Tient Paws & Whiskers. N'a jamais croisé un animal sans lui donner un nom."],
      likes: { sporty: .8, cute: .8, cozy: .6, glam: -.4 }, drink: "hotchoc", tones: { sweet: 6, funny: 5, chill: 3, deep: 2, bold: 0 },
      pers: { k: "peppy", sass: -3, gossip: 0, romance: 1, date: "picnic" },
      taste: { love: ["cute", "fish", "sporty"], like: ["food", "cozy", "flowers"], dislike: ["glam", "spicy"], hate: ["junk"] },
      look: { skin: 0, bodyType: "masc", hairStyle: "quiff", hairColor: 3, eyes: 3, facialHair: "stubble" }, house: null,
      hello: { love: [["Whoa, you look amazing! Even the dogs noticed!", "Waouh, t'es superbe ! Même les chiens ont remarqué !"]], like: [["Nice outfit! Very fur-friendly.", "Jolie tenue ! Très compatible poils."]], meh: [["Hey! You've got… a cat hair situation.", "Salut ! Tu as… un souci de poils de chat."]] },
      react: { good: [["Ha! I love that!", "Ha ! J'adore !"]], ok: [["Totally!", "Carrément !"]], bad: [["Oh… okay.", "Oh… d'accord."]] },
      compliment: [["Aw, shucks! Thanks!", "Oh, merci, ça me touche !"]],
      small: [
        C("happy", ["Dogs or cats? There's no wrong answer. Except there is.", "Chiens ou chats ? Pas de mauvaise réponse. Enfin si."], [
          [["Dogs! Obviously!", "Les chiens ! Évidemment !"], "bold"], [["Cats. They judge me, I like it.", "Les chats. Ils me jugent, j'aime ça."], "funny"], [["Both. All of them.", "Les deux. Tous."], "sweet"]]),
      ],
      story: [
        { title: ["The runaway hamster", "Le hamster fugueur"], memory: ["Hamster hunt with Felix 🐹", "Chasse au hamster avec Felix 🐹"], scene: "shop", beats: [
          S("surprised", ["Code orange! Biscuit the hamster escaped! Check under EVERYTHING!", "Alerte orange ! Biscuit le hamster s'est évadé ! Regarde sous TOUT !"]),
          C("laugh", ["*You find him asleep in a slipper.* You're a hero!", "*Tu le trouves endormi dans un chausson.* T'es un·e héros·ïne !"], [
            [["Biscuit has good taste in slippers", "Biscuit a bon goût en chaussons"], "funny", ["Ha! He's moving in with you, apparently.", "Ha ! Il emménage chez toi, apparemment."], "laugh", 6],
            [["Is he okay? Poor thing", "Il va bien ? Le pauvre"], "sweet", ["He's perfect. Thanks to you.", "Il est parfait. Grâce à toi."], "love", 6]]),
        ] },
        { title: ["The night shift", "La garde de nuit"], memory: ["Night shift at the clinic 🌙", "Garde de nuit à la clinique 🌙"], scene: "shop", beats: [
          S("sad", ["Old Hugo's dog is sick. I'm staying up with her tonight. Long night.", "La chienne du vieux Hugo est malade. Je veille cette nuit. Longue nuit."]),
          C("sad", ["Stay a bit? Just… company.", "Tu restes un peu ? Juste… de la compagnie."], [
            [["I brought hot chocolate", "J'ai apporté du chocolat chaud"], "sweet", ["…You're the best. Seriously.", "…T'es génial·e. Sérieusement."], "love", 7],
            [["Tell me about your first patient", "Raconte-moi ton premier patient"], "deep", ["*He smiles for the first time tonight.* A goose. A very angry goose.", "*Il sourit pour la première fois ce soir.* Une oie. Une oie très en colère."], "laugh", 7]]),
        ] },
        { title: ["Good morning", "Bonjour"], memory: ["Pepper pulled through 🐕", "Pepper s'en est sortie 🐕"], scene: "park", beats: [
          S("love", ["She's okay! Pepper's okay! She ate breakfast and stole my sandwich!", "Elle va bien ! Pepper va bien ! Elle a mangé et volé mon sandwich !"]),
          C("love", ["I couldn't have done that night without you.", "Je n'aurais pas tenu cette nuit sans toi."], [
            [["We make a good team", "On fait une bonne équipe"], "sweet", ["The best team. Paws in!", "La meilleure. Pattes au centre !"], "love", 8],
            [["You owe me a sandwich", "Tu me dois un sandwich"], "funny", ["Two! With extra pickles!", "Deux ! Avec plein de cornichons !"], "laugh", 7]]),
        ] },
      ],
    },
    m11: {
      name: "Ines", role: ["Cinema projectionist", "Projectionniste"], emoji: "🎬", color: "#7a5cff",
      bio: ["Runs the Moonbeam Cinema. Narrates her life like a film trailer.", "Fait tourner le Cinéma Moonbeam. Raconte sa vie comme une bande-annonce."],
      likes: { glam: .8, chic: .8, edgy: .4, sporty: -.5 }, drink: "boba", tones: { deep: 5, funny: 5, bold: 3, sweet: 3, chill: 1 },
      pers: { k: "dreamy", sass: -2, gossip: 2, romance: 1, date: "cafe" },
      taste: { love: ["glam", "music", "art"], like: ["sweet", "pretty", "rare"], dislike: ["sporty", "fish"], hate: ["junk", "slimy"] },
      look: { skin: 2, bodyType: "fem", hairStyle: "wavy", hairColor: 7, eyes: 2, facialHair: "none" }, house: "h-m11",
      hello: { love: [["*In a world… where one outfit changed everything…*", "*Dans un monde… où une tenue a tout changé…*"]], like: [["Very leading-role energy today.", "Très « premier rôle » aujourd'hui."]], meh: [["Supporting-character outfit. It's okay!", "Tenue de second rôle. C'est pas grave !"]] },
      react: { good: [["Chef's kiss. Roll credits.", "Parfait. Générique."]], ok: [["Mm, plot twist.", "Mm, rebondissement."]], bad: [["Cut! Cut!", "Coupez ! Coupez !"]] },
      compliment: [["Stop, you'll make me cry like the end of a rom-com.", "Arrête, je vais pleurer comme à la fin d'une comédie romantique."]],
      small: [
        C("happy", ["What genre would your life be?", "Ta vie serait quel genre de film ?"], [
          [["Cosy mystery", "Polar cosy"], "deep"], [["Chaotic comedy", "Comédie chaotique"], "funny"], [["Rom-com, obviously 😉", "Comédie romantique, évidemment 😉"], "flirty"]]),
      ],
      story: [
        { title: ["The broken projector", "Le projecteur cassé"], memory: ["Fixing the Moonbeam projector 🎞️", "Réparer le projecteur du Moonbeam 🎞️"], scene: "cinema", beats: [
          S("sad", ["The projector died. Mid-film. Forty people booed. I wanted to evaporate.", "Le projecteur est mort. En plein film. Quarante personnes ont hué. J'ai voulu disparaître."]),
          C("sad", ["What do I do?", "Je fais quoi ?"], [
            [["Shadow puppets until it's fixed!", "Ombres chinoises en attendant !"], "funny", ["*You do a very bad rabbit. The crowd cheers.*", "*Tu fais un lapin raté. La salle applaudit.*"], "laugh", 7],
            [["Breathe. We'll fix it together.", "Respire. On le répare ensemble."], "sweet", ["Okay. Hand me the tiny screwdriver.", "D'accord. Passe-moi le petit tournevis."], "happy", 6]]),
        ] },
        { title: ["Ines's short film", "Le court-métrage d'Ines"], memory: ["Starring in Ines's short film 🎥", "Jouer dans le court-métrage d'Ines 🎥"], scene: "cinema", beats: [
          S("shy", ["I'm making my own short film. I need a lead. It's you. You're the lead.", "Je tourne mon propre court-métrage. Il me faut un premier rôle. C'est toi."]),
          C("happy", ["Can you cry on cue?", "Tu sais pleurer sur commande ?"], [
            [["Watch me. *thinks of dropped ice cream*", "Regarde. *pense à une glace tombée*"], "funny", ["Oscar. Immediately.", "Oscar. Immédiatement."], "laugh", 6],
            [["I'll try my best for you", "Je ferai de mon mieux pour toi"], "sweet", ["That's all a director can ask.", "C'est tout ce qu'une réalisatrice peut demander."], "love", 6]]),
        ] },
        { title: ["Premiere", "Avant-première"], memory: ["Premiere night at the Moonbeam ⭐", "Avant-première au Moonbeam ⭐"], scene: "cinema", beats: [
          S("love", ["*The lights dim. Your face fills the screen. The audience laughs at all the right moments.*", "*Les lumières baissent. Ton visage remplit l'écran. Le public rit aux bons moments.*"]),
          C("love", ["They loved it. WE did that.", "Ils ont adoré. C'est NOUS qui avons fait ça."], [
            [["Sequel?", "Une suite ?"], "bold", ["Sequel. Trilogy. Extended universe.", "Une suite. Une trilogie. Un univers étendu."], "laugh", 8],
            [["You're a real director now", "Tu es une vraie réalisatrice"], "sweet", ["…I am, aren't I?", "…C'est vrai, hein ?"], "love", 8]]),
        ] },
      ],
    },
    m12: {
      name: FR ? "Vieux Hugo" : "Old Hugo", role: ["Fisherman", "Pêcheur"], emoji: "🎣", color: "#5a7f9e",
      bio: ["Has fished Lake Lumi for fifty years. Claims to have seen the Moon sturgeon twice.", "Pêche au lac Lumi depuis cinquante ans. Dit avoir vu l'esturgeon lunaire deux fois."],
      likes: { cozy: 1, sporty: .4, boho: .4, glam: -.8 }, drink: "coffee", tones: { chill: 6, deep: 5, funny: 3, sweet: 2, bold: -2 },
      pers: { k: "calm", sass: -2, gossip: -1, romance: 0, date: "picnic" },
      taste: { love: ["fish", "coffee", "rare"], like: ["savory", "cozy"], dislike: ["glam", "pretty"], hate: [] },
      look: { skin: 3, bodyType: "masc", hairStyle: "buzz", hairColor: 9, eyes: 4, facialHair: "beard" }, house: "h-m12",
      hello: { love: [["Hah. You look ready for anything today.", "Hah. Tu as l'air prêt·e à tout aujourd'hui."]], like: [["Morning. Good day for it.", "Bonjour. Belle journée pour ça."]], meh: [["Hm. Not lake clothes, those.", "Hm. C'est pas une tenue de lac, ça."]] },
      react: { good: [["Heh. Wise.", "Heh. Sage."]], ok: [["Mm.", "Mm."]], bad: [["Too loud, kid.", "Trop bruyant, petit."]] },
      compliment: [["Heh. Haven't heard that in a while.", "Heh. Ça faisait longtemps qu'on ne m'avait pas dit ça."]],
      small: [
        C("neutral", ["Patience is the only bait that never runs out.", "La patience est le seul appât qui ne s'épuise jamais."], [
          [["I'll remember that", "Je m'en souviendrai"], "deep"], [["Worms also help", "Les vers aussi, ça aide"], "funny"], [["*sit quietly beside him*", "*s'asseoir en silence à côté*"], "chill"]]),
      ],
      story: [
        { title: ["First lesson", "Première leçon"], memory: ["Fishing lesson with Old Hugo 🎣", "Leçon de pêche avec le vieux Hugo 🎣"], scene: "lake", beats: [
          S("neutral", ["You hold the rod like a baguette. Loosen up. The fish can feel worry.", "Tu tiens la canne comme une baguette. Détends-toi. Les poissons sentent l'inquiétude."]),
          C("happy", ["Feel that? That's the lake breathing.", "Tu sens ? C'est le lac qui respire."], [
            [["…I feel it", "…Je le sens"], "deep", ["Good. Now you're fishing.", "Bien. Maintenant, tu pêches."], "happy", 6],
            [["I feel a mosquito", "Je sens un moustique"], "funny", ["Heh. That too.", "Heh. Ça aussi."], "laugh", 4]]),
        ] },
        { title: ["The lantern", "La lanterne"], memory: ["Hugo's story of the lake lantern 🏮", "L'histoire de la lanterne du lac 🏮"], scene: "lake", beats: [
          S("neutral", ["You've seen it too, haven't you? The light, out on the water, when the moon is full.", "Tu l'as vue aussi, hein ? La lumière sur l'eau, les nuits de pleine lune."]),
          S("sad", ["My Margot used to say it was the town remembering itself. Back when we had the festival.", "Ma Margot disait que c'était la ville qui se souvenait d'elle-même. À l'époque de la fête."]),
          C("sad", ["Nobody's lit the lanterns since she passed.", "Personne n'a allumé les lanternes depuis qu'elle est partie."], [
            [["Maybe we could, together", "On pourrait, ensemble"], "sweet", ["…Maybe. Maybe it's time.", "…Peut-être. Peut-être qu'il est temps."], "shy", 7],
            [["Tell me about Margot", "Parle-moi de Margot"], "deep", ["*He talks until the sun goes down.*", "*Il parle jusqu'au coucher du soleil.*"], "love", 8]]),
        ] },
        { title: ["The big one", "Le gros"], memory: ["Hugo's catch of the decade 🐟", "La prise de la décennie de Hugo 🐟"], scene: "lake", beats: [
          S("surprised", ["IT'S HIM! Grab the net! Fifty years, kid! FIFTY YEARS!", "C'EST LUI ! L'épuisette ! Cinquante ans, petit ! CINQUANTE ANS !"]),
          C("love", ["*The giant fish glimmers… and Hugo lets it go.* …Some things should stay a legend.", "*Le poisson géant scintille… et Hugo le relâche.* …Certaines choses doivent rester des légendes."], [
            [["Margot would've loved that", "Margot aurait adoré"], "deep", ["*He wipes his eyes.* She would.", "*Il s'essuie les yeux.* Oui."], "love", 8],
            [["Nobody's going to believe us", "Personne ne va nous croire"], "funny", ["Good. Our secret.", "Tant mieux. Notre secret."], "laugh", 7]]),
        ] },
      ],
    },
    m13: {
      name: "Sora", role: ["Florist", "Fleuriste"], emoji: "🌷", color: "#6fbf73",
      bio: ["Grows flowers that shouldn't grow here. Talks to them. They seem to listen.", "Fait pousser des fleurs qui ne devraient pas pousser ici. Leur parle. Elles semblent écouter."],
      likes: { boho: 1, cute: .8, cozy: .5, edgy: -.5 }, drink: "matcha", tones: { sweet: 6, chill: 5, deep: 4, funny: 2, bold: -2 },
      pers: { k: "kind", sass: -5, gossip: -2, romance: 1, date: "picnic" },
      taste: { love: ["flowers", "pretty", "cozy"], like: ["sweet", "art", "cute"], dislike: ["spicy", "fish"], hate: ["junk", "slimy"] },
      look: { skin: 1, bodyType: "fem", hairStyle: "braids", hairColor: 2, eyes: 2, facialHair: "none" }, house: "h-m13",
      hello: { love: [["You look like a spring morning!", "Tu ressembles à un matin de printemps !"]], like: [["Such pretty colours on you.", "De si jolies couleurs sur toi."]], meh: [["Oh, hello! Long day?", "Oh, coucou ! Longue journée ?"]] },
      react: { good: [["That's lovely.", "C'est adorable."]], ok: [["Mm, maybe!", "Mm, peut-être !"]], bad: [["Oh… oh dear.", "Oh… oh là là."]] },
      compliment: [["Oh! You're too sweet. Take a daisy!", "Oh ! Trop gentil·le. Prends une marguerite !"]],
      small: [
        C("happy", ["If you were a flower, which?", "Si tu étais une fleur, laquelle ?"], [
          [["A sunflower, always facing the light", "Un tournesol, toujours vers la lumière"], "deep"], [["A cactus flower. Prickly but cute.", "Une fleur de cactus. Piquante mais mignonne."], "funny"], [["Whatever you'd pick for me", "Celle que tu choisirais pour moi"], "sweet"]]),
      ],
      story: [
        { title: ["The wilting rose", "La rose fanée"], memory: ["Saving Sora's rose 🌹", "Sauver la rose de Sora 🌹"], scene: "shop", beats: [
          S("sad", ["My grandmother's rose bush is wilting. I've tried everything.", "Le rosier de ma grand-mère se fane. J'ai tout essayé."]),
          C("sad", ["Do you think plants feel sad?", "Tu crois que les plantes peuvent être tristes ?"], [
            [["Maybe it misses the sun. Let's move it.", "Il lui manque peut-être le soleil. Déplaçons-le."], "deep", ["…The window. Of course. Thank you.", "…La fenêtre. Bien sûr. Merci."], "happy", 6],
            [["Sing to it. Badly. Plants love that.", "Chante-lui. Faux. Les plantes adorent."], "funny", ["*You both sing. A new bud appears by the end of the week.*", "*Vous chantez. Un bourgeon apparaît en fin de semaine.*"], "laugh", 6]]),
        ] },
        { title: ["Night garden", "Le jardin de nuit"], memory: ["Moonflowers with Sora 🌙", "Fleurs de lune avec Sora 🌙"], scene: "park", beats: [
          S("shy", ["Moonflowers only open at night. Want to watch with me?", "Les fleurs de lune ne s'ouvrent que la nuit. Tu veux regarder avec moi ?"]),
          C("love", ["*The petals unfurl, glowing pale.* …Isn't it magic?", "*Les pétales s'ouvrent, pâles et lumineux.* …C'est magique, non ?"], [
            [["The most magic thing I've seen", "La chose la plus magique que j'aie vue"], "sweet", ["I'm glad I saw it with you.", "Je suis content·e de l'avoir vu avec toi."], "love", 7],
            [["Can they grow by the lake?", "Elles pousseraient au bord du lac ?"], "deep", ["…For the festival. Oh! That's a wonderful idea!", "…Pour la fête. Oh ! Quelle merveilleuse idée !"], "surprised", 7]]),
        ] },
        { title: ["The flower show", "Le concours floral"], memory: ["Sora's ribbon at the flower show 🎀", "Le ruban de Sora au concours 🎀"], scene: "fair", beats: [
          S("love", ["First prize! A real blue ribbon! For the rose you saved!", "Premier prix ! Un vrai ruban bleu ! Pour la rose que tu as sauvée !"]),
          C("love", ["Half this ribbon is yours.", "La moitié de ce ruban est à toi."], [
            [["The rose did all the work", "C'est la rose qui a tout fait"], "sweet", ["*She tucks a petal into your pocket.*", "*Elle glisse un pétale dans ta poche.*"], "love", 8],
            [["I'll take the left half", "Je prends la moitié gauche"], "funny", ["Ha! Deal!", "Ha ! Marché conclu !"], "laugh", 7]]),
        ] },
      ],
    },
    m14: {
      name: "Valentina", role: ["Fashion designer", "Créatrice de mode"], emoji: "🧵", color: "#d4af37",
      bio: ["Left Milan for 'inspiration'. Finds Petalbrook charming. Finds your outfits… a project.", "A quitté Milan pour « l'inspiration ». Trouve Petalbrook charmant. Trouve tes tenues… perfectibles."],
      likes: { glam: 1, chic: 1, edgy: .3, cozy: -.4, sporty: -.6 }, drink: "coffee", tones: { bold: 6, funny: 3, deep: 3, sweet: -2, chill: 0 },
      pers: { k: "sassy", sass: 6, gossip: 4, romance: 1, date: "bistro" },
      taste: { love: ["fashion", "glam", "rare"], like: ["pretty", "art", "coffee"], dislike: ["cozy", "cute", "sporty"], hate: ["junk", "fish"] },
      look: { skin: 1, bodyType: "fem", hairStyle: "curtain", hairColor: 0, eyes: 1, facialHair: "none" }, house: null,
      hello: { love: [["Finalmente. Someone in this town understands silhouette.", "Finalmente. Quelqu'un dans cette ville comprend la silhouette."]], like: [["Not terrible. I'd change the shoes.", "Pas terrible… enfin, pas mal. Je changerais les chaussures."]], meh: [["Darling. No.", "Chéri·e. Non."]] },
      react: { good: [["Bold. I approve.", "Osé. J'approuve."]], ok: [["Hm. Acceptable.", "Hm. Acceptable."]], bad: [["Darling. Please.", "Chéri·e. S'il te plaît."]] },
      compliment: [["I know. But it's nice to hear.", "Je sais. Mais c'est agréable à entendre."]],
      small: [
        C("meh", ["Yuki says Petal & Thread is 'curated'. I say it's a jumble sale. Thoughts?", "Yuki dit que Petal & Thread est « sélectif ». Moi je dis brocante. Ton avis ?"], [
          [["Brutal. Correct, but brutal.", "Brutal. Juste, mais brutal."], "sassy"], [["You two should design something together", "Vous devriez créer quelque chose ensemble"], "deep"], [["I like it there…", "Moi j'aime bien…"], "sweet"]]),
      ],
      story: [
        { title: ["The rival", "La rivale"], memory: ["Valentina vs. Yuki, round one ✂️", "Valentina contre Yuki, premier round ✂️"], scene: "studio", beats: [
          S("meh", ["That student — Yuki — copied my collar. My signature collar. In Petalbrook!", "Cette étudiante — Yuki — a copié mon col. Mon col signature. À Petalbrook !"]),
          C("meh", ["Whose side are you on?", "Tu es de quel côté ?"], [
            [["Yours. That collar is iconic.", "Le tien. Ce col est iconique."], "bold", ["See? Taste. You have it.", "Tu vois ? Du goût. Tu en as."], "happy", 6],
            [["Maybe she was inspired by you. That's a compliment.", "Peut-être qu'elle s'est inspirée de toi. C'est un compliment."], "deep", ["…Hm. I hadn't thought of it like that.", "…Hm. Je n'avais pas vu ça comme ça."], "surprised", 6]]),
        ] },
        { title: ["The collaboration", "La collaboration"], memory: ["The Valentina × Yuki sketch 📐", "Le croquis Valentina × Yuki 📐"], scene: "studio", beats: [
          S("shy", ["I spoke to Yuki. We… may be designing a piece together. Don't make that face.", "J'ai parlé à Yuki. On… dessine peut-être une pièce ensemble. Ne fais pas cette tête."]),
          C("happy", ["It needs a muse. Stand there. Don't slouch.", "Il faut une muse. Mets-toi là. Tiens-toi droit·e."], [
            [["*strike a pose*", "*prendre la pose*"], "bold", ["Perfetto. Hold it. Hold it…", "Perfetto. Ne bouge plus…"], "laugh", 6],
            [["Is it going to be gold?", "Ce sera doré ?"], "funny", ["Darling. Everything is gold eventually.", "Chéri·e. Tout finit par être doré."], "laugh", 6]]),
        ] },
        { title: ["Runway", "Le défilé"], memory: ["Walking Valentina's runway ✨", "Défiler pour Valentina ✨"], scene: "runway", beats: [
          S("love", ["*The plaza is a runway tonight. The gold piece shimmers. You wear it.*", "*La place est un podium ce soir. La pièce dorée scintille. C'est toi qui la portes.*"]),
          C("love", ["Milan never felt like this. Thank you, cara.", "Milan ne m'a jamais fait cet effet. Merci, cara."], [
            [["Petalbrook suits you", "Petalbrook te va bien"], "sweet", ["…It does, doesn't it?", "…C'est vrai, hein ?"], "love", 8],
            [["Next stop: Paris?", "Prochaine étape : Paris ?"], "bold", ["Next stop: wherever you're walking.", "Prochaine étape : là où tu défiles."], "love", 8]]),
        ] },
      ],
    },
    m15: {
      name: "Benji", role: ["Postman", "Facteur"], emoji: "📮", color: "#ff6a5a",
      bio: ["Delivers every letter in Petalbrook. Reads none of them. (Reads the postcards.)", "Distribue toutes les lettres de Petalbrook. N'en lit aucune. (Lit les cartes postales.)"],
      likes: { sporty: 1, cute: .6, cozy: .4, glam: -.3 }, drink: "chai", tones: { funny: 6, sweet: 4, chill: 4, bold: 2, deep: 1 },
      pers: { k: "cheerful", sass: 0, gossip: 5, romance: 1, date: "cafe" },
      taste: { love: ["sweet", "sporty"], like: ["food", "music", "cute"], dislike: ["slimy"], hate: ["junk"] },
      look: { skin: 4, bodyType: "masc", hairStyle: "fade", hairColor: 5, eyes: 0, facialHair: "none" }, house: "h-m15",
      hello: { love: [["Special delivery: you, looking AMAZING!", "Livraison spéciale : toi, SUPERBE !"]], like: [["Ooh, nice outfit!", "Ooh, jolie tenue !"]], meh: [["Hey! Busy day?", "Salut ! Grosse journée ?"]] },
      react: { good: [["HA! Love it!", "HA ! J'adore !"]], ok: [["Fair, fair.", "Pas faux."]], bad: [["Oof.", "Aïe."]] },
      compliment: [["Aw, you just made my whole route!", "Oh, tu viens d'illuminer toute ma tournée !"]],
      small: [
        C("laugh", ["A postcard from Hugo's cousin said— no. I've said too much.", "Une carte postale du cousin de Hugo disait— non. J'en ai trop dit."], [
          [["SAY MORE.", "CONTINUE."], "bold"], [["Benji! Privacy!", "Benji ! La vie privée !"], "deep"], [["I'll never tell 🤐", "Motus et bouche cousue 🤐"], "funny"]]),
      ],
      story: [
        { title: ["The lost letter", "La lettre perdue"], memory: ["Delivering the lost letter 💌", "Livrer la lettre perdue 💌"], scene: "station", beats: [
          S("sad", ["A letter with no address. Just: 'To the person who sits by the café window.'", "Une lettre sans adresse. Juste : « À la personne assise près de la vitrine du café. »"]),
          C("happy", ["Help me figure out who it's for?", "Tu m'aides à trouver le destinataire ?"], [
            [["Mara! She's always by the window!", "Mara ! Elle est toujours près de la vitrine !"], "bold", ["Detective Jade! Let's go!", "Détective Jade ! On y va !"], "laugh", 6],
            [["Maybe it's for whoever needs it most", "Peut-être pour qui en a le plus besoin"], "deep", ["…That's a lovely way to see it.", "…C'est une jolie façon de voir les choses."], "shy", 6]]),
        ] },
        { title: ["Rainy route", "Tournée sous la pluie"], memory: ["The soggy mail route ☔", "La tournée trempée ☔"], scene: "station", beats: [
          S("sad", ["My bike chain snapped and it's pouring. Forty letters to go.", "Ma chaîne de vélo a cassé et il pleut des cordes. Quarante lettres à livrer."]),
          C("happy", ["Will you… carry half?", "Tu… en portes la moitié ?"], [
            [["Race you to Lena's!", "Course jusque chez Lena !"], "bold", ["You're ON!", "C'est parti !"], "laugh", 7],
            [["Give me the heavy ones", "Donne-moi les plus lourdes"], "sweet", ["You're a lifesaver!", "Tu me sauves la vie !"], "love", 6]]),
        ] },
        { title: ["Benji's letter", "La lettre de Benji"], memory: ["A letter addressed to me 📮", "Une lettre à mon nom 📮"], scene: "window", beats: [
          S("shy", ["I deliver everybody's letters. Nobody ever writes to the postman. So… I wrote one to you.", "Je livre les lettres de tout le monde. Personne n'écrit jamais au facteur. Alors… je t'en ai écrit une."]),
          C("love", ["*'Thanks for making my route the best part of my day.'*", "*« Merci de rendre ma tournée le meilleur moment de ma journée. »*"], [
            [["I'll write back. Every week.", "Je te répondrai. Chaque semaine."], "sweet", ["Then I'll finally have mail! 📬", "Alors j'aurai enfin du courrier ! 📬"], "love", 8],
            [["Did you read your own postcard?", "T'as lu ta propre carte postale ?"], "funny", ["…Twice. Don't tell anyone.", "…Deux fois. Ne le dis à personne."], "laugh", 7]]),
        ] },
      ],
    },
  };

  // build Social.CAST entries in the current language
  const SKINS_I = ["#ffe0c4", "#f3c9a0", "#e0ac80", "#c68863", "#a06a44", "#7a4a2b"];
  const HAIRS_I = ["#3b2f2a", "#5b3a29", "#8a5a2b", "#c69a4c", "#e0c08a", "#222222", "#b5523b", "#7a3b6a", "#d8d0c8", "#bfbfbf"];
  const EYES_I = ["#4a3b42", "#5b3a29", "#3b5a3b", "#3b5a7a", "#6b6b6b"];
  const seeds = {};
  Object.entries(V).forEach(([id, v]) => {
    Social.CAST[id] = {
      name: v.name, role: L(v.role), emoji: v.emoji, color: v.color, bio: L(v.bio), likes: v.likes, drink: v.drink, tones: v.tones,
      hello: { love: LL(v.hello.love), like: LL(v.hello.like), meh: LL(v.hello.meh) },
      react: { good: LL(v.react.good), ok: LL(v.react.ok), bad: LL(v.react.bad) },
      compliment: LL(v.compliment), small: v.small,
      story: v.story.map(ch => ({ title: L(ch.title), memory: L(ch.memory), scene: ch.scene, beats: ch.beats })),
    };
    const lk = v.look;
    seeds[id] = { skin: SKINS_I[lk.skin], bodyType: lk.bodyType, hairStyle: lk.hairStyle, hairColor: HAIRS_I[lk.hairColor] || "#8a5a2b", eyes: EYES_I[lk.eyes],
      facialHair: lk.facialHair, makeup: lk.bodyType === "fem" ? { lip: "#e0798f", blush: "#ef9a9a", lashes: true } : { lip: "#b07a6a", blush: "#d98a7a", lashes: false } };
  });
  window.Villagers = { V, seeds, ids: Object.keys(V),
    pers: Object.fromEntries(Object.entries(V).map(([id, v]) => [id, v.pers])),
    taste: Object.fromEntries(Object.entries(V).map(([id, v]) => [id, v.taste])) };
})();
