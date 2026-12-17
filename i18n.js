/* i18n.js — language switch (English / Français).
 * French: data packs from i18n_fr.js are applied before the app starts, and a
 * MutationObserver translates interface text as it appears on screen. */
(function () {
  const KEY = "jadesCloset.lang";
  let lang = "en";
  try { lang = localStorage.getItem(KEY) || ((navigator.language || "").toLowerCase().startsWith("fr") ? "fr" : "en"); } catch (_) {}

  /* exact interface strings */
  const D = {
    "Town": "Village", "Friends": "Ami·es", "Dress up": "S'habiller", "Home": "Maison", "Closet": "Dressing",
    "Jade's Closet": "Le Dressing de Jade",
    "Surprise me": "Surprends-moi", "🎲 Surprise me": "🎲 Surprends-moi", "Save look": "Enregistrer", "💾 Save look": "💾 Enregistrer",
    "Pick pieces below to try them on 👇": "Choisis des pièces ci-dessous pour les essayer 👇",
    "Tops": "Hauts", "Bottoms": "Bas", "Dresses": "Robes", "Layers": "Vestes", "Shoes": "Chaussures", "Hats": "Chapeaux", "Extras": "Accessoires",
    "Surprise me uses clean clothes for": "« Surprends-moi » utilise les vêtements propres pour",
    "Ready? Head out!": "Prêt·e ? On sort !", "New look! Show it off": "Nouveau look ! Montre-le", "Back to town": "Retour au village",
    "Fresh reactions + petals if it beats your best score today": "Nouvelles réactions + pétales s'il bat ton meilleur score du jour",
    "They've already seen this outfit today": "Ils ont déjà vu cette tenue aujourd'hui",
    "🚪 Out": "🚪 Sortir", "no vibe yet": "pas encore de style", "✨ Matches today's vibe!": "✨ Parfait pour l'ambiance du jour !",
    "Undressed": "Pas habillé·e", "Getting there": "Ça vient", "Cute": "Mignon", "Serving": "Ça envoie", "Slay": "Trop fort", "ICONIC": "ICONIQUE",
    "Talk": "Parler", "Their story": "Son histoire", "Treat": "Offrir", "Compliment": "Complimenter", "Hang out": "Sortir ensemble",
    "Talked today": "Déjà parlé aujourd'hui", "Small talk": "Bavarder", "Treated today": "Déjà offert aujourd'hui", "Done today": "Fait aujourd'hui",
    "Their look": "Son look", "At Friend level": "Au niveau Ami·e", "Go somewhere": "Aller quelque part",
    "🚶 Walk around town together": "🚶 Se balader ensemble", "👋 Say bye for now": "👋 Dire au revoir", "🚶 Walked together today": "🚶 Balade faite aujourd'hui",
    "What are they having?": "Qu'est-ce qu'on lui offre ?", "Where to?": "On va où ?",
    "Aww 💛": "Ooh 💛", "Yay! 💛": "Youpi ! 💛", "Level up!": "Niveau supérieur !",
    "Tap someone to talk, treat them to a drink or pay them a compliment.": "Touche quelqu'un pour parler, offrir une boisson ou faire un compliment.",
    "🚪 Outside": "🚪 Dehors", "MENU": "MENU", "café ♡": "café ♡",
    "💞 Your people": "💞 Tes gens", "📸 Memories": "📸 Souvenirs", "🌱 Little townsfolk": "🌱 Petites créatures",
    "friends": "ami·es", "besties 👑": "meilleur·es 👑", "memories": "souvenirs", "days": "jours",
    "Loves": "Adore", "· drinks": "· boit", "· not met yet": "· pas encore rencontré·e",
    "New neighbour": "Nouvel·le habitant·e", "Someone new moves into Petalbrook": "Quelqu'un emménage à Petalbrook",
    "📸 No memories yet. Finish someone's story chapter or hang out to fill your album.": "📸 Pas encore de souvenirs. Termine un chapitre d'histoire ou sors avec quelqu'un pour remplir ton album.",
    "Not a fan of": "Pas fan de", "Favourite drink": "Boisson préférée", "Loves talking": "Aime parler", "Chat to find out": "Discute pour le découvrir",
    "Wear different vibes to find out": "Porte différents styles pour le découvrir", "Treat them to find out": "Offre-lui une boisson pour le découvrir",
    "Story": "Histoire", "Friendship perks": "Avantages d'amitié", "Memories together": "Souvenirs ensemble",
    "Hang out, walk around town together, a gift for your home": "Sorties, balades ensemble, un cadeau pour ta maison",
    "Letters with presents in your mailbox": "Des lettres avec des cadeaux dans ta boîte",
    "A present every single morning": "Un cadeau chaque matin", "Reach 90 ❤": "Atteins 90 ❤", "Besties": "Meilleur·es ami·es", "Forever 💛": "Pour toujours 💛",
    "Done": "Fait", "Ready — talk to them!": "Prêt — va lui parler !", "Close": "Fermer", "✏️ Edit look": "✏️ Modifier le look",
    "👚 Clothes": "👚 Vêtements", "✨ Looks": "✨ Looks", "🧺 Laundry": "🧺 Lessive",
    "🔍 Search your closet…": "🔍 Chercher dans ton dressing…", "＋ Add": "＋ Ajouter", "All": "Tout", "any": "tous",
    "🧺 in wash": "🧺 au lavage", "✨ clean": "✨ propre", "try on": "essayer", "✓ wearing": "✓ porté", "in wash": "au lavage",
    "Try on": "Essayer", "Log as worn": "Marquer comme porté",
    "Use": "Utiliser", "in Dress up to track what you really wore.": "dans S'habiller pour suivre ce que tu as vraiment porté.",
    "🫧 Wash everything": "🫧 Tout laver", "Basket's empty — everything is fresh ✨": "Panier vide — tout est propre ✨",
    "Home sweet home": "Mon chez-moi", "🎨 Decorate": "🎨 Décorer", "✓ Done": "✓ Terminé", "🛏️ Sleep": "🛏️ Dormir", "Wardrobe": "Armoire",
    "Walls": "Murs", "Floor": "Sol", "No furniture in storage. Visit": "Aucun meuble en stock. Va au", "in town!": "au village !",
    "Pick something above, then tap the room. Tap placed furniture to put it back in storage.": "Choisis un objet, puis touche la pièce. Touche un meuble placé pour le ranger.",
    "That's you!": "C'est toi !", "Hair, skin, makeup — make your character look just like you.": "Cheveux, peau, maquillage — fais ton personnage à ton image.",
    "💄 Edit my look": "💄 Modifier mon look", "👗 Change outfit": "👗 Changer de tenue",
    "✅ Log today's outfit as worn (real-life laundry tracker)": "✅ Marquer la tenue du jour comme portée (suivi du linge réel)",
    "🎮 Extras": "🎮 Bonus", "Monster mode": "Mode monstre", "Walk around… then unleash the beast": "Promène-toi… puis lâche le monstre",
    "How to play": "Comment jouer", "Quick guide": "Petit guide", "Replay arrival": "Revoir l'arrivée", "Watch the intro again": "Revoir l'intro",
    "Restart friendships": "Recommencer les amitiés", "Keeps clothes, house & petals": "Garde vêtements, maison et pétales", "Sound effects": "Effets sonores",
    "On — tap to mute": "Activés — touche pour couper", "Off — tap to turn on": "Coupés — touche pour activer",
    "Language": "Langue", "Français — tap for English": "Français — touche pour l'anglais", "English — tap for French": "Anglais — touche pour le français",
    "← Back home": "← Retour maison", "Town Hall": "Mairie", "Bye, Mayor!": "Au revoir, Madame la mairesse !",
    "🌱 Settling in": "🌱 S'installer", "📋 Today's town tasks": "📋 Tâches du jour", "💭 Favours": "💭 Services",
    "Petalbrook News": "Nouvelles de Petalbrook", "outfits earn bonus love today.": "rapportent un bonus d'amitié aujourd'hui.",
    "Leave the shop": "Quitter la boutique", "Leave": "Partir", "🏠 Go decorate": "🏠 Aller décorer",
    "🪑 Furniture": "🪑 Meubles", "🧱 Wallpaper": "🧱 Papier peint", "🟫 Flooring": "🟫 Sols", "✓ Using": "✓ Utilisé", "wall": "mur", "floor": "sol",
    "New pieces every morning · you have": "Nouvelles pièces chaque matin · tu as", "· bought items go to your home storage": "· les achats vont dans ton stock maison",
    "New in your closet!": "Nouveau dans ton dressing !", "👗 Wear it now": "👗 Le porter maintenant", "Keep shopping": "Continuer le shopping",
    "📬 Mailbox": "📬 Boîte aux lettres", "No letters yet. Friends write to you once you get closer!": "Pas encore de lettres. Tes ami·es t'écriront quand vous serez plus proches !",
    "← All letters": "← Toutes les lettres", "Gift collected ✓": "Cadeau récupéré ✓",
    "A quiet day. Tomorrow, say hi to someone!": "Une journée calme. Demain, dis bonjour à quelqu'un !",
    "Cancel": "Annuler", "Save": "Enregistrer", "Delete": "Supprimer", "Remove": "Retirer", "Add to café": "Ajouter au café", "Add to closet": "Ajouter au dressing",
    "Name": "Nom", "Name it": "Donne-lui un nom", "Save ✨": "Enregistrer ✨", "💾 Save this look": "💾 Enregistrer ce look",
    "Category": "Catégorie", "Type": "Type", "Colour": "Couleur", "Pattern": "Motif", "Season": "Saison", "Photo (optional)": "Photo (facultative)",
    "✏️ Edit piece": "✏️ Modifier la pièce", "✨ New piece": "✨ Nouvelle pièce",
    "Body": "Corps", "Skin": "Peau", "Hair style": "Coiffure", "Hair colour": "Couleur des cheveux", "Eyes": "Yeux", "Facial hair": "Pilosité",
    "💄 Makeup": "💄 Maquillage", "Lipstick": "Rouge à lèvres", "Eyeshadow": "Fard à paupières", "💭 Personality": "💭 Personnalité",
    "What they do": "Ce qu'il ou elle fait", "Style they love": "Style préféré", "Talks they enjoy": "Conversations préférées",
    "💄 Your look": "💄 Ton look", "☕ New regular": "☕ Nouvel·le habitué·e",
    "femme": "féminin", "masc": "masculin", "lashes": "cils", "sparkle ✨": "paillettes ✨", "bold brows": "sourcils marqués", "extra blush": "blush en plus",
    "none": "aucune", "stubble": "barbe de 3 jours", "moustache": "moustache", "beard": "barbe",
    "solid": "uni", "stripes": "rayures", "dots": "pois", "plaid": "carreaux", "floral": "fleuri",
    "tshirt": "t-shirt", "tank": "débardeur", "cami": "caraco", "blouse": "blouse", "longsleeve": "manches longues", "sweater": "pull",
    "pants": "pantalon", "jeans": "jean", "leggings": "leggings", "skirt": "jupe", "shorts": "short", "dress": "robe", "maxi": "robe longue", "gown": "robe de soirée",
    "jacket": "veste", "cardigan": "gilet", "coat": "manteau", "sneakers": "baskets", "flats": "ballerines", "boots": "bottes", "heels": "talons", "sandals": "sandales",
    "hat": "chapeau", "beanie": "bonnet", "cap": "casquette", "headband": "serre-tête", "headscarf": "foulard", "necklace": "collier", "earrings": "boucles d'oreilles",
    "scarf": "écharpe", "glasses": "lunettes", "belt": "ceinture", "bag": "sac", "graphic": "t-shirt imprimé", "polo": "polo", "turtleneck": "col roulé", "knitvest": "gilet sans manches", "jersey": "maillot",
    "cargo": "cargo", "joggers": "jogging", "midi": "jupe midi", "culottes": "jupe-culotte", "shirtdress": "robe chemise", "knitdress": "robe en maille", "yukata": "yukata",
    "blazer": "blazer", "bomber": "bomber", "varsity": "teddy", "puffer": "doudoune", "trench": "trench", "hightops": "baskets montantes", "mules": "mules", "geta": "getas",
    "bandana": "bandana", "kanzashi": "kanzashi", "ears": "oreilles", "pearls": "perles", "chain": "chaîne", "headphones": "casque",
    "Hair style": "Coiffure", "Dip-dye ends": "Pointes colorées", "Front streak": "Mèche colorée", "Eye shape": "Forme des yeux", "freckles": "taches de rousseur", "beauty mark": "grain de beauté",
    "◕ round": "◕ ronds", "🦌 doe": "🦌 de biche", "🐱 cat-eye": "🐱 de chat", "😌 sleepy": "😌 ensommeillés",
    "spring": "printemps", "summer": "été", "fall": "automne", "winter": "hiver", "all": "toutes",
    "Life in Petalbrook 🌸": "La vie à Petalbrook 🌸", "Let's go ✨": "C'est parti ✨",
    "Drag anywhere to walk · tap a place to go there": "Glisse pour marcher · touche un endroit pour y aller",
    "🚪 Go inside": "🚪 Entrer", "📋 Notice board": "📋 Panneau d'affichage", "🚉 Station": "🚉 Gare",
    "Mayor Odile": "Mairesse Odile", "💬 Mayor Odile": "💬 Mairesse Odile", "Mayor": "Mairesse",
    "Sunny": "Ensoleillé", "Rainy": "Pluvieux", "Snowy": "Neigeux", "Petal breeze": "Brise de pétales",
    "Unlocks at Acquaintance": "Débloqué au niveau Connaissance", "Unlocks at Friend": "Débloqué au niveau Ami·e", "Unlocks at Close friend": "Débloqué au niveau Ami·e proche",
    "Painter": "Peintre", "Fashion student": "Étudiante en mode", "DJ": "DJ", "Runner": "Coureuse", "Barista": "Barista", "Regular": "Habitué·e",
    "Say hi 3 days to get a plush": "Dis bonjour 3 jours pour recevoir une peluche", "Best buds! Plush gifted 🧸": "Super potes ! Peluche offerte 🧸",
    "Already said hi today 💛": "Déjà salué aujourd'hui 💛", "👋 Say hi (+5 🌸)": "👋 Dire bonjour (+5 🌸)",
    "You have": "Tu as", "That's me ✨": "C'est moi ✨", "What's your name?": "Comment tu t'appelles ?", "Your name": "Ton prénom",
    "Welcome to Petalbrook": "Bienvenue à Petalbrook", "story": "histoire", "tap ▸": "touche ▸",
    "Couldn't save — storage full? (big photos?)": "Impossible d'enregistrer — stockage plein ? (grosses photos ?)",
    "Undress": "Déshabiller", "Take everything off": "Tout enlever", "Lock for Surprise me": "Verrouiller pour « Surprends-moi »", "Take off": "Enlever",
    "Tasks": "Tâches", "Mail": "Courrier", "Change outfit": "Changer de tenue", "Any colour": "N'importe quelle couleur", "favourite": "favori",
    "Petals — Petalbrook's currency": "Pétales — la monnaie de Petalbrook", "Style score": "Score de style",
    "Today's weather and vibe — dress for it for bonus love and petals": "Météo et ambiance du jour — habille-toi en conséquence pour un bonus",
    "Has something to tell you": "A quelque chose à te dire", "Wardrobe — change outfit": "Armoire — changer de tenue", "Send to laundry": "Mettre au lavage", "Mark clean": "Marquer propre",
    "Walk": "Marcher", "Eat heads": "Manger des têtes", "Monster!": "Monstre !",
    "Their story ": "Son histoire ",
    "Coffee run": "Café à emporter", "Brunch cutie": "Brunch mignon", "Soirée": "Soirée", "Cozy day": "Journée cosy", "Y2K baddie": "Y2K", "Matcha walk": "Balade matcha",
    "Red carpet": "Tapis rouge", "Cool girl": "Cool girl", "Picnic": "Pique-nique", "Autumn stroll": "Balade d'automne", "Beach club": "Plage", "Boss mode": "Mode boss",
    "Sporty spice": "Sportive", "Music": "Musique", "Cozy background tune": "Petite musique d'ambiance", "New friend": "Nouvel·le ami·e", "👹 Unleash the monster": "👹 Lâcher le monstre",
    "and RUN — it chomps everyone's head off. 🏃‍♀️💨": "et COURS — il croque la tête de tout le monde. 🏃‍♀️💨", "Um… where are your clothes?! 🫣": "Euh… elles sont où, tes affaires ?! 🫣", "Gallery girl": "Expo", "Untitled": "Sans titre",
  };
  // seeded clothes (so existing English saves still read in French)
  Object.assign(D, {
    "White tee": "T-shirt blanc", "Green tee": "T-shirt vert", "Black tank": "Débardeur noir", "Pink crop top": "Crop top rose", "Lilac cami": "Caraco lilas",
    "Striped blouse": "Blouse rayée", "White blouse": "Blouse blanche", "Red longsleeve": "Manches longues rouge", "Cream knit sweater": "Pull en maille crème",
    "Mustard sweater": "Pull moutarde", "Blue jeans": "Jean bleu", "Light wash jeans": "Jean clair", "Black leggings": "Leggings noirs", "Beige trousers": "Pantalon beige",
    "Plaid skirt": "Jupe à carreaux", "Black mini skirt": "Mini-jupe noire", "Pleated midi skirt": "Jupe midi plissée", "Denim shorts": "Short en jean",
    "Floral sundress": "Robe d'été fleurie", "Little black dress": "Petite robe noire", "Polka dot dress": "Robe à pois", "Red gown": "Robe de soirée rouge",
    "Sage maxi dress": "Robe longue sauge", "Camel coat": "Manteau camel", "Trench coat": "Trench", "Denim jacket": "Veste en jean",
    "Black leather jacket": "Veste en cuir noire", "Pink cardigan": "Gilet rose", "White sneakers": "Baskets blanches", "Ankle boots": "Bottines",
    "Combat boots": "Rangers", "Strappy heels": "Talons à brides", "Tan sandals": "Sandales camel", "Ballet flats": "Ballerines", "Wool beanie": "Bonnet en laine",
    "Sun hat": "Chapeau de soleil", "Pink cap": "Casquette rose", "Bow headband": "Serre-tête à nœud", "Gold necklace": "Collier doré", "Tote bag": "Tote bag",
    "Round glasses": "Lunettes rondes", "Sailor collar top": "Haut col marin", "Navy pleated mini": "Mini plissée marine",
    "Lilac oversized hoodie": "Sweat oversize lilas", "Wide-leg trousers": "Pantalon large", "Sakura wrap top": "Haut portefeuille sakura",
    "Ruffle blouse": "Blouse à volants", "Strawberry frill dress": "Robe à volants fraise", "Denim pinafore": "Robe tablier en jean",
    "Sage kimono jacket": "Veste kimono sauge", "Chunky platforms": "Plateformes", "Loafers & socks": "Mocassins et chaussettes",
    "Red beret": "Béret rouge", "Bucket hat": "Bob", "Bow clips": "Barrettes nœud", "Knee socks": "Chaussettes hautes",
    "After school": "Après les cours", "Harajuku sweet": "Harajuku sucré", "Street cozy": "Street cosy", "Tea house": "Salon de thé", "Weekend market": "Marché du week-end",
    "sailor": "col marin", "hoodie": "sweat", "wrap": "portefeuille", "ruffle": "volants", "pleated": "plissée", "wide": "large", "frilly": "à volants",
    "pinafore": "robe tablier", "kimono": "kimono", "platforms": "plateformes", "loafers": "mocassins", "beret": "béret", "bucket": "bob", "clips": "barrettes", "socks": "chaussettes",
    "hime": "princesse", "wolf": "wolf cut", "twintails": "couettes", "Silk scarf": "Foulard en soie", "Hoop earrings": "Créoles", "Brown belt": "Ceinture marron",
  });

  /* patterns for text with names/numbers in it ($1… get translated too) */
  const R = [
    [/^Day (\d+)$/, "Jour $1"],
    [/^Day (\d+) in Petalbrook is over$/, "Le jour $1 à Petalbrook est terminé"],
    [/^Day (\d+) · (.+)$/, (m, a, b) => `Jour ${a} · ${tr(b)}`],
    [/^Sweet dreams, (.+)$/, "Fais de beaux rêves, $1"],
    [/^☀️ Start day (\d+)$/, "☀️ Commencer le jour $1"],
    [/^(\d+) inside$/, "$1 à l'intérieur"],
    [/^⬆︎ upgrade!$/, "⬆︎ agrandir !"],
    [/^(\d+)×(\d+) room$/, "pièce $1×$2"],
    [/^(\d+)×(\d+) room · (\d+) wall spots$/, "pièce $1×$2 · $3 places au mur"],
    [/^Next: (.+)$/, (m, a) => `Prochaine étape : ${tr(a)}`],
    [/^Bigger room \((\d+×\d+)\) · (\d+) 🌸 at the Town Hall$/, "Pièce plus grande ($1) · $2 🌸 à la mairie"],
    [/^Drink · (\d+) 🌸$/, "Boisson · $1 🌸"],
    [/^See (.+)'s profile →$/, "Voir le profil de $1 →"],
    [/^(\d+) pieces? waiting$/, "$1 pièce(s) en attente"],
    [/^each · you have (\d+) 🌸$/, "l'unité · tu as $1 🌸"],
    [/^(.+) · (\d+) pts$/, (m, a, b) => `${tr(a)} · ${b} pts`],
    [/^Chapter (\d+)$/, "Chapitre $1"],
    [/^Add (.+)$/, (m, a) => `Ajouter : ${tr(a)}`],
    [/^🚪 Enter (.+)$/, (m, a) => `🚪 Entrer : ${tr(a)}`],
    [/^💬 (.+)$/, (m, a) => `💬 ${tr(a)}`],
    [/^👋 (.+)$/, (m, a) => `👋 ${tr(a)}`],
    [/^📬 Mailbox \((\d+)\)$/, "📬 Boîte aux lettres ($1)"],
    [/^(.+)'s (tent|cabin|cottage|dream house)$/i, (m, a, b) => `${{ tent: "La tente", cabin: "La cabane", cottage: "Le chalet", "dream house": "La maison de rêve" }[b.toLowerCase()]} de ${a}`],
    [/^(.+) (Tent|Cabin|Cottage|Dream house)$/, (m, a, b) => `${a} ${{ Tent: "Tente", Cabin: "Cabane", Cottage: "Chalet", "Dream house": "Maison de rêve" }[b]}`],
    [/^You & (.+) are now$/, "Toi et $1, vous êtes maintenant"],
    [/^Unlocks at (.+)$/, (m, a) => `Débloqué au niveau ${tr(a)}`],
    [/^🎁 Treat (.+)$/, "🎁 Offrir à $1"],
    [/^🎉 Hang out with (.+)$/, "🎉 Sortir avec $1"],
    [/^Remove (.+)\?$/, "Retirer $1 ?"],
    [/^Delete “(.+)”\?$/, "Supprimer « $1 » ?"],
    [/^Treat them to a (.+)\.$/, (m, a) => `Offre-lui : ${a}.`],
    [/^Your look right now is (.+)\. Change into something (.+)\.$/, (m, a, b) => `Ton look actuel est ${tr(a)}. Change pour quelque chose de ${b}.`],
    [/^🔨 Build the (.+) · (\d+) 🌸$/, (m, a, b) => `🔨 Construire : ${tr(a.charAt(0).toUpperCase() + a.slice(1))} · ${b} 🌸`],
    [/^You have (\d+) 🌸 — (\d+) to go\. Make friends & finish tasks!$/, "Tu as $1 🌸 — encore $2. Fais-toi des ami·es et termine des tâches !"],
    [/^Mayor$/, "Mairesse"],
    [/^at the café$/, "au café"], [/^at the plaza$/, "sur la place"], [/^in the park$/, "au parc"], [/^walking around town$/, "en balade"], [/^not around today$/, "absent·e aujourd'hui"],
    [/^(.+) heads off\. (.+) joins you! 💛$/, "$1 s'en va. $2 te rejoint ! 💛"],
    [/^🚶 (.+) is walking with you! Show them around\.$/, "🚶 $1 se balade avec toi ! Fais-lui visiter."],
    [/^👋 (.+) waves and heads to the plaza\.$/, "👋 $1 te fait signe et part vers la place."],
    [/^(.+) just walked into the café ☕$/, "$1 vient d'entrer au café ☕"],
    [/^✅ (.+)$/, (m, a) => "✅ " + a.split(" · ").map(x => { const mm = x.match(/^(.*?) (\+\d+ 🌸)$/); return mm ? tr(mm[1]) + " " + mm[2] : tr(x); }).join(" · ")],
    [/^👗 Style bonus: \+(\d+) 🌸$/, "👗 Bonus de style : +$1 🌸"],
    [/^✨ You matched today's vibe! Style bonus \+(\d+) 🌸$/, "✨ Parfait pour l'ambiance du jour ! Bonus de style +$1 🌸"],
    [/^👗 New look! Better score → \+(\d+) 🌸$/, "👗 Nouveau look ! Meilleur score → +$1 🌸"],
    [/^Added to your closet ✨$/, "Ajouté à ton dressing ✨"], [/^Saved to your Looks ✨$/, "Enregistré dans tes looks ✨"],
    [/^Logged (\d+) pieces? as worn → laundry 🧺$/, "$1 pièce(s) marquée(s) comme portée(s) → lessive 🧺"],
    [/^Washed (\d+) pieces? ✨🫧$/, "$1 pièce(s) lavée(s) ✨🫧"],
    [/^📸 New memory: (.+)$/, "📸 Nouveau souvenir : $1"], [/^📸 New memory saved!$/, "📸 Nouveau souvenir enregistré !"],
    [/^You need (\d+) 🌸 for a drink$/, "Il te faut $1 🌸 pour une boisson"],
    [/^(.+) sent to your home!$/, (m, a) => `${a} → livré chez toi !`],
    [/^Bought (.+)!$/, "Acheté : $1 !"],
    [/^☀️ Day (\d+): it's a (.+) kind of day$/, (m, a, b) => `☀️ Jour ${a} : journée ${b}`],
    [/^🌸 \+150 petals from the Mayor! Drag to walk, tap to go somewhere\.$/, "🌸 +150 pétales de la mairesse ! Glisse pour marcher, touche pour aller quelque part."],
    [/^💭 Favour done! \+20 🌸$/, "💭 Service rendu ! +20 🌸"],
    [/^🔨 The builders worked all night… welcome to your (.+)! (.+)$/, "🔨 Les artisans ont travaillé toute la nuit… bienvenue dans ta nouvelle maison ! $2"],
    [/^Same outfit as yesterday… they noticed 👀$/, "Même tenue qu'hier… ils ont remarqué 👀"],
    [/^👗 Outfit change! Everyone takes a second look$/, "👗 Changement de tenue ! Tout le monde te regarde à nouveau"],
    [/^Everyone stares\. Maybe… get dressed\? 🫣$/, "Tout le monde te fixe. Peut-être… t'habiller ? 🫣"],
    [/^Nothing on yet!$/, "Rien sur toi pour l'instant !"], [/^Put something on first ✨$/, "Mets d'abord quelque chose ✨"],
    [/^No clean clothes match — laundry time\? 🧺$/, "Aucun vêtement propre ne correspond — jour de lessive ? 🧺"],
    [/^(.+) Surprise me now picks (.+)$/, (m, a, b) => `${a} « Surprends-moi » choisit maintenant ${b === "any season" ? "toutes saisons" : tr(b.replace(/ clothes$/, ""))}`],
    [/^\+5 🌸(.*)$/, (m, a) => "+5 🌸" + (a ? a.replace(/ gave you a plush of itself! 🧸/, " t'a offert sa peluche ! 🧸") : "")],
    [/^Fresh start ☀️$/, "Nouveau départ ☀️"],
    [/^Restart all friendships\?$/, "Recommencer toutes les amitiés ?"],
    [/^Hearts, stories, memories and days reset\. Your clothes and looks stay\.$/, "Cœurs, histoires, souvenirs et jours sont remis à zéro. Tes vêtements et looks restent."],
    [/^Restart$/, "Recommencer"],
    [/^Delete this look\?$/, "Supprimer ce look ?"], [/^The clothes stay in your closet\.$/, "Les vêtements restent dans ton dressing."],
    [/^It'll be removed from your looks too\.$/, "Elle sera aussi retirée de tes looks."],
    [/^They'll leave the café, along with your friendship and memories together\.$/, "Il ou elle quittera le café, avec votre amitié et vos souvenirs."],
    [/^🎉 Hangouts unlocked! They gave you a gift for your home:$/, "🎉 Sorties débloquées ! Un cadeau pour ta maison :"],
    [/^🔒 (.+) has something to tell you — talk to grow closer$/, "🔒 $1 a quelque chose à te dire — parle-lui pour vous rapprocher"],
    [/^💖 Favour done today\. They won't forget it\.$/, "💖 Service rendu aujourd'hui. Il ou elle s'en souviendra."],
    [/^You show off your (.+) look\.$/, (m, a) => `Tu montres ton look ${a}.`],
    [/^You hand over exactly what they wanted\.$/, "Tu lui tends exactement ce qu'il ou elle voulait."],
    [/^You: “I love your look today\.”$/, "Toi : « J'adore ton look aujourd'hui. »"],
    [/^❤ maxed for now — try talking$/, "❤ au max pour l'instant — essaie de parler"],
    [/^🎁 Open the gift: (.+)$/, "🎁 Ouvrir le cadeau : $1"],
    [/^🎁 (.+) sent to your home storage!$/, "🎁 $1 → envoyé dans ton stock maison !"],
    [/^(.+) gave you a plush of itself! 🧸$/, "$1 t'a offert sa peluche ! 🧸"],
    [/^Tap the floor to walk there[\s\S]*Then hit$/, "Touche le sol pour y marcher (très Sims), ou utilise le pad / les flèches / ZQSD. Puis appuie sur"],
    [/^📦 A parcel from Petal & Thread! (\d+) new pieces are in your closet\.$/, "📦 Un colis de Pétale & Fil ! $1 nouvelles pièces dans ton dressing."],
    [/^Not enough room — that one needs two tiles side by side ↔️$/, "Pas assez de place — il faut deux cases côte à côte ↔️"],
    [/^Something big is already there ↔️$/, "Il y a déjà un gros meuble ici ↔️"],
    [/^That one goes on the wall 🖼️$/, "Celui-là va au mur 🖼️"], [/^That one goes on the floor 🪴$/, "Celui-là va au sol 🪴"],
    [/^Pick something from your storage first 👇$/, "Choisis d'abord un objet dans ton stock 👇"],
    [/^🔔 (.+)$/, (m, a) => "🔔 " + a],
    [/^(.+)'s house$/, "Chez $1"],
    [/^(.+) with (.+)$/, (m, a, b) => `${tr(a)} avec ${b}`],
  ];
  function tr(s) {
    if (lang !== "fr" || !s) return s;
    if (D[s] != null) return D[s];
    for (const [re, rep] of R) {
      if (!rep) continue;
      if (re.test(s)) return typeof rep === "function" ? s.replace(re, rep) : s.replace(re, rep);
    }
    if (s.includes(" · ")) { const parts = s.split(" · "); const out = parts.map(tr); if (out.some((p, i) => p !== parts[i])) return out.join(" · "); }
    const m = s.match(/^([^\p{L}]+)(\p{L}.*)$/u);              // emoji prefix
    if (m && D[m[2]] != null) return m[1] + D[m[2]];
    const m2 = s.match(/^(.*\p{L})([^\p{L}]+)$/u);             // emoji suffix
    if (m2 && D[m2[1]] != null) return D[m2[1]] + m2[2];
    return s;
  }
  function translateNode(root) {
    if (lang !== "fr" || !root) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1 || root.closest && root.closest("svg, script, style, .paper, .vn-text, .bubble, .bub, .ms-bubble")) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && n.parentElement.closest("svg, script, style, .paper, .vn-text, .vn-choice, .bubble, .bub, .ms-bubble, .cr-line, .fq, input, textarea") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    let n; while ((n = w.nextNode())) fixText(n);
    root.querySelectorAll && root.querySelectorAll("[title],[placeholder],[aria-label]").forEach(e => {
      ["title", "placeholder", "aria-label"].forEach(a => { const v = e.getAttribute(a); if (v) { const t = tr(v); if (t !== v) e.setAttribute(a, t); } });
    });
  }
  function fixText(n) {
    const v = n.nodeValue; const t = v.trim(); if (!t) return;
    const x = tr(t); if (x !== t) n.nodeValue = v.replace(t, x);
  }
  function start() {
    if (lang !== "fr") return;
    document.documentElement.lang = "fr";
    translateNode(document.body);
    new MutationObserver(ms => ms.forEach(m => {
      m.addedNodes.forEach(translateNode);
      if (m.type === "characterData") fixText(m.target);
    })).observe(document.body, { childList: true, subtree: true });
  }

  window.I18N = {
    get lang() { return lang; },
    t: tr,
    set(l) { try { localStorage.setItem(KEY, l); } catch (_) {} location.reload(); },
    start,
  };
  if (lang === "fr" && window.I18N_FR) window.I18N_FR.apply();
})();
