# Shade Smuggler

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/kailorks/shade-smuggler/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/kailorks/shade-smuggler/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

A stealth game where the sun is your accomplice. Duke Meridio has put a tax on shade and locked up the parasols of the town of Noon. You have stolen his sundial. Wind it and the sun, the shade and every warden on his beat turn with it. You do not.

Open `game/index.html` from any static server (`node serve.ts`), in desktop Chrome. No network, no build step.

## How it plays

- **Shade is cover.** Every wall, stall, tree and column throws its true shade on the ground. A warden sees the whole length of his cone in the sun and only two steps of it in the shade. His cone fades where the shade begins, so the light shows where it is safe.
- **The dial.** Q and E wind the day back and on. Patrols run by the clock, so wardens walk their beats backwards and forwards with the sun. Charge comes back only while you wait in the shade.
- **Doubt, not doom.** A warden who glimpses you stops, comes to look, searches, and goes home. Break his line in a chase and he runs to where he last saw you.
- **Patience.** Watch a warden and you learn his beat: his way is dotted on the paving and his ghost walks it half an hour ahead.
- **Parasols** are the loot and the tool: open one for a round of shade, but take it with you.
- Seven kinds of warden, each with one weakness the sun gives you over him.

48 hand-laid squares in 8 districts under 4 skies: 192 days.

## Proof

`tools/make-levels.mjs` sets the watch over each square with the search in `game/src/hint/`, and `node tools/bot.mjs` then plays all 192 days with the game's own rules and reports whether anybody noticed. `node tools/playtest.mjs` plays the page with real keys and mouse. The same search runs in the game: press H and a swift finds an unseen way from where you stand.

## Where things are

`game/src/shade` the sun and its shade, `dial` the winding, `watch` the wardens, `smuggler` you, `day` the rules of a day, `town` and `squares` the places, `draw` the picture, `hud`, `screens`, `sound`, `hint`, `play`, `shots`.

three.js (MIT) is vendored in `game/vendor`; the fonts Caprasimo and Rubik (OFL) are in `game/fonts`. Everything else, all art and all sound, is made by the code here. MIT licence.

Entered in the [make.fun](https://make.fun/bounty/best-stealth-game-20261216-1200) stealth game bounty.
