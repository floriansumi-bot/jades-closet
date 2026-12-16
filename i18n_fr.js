/* i18n_fr.js — la version française de Petalbrook.
 * Loaded after the data files and before app.js. When the language is French
 * it swaps the dialogue/town data for French versions, and a DOM translator
 * (in i18n.js) handles the interface strings. */
(function () {
  const S = (m, s) => ({ m, s });
  const C = (m, s, c) => ({ m, s, c: c.map(([t, tone, r, rm, d]) => ({ t, tone, r, rm, d })) });

  const CAST = {
    m1: {
      role: "Peintre",
      bio: "Peint des inconnus au café quand elle croit que personne ne regarde. Voix douce, couleurs fortes.",
      hello: {
        love: ["Oh… on dirait un tableau aujourd'hui. Bouge pas !", "Ta tenue a un air de matin de printemps. J'adore."],
        like: ["Jolie tenue ! Les couleurs te ressemblent.", "Ooh, ça te va bien."],
        meh: ["Oh ! Salut. C'est… un choix audacieux.", "Hmm, très… pratique aujourd'hui ?"],
      },
      react: {
        good: ["C'est vraiment beau, ce que tu dis.", "Ok, il faut que je peigne cette idée.", "Tu comprends. Tu comprends vraiment. 🥹"],
        ok: ["Haha, c'est vrai !", "Mm, je vois ce que tu veux dire."],
        bad: ["Oh… haha. D'accord.", "C'est un peu fort pour moi 😅"],
      },
      compliment: ["Attends, vraiment ? J'ai cousu ce haut moi-même… 🥺", "Arrête, tu me fais rougir."],
      small: [
        C("happy", "Si ton humeur du jour était une couleur, ce serait laquelle ?", [
          ["Lilas doux, comme le début de soirée", "deep"], ["Vert fluo. J'ai bu trois cafés", "funny"], ["La couleur que tu portes 😉", "bold"]]),
        C("shy", "Tu t'assieds parfois juste pour… regarder les gens ? C'est bizarre ?", [
          ["Pas bizarre. Chacun est une histoire", "deep"], ["Seulement si tu les dessines après 😏", "funny"], ["Tout le temps. C'est cosy", "chill"]]),
      ],
      story: [
        { title: "Le croquis", memory: "Le croquis de moi par Mara ✏️", beats: [
          S("shy", "Bon, j'avoue… je t'ai peut-être dessiné·e. La semaine passée. Près de la fenêtre."),
          S("neutral", "*Elle fait glisser un carnet sur la table. C'est toi, en train de rire, un café à la main.*"),
          C("shy", "C'est… flippant ? Tu peux me dire si c'est flippant.", [
            ["C'est magnifique. Je peux le garder ?", "sweet", "Vraiment ? …Oui. Prends-le ! Je le signe comme une vraie artiste.", "love", 7],
            ["Flippant seulement si t'as raté mon bon profil 😌", "funny", "Ha ! Tous tes profils sont bons. C'est ça le problème.", "laugh", 5],
            ["Un peu. Demande la prochaine fois ?", "chill", "C'est juste. Promis, je demanderai 🌸", "happy", 3]]),
          S("happy", "La prochaine fois, tu poses. Pour de vrai. Avec un chapeau."),
        ] },
        { title: "Peinture et panique", memory: "Mara a dit oui à la galerie 🖼️", beats: [
          S("sad", "La Petite Galerie m'offre un mur. Un mur entier. Pour mes tableaux."),
          S("sad", "Et j'ai dit que j'allais réfléchir. Ce qui veut dire non. Parce que… et si les gens détestent ?"),
          C("sad", "Dis-moi que je dramatise.", [
            ["T'as peur, tu dramatises pas. C'est normal d'avoir peur", "sweet", "…D'accord. La peur, c'est normal. Je peux faire avec.", "happy", 6],
            ["Les gens vont adorer. Moi j'adore déjà.", "deep", "Tu sais toujours quoi dire. C'est agaçant. Merci.", "shy", 6],
            ["Écris-leur OUI. Maintenant. Je tiens ton téléphone", "bold", "ATTENDS— ok ok ok. Envoyé. Oh non. Oh OUI.", "surprised", 4]]),
          C("happy", "Tu viendras ? Au vernissage ?", [
            ["Premier rang. J'apporte des fleurs 💐", "sweet", "Des fleurs ! À un vernissage ! T'es la meilleure personne.", "love", 5],
            ["Seulement s'il y a des snacks gratuits", "funny", "Il y aura des petits cubes de fromage. J'ai vérifié.", "laugh", 4]]),
        ] },
        { title: "Le vernissage", memory: "Le vernissage à la Petite Galerie 🎨", beats: [
          S("surprised", "T'es venu·e ! T'es vraiment venu·e. Et sur ton trente-et-un !"),
          S("happy", "*Ses tableaux illuminent le mur — le café, la fenêtre, les habitués… et un de toi.*"),
          S("shy", "Celui-là s'appelle « Ami·e ». C'est le premier que j'ai fini sans le détester."),
          C("love", "Merci de m'avoir rendue courageuse.", [
            ["Tu l'as toujours été. J'étais juste à côté de toi", "sweet", "…Je pleure pas, c'est la térébenthine.", "love", 8],
            ["Signe mon programme, artiste célèbre ✍️", "funny", "*Elle signe avec un petit cœur.* Mon premier autographe !", "laugh", 6],
            ["Je suis tellement fier·ère de toi.", "deep", "Redis-le dans dix ans quand je serai au Louvre.", "happy", 7]]),
        ] },
      ],
    },
    m2: {
      role: "Étudiante en mode",
      bio: "Dit ce que tout le monde pense, en plus méchant et en plus drôle. En secret, la personne la plus douce de la pièce.",
      hello: {
        love: ["Ok. OK. Qui t'a stylé·e ? C'était moi ? On dirait moi.", "Enfin quelqu'un dans ce café qui comprend les silhouettes."],
        like: ["Pas mal. Pas mal du tout.", "Je le porterais. C'est mon plus gros compliment."],
        meh: ["…Il faut qu'on parle de cette tenue.", "Courageux. Raté, mais courageux."],
      },
      react: {
        good: ["HA. Ok, t'es drôle.", "Voilà pourquoi je te parle.", "Réponse iconique. Notée."],
        ok: ["Bon. Acceptable.", "Mm. Ça pourrait être pire."],
        bad: ["C'est le truc le plus beige qu'on m'ait jamais dit.", "Non. Juste non. 😐"],
      },
      compliment: ["Je sais. Mais redis-le.", "…Merci. Rends pas ça bizarre. (C'est du vintage.)"],
      small: [
        C("meh", "Cite un crime de mode que tu commettrais exprès.", [
          ["Chaussettes et sandales, comme œuvre d'art", "bold"], ["Tout en rose, tous les jours", "sweet"], ["Pyjama au café. Regarde-moi faire.", "funny"]]),
        C("neutral", "Sois honnête. Ma frange, c'est trop ?", [
          ["C'est une déclaration. Garde-la", "bold"], ["Trop ? C'est même pas ASSEZ", "funny"], ["Tant que tu te sens bien", "sweet"]]),
      ],
      story: [
        { title: "La critique", memory: "La critique du carnet de Yuki ✂️", beats: [
          S("meh", "Je présente ma mini-collection vendredi. Ma prof a trouvé mes croquis « sages ». SAGES."),
          C("meh", "Regarde et dis-moi la vérité. Pas la gentille. La vraie.", [
            ["La veste est incroyable. Le reste se cache derrière.", "deep", "…Pff. T'as raison. C'est vraiment utile. T'es QUI, toi ?", "surprised", 6],
            ["Plus de volume. Des manches énormes. Le chaos.", "bold", "Des manches énormes. Le chaos. OUI. Je note.", "laugh", 7],
            ["C'est parfait, change rien", "sweet", "C'est gentil et totalement inutile. Réessaie la prochaine fois.", "meh", 1]]),
          S("happy", "Ok. T'es officiellement mon deuxième avis. Le premier, c'est moi, évidemment."),
        ] },
        { title: "La mannequin s'est désistée", memory: "Essayages avec Yuki 📏", beats: [
          S("surprised", "Catastrophe. Ma mannequin pour le défilé s'est désistée. Intoxication. Sushis. Tragique."),
          S("neutral", "*Elle te regarde de haut en bas. Lentement. Professionnellement.*"),
          C("happy", "T'as la démarche. Je t'ai vu·e marcher jusqu'au comptoir. Marche pour moi.", [
            ["Moi ? Sur un podium ? …Ok, OUI", "bold", "Voilà l'énergie. Les essayages commencent demain.", "laugh", 8],
            ["Seulement si je garde la tenue", "funny", "Tu négocies déjà. T'es fait·e pour ça. Marché conclu.", "happy", 6],
            ["Je stresse… mais pour toi, d'accord", "sweet", "Stresse pas. Je vais te rendre irréel·le.", "shy", 4]]),
        ] },
        { title: "Le défilé", memory: "Défiler pour Yuki 👠", beats: [
          S("surprised", "T'étais INCROYABLE. La prof a dit « pas sage ». PAS SAGE !"),
          S("shy", "Je… fais pas vraiment ça d'habitude. Le truc de l'amitié. Les gens me trouvent souvent « trop »."),
          C("shy", "Alors, euh. Merci d'être « trop » avec moi.", [
            ["T'es parfaite comme t'es. Club des « trop » pour toujours", "bold", "Club des « trop ». Je nous fais des vestes.", "love", 8],
            ["Câlin. Je demande pas la permission.", "sweet", "Pff. Bon. …Ok, c'est agréable. Le dis à personne.", "shy", 8],
            ["Qui d'autre te dirait que ta frange est parfaite ?", "funny", "Personne, littéralement. T'es coincé·e avec moi.", "laugh", 7]]),
        ] },
      ],
    },
    m3: {
      role: "DJ",
      bio: "Mixe le vendredi soir au café. Rit assez fort pour rendre la machine à espresso jalouse.",
      hello: {
        love: ["STOP. T'as l'air du personnage principal. Tourne ! Tourne pour moi !", "Ta tenue a une ligne de basse. Je l'entends."],
        like: ["Ayy, trop bien !", "Mignon ! Très toi."],
        meh: ["T'as l'air… confortable ? Genre sac de couchage.", "Look tranquille aujourd'hui. Jour de repos, respect."],
      },
      react: {
        good: ["HAHAHA. Arrête. Je pleure.", "Ouiii, c'est ça que je dis !", "Ok, on est meilleur·es ami·es maintenant, c'est la règle."],
        ok: ["Haha, ok ok.", "Ouais, ouais."],
        bad: ["…oh. Ok, ambiance cassée 😅", "Bouuuh. Je rigole. Un peu."],
      },
      compliment: ["Merciii ! Même énergie, chéri·e.", "T'as remarqué les boucles d'oreilles ?! Enfin quelqu'un !"],
      small: [
        C("happy", "Vite ! Une chanson pour entrer dans une fête. Laquelle ?", [
          ["Un truc dramatique avec un changement de ton", "bold"], ["Un truc qui fait danser tout le monde, même mamie", "sweet"], ["La musique de Mario Kart, évidemment", "funny"]]),
        C("laugh", "Honnêtement, tu sais danser ?", [
          ["Comme si personne ne regardait. Parce qu'ils partent 😂", "funny"], ["Tu m'apprends ?", "sweet"], ["Mieux que toi. Battle. Maintenant.", "bold"]]),
      ],
      story: [
        { title: "Le trac du vendredi", memory: "Le set du vendredi d'Aïsha 🎧", beats: [
          S("sad", "Rigole pas. J'ai mixé ici vingt fois et j'ai toujours mal au ventre avant chaque set."),
          C("sad", "Comment tu te calmes quand ton cœur fait brrrrr ?", [
            ["Respire. Puis imagine tout le monde en pyjama", "funny", "En pyjama ! Théo en pyjama ! Ok, ça aide.", "laugh", 7],
            ["Cherche-moi. Je serai celle ou celui qui danse mal", "sweet", "Deal. T'es mon ancre. Danse encore plus mal.", "happy", 6],
            ["Le trac, c'est que ça compte pour toi. C'est bon signe.", "deep", "Hm. J'aime bien. Que ça compte, c'est le meilleur.", "happy", 4]]),
        ] },
        { title: "La playlist", memory: "Préparer la playlist du festival 🎶", beats: [
          S("happy", "J'ai été bookée pour le festival d'été ! La petite scène, mais QUAND MÊME."),
          S("neutral", "Il me faut un morceau totalement inattendu dans mon set. Un coup de théâtre."),
          C("happy", "Aide-moi. C'est quoi, le coup de théâtre ?", [
            ["Une berceuse remixée. Tout le monde pleure ET danse", "deep", "Un drop de berceuse… génial. Je te le vole.", "surprised", 6],
            ["La machine à espresso du café. Samplée.", "funny", "LA MACHINE. Pssshhht— boum. C'est un tube.", "laugh", 8],
            ["Ta propre chanson. Je sais que t'en as une.", "bold", "…Comment tu sais ? Ok. Peut-être. PEUT-ÊTRE.", "shy", 7]]),
        ] },
        { title: "La grande scène", memory: "Aïsha sur la grande scène 🌟", beats: [
          S("surprised", "Ils m'ont mise sur la GRANDE scène. Quelqu'un a annulé. La GRANDE."),
          S("happy", "*La foule hurle. En plein set, elle attrape le micro.*"),
          S("love", "Le prochain morceau, c'est pour quelqu'un au premier rang. Tu te reconnaîtras. 💛"),
          C("love", "*Après le show, elle court vers toi, rayonnante.* T'as entendu ?! T'as ENTENDU ?!", [
            ["Toute la ville a entendu. T'étais incroyable", "bold", "J'étais incroyable ! ON était incroyables !", "laugh", 8],
            ["J'ai pleuré. Beaucoup. En public 🥹", "sweet", "Tant mieux ! Moi aussi ! En coulisses ! Gros sanglots !", "love", 8],
            ["Signe mon front, superstar", "funny", "*Elle le fait vraiment.* Ne le lave jamais.", "laugh", 7]]),
        ] },
      ],
    },
    m4: {
      role: "Coureuse",
      bio: "Court le matin, grignote l'après-midi. T'encourage même quand tu fais juste tes lacets.",
      hello: {
        love: ["T'es TROP belle tenue ! Genre prêt·e à gagner une course !", "Cosy ET mignon ? Apprends-moi !"],
        like: ["Jolie tenue ! 💛", "J'adore sur toi !"],
        meh: ["Ooh, chic ! Moi je trébucherais là-dedans, honnêtement.", "Très habillé·e ! Moi je suis en leggings, je me sens nulle lol"],
      },
      react: {
        good: ["Ooooh, j'adore !", "Haha, t'es la meilleure personne !", "Ça a fait ma journée 💛"],
        ok: ["Haha, c'est vrai !", "Ooh, d'accord !"],
        bad: ["Oh… haha, c'est un peu intense 😅", "Hmm, je sais pas trop."],
      },
      compliment: ["Vraiment ?! Je les ai eus en soldes ! 🥹", "Merci !! T'es trop gentil·le."],
      small: [
        C("happy", "Ton snack préféré après une longue journée ?", [
          ["Une tartine avec beaucoup trop de beurre", "chill"], ["N'importe quoi, partagé avec des ami·es", "sweet"], ["Pizza froide à minuit. Aucun regret", "funny"]]),
        C("neutral", "J'essaie de me lever à 6h tous les jours. T'en penses quoi ?", [
          ["Tu vas y arriver ! Je t'enverrai un message", "sweet"], ["6h, c'est un mythe. Ça existe pas", "funny"], ["Courir avec toi ? …Redemande-moi demain", "chill"]]),
      ],
      story: [
        { title: "Le plan de course", memory: "Fabriquer la pancarte à paillettes de Lena ✨", beats: [
          S("happy", "Je me suis inscrite à mon premier semi-marathon ! 21 kilomètres ! Exprès !"),
          C("happy", "Tu me ferais… une pancarte ? Pour l'arrivée ?", [
            ["« COURS LENA COURS » en paillettes. Évidemment", "sweet", "DES PAILLETTES ! Je pleure déjà et j'ai même pas commencé !", "love", 7],
            ["« Pire défilé de l'année » 😂", "funny", "Hahaha, je vais tellement rire que je vais tomber !", "laugh", 6],
            ["Je cours le dernier kilomètre avec toi", "bold", "Tu ferais ça ?! Dans ta tenue de café ?!", "surprised", 5]]),
        ] },
        { title: "La cheville", memory: "Kiné et chocolat chaud avec Lena 🍫", beats: [
          S("sad", "*Lena a une attelle à la cheville et un chocolat chaud intact.*"),
          S("sad", "Je me suis tordu la cheville à l'entraînement. Pas de course pendant quatre semaines. La course est dans cinq."),
          C("sad", "Je devrais peut-être… abandonner.", [
            ["Repose-toi d'abord. La course peut attendre, et moi aussi", "sweet", "…D'accord. Repos. Avec toi. Et des snacks.", "shy", 7],
            ["Cinq semaines, c'est assez. On fait ta kiné ensemble", "bold", "Ensemble ? …Ok. Ok ! Team Lena !", "happy", 6],
            ["T'as le droit d'être triste un moment.", "deep", "Merci de pas dire « tout arrive pour une raison ».", "happy", 7]]),
        ] },
        { title: "La ligne d'arrivée", memory: "L'arrivée de Lena 🏅", beats: [
          S("surprised", "*Kilomètre 21. Lena voit ta pancarte à paillettes et SPRINTE.*"),
          S("love", "JE L'AI FAIT ! Je l'ai fait et j'ai même pas pleuré avant— ok là je pleure !"),
          C("love", "T'étais là tous les jours. Même les jours de kiné ennuyeux.", [
            ["C'est ça, les ami·es 💛", "sweet", "Meilleur·es ami·es. Dis meilleur·es ami·es.", "love", 8],
            ["Marathon complet l'an prochain ? 😏", "funny", "T'OSES pas. …Peut-être. Ok oui.", "laugh", 7],
            ["Je suis tellement fier·ère de toi.", "deep", "*Elle te serre fort, la médaille cliquette.* Moi aussi. De nous.", "love", 8]]),
        ] },
      ],
    },
    m5: {
      role: "Barista",
      bio: "Tient le comptoir. Écrit de minuscules poèmes sur les manchons des gobelets et fait semblant que non.",
      hello: {
        love: ["Bonjour, chef-d'œuvre. Comme d'habitude ?", "Beau look. Calme, chaleureux. Comme un bon chai."],
        like: ["Joli look aujourd'hui.", "Salut ! Très classe."],
        meh: ["Choix intéressant. Très… bruyant pour 9h.", "Hm. C'est un café cosy, tu sais."],
      },
      react: {
        good: ["Ha. Elle est bonne.", "Je vais la mettre dans un poème. Pas de procès.", "Mon client préféré. Le dis pas aux autres."],
        ok: ["Pourquoi pas.", "Mm. Bien."],
        bad: ["…Je vais faire comme si j'avais rien entendu.", "Beaucoup d'énergie avant le café."],
      },
      compliment: ["Merci. Le tablier fait presque tout le travail.", "Ha. Tu devrais me voir sans les taches de café."],
      small: [
        C("neutral", "La meilleure chose qui t'est arrivée aujourd'hui ? Les petites choses comptent.", [
          ["La lumière à travers la fenêtre, là", "deep"], ["J'ai trouvé une frite tiède dans mon sac 🍟", "funny"], ["Voir tout le monde ici, honnêtement", "sweet"]]),
        C("happy", "Pluie ou soleil ?", [
          ["Pluie. Un livre, nulle part où aller", "chill"], ["Orage. Du drame !", "bold"], ["Soleil, mais seulement avec une glace", "funny"]]),
      ],
      story: [
        { title: "Les manchons", memory: "Le poème de Théo sur mon gobelet ☕", beats: [
          S("neutral", "*Il y a quelque chose d'écrit sur ton gobelet :* la porte tinte / et le matin / se souvient de ton nom"),
          S("shy", "Ah. Celui-là n'était pas… C'était pour le gobelet. Pas pour toi. Les gobelets aiment les poèmes."),
          C("shy", "Tu peux le jeter. C'est rien.", [
            ["Je le garde. Encadré.", "sweet", "…Encadré. D'accord. Alors je devrai en écrire de meilleurs.", "shy", 7],
            ["Et les gobelets, ils répondent ?", "funny", "*Il rit, vraiment.* Seulement l'espresso. Très amer.", "laugh", 6],
            ["Tu devrais les partager. Ils sont vraiment beaux.", "deep", "Peut-être. Peut-être un jour.", "happy", 6]]),
        ] },
        { title: "Après la fermeture", memory: "Après la fermeture au café 🌙", beats: [
          S("neutral", "*C'est après la fermeture. Théo empile les chaises et ne te demande pas de partir.*"),
          S("sad", "Le patron veut vendre. Quelqu'un veut en faire un magasin de téléphones."),
          C("sad", "C'est ici que tout le monde s'est trouvé. Tu vois ?", [
            ["Alors on se bat. Pétition, vente de gâteaux, tout", "bold", "Une vente de gâteaux contre un magasin de téléphones. J'adore. On y va.", "laugh", 7],
            ["Quoi qu'il arrive, on se retrouvera toujours", "sweet", "…Ouais. Ouais, c'est vrai.", "shy", 7],
            ["Raconte-moi ce que ça représente pour toi.", "deep", "*Il parle pendant une heure. Tu écoutes.* Merci. J'en avais besoin.", "happy", 8]]),
        ] },
        { title: "Scène ouverte", memory: "La scène ouverte de Théo 🎤", beats: [
          S("happy", "On a réussi. La scène ouverte a récolté assez pour garder le café. Tout le monde est venu."),
          S("shy", "Et maintenant c'est mon tour. Je lis les poèmes des gobelets. À voix haute. Merde."),
          C("shy", "*Avant de monter :* Un conseil ?", [
            ["Lis celui de la porte qui tinte en premier", "sweet", "*Il le lit, et te regarde au dernier vers.* Merci.", "love", 8],
            ["Imagine tout le monde en croissant 🥐", "funny", "Une salle de croissants. Ok. Les croissants, je gère.", "laugh", 7],
            ["Sois juste toi. C'est ça qu'on aime.", "deep", "*La salle applaudit. Il est tout rouge.* J'accepte.", "happy", 8]]),
        ] },
      ],
    },
  };

  const GENERIC = {
    role: "Habitué·e", bio: "Nouveau ou nouvelle en ville. Commande quelque chose de différent chaque jour.",
    hello: {
      love: ["Waouh. Ok. Tu es superbe aujourd'hui !", "Cette tenue ! Je veux tous les détails."],
      like: ["Jolie tenue !", "Ooh, ça te va bien."],
      meh: ["Tenue intéressante aujourd'hui !", "Hmm, pas sûr·e du mélange, mais c'est toi qui vois !"],
    },
    react: { good: ["Haha, j'adore !", "Ok, t'es ma personne préférée ici.", "Oui ! Exactement !"], ok: ["Haha, pas faux.", "Mm, c'est vrai."], bad: ["Oh… d'accord 😅", "Hmm, pas trop mon truc."] },
    compliment: ["Ooh, merci !", "Arrête, t'es trop gentil·le 🥹"],
    small: [],
    story: [
      { title: "L'échange de boissons", memory: "Le grand échange de boissons avec {name} 🥤", scene: "counter", beats: [
        S("surprised", "Oh non — je crois que j'ai pris ta boisson. Et toi la mienne. Et on les a bues toutes les deux."),
        C("happy", "On échange, ou on vit dangereusement ?", [
          ["On vit dangereusement. Santé !", "bold", "Santé ! C'est comme ça que naissent les grandes amitiés.", "laugh", 6],
          ["On échange, mais la prochaine tournée est pour moi", "sweet", "Marché conclu ! Je m'en souviendrai.", "happy", 6],
          ["Honnêtement, la tienne est meilleure", "funny", "JE SAIS. Goût impeccable.", "laugh", 6]]),
      ] },
      { title: "Une mauvaise journée", memory: "Thérapie-gâteau avec {name} 🍰", scene: "window", beats: [
        S("sad", "Désolé·e, je suis silencieux·se aujourd'hui. Tout va de travers depuis ce matin."),
        C("sad", "On peut juste… s'asseoir un moment ?", [
          ["Bien sûr. Aussi longtemps que tu veux.", "deep", "…Merci. Ça m'aide plus que tu crois.", "shy", 7],
          ["S'asseoir ET un gâteau. Je vais chercher un gâteau.", "sweet", "Un gâteau. Oui. T'es génial·e.", "happy", 7],
          ["Tu veux entendre ma pire journée ? Elle est terrible", "funny", "…Ok, elle EST terrible. Haha. Ça va mieux.", "laugh", 6]]),
      ] },
      { title: "Talent secret", memory: "Le numéro de jonglage secret de {name} 🥐", scene: "stage", beats: [
        S("shy", "Bon. Je l'ai jamais montré à personne. Je sais jongler. Genre, vraiment."),
        S("happy", "*{name} jongle avec trois sucres, une cuillère et un croissant.*"),
        C("laugh", "Sois honnête. Niveau cirque ?", [
          ["Niveau cirque. Standing ovation 👏", "sweet", "*Salue.* Merci, merci !", "love", 8],
          ["Ajoute un quatrième croissant. Vas-y.", "bold", "…Oh non. *des miettes partout* ÇA VALAIT LE COUP.", "laugh", 8],
          ["Apprends-moi. Tout de suite.", "chill", "Leçon un : on lâche tout. Littéralement.", "laugh", 7]]),
      ] },
    ],
  };

  const SHARED_SMALL = [
    C("happy", "T'as fait quoi ce week-end ?", [["J'ai regardé une série en entier", "chill"], ["J'ai dansé jusqu'à 3h du matin", "bold"], ["J'ai fait des biscuits avec ma grand-mère", "sweet"]]),
    C("neutral", "Si tu pouvais vivre n'importe où, ce serait où ?", [["Tokyo. Néons et ramen", "bold"], ["Un chalet avec un chat", "chill"], ["Là où sont mes ami·es", "sweet"]]),
    C("happy", "Tu crois aux horoscopes ?", [["Totalement. Ça explique TOUT", "funny"], ["C'est marrant, mais non", "chill"], ["Dis-moi ton signe et je te lis", "bold"]]),
    C("neutral", "C'est quoi ton film doudou ?", [["Un film qui me fait pleurer à chaque fois", "deep"], ["N'importe quoi avec un animal qui parle", "funny"], ["Ce qui passe, avec des snacks", "chill"]]),
    C("laugh", "Avis tranché. Ananas sur la pizza ?", [["Oui, et je me battrai pour", "bold"], ["Seulement à 2h du matin", "funny"], ["Chacun ses goûts", "chill"]]),
    C("happy", "Un truc dont t'es fier·ère ces temps ?", [["Être enfin gentil·le avec moi-même", "deep"], ["J'ai gardé une plante en vie. Deux semaines !", "funny"], ["Avoir aidé un·e ami·e à déménager", "sweet"]]),
    C("neutral", "Du matin ou du soir ?", [["Du soir. Les idées viennent à 2h", "deep"], ["Ni l'un ni l'autre. Je suis de la sieste", "funny"], ["Du matin, avec un café tranquille", "chill"]]),
    C("happy", "Quelle chanson t'as dans la tête là ?", [["Une ballade triste. En boucle.", "deep"], ["Un jingle de pub. Au secours.", "funny"], ["Un truc sur lequel je veux danser", "bold"]]),
    C("neutral", "Tu sais garder un secret ?", [["Comme un coffre-fort", "deep"], ["…Définis « garder »", "funny"], ["Essaie pour voir 😏", "bold"]]),
    C("happy", "Une journée libre parfaite. Vas-y.", [["Friperie, puis long déjeuner", "chill"], ["Road trip, sans plan", "bold"], ["Pique-nique avec tous ceux que j'aime", "sweet"]]),
  ];

  const GREET = [
    ["Oh, salut ! Je crois qu'on se connaît pas. Moi c'est {name}.", "Salut ! C'est ta première fois ici ?"],
    ["Hé, te revoilà ! Ça fait plaisir.", "Oh salut ! Ça va ?"],
    ["Coucouuu ! Assieds-toi, assieds-toi.", "Te voilà ! J'espérais que tu viennes."],
    ["Ma personne préférée ! Viens là.", "Enfin ! Je t'ai gardé une place."],
    ["MEILLEUR·E AMI·E. Viens ici.", "Voilà ma personne ! 💛"],
  ];
  const BYE = ["Bon, je te laisse. À plus !", "C'était chouette. Même heure demain ?", "On se parle plus tard ! 💛"];

  const HANGOUTS = {
    picnic:  { label: "Pique-nique", beats: [
      S("happy", "*Vous étalez une couverture sous un arbre.* Cette couverture est officiellement notre royaume."),
      C("happy", "On mange quoi en premier ?", [["Des fraises 🍓", "sweet"], ["Le dessert d'abord. Les règles, c'est surfait.", "funny"], ["On regarde les nuages d'abord", "chill"]]),
      S("love", "Meilleur après-midi. Même heure la semaine prochaine ?")] },
    thrift:  { label: "Friperie", beats: [
      S("laugh", "Mission : trouver la PIRE tenue du magasin pour l'autre."),
      C("happy", "Ok, montre-moi ce que t'as trouvé.", [["Une veste de cowboy à paillettes 🤠", "funny"], ["En fait… celle-là est magnifique sur toi", "sweet"], ["Tenues assorties. Engagement total.", "bold"]]),
      S("happy", "On les porte. Demain. Ensemble.")] },
    karaoke: { label: "Karaoké", beats: [
      S("laugh", "*Le micro grince.* Duo ? Tu choisis la chanson."),
      C("happy", "On chante quoi ?", [["La ballade d'amour la plus kitsch", "funny"], ["Une qu'on connaît par cœur", "sweet"], ["Celle avec la note impossible", "bold"]]),
      S("love", "J'ai plus de voix. Ça valait le coup.")] },
    fair:    { label: "Fête foraine", beats: [
      S("happy", "*Des lumières, de la musique, l'odeur de barbe à papa.* Ok. On commence où ?"),
      C("surprised", "Grande roue ou manège qui fait peur ?", [["Grande roue, vue sur le coucher de soleil", "deep"], ["Celui qui fait peur. Tu me tiens la main ?", "bold"], ["Ni l'un ni l'autre. Barbe à papa.", "funny"]]),
      S("love", "Cette journée va direct dans mon journal.")] },
  };

  const DAY_VIBE_LINES = {
    cute: "Inspiration du jour : pastel, nœuds, douceur.",
    chic: "Aujourd'hui, c'est… élégant. Ajusté. Énergie café noir.",
    cozy: "Ciel gris, tasses chaudes. Une journée tricot.",
    edgy: "Orage prévu. Temps à cuir.",
    glam: "Il paraît qu'il y a une fête ce soir. Brillez en conséquence.",
    sporty: "Ensoleillé et frais. Temps à baskets.",
    boho: "Le soleil est là, les fleurs aussi. Très festival.",
  };

  const CHATTER = [
    ["T'as vu le coucher de soleil hier ?", "On aurait dit une pêche. Une grosse pêche endormie."],
    ["Je crois que la fontaine m'aime bien.", "Elle t'a éclaboussé·e deux fois. C'est de l'amour."],
    ["Nouvelle coupe ?", "Chut, je fais semblant que c'était voulu."],
    ["Café tout à l'heure ?", "Café toujours."],
    ["T'as rencontré la nouvelle personne du village ?", "Oui ! Super goût vestimentaire."],
    ["J'ai encore vu Toffu faire de la photosynthèse.", "Il vit sa meilleure vie, honnêtement."],
    ["C'est moi ou il fait frais ?", "C'est toi. T'es en short."],
    ["J'ai fait un rêve trop bizarre.", "J'étais dedans ?"],
    ["T'entends de la musique ?", "C'est Aïsha qui répète. Encore."],
    ["Pebble n'a pas bougé depuis trois jours.", "Respect."],
    ["Je suis en quête de snacks.", "Emmène-moi."],
    ["Ta tenue est trop mignonne aujourd'hui !", "Arrête, c'est toi la plus mignonne."],
    ["T'as goûté le chai ?", "Le chai de Théo répare tout."],
    ["J'ai perdu mon parapluie.", "Lumi s'en sert comme tente."],
  ];
  const OUTDOOR_HI = ["Oh, salut !", "Coucou toi !", "Ooh, regarde qui voilà !", "Saluuut !", "Bonjour ! …ou bonsoir, je sais plus."];
  const REQUEST_LINES = {
    vibe: ["Tu pourrais porter quelque chose de {v} pour moi aujourd'hui ? J'ai besoin d'inspiration !", "Je suis d'humeur {v}. Tu me montres un look {v} tout à l'heure ?", "Habille-toi {v} et viens me trouver. S'il te plaît ? 🙏"],
    drink: ["Je ferais n'importe quoi pour un {d} là…", "C'est bizarre de rêver d'un {d} ? Je demande pour moi.", "Si quelqu'un m'apportait un {d}, je lui devrais tout."],
  };
  const REQUEST_DONE = ["T'as pas oublié ! T'es génial·e 💖", "OUI. C'est exactement ça. Merci !", "Ok, t'es officiellement ma personne préférée."];
  const FOLLOW_LINES = {
    cafe: ["Rendez-vous café ! Je prends une viennoiserie.", "On s'assied près de la fenêtre."],
    boutique: ["Ooh, shopping ! Je serai honnête sur tout.", "Essaie le truc bizarre. Fais-moi confiance."],
    nest: ["Imagine ce canapé chez toi…", "Ta maison a besoin d'une boule disco. Je dis ça, je dis rien."],
    hall: ["Bonjour, Madame la mairesse ! …Elle te salue toi, pas moi.", "La mairie me donne l'impression d'avoir fait une bêtise."],
    home: ["Alors c'est chez toi ! Trop mignon !", "Je prends la place confortable."],
    plaza: ["On fait un vœu à la fontaine.", "Moment d'observation des gens."],
    park: ["L'étang est tellement calme aujourd'hui.", "Le dernier au banc a perdu !"],
    station: ["Tu irais où si tu montais dedans ?", "J'adore le petit train."],
  };
  const LETTERS = {
    m1: ["Cher·ère {me},\nJ'ai peint la vitrine du café au lever du soleil et j'ai pensé à toi. Tu viens la voir ?\n— Mara 🎨",
         "{me} !\nJ'ai trouvé une couleur aujourd'hui qui ressemble exactement à ton rire. C'est bizarre ? C'est un joli jaune.\n— Mara",
         "Coucou {me},\nMerci d'être patient·e avec mes jours timides. Ils sont plus courts quand t'es là.\n— Mara 🌸"],
    m2: ["{me},\nTa tenue d'hier ? Elle m'a inspiré trois croquis. Prends pas la grosse tête.\n— Yuki ✂️",
         "À mon deuxième avis,\nJe joins un petit quelque chose. Tu en auras besoin pour mon prochain défilé.\n— Y.",
         "{me},\nJ'ai parlé de toi à ma prof. Elle a dit « qui ? ». J'ai dit « ma muse ». Pff. Oublie que j'ai écrit ça.\n— Yuki"],
    m3: ["{me} !!!\nLe set de vendredi était TROP bien parce que tu dansais mal au premier rang. Continue pour toujours.\n— Aïsha 🎧",
         "Yo {me},\nJ'ai fait une playlist qui s'appelle « se balader dans Petalbrook avec {me} ». Elle est trop bien.\n— Aïsha",
         "{me} !\nVoilà un petit truc pour chez toi. Mets-le quelque part de bruyant.\n— A 💛"],
    m4: ["Coucou {me} !!\nJ'ai couru 10 km ce matin en pensant à nos plans snacks tout du long. Priorités !\n— Lena 🏃‍♀️",
         "Cher·ère {me},\nMerci de m'avoir encouragée. Même les jours lents. Surtout les jours lents.\n— Lena 💛",
         "{me} !\nJ'ai fait trop de muffins. C'est faux, je les ai faits pour toi.\n— Lena 🧁"],
    m5: ["{me},\nla bouilloire chante / les chaises attendent / ta tasse est prête\n— Théo ☕",
         "Salut {me},\nSi tu passes tôt demain, le premier chai est pour moi.\n— T.",
         "{me},\nJ'en ai écrit un sur la pluie. T'es dans le troisième vers. Demande pas lequel.\n— Théo"],
    generic: ["Coucou {me} !\nJe voulais juste dire que Petalbrook est plus chaleureux depuis ton arrivée.\n— {name}",
              "{me} !\nJ'ai vu un truc aujourd'hui qui m'a fait penser à toi. Petit cadeau !\n— {name}",
              "Cher·ère {me},\nMerci de toujours me dire bonjour. Ça compte beaucoup.\n— {name} ✨"],
  };
  const MAYOR_LETTERS = {
    welcome: "Cher·ère {me},\nBienvenue à Petalbrook ! J'espère que ta première nuit sous la tente était douillette. Voici quelques pétales pour bien t'installer.\n— Odile, la mairesse 🌿",
    upgrade: "Cher·ère {me},\nLes artisans me disent que ta nouvelle maison est ravissante. Petalbrook a de la chance de t'avoir !\n— Odile, la mairesse",
  };

  /* ---------------- town ---------------- */
  const INTRO = [
    { m: "neutral", s: "*Le petit train s'arrête dans un soupir. Un panneau en bois indique : PETALBROOK — 6 habitants (bientôt 7 !)*" },
    { m: "surprised", s: "Oh ! Oh ! Tu dois être notre nouvel·le habitant·e ! Bienvenue, bienvenue à Petalbrook !" },
    { m: "happy", s: "Je suis Odile, la mairesse. Et aussi la factrice. Et aussi la jardinière. C'est un petit village." },
    { m: "happy", s: "Alors — comment on t'appelle ?" },
    { fn: "name" },
    { m: "love", s: "{me} ! Quel joli prénom. Il te va bien." },
    { m: "neutral", s: "Avant de rencontrer tout le monde, assurons-nous que tu ressembles exactement à TOI." },
    { fn: "look" },
    { m: "happy", s: "Parfait. Ta nouvelle maison est juste après la place. C'est, euh… une tente. Pour l'instant. 🏕️" },
    { m: "neutral", s: "Qu'est-ce que t'en dis ?", c: [
      { t: "Une tente ? J'adore le camping !", tone: "sweet", r: "Voilà l'esprit ! Tu vas te plaire ici.", rm: "love" },
      { t: "…Une tente ?", tone: "funny", r: "Une TRÈS belle tente ! Avec une porte ! Enfin, un rabat.", rm: "laugh" },
      { t: "Les tentes, c'est cosy. Je vais la rendre mignonne.", tone: "chill", r: "J'en doute pas une seconde. Ta valise a beaucoup de style.", rm: "happy" }] },
    { m: "happy", s: "Fais-toi des ami·es, aide le village, et nos artisans en feront une vraie maison. Ici, tout fonctionne aux 🌸 pétales — les petits mercis du village." },
    { m: "love", s: "Voici 150 🌸 pour commencer. Et ta valise de vêtements, bien sûr !" },
    { m: "happy", s: "Tout le monde traîne au Café Lumière et sur la place. Va dire bonjour — et habille-toi bien. Ici, les gens remarquent !" },
  ];
  const MAYOR_LINES = [
    "Belle journée à Petalbrook, non ?", "Il paraît que le café a un nouveau gâteau. Le dis pas à mon médecin.",
    "Les artisans sont prêts quand tu veux ! Apporte juste des pétales.", "Tout le monde parle de tes tenues, tu sais.",
    "T'as arrosé quelque chose aujourd'hui ? Moi non plus.", "Petalbrook devient plus joli chaque jour depuis que t'es là.",
  ];
  const PLACE_LABELS = { hall: "Mairie", boutique: "Pétale & Fil", cafe: "Café Lumière", plaza: "Place", home: "Maison", nest: "Le Nid Déco", park: "Parc des Saules", station: "Gare" };
  const HOUSE_NAMES = ["Tente", "Cabane", "Chalet", "Maison de rêve"];
  const TASKS = {
    vibe: v => `Porte quelque chose de ${v.label} ${v.emoji}`, talk2: () => "Discute avec 2 habitant·es 💬", treat: () => "Offre une boisson à quelqu'un 🎁",
    comp: () => "Fais un compliment à quelqu'un 💖", slay: () => "Sors avec un score de style de 70+ 💅", park: () => "Promène-toi au Parc des Saules 🌳",
    decor: () => "Place un meuble 🛋️", look: () => "Enregistre un nouveau look 💾", change: () => "Change de tenue et ressors 👗",
    pat: () => "Dis bonjour à une petite créature 🌱", favour: () => "Rends service à quelqu'un 💭",
  };
  const STARTER = { s_meet: "Rencontre 3 habitant·es", s_furni: "Achète ton premier meuble au Nid Déco", s_story: "Écoute l'histoire de quelqu'un", s_house: "Transforme ta tente en cabane" };
  const FURNI = {
    bed: "Lit douillet", sofa: "Canapé en velours", chair: "Chaise en bois", monstera: "Monstera", cactus: "Petit cactus", tulips: "Pot de tulipes",
    bouquet: "Bouquet", tv: "Télé rétro", guitar: "Guitare", piano: "Clavier", teddy: "Ours en peluche", candles: "Bougies", books: "Pile de livres",
    lamp: "Lanterne en papier", cake: "Présentoir à gâteau", tub: "Baignoire à pattes", disco: "Boule disco", tree: "Petit sapin", computer: "Ordinateur",
    basket: "Panier à linge", globe: "Globe", gift: "Boîte cadeau", painting: "Tableau encadré", mirror: "Miroir mural", clock: "Horloge", window: "Fenêtre",
    star: "Étoile lumineuse", armchair: "Fauteuil", table: "Table à manger", coffee: "Table basse", desk: "Bureau", bookshelf: "Bibliothèque",
    dresser: "Coiffeuse", nightstand: "Table de chevet", lampfloor: "Lampadaire", fridge: "Frigo rétro", stove: "Cuisinière mignonne", counter: "Plan de travail",
    aquarium: "Aquarium", record: "Tourne-disque", beanbag: "Pouf poire", catbed: "Chat dans son panier", easel: "Chevalet", rug: "Tapis rond",
    shelf: "Étagère murale", neon: "Cœur néon", poster: "Affiche de concert", fairy: "Guirlande lumineuse", plush_toffu: "Peluche Toffu", plush_pebble: "Peluche Pebble", plush_chamomile: "Peluche Chamomile", plush_lumi: "Peluche Lumi",
    g_m1: "Le portrait de toi par Mara", g_m2: "Le kit de couture de Yuki", g_m3: "La radio d'Aïsha", g_m4: "La médaille de Lena", g_m5: "La machine à espresso de Théo",
  };
  const WALLS = { cream: "Crème", stripes: "Rayures bonbon", gingham: "Vichy menthe", stars: "Étoiles lilas", hearts: "Cœurs pêche", night: "Ciel de nuit" };
  const FLOORS = { wood: "Bois miel", checker: "Damier rose", grass: "Tapis herbe", marble: "Marbre", cloud: "Moquette nuage" };
  const BOUTIQUE = ["Sweat lavande", "Blouse cerise", "T-shirt soleil", "Débardeur rayé", "Caraco satiné", "Pull forêt", "Pantalon cargo", "Jupe de tennis",
    "Jupe vichy", "Pattes d'eph noires", "Cycliste", "Robe longue beurre", "Robe de soirée velours", "Robe nuisette menthe", "Doudoune", "Gilet crème",
    "Trench rose", "Bottes plateformes", "Talons pailletés", "Sandales en plastique", "Bonnet fraise", "Serre-tête marguerites", "Chapeau de paille",
    "Collier de perles", "Lunettes cœur", "Mini sac", "Haut marin menthe", "Mini plissée noire", "Sweat nuage", "Haut portefeuille indigo",
    "Robe à volants lavande", "Robe tablier à carreaux", "Veste kimono marine", "Plateformes blanches", "Pantalon large crème", "Béret noir",
    "Barrettes étoiles", "Chaussettes hautes lilas", "Blouse à volants en dentelle", "Mocassins marron"];

  /* ---------------- mascots ---------------- */
  const MASCOTS = {
    toffu: { blurb: "Un petit bloc de tofu tout doux. Très tremblotant, très poli.",
      lines: ["Toffu agite sa pousse vers toi.", "Toffu fait un petit saut. Tremble tremble.", "Toffu essaie de faire de la photosynthèse. Ça avance.", "Toffu admire ta tenue, la pousse frémissante."] },
    pebble: { blurb: "Fait la sieste au bord de l'étang. N'a jamais été pressé.",
      lines: ["Pebble ouvre un œil. Puis le referme. Approbation.", "Pebble fait la sieste. Une coccinelle fait la sieste sur Pebble.", "Pebble bâille un tout petit bâillement.", "La mousse de Pebble a une nouvelle fleur aujourd'hui."] },
    chamomile: { blurb: "Un escargot avec une tasse de thé en guise de coquille. Toujours un peu fumant.",
      lines: ["Chamomile t'offre une gorgée de sa coquille. C'est… de la camomille.", "Chamomile va quelque part. Lentement. Très lentement.", "La tasse de Chamomile fume joyeusement.", "Chamomile cligne ses yeux sur tiges en regardant tes chaussures."] },
    lumi: { blurb: "Un papillon de nuit tout duveteux avec une petite lanterne. Adore tout ce qui brille.",
      lines: ["Lumi volette autour de ta tête, lanterne allumée.", "Lumi se pose sur ton épaule. Ça chatouille.", "Lumi est très intéressé·e par tes boucles d'oreilles.", "Lumi lève sa lanterne pour que tu voies mieux ta tenue."] },
  };

  /* ---------------- labels in data ---------------- */
  const VIBES = { cute: "Mignon", chic: "Chic", cozy: "Cosy", edgy: "Rebelle", glam: "Glam", sporty: "Sport", boho: "Bohème" };
  const TONES = { sweet: "Douce", funny: "Drôle", deep: "Profonde", bold: "Osée", chill: "Zen" };
  const DRINKS = { coffee: "Flat white", matcha: "Matcha latte", boba: "Bubble tea taro", hotchoc: "Chocolat chaud", chai: "Chai latte" };
  const LEVELS = ["Inconnu·e", "Connaissance", "Ami·e", "Ami·e proche", "Meilleur·e ami·e"];

  function apply() {
    const Soc = window.Social, Twn = window.Town, Sty = window.Style, Mas = window.Mascots;
    Object.entries(CAST).forEach(([id, fr]) => {
      const base = Soc.CAST[id]; if (!base) return;
      Object.assign(base, { role: fr.role, bio: fr.bio, hello: fr.hello, react: fr.react, compliment: fr.compliment, small: fr.small });
      base.story = base.story.map((st, k) => ({ ...st, ...fr.story[k], scene: st.scene }));
    });
    Object.assign(Soc.GENERIC, GENERIC);
    Soc.SHARED_SMALL.splice(0, Soc.SHARED_SMALL.length, ...SHARED_SMALL);
    Soc.GREET.splice(0, Soc.GREET.length, ...GREET);
    Soc.BYE.splice(0, Soc.BYE.length, ...BYE);
    Object.entries(HANGOUTS).forEach(([k, h]) => Object.assign(Soc.HANGOUTS[k], h));
    Object.assign(Soc.DAY_VIBE_LINES, DAY_VIBE_LINES);
    Object.assign(Soc, { CHATTER, OUTDOOR_HI, REQUEST_LINES, REQUEST_DONE, FOLLOW_LINES, LETTERS, MAYOR_LETTERS });
    Object.entries(TONES).forEach(([k, v]) => { Soc.TONES[k].label = v; });
    Object.entries(DRINKS).forEach(([k, v]) => { Soc.DRINKS[k].label = v; });
    LEVELS.forEach((n, i) => { Soc.LEVELS[i].name = n; });
    Object.entries(VIBES).forEach(([k, v]) => { Sty.VIBES[k].label = v; });

    Twn.INTRO.splice(0, Twn.INTRO.length, ...INTRO);
    Twn.MAYOR_LINES.splice(0, Twn.MAYOR_LINES.length, ...MAYOR_LINES);
    Twn.MAYOR.model.name = "Mairesse Odile";
    Object.entries(PLACE_LABELS).forEach(([k, v]) => { Twn.PLACES[k].label = v; });
    HOUSE_NAMES.forEach((n, i) => { Twn.HOUSE[i].name = n; });
    Twn.TASKS.forEach(t => { if (TASKS[t.id]) t.text = TASKS[t.id]; });
    Twn.STARTER.forEach(t => { if (STARTER[t.id]) t.text = STARTER[t.id]; });
    Object.entries(FURNI).forEach(([k, v]) => { if (Twn.FURNI[k]) Twn.FURNI[k].name = v; });
    Object.entries(WALLS).forEach(([k, v]) => { Twn.WALLS[k].name = v; });
    Object.entries(FLOORS).forEach(([k, v]) => { Twn.FLOORS[k].name = v; });
    BOUTIQUE.forEach((n, i) => { if (Twn.BOUTIQUE[i]) Twn.BOUTIQUE[i][0] = n; });
    Object.entries(MASCOTS).forEach(([k, v]) => Object.assign(Mas.MASCOTS[k], v));
  }

  window.I18N_FR = { apply };
})();
