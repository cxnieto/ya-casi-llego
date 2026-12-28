# ¡Ya casi llego!

A board game for the browser. Everybody leaves home in Panamá Oeste, everybody is late, and the first one to reach the locks of the canal wins.

**[Play it here](https://christian-nieto.vercel.app/ya-casi-llego/index.html)**

![The start screen: a sloth, a toucan and two friends in front of a toy city](docs/home.webp)

- Play against three machines, on one screen, or online: 2 to 4 people, one room code, no account.
- The host's browser runs the rules. Guests only receive what they may see, so nobody can read another hand from the console.
- Whoever leaves an online game is replaced by a machine until they are back. If the host leaves, the game ends.
- The board is a 3D model of the road to the canal, built in code with three.js: no model files and no textures from outside. What a card says happens on the board: the taxi picks you up, the dog runs across, the cone falls from the sky.
- The light follows whoever is ahead, from the morning to the night. Every sound and the music are made in the browser.
- Slow computers get fewer pixels and no shadows. Without WebGL, the game uses a photo of the board. It also respects reduced motion.
- Spanish and English. Open `index.html` from any web server.

## Files

`rules.js` is the game, without screen or network. `game.js` is the interface and tells what happened. `src/` holds the 3D stage, which is bundled into `stage.js`. After a change there, run `npm install` once in `tools/` and then `tools/build.sh`. `npm run studio` in `tools/` retakes the pictures of the cards from the same models.

Based on the printed game *¡Voy Tarde!* (2024) by Christian Nieto and Josef Tercero-Davis. The rules come from its leaflet. The number of copies of each card is new, because the leaflet does not give it.

## Tests

`npm test` checks the rules and lets machines finish 3,000 games. `npm run e2e` plays whole games in Chrome, including an online one between two browsers (needs `playwright-core` and `peer`).

## Limits

Browsers meet through the public PeerJS server. Some networks that block direct connections between browsers will not be able to play online.
