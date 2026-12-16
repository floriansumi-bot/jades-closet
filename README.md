# 🌸 Jade's Closet — life in Petalbrook

A cozy dress-up + friendship life game. You step off the train in the little
town of **Petalbrook**, move into a tent, and slowly build a life: dress up,
meet the neighbours, become besties, decorate (and upgrade) your home.
All characters, art and story are original.

**Live:** https://floriansumi-bot.github.io/jades-closet/

No account, works offline after the first load. Everything saves in the browser.

## How it plays

- **🚉 Arrival story** — Mayor Odile welcomes you, you pick your name and make
  your character look like you, then get the keys to… a tent.
- **👗 Dress up (centre button)** — a dressing room with an instant clothes rack,
  a **style score** (0–100) and outfit **vibes** (cute, chic, cozy, edgy, glam,
  sporty, boho). Each day has a vibe — match it for bonus love and 🌸.
- **🗺️ Town** — an illustrated map. Tap anywhere and your character walks there:
  Café Lumière, the plaza, Willow Park, Petal & Thread (clothes), Nest Furniture,
  the Town Hall, your home. Neighbours hang out in different spots each day.
  Everyone reacts to your outfit when you go out — **change outfits during the
  day** for fresh reactions and more petals if your score goes up.
- **💞 Friends** — Mara, Yuki, Aïsha, Lena and Théo each have tastes, a favourite
  drink and a 3-chapter story. Talk (dialogue choices), treat, compliment, hang
  out. Stranger → Acquaintance → Friend → Close friend → **Bestie 👑**.
  Reaching Friend gets you a gift for your home. Memories go into a polaroid album.
- **🌱 Little townsfolk** — Toffu, Pebble, Chamomile and Lumi wander town.
  Say hi three days in a row and they give you a plush of themselves.
- **🏠 Home** — decorate with furniture, wallpaper and floors; upgrade
  tent → cabin → cottage → dream house at the Town Hall. Sleep to start a new day.
- **🌸 Petals** — earned from style bonuses, chats, stories, daily town tasks.
- **👚 Closet** — the real wardrobe tracker is still here: clothes, saved looks,
  laundry (log what you actually wore).
- **👹 Monster mode** — still in Home → Extras.

## Run it

Double-click `index.html`, or `node server.js` → http://localhost:4173.
On a phone: open the link → **Add to Home Screen**.

## Files

| file | what it is |
|------|------------|
| `index.html` / `styles.css` | page shell and all the styling |
| `avatar.js`  | anime-style SVG characters: faces, moods, hair, clothes |
| `style.js`   | outfit vibes and style score |
| `social.js`  | the regulars: personalities, dialogue, stories |
| `town.js`    | Petalbrook: map, mayor, house levels, shops, tasks |
| `mascots.js` | the little townsfolk (SVG) |
| `app.js`     | game state, screens, scenes, saving |
| `world.js`   | monster mode |
| `music.js`   | synthesised background music |

Save data lives under `jadesCloset.v4` in localStorage. Older saves
(`dressingRoom.v3`) are migrated automatically — clothes and looks are kept.
