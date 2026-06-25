# 👗 Jade's Closet

A cute wardrobe app for tracking clothes, what's clean, and building outfits —
with a dressable illustrated **model** that actually wears the looks.

**Live:** https://floriansumi-bot.github.io/jades-closet/

Everything is editable: clothes, models, outfits. No account, no internet
needed after the first load. All data is saved privately in the browser.

## What it does

- **Studio** — a paper‑doll model wears your outfit. Tap pieces to dress her,
  hit **🎲 Surprise me** for an auto‑outfit (only from *clean* clothes),
  🔒 lock pieces you like and reshuffle the rest.
- **Café ☕** — the whole cast hangs out in a cute café. Hand them coffee or
  matcha, hit **💬 Let them gossip** and they compliment each other's looks,
  **🎲 New looks** to restyle everyone. Their outfits come from your Looks.
- **World 👹** — a little Sims‑style room you can walk around (tap the floor,
  use the on‑screen pad, or WASD / arrow keys). Then **unleash a giant monster**
  that chases everyone and chomps their heads off 💀 — regrow them any time.
- **Closet** — add every piece of clothing (name, type, colour, pattern,
  season, optional photo). Mark things ✨ clean or 🧺 in‑the‑wash. Search,
  filter and favourite ★. Comes pre‑loaded with a big starter wardrobe.
- **Looks** — a dozen ready‑made outfits to try on in one tap, plus any you save.
- **Laundry** — see what's waiting to be washed; one tap to wash it all.
- **Cast** — illustrated models you fully control: **body type** (femme / masc),
  skin tone, **19 hairstyles**, hair & eye colour, **facial hair**, and a whole
  **💄 makeup studio** (lipstick, eyeshadow, lashes, blush, sparkle). Ships with
  five characters — including Théo — and you can add your own.
- **🎵 Music** — tap the floating note for a sweet looping tune (it's synthesised
  in the browser, so no files and it works offline).

## How to run it

It's a plain website — nothing to install.

**Easiest:** double‑click `index.html` to open it in any browser.

**As a little local server** (nicer URL, needed for some browsers' photo
upload):

```
node server.js          # then open http://localhost:4173
```

## Putting it on her phone

1. Host the folder anywhere static (Netlify drop, Vercel, GitHub Pages…), or
   run the server on a laptop on the same Wi‑Fi.
2. Open the link on her phone → browser menu → **Add to Home Screen**.
   It then opens like a normal app.

Her wardrobe lives in that browser's storage, so it stays on her device.
Use the same browser to keep the data.

## Files

| file | what it is |
|------|------------|
| `index.html` | the page shell |
| `styles.css` | all the styling |
| `avatar.js`  | the illustrated model + clothing drawing engine (pure SVG) |
| `app.js`     | the app: wardrobe, outfits, laundry, models, saving |
| `server.js`  | tiny zero‑dependency static server for local use |

## Notes

- Data is stored under the key `dressingRoom.v2` in `localStorage`.
- First launch seeds a small starter wardrobe + 4 models so it isn't empty —
  delete any of it freely.
- No tracking, no network calls except the web font on first load.
