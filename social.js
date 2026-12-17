/* social.js — the café regulars: who they are, what they like, what they say.
 * Pure data + tiny helpers. app.js runs the relationship game on top of it.
 *
 * Beats in a scene:
 *   { m: mood, s: "text" }                       — they say something
 *   { m: mood, s: "question", c: [choice, …] }    — you pick an answer
 * Choice: { t: "your line", tone, r?: "their reply", rm?: replyMood, d?: affinity }
 * If r/d are missing, the reply comes from their reaction pool and the
 * affinity from how much they like that tone. "*text*" = narration.
 */
(function () {
  const TONES = {
    sweet: { emoji: "💗", label: "Sweet" },
    funny: { emoji: "😂", label: "Funny" },
    deep:  { emoji: "🌙", label: "Deep" },
    bold:  { emoji: "🔥", label: "Bold" },
    chill: { emoji: "🌿", label: "Chill" },
    sassy: { emoji: "😏", label: "Sassy" },
    flirty: { emoji: "💘", label: "Flirty" },
  };

  const DRINKS = {
    coffee:  { label: "Flat white", emoji: "☕" },
    matcha:  { label: "Matcha latte", emoji: "🍵" },
    boba:    { label: "Taro boba", emoji: "🧋" },
    hotchoc: { label: "Hot chocolate", emoji: "🍫" },
    chai:    { label: "Chai latte", emoji: "🫖" },
  };

  const LEVELS = [
    { min: 0,  name: "Stranger",     emoji: "🌱" },
    { min: 20, name: "Acquaintance", emoji: "👋" },
    { min: 40, name: "Friend",       emoji: "🌸" },
    { min: 65, name: "Close friend", emoji: "💞" },
    { min: 90, name: "Bestie",       emoji: "👑" },
  ];

  const S = (m, s) => ({ m, s });
  const C = (m, s, c) => ({ m, s, c: c.map(([t, tone, r, rm, d]) => ({ t, tone, r, rm, d })) });

  /* ================================================================
   * THE REGULARS
   * ================================================================ */
  const CAST = {
    m1: {
      name: "Mara", role: "Painter", emoji: "🎨", color: "#ff8fbf",
      bio: "Paints strangers in the café when she thinks nobody's looking. Soft voice, loud colours.",
      likes: { cute: 1, boho: 1, cozy: .4, edgy: -.6 }, drink: "matcha",
      tones: { sweet: 5, deep: 6, chill: 3, funny: 2, bold: -2 },
      hello: {
        love: ["Oh… you look like a painting today. Don't move!", "That outfit is giving spring morning. I'm obsessed."],
        like: ["Cute look! The colours are so you.", "Ooh, I like this on you."],
        meh: ["Oh! Hi. That's… a bold choice.", "Hmm, very… practical today?"],
      },
      react: {
        good: ["That's honestly beautiful.", "Okay, I need to paint that thought.", "You get it. You really get it. 🥹"],
        ok: ["Haha, fair!", "Mm, I see what you mean."],
        bad: ["Oh… haha. Okay.", "That's a little loud for me 😅"],
      },
      compliment: ["Wait, really? I made this top myself… 🥺", "Stop, you're making me blush."],
      small: [
        C("happy", "If your mood today was a colour, what would it be?", [
          ["Soft lilac, like early evening", "deep"], ["Neon green. I've had three coffees", "funny"], ["Whatever colour you're wearing 😉", "bold"]]),
        C("shy", "Do you ever just… sit and watch people? Is that weird?", [
          ["Not weird. Everyone's a story", "deep"], ["Only if you sketch them after 😏", "funny"], ["All the time. It's cosy", "chill"]]),
      ],
      story: [
        { title: "The sketch", memory: "Mara's sketch of me ✏️", scene: "window", beats: [
          S("shy", "Okay, confession… I may have drawn you. Last week. By the window."),
          S("neutral", "*She slides a sketchbook across the table. It's you, laughing, coffee in hand.*"),
          C("shy", "Is that… creepy? You can say it's creepy.", [
            ["It's beautiful. Can I keep it?", "sweet", "Really? …Yes. Take it! I'll sign it like a real artist.", "love", 7],
            ["Only creepy if you skipped my good side 😌", "funny", "Ha! Every side is your good side. That's the problem.", "laugh", 5],
            ["A little. Ask next time?", "chill", "That's fair. I will. Promise 🌸", "happy", 3]]),
          S("happy", "Next time I'll ask you to pose. Properly. With a hat."),
        ] },
        { title: "Paint & panic", memory: "Mara said yes to the gallery 🖼️", scene: "gallery", beats: [
          S("sad", "The Little Gallery offered me a wall. A whole wall. For my paintings."),
          S("sad", "And I said I'd think about it. Which means no. Because what if people hate them?"),
          C("sad", "Tell me I'm being dramatic.", [
            ["You're scared, not dramatic. Scared is normal", "sweet", "…Okay. Scared is normal. I can work with scared.", "happy", 6],
            ["People will love them. I already do.", "deep", "You always know what to say. It's annoying. Thank you.", "shy", 6],
            ["Text them YES. Now. I'll hold your phone", "bold", "WAIT— okay okay okay. Sent. Oh no. Oh YES.", "surprised", 4]]),
          C("happy", "Will you come? To the opening?", [
            ["Front row. I'm bringing flowers 💐", "sweet", "Flowers! At an art show! You're the best.", "love", 5],
            ["Only if there are free snacks", "funny", "There will be tiny cheese cubes. I made sure.", "laugh", 4]]),
        ] },
        { title: "Opening night", memory: "Opening night at the Little Gallery 🎨", scene: "gallery", beats: [
          S("surprised", "You came! You actually came. And you dressed up!"),
          S("happy", "*Her paintings glow on the wall — the café, the window, the regulars… and one of you.*"),
          S("shy", "That one's called 'Friend'. It's the first one I finished without hating it."),
          C("love", "Thank you for making me brave.", [
            ["You were always brave. I just stood next to you", "sweet", "…I'm not crying, it's the turpentine.", "love", 8],
            ["Sign my program, famous artist ✍️", "funny", "*She signs it with a tiny heart.* My first autograph!", "laugh", 6],
            ["I'm so proud of you.", "deep", "Say that again in ten years when I'm in the Louvre.", "happy", 7]]),
        ] },
      ],
    },

    m2: {
      name: "Yuki", role: "Fashion student", emoji: "✂️", color: "#7b6cff",
      bio: "Says what everyone's thinking, but meaner and funnier. Secretly the softest person in the room.",
      likes: { chic: 1, edgy: 1, glam: .4, sporty: -.6, cute: -.2 }, drink: "coffee",
      tones: { funny: 5, bold: 6, deep: 2, chill: 1, sweet: -1 },
      hello: {
        love: ["Okay. OKAY. Who styled you? Was it me? It feels like me.", "Finally, someone in this café who understands silhouettes."],
        like: ["Not bad. Not bad at all.", "I'd wear that. Highest compliment I give."],
        meh: ["…We need to talk about this outfit.", "Brave. Wrong, but brave."],
      },
      react: {
        good: ["HA. Okay, you're funny.", "See, this is why I talk to you.", "Iconic answer. Noted."],
        ok: ["Fine. Acceptable.", "Mm. Could be worse."],
        bad: ["That's the most beige thing anyone's ever said to me.", "Babe. No. 😐"],
      },
      compliment: ["I know. But say it again.", "…Thanks. Don't make it weird. (It's vintage.)"],
      small: [
        C("meh", "Name one fashion crime you'd commit on purpose.", [
          ["Socks with sandals, as art", "bold"], ["Head-to-toe pink, every single day", "sweet"], ["Pyjamas to the café. Watch me.", "funny"]]),
        C("neutral", "Be honest. Is my fringe too much?", [
          ["It's a statement. Keep it", "bold"], ["Too much? It's not ENOUGH", "funny"], ["Whatever makes you feel good", "sweet"]]),
      ],
      story: [
        { title: "Critique", memory: "Yuki's sketchbook critique ✂️", scene: "studio", beats: [
          S("meh", "I present my mini-collection on Friday. My teacher called my sketches 'safe'. SAFE."),
          C("meh", "Look at this and tell me the truth. Not the nice truth. The real one.", [
            ["The jacket's amazing. The rest is hiding behind it.", "deep", "…Ugh. You're right. That's actually useful. Who ARE you?", "surprised", 6],
            ["More volume. Huge sleeves. Chaos.", "bold", "Huge sleeves. Chaos. YES. I'm writing this down.", "laugh", 7],
            ["It's perfect, don't change a thing", "sweet", "That's sweet and also useless. Try again next time.", "meh", 1]]),
          S("happy", "Okay. You're officially my second opinion. First opinion is me, obviously."),
        ] },
        { title: "The model dropped out", memory: "Fitting day with Yuki 📏", scene: "studio", beats: [
          S("surprised", "Disaster. My model for the showcase dropped out. Food poisoning. Sushi. Tragic."),
          S("neutral", "*She looks you up and down. Slowly. Professionally.*"),
          C("happy", "You have the walk. I've seen you walk to the counter. Walk for me.", [
            ["Me?! On a runway? …Okay, YES", "bold", "That's the energy. Fittings start tomorrow.", "laugh", 8],
            ["Only if I get to keep the outfit", "funny", "Negotiating already. You're a natural. Deal.", "happy", 6],
            ["I'm nervous… but for you, okay", "sweet", "Don't be nervous. I'll make you look unreal.", "shy", 4]]),
        ] },
        { title: "Showcase", memory: "Walking in Yuki's showcase 👠", scene: "runway", beats: [
          S("surprised", "You were INCREDIBLE out there. The teacher said 'not safe'. NOT SAFE!"),
          S("shy", "I don't really… do this. The friend thing. People usually find me too much."),
          C("shy", "So, um. Thanks for being too much with me.", [
            ["You're exactly enough. Too-much club forever", "bold", "Too-much club. I'm making us jackets.", "love", 8],
            ["Group hug. I'm not asking.", "sweet", "Ugh. Fine. …Okay, this is nice. Tell no one.", "shy", 8],
            ["Who else would tell you your fringe is perfect?", "funny", "Literally nobody. You're stuck with me.", "laugh", 7]]),
        ] },
      ],
    },

    m3: {
      name: "Aïsha", role: "DJ", emoji: "🎧", color: "#ffb13d",
      bio: "Plays Friday nights at the café. Laughs loud enough to make the espresso machine jealous.",
      likes: { glam: 1, sporty: .7, edgy: .5, chic: .3, boho: -.3 }, drink: "boba",
      tones: { funny: 6, bold: 4, chill: 3, sweet: 3, deep: 1 },
      hello: {
        love: ["STOP. You look like the main character. Spin! Spin for me!", "That fit has a bassline. I can hear it."],
        like: ["Ayy, looking good!", "Cute! Very you."],
        meh: ["You look… comfy? Like, sleeping-bag comfy.", "Low-key look today. Respect the rest day."],
      },
      react: {
        good: ["HAHAHA. Stop. I'm crying.", "Yesss, that's what I'm talking about!", "Okay, we're best friends now, those are the rules."],
        ok: ["Haha, okay okay.", "Fair, fair."],
        bad: ["…oh. Okay, mood killer 😅", "Boooo. Kidding. Kind of."],
      },
      compliment: ["Thank youuu! Matching energy, babe.", "You noticed the earrings?! Finally someone noticed!"],
      small: [
        C("happy", "Quick! One song to walk into a party. Which one?", [
          ["Something dramatic with a key change", "bold"], ["Whatever gets everyone dancing, even grandma", "sweet"], ["The Mario Kart theme, obviously", "funny"]]),
        C("laugh", "Be honest, can you dance?", [
          ["Like nobody's watching. Because they leave 😂", "funny"], ["Teach me?", "sweet"], ["Better than you. Dance battle. Now.", "bold"]]),
      ],
      story: [
        { title: "Friday nerves", memory: "Aïsha's Friday set 🎧", scene: "stage", beats: [
          S("sad", "Okay don't laugh. I've played here twenty times and I still feel sick before every set."),
          C("sad", "How do you calm down when your heart's going brrrrr?", [
            ["Breathe. Then imagine everyone in pyjamas", "funny", "Pyjamas! Théo in pyjamas! Okay, that helped.", "laugh", 7],
            ["Look for me. I'll be the one dancing badly", "sweet", "Deal. You're my anchor now. Dance extra badly.", "happy", 6],
            ["Nerves mean you care. That's the good stuff.", "deep", "Huh. I like that. Caring is the good stuff.", "happy", 4]]),
        ] },
        { title: "The playlist", memory: "Making the festival playlist 🎶", scene: "stage", beats: [
          S("happy", "I got booked for the summer festival! The tiny stage, but STILL."),
          S("neutral", "I need one song in the set that's totally unexpected. A curveball."),
          C("happy", "Help me pick. What's the curveball?", [
            ["A lullaby remix. Everyone cries AND dances", "deep", "A lullaby drop… genius. I'm stealing it.", "surprised", 6],
            ["The café espresso machine. Sampled.", "funny", "THE MACHINE. Pssshhht— boom. It's a hit.", "laugh", 8],
            ["Your own song. I know you have one.", "bold", "…How did you know? Okay. Maybe. MAYBE.", "shy", 7]]),
        ] },
        { title: "Main stage", memory: "Aïsha on the main stage 🌟", scene: "stage", beats: [
          S("surprised", "They moved me to the MAIN stage. Someone cancelled. The BIG one."),
          S("happy", "*The crowd roars. Mid-set, she grabs the mic.*"),
          S("love", "This next one's for my friend in the front. You know who you are. 💛"),
          C("love", "*After the show she sprints over, glowing.* Did you hear?! Did you HEAR?!", [
            ["The whole city heard. You were unreal", "bold", "I was unreal! WE were unreal!", "laugh", 8],
            ["I cried. A lot. In public 🥹", "sweet", "Good! Me too! Backstage! Ugly crying!", "love", 8],
            ["Sign my forehead, superstar", "funny", "*She actually does it.* Never wash it.", "laugh", 7]]),
        ] },
      ],
    },

    m4: {
      name: "Lena", role: "Runner", emoji: "🏃‍♀️", color: "#35c9a5",
      bio: "Morning runner, afternoon snacker. Will cheer for you even if you're just tying your shoes.",
      likes: { sporty: 1, cozy: .8, cute: .5, glam: -.5 }, drink: "hotchoc",
      tones: { sweet: 6, funny: 4, chill: 2, bold: 2, deep: 2 },
      hello: {
        love: ["You look SO good! Like, ready-to-win-a-race good!", "Cosy AND cute? Teach me your ways!"],
        like: ["Cute outfit! 💛", "Love that on you!"],
        meh: ["Ooh, fancy! I'd trip in that, honestly.", "So dressed up! I'm in leggings, I feel underdressed lol"],
      },
      react: {
        good: ["Awww, I love that!", "Haha, you're the best!", "That made my whole day 💛"],
        ok: ["Haha, true!", "Ooh, okay!"],
        bad: ["Oh… haha, that's kind of intense 😅", "Hmm, I don't know about that one."],
      },
      compliment: ["Really?! I got these on sale! 🥹", "Thank you!! You're so sweet."],
      small: [
        C("happy", "What's your favourite snack after a long day?", [
          ["Toast with way too much butter", "chill"], ["Anything shared with friends", "sweet"], ["Cold pizza at midnight. No regrets", "funny"]]),
        C("neutral", "I'm trying to wake up at 6 every day. Thoughts?", [
          ["You've got this! I'll text you", "sweet"], ["6am is a myth. It doesn't exist", "funny"], ["Run with you? …Ask me tomorrow", "chill"]]),
      ],
      story: [
        { title: "Race day plan", memory: "Making Lena's glitter sign ✨", scene: "park", beats: [
          S("happy", "I signed up for my first half marathon! 21 kilometres! On purpose!"),
          C("happy", "Will you… make me a sign? For the finish line?", [
            ["'RUN LENA RUN' in glitter. Obviously", "sweet", "GLITTER! I'm crying already and I haven't even started!", "love", 7],
            ["'Worst parade ever' 😂", "funny", "Hahaha, I'm going to laugh so hard I'll trip!", "laugh", 6],
            ["I'll run the last kilometre with you", "bold", "You'd do that?! In your café outfit?!", "surprised", 5]]),
        ] },
        { title: "The ankle", memory: "Physio and hot chocolate with Lena 🍫", scene: "window", beats: [
          S("sad", "*Lena has a brace on her ankle and an untouched hot chocolate.*"),
          S("sad", "I twisted it training. No running for four weeks. The race is in five."),
          C("sad", "Maybe I should just… drop out.", [
            ["Rest first. The race can wait, and so can I", "sweet", "…Okay. Rest. With you. And snacks.", "shy", 7],
            ["Five weeks is enough. We'll do physio together", "bold", "Together? …Okay. Okay! Team Lena!", "happy", 6],
            ["It's okay to be sad about it for a bit.", "deep", "Thanks for not saying 'everything happens for a reason'.", "happy", 7]]),
        ] },
        { title: "Finish line", memory: "Lena's finish line 🏅", scene: "park", beats: [
          S("surprised", "*Kilometre 21. Lena sees your glitter sign and SPRINTS.*"),
          S("love", "I DID IT! I did it and I didn't even cry until— okay I'm crying now!"),
          C("love", "You were there every single day. Even the boring physio days.", [
            ["That's what friends do 💛", "sweet", "Best friends. Say best friends.", "love", 8],
            ["Full marathon next year? 😏", "funny", "Don't you DARE. …Maybe. Okay yes.", "laugh", 7],
            ["I'm so proud of you.", "deep", "*She hugs you, medal clanking.* Me too. Of us.", "love", 8]]),
        ] },
      ],
    },

    m5: {
      name: "Théo", role: "Barista", emoji: "☕", color: "#c98a5a", barista: true,
      bio: "Runs the counter. Writes tiny poems on cup sleeves and pretends he doesn't.",
      likes: { cozy: 1, chic: .7, boho: .4, glam: -.4 }, drink: "chai",
      tones: { deep: 6, chill: 5, funny: 3, sweet: 2, bold: -1 },
      hello: {
        love: ["Bonjour, chef-d'œuvre. Your usual?", "Good look. Calm, warm. Like a good chai."],
        like: ["Nice look today.", "Salut! Looking sharp."],
        meh: ["Interesting choice. Very… loud for 9am.", "Hm. It's a cosy café, you know."],
      },
      react: {
        good: ["Ha. That's a good one.", "I'll put that in a poem. Don't sue me.", "Favourite customer. Don't tell the others."],
        ok: ["Fair enough.", "Mm. Bien."],
        bad: ["…I'll pretend I didn't hear that.", "That's a lot of energy before coffee."],
      },
      compliment: ["Merci. The apron does most of the work.", "Ha. You should see me without the coffee stains."],
      small: [
        C("neutral", "Best thing that happened to you today? Small things count.", [
          ["The light through the window just now", "deep"], ["Found a warm fry in my bag 🍟", "funny"], ["Seeing everyone here, honestly", "sweet"]]),
        C("happy", "Rain or sun?", [
          ["Rain. A book, nowhere to be", "chill"], ["Thunderstorms. Drama!", "bold"], ["Sun, but only with ice cream", "funny"]]),
      ],
      story: [
        { title: "Cup sleeves", memory: "Théo's poem on my cup ☕", scene: "counter", beats: [
          S("neutral", "*Your cup has something written on the sleeve:* the door chimes / and the morning / remembers your name"),
          S("shy", "Ah. That one wasn't… That was for the cup. Not for you. Cups like poems."),
          C("shy", "You can throw it away. It's fine.", [
            ["I'm keeping it. Framed.", "sweet", "…Framed. Okay. Then I'll have to write better ones.", "shy", 7],
            ["Do the cups ever write back?", "funny", "*He laughs, properly.* Only the espresso. Very bitter.", "laugh", 6],
            ["You should share these. They're really good.", "deep", "Maybe. Maybe one day.", "happy", 6]]),
        ] },
        { title: "Closing time", memory: "After hours at the café 🌙", scene: "counter", beats: [
          S("neutral", "*It's after closing. Théo stacks chairs and doesn't ask you to leave.*"),
          S("sad", "The owner wants to sell. Someone wants to turn this place into a phone shop."),
          C("sad", "This place is where everyone found each other. You know?", [
            ["Then we fight for it. Petition, bake sale, everything", "bold", "A bake sale against a phone shop. I love it. Let's go.", "laugh", 7],
            ["Whatever happens, we'll still find each other", "sweet", "…Yeah. Yeah, we will.", "shy", 7],
            ["Tell me what it means to you.", "deep", "*He talks for an hour. You listen.* Thanks. I needed that.", "happy", 8]]),
        ] },
        { title: "Open mic", memory: "Théo's open mic night 🎤", scene: "stage", beats: [
          S("happy", "We did it. The open mic raised enough to keep the café. Everyone came."),
          S("shy", "And now it's my turn. I'm reading the cup poems. Out loud. Merde."),
          C("shy", "*Before he goes up:* Any advice?", [
            ["Read the door-chime one first", "sweet", "*He reads it, and looks at you on the last line.* Merci.", "love", 8],
            ["Picture everyone as a croissant 🥐", "funny", "A room of croissants. Okay. I can do croissants.", "laugh", 7],
            ["Just be you. That's who we love.", "deep", "*The room applauds. He's bright red.* I'll take it.", "happy", 8]]),
        ] },
      ],
    },
  };

  /* ================================================================
   * Anyone you add yourself gets this personality kit ({name} = them)
   * ================================================================ */
  const GENERIC = {
    role: "Regular", emoji: "✨", color: "#ff7eb6",
    bio: "New in town. Orders something different every day.",
    hello: {
      love: ["Wow. Okay. You look amazing today!", "That outfit! I need the details. All of them."],
      like: ["Cute look!", "Ooh, I like that on you."],
      meh: ["Interesting outfit today!", "Hmm, not sure about the combo, but you do you!"],
    },
    react: {
      good: ["Haha, I love that!", "Okay, you're my favourite person here.", "Yes! Exactly!"],
      ok: ["Haha, fair.", "Mm, true."],
      bad: ["Oh… okay then 😅", "Hmm, not really my thing."],
    },
    compliment: ["Aww, thank you!", "Stop it, you're too nice 🥹"],
    small: [],
    story: [
      { title: "The drink swap", memory: "The great drink swap with {name} 🥤", scene: "counter", beats: [
        S("surprised", "Oh no — I think I took your drink. And you took mine. And we've both been drinking them."),
        C("happy", "Swap back, or live dangerously?", [
          ["Live dangerously. Cheers!", "bold", "Cheers! This is how great friendships start.", "laugh", 6],
          ["Swap back, but next round's on me", "sweet", "Deal! I'm holding you to that.", "happy", 6],
          ["Honestly, yours is better", "funny", "I KNOW. Impeccable taste.", "laugh", 6]]),
      ] },
      { title: "A bad day", memory: "Cake therapy with {name} 🍰", scene: "window", beats: [
        S("sad", "Sorry, I'm quiet today. Everything's gone wrong since I woke up."),
        C("sad", "Can we just… sit for a bit?", [
          ["Of course. As long as you want.", "deep", "…Thank you. This helps more than you know.", "shy", 7],
          ["Sit AND cake. I'm getting cake.", "sweet", "Cake. Yes. You're the best.", "happy", 7],
          ["Want to hear my worst day ever? It's bad", "funny", "…Okay, that IS bad. Haha. I feel better.", "laugh", 6]]),
      ] },
      { title: "Secret talent", memory: "{name}'s secret juggling act 🥐", scene: "stage", beats: [
        S("shy", "Okay. I've never shown anyone this. I can juggle. Like, really juggle."),
        S("happy", "*{name} juggles three sugar cubes, a spoon and a croissant.*"),
        C("laugh", "Be honest. Circus-level?", [
          ["Circus-level. Standing ovation 👏", "sweet", "*Takes a bow.* Thank you, thank you!", "love", 8],
          ["Add a fourth croissant. Do it.", "bold", "…Oh no. *crumbs everywhere* WORTH IT.", "laugh", 8],
          ["Teach me. Right now.", "chill", "Lesson one: drop everything. Literally.", "laugh", 7]]),
      ] },
    ],
  };

  /* small talk anyone might start */
  const SHARED_SMALL = [
    C("happy", "What did you get up to this weekend?", [
      ["Binge-watched a whole series", "chill"], ["Danced until 3am", "bold"], ["Baked cookies with my grandma", "sweet"]]),
    C("neutral", "If you could live anywhere, where would it be?", [
      ["Tokyo. Neon and ramen", "bold"], ["A cabin with a cat", "chill"], ["Wherever my friends are", "sweet"]]),
    C("happy", "Do you believe in horoscopes?", [
      ["Totally. It explains EVERYTHING", "funny"], ["Fun, but nah", "chill"], ["Tell me yours and I'll read you", "bold"]]),
    C("neutral", "What's your comfort movie?", [
      ["One that makes me cry every time", "deep"], ["Anything with a talking animal", "funny"], ["Whatever's on, with snacks", "chill"]]),
    C("laugh", "Hot take time. Pineapple on pizza?", [
      ["Yes, and I'll fight about it", "bold"], ["Only at 2am", "funny"], ["Live and let live", "chill"]]),
    C("happy", "What's something you're proud of lately?", [
      ["Finally being kind to myself", "deep"], ["I kept a plant alive. Two weeks!", "funny"], ["Helping a friend move", "sweet"]]),
    C("neutral", "Morning person or night owl?", [
      ["Night owl. Ideas come at 2am", "deep"], ["Neither. I'm a nap person", "funny"], ["Morning, with a slow coffee", "chill"]]),
    C("happy", "What song's stuck in your head right now?", [
      ["A sad ballad. On loop.", "deep"], ["An ad jingle. Help me.", "funny"], ["Something I want to dance to", "bold"]]),
    C("neutral", "Can you keep a secret?", [
      ["Like a vault", "deep"], ["…Define 'keep'", "funny"], ["Try me 😏", "bold"]]),
    C("happy", "Perfect free day. Go.", [
      ["Thrifting, then a long lunch", "chill"], ["A road trip, no plan", "bold"], ["Picnic with everyone I love", "sweet"]]),
  ];

  const GREET = [
    ["Oh, hi! I don't think we've met. I'm {name}.", "Hi there! First time here?"],
    ["Hey, you again! Good to see you.", "Oh hey! How's it going?"],
    ["Heyyy, you! Sit, sit.", "There you are! I was hoping you'd come."],
    ["My favourite person! Come here.", "Finally! I saved you a seat."],
    ["BESTIE. Get over here.", "There's my person! 💛"],
  ];
  const BYE = ["Okay, I'll let you go. See you around!", "This was nice. Same time tomorrow?", "Chat later! 💛"];

  /* ---------------- hangouts (Friend level and up) ---------------- */
  const HANGOUTS = {
    picnic:  { label: "Picnic", emoji: "🧺", scene: "park", beats: [
      S("happy", "*You spread a blanket under a tree.* This blanket is officially our kingdom."),
      C("happy", "What do we eat first?", [["Strawberries 🍓", "sweet"], ["Dessert first. Rules are fake.", "funny"], ["Lie back, watch the clouds first", "chill"]]),
      S("love", "Best afternoon. Same time next week?") ] },
    thrift:  { label: "Thrifting", emoji: "🛍️", scene: "shop", beats: [
      S("laugh", "Mission: find each other the WORST outfit in this shop."),
      C("happy", "Okay, show me what you found.", [["A sequin cowboy jacket 🤠", "funny"], ["Actually… this one's gorgeous on you", "sweet"], ["Matching outfits. Full commitment.", "bold"]]),
      S("happy", "We're wearing these out. Tomorrow. Together.") ] },
    karaoke: { label: "Karaoke", emoji: "🎤", scene: "stage", beats: [
      S("laugh", "*The mic squeaks.* Duet? You pick the song."),
      C("happy", "What are we singing?", [["The cheesiest love ballad ever", "funny"], ["Something we both know by heart", "sweet"], ["The one with the impossible high note", "bold"]]),
      S("love", "My voice is gone. Worth it.") ] },
    fair:    { label: "Fun fair", emoji: "🎡", scene: "fair", beats: [
      S("happy", "*Lights, music, the smell of candyfloss.* Okay. Where first?"),
      C("surprised", "Ferris wheel or the scary ride?", [["Ferris wheel, sunset view", "deep"], ["The scary one. Hold my hand?", "bold"], ["Neither. Candyfloss.", "funny"]]),
      S("love", "Today's going straight in my diary.") ] },
  };

  const DAY_VIBE_LINES = {
    cute: "Today's mood board: pastel, bows, sweetness.",
    chic: "Today feels… sleek. Tailored. Black coffee energy.",
    cozy: "Grey sky, warm cups. It's a knitwear kind of day.",
    edgy: "Thunder in the forecast. Leather weather.",
    glam: "Someone said there's a party tonight. Sparkle accordingly.",
    sporty: "Sunny and fresh. Sneaker weather.",
    boho: "Sun's out, flowers out. Very festival.",
  };

  /* ---------------- helpers ---------------- */
  const _cache = new Map();
  function contentFor(npc) {
    const key = npc.id + "|" + npc.name;
    if (_cache.has(key)) return _cache.get(key);
    const out = build(npc); _cache.set(key, out); return out;
  }
  function build(npc) {
    const base = CAST[npc.id] || GENERIC;
    const sub = s => String(s).replace(/\{name\}/g, npc.name);
    const deep = x => Array.isArray(x) ? x.map(deep) : x && typeof x === "object"
      ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v)])) : typeof x === "string" ? sub(x) : x;
    return deep(base);
  }
  function levelOf(aff) {
    let i = 0; LEVELS.forEach((l, k) => { if (aff >= l.min) i = k; }); return i;
  }

  window.Social = { TONES, DRINKS, LEVELS, CAST, GENERIC, SHARED_SMALL, GREET, BYE, HANGOUTS, DAY_VIBE_LINES, contentFor, levelOf };

  /* ---------------- open-world life ---------------- */
  // two neighbours chatting when they bump into each other
  const CHATTER = [
    ["Did you see the sunset yesterday?", "It looked like a peach. A big sleepy peach."],
    ["I think the fountain likes me.", "It splashed you twice. That's love."],
    ["New haircut?", "Shh, I'm pretending it was on purpose."],
    ["Café later?", "Café always."],
    ["Have you met the new neighbour?", "Yes! Great taste in clothes."],
    ["I saw Toffu photosynthesising again.", "Living its best life, honestly."],
    ["Is it just me or is it chilly?", "It's you. You're in shorts."],
    ["I had the strangest dream.", "Was I in it?", ],
    ["Do you hear music?", "That's Aïsha practising. Again."],
    ["Pebble hasn't moved in three days.", "Respect."],
    ["I'm on a snack quest.", "Take me with you."],
    ["Your outfit's cute today!", "Stop, you're cuter."],
    ["Have you tried the chai?", "Théo's chai fixes everything."],
    ["I lost my umbrella.", "Lumi is using it as a tent."],
  ];
  const OUTDOOR_HI = ["Oh, hi!", "Hey you!", "Ooh, look who it is!", "Hiii!", "Morning! …or whatever time it is."];

  // favours a neighbour can ask for
  const REQUEST_LINES = {
    vibe: ["Could you wear something {v} for me today? I need inspiration!", "I'm in a {v} mood. Show me a {v} look later?", "Dress {v} and come find me. Please? 🙏"],
    drink: ["I'd do anything for a {d} right now…", "Is it weird to dream about a {d}? Asking for me.", "If someone brought me a {d}, I'd owe them forever."],
  };
  const REQUEST_DONE = ["You remembered! You're the best 💖", "YES. This is exactly it. Thank you!", "Okay, you're officially my favourite person."];

  // what a friend says when you walk somewhere together
  const FOLLOW_LINES = {
    cafe: ["Café date! I'm getting a pastry.", "Let's sit by the window."],
    boutique: ["Ooh, shopping! I'll be honest about everything.", "Try the weird one. Trust me."],
    nest: ["Imagine this sofa in your place…", "Your house needs a disco ball. I'm just saying."],
    hall: ["Hi, Mayor! …She's waving at you, not me.", "Town Hall makes me feel like I'm in trouble."],
    home: ["So this is your place! Cute!", "I call the comfy spot."],
    plaza: ["Let's make a wish at the fountain.", "People-watching time."],
    park: ["The pond is so calm today.", "Race you to the bench!"],
    station: ["Where would you go if you hopped on?", "I love the little train."],
  };

  // letters that arrive in your mailbox ({me} = you)
  const LETTERS = {
    m1: ["Dear {me},\nI painted the café window at sunrise and thought of you. Come see it sometime?\n— Mara 🎨",
         "{me}!\nI found a colour today that looks exactly like your laugh. Is that weird? It's a nice yellow.\n— Mara",
         "Hi {me},\nThank you for being patient with my shy days. They're shorter when you're around.\n— Mara 🌸"],
    m2: ["{me},\nYour outfit yesterday? Inspired three sketches. Don't let it go to your head.\n— Yuki ✂️",
         "To my second opinion,\nI'm attaching a little something. You'll need it for my next show.\n— Y.",
         "{me},\nI told my teacher about you. She said 'who?' I said 'my muse'. Ugh. Forget I wrote that.\n— Yuki"],
    m3: ["{me}!!!\nFriday set was SO good because you were dancing badly in the front. Keep doing that forever.\n— Aïsha 🎧",
         "Yo {me},\nI made a playlist called 'walking around Petalbrook with {me}'. It slaps.\n— Aïsha",
         "{me}!\nHere's a little something for your place. Put it somewhere loud.\n— A 💛"],
    m4: ["Hi {me}!!\nRan 10k this morning and thought about our snack plans the whole time. Priorities!\n— Lena 🏃‍♀️",
         "Dear {me},\nThank you for cheering for me. Even the slow days. Especially the slow days.\n— Lena 💛",
         "{me}!\nI baked too many muffins. That's a lie, I baked them for you.\n— Lena 🧁"],
    m5: ["{me},\nthe kettle sings / the chairs wait / your cup is ready\n— Théo ☕",
         "Salut {me},\nIf you come by early tomorrow, first chai's on me.\n— T.",
         "{me},\nI wrote one about the rain. You're in the third line. Don't ask which.\n— Théo"],
    generic: ["Hi {me}!\nJust wanted to say Petalbrook feels friendlier since you moved in.\n— {name}",
              "{me}!\nI saw something today that reminded me of you. Sending a little something!\n— {name}",
              "Dear {me},\nThanks for always saying hi. It means a lot.\n— {name} ✨"],
  };
  const MAYOR_LETTERS = {
    welcome: "Dear {me},\nWelcome to Petalbrook! I hope your first night in the tent was cosy. Here are some petals to help you settle in.\n— Mayor Odile 🌿",
    upgrade: "Dear {me},\nThe builders tell me your new home is lovely. Petalbrook is lucky to have you!\n— Mayor Odile",
  };

  window.Social = Object.assign(window.Social, { CHATTER, OUTDOOR_HI, REQUEST_LINES, REQUEST_DONE, FOLLOW_LINES, LETTERS, MAYOR_LETTERS });

})();
