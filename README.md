# ¡Ya casi llego!

A board game for the browser: a trip across Panama where everybody is late. Three maps, and a postcard of history in every place you stop.

**[Play it here](https://christian-nieto.vercel.app/ya-casi-llego/index.html)**

![The map of the whole country, with its real outline and the road from Bocas del Toro to Darién](docs/country.webp)

| Map | From and to | Squares | What is new in it |
|---|---|---:|---|
| The city | Panamá Oeste to the Miraflores locks, over the Bridge of the Americas | 99 | The squares of the original board |
| All of Panama | Bocas del Toro to Yaviza, where the road of the Americas ends | 80 | Parties: you draw two cards and the rest draw one |
| The gold road | The first city of the Pacific to the fairs of Portobelo, in colonial times | 70 | Pirates, tired mules, river boats, and chests with two cards |

![An album with postcards of the history of Panama, each with its year and its source](docs/album.webp)

- 43 postcards about the history of Panama, from the gold chiefs of the year 900 to the metro. You find one when you land on a place or win. Each one says where it was read, and the album keeps them in order.
- Eight travelers to choose from: Perico the sloth, Iggy the iguana, Tuco the toucan, Doré the frog, Mora the cat, Canelo the dog, Tito the mole and Alba the harpy eagle, the national bird of Panama.
- Play against three machines, on one screen, or online: 2 to 4 people, one room code, no account.
- The host's browser runs the rules. Guests only receive what they may see, so nobody can read another hand from the console.
- Whoever leaves an online game is replaced by a machine until they are back. If the host leaves, the game ends.
- The maps are 3D models drawn with three.js. The country has its real outline, from Natural Earth. Its 87 models are written as Python scripts that run in Blender, and the pictures of the cards are renders of the models of the game. What a card says happens on the board: the taxi picks you up, the dog runs across, the cone falls from the sky.
- The light follows whoever is ahead, from the morning to the night. Every sound and the music are made in the browser.
- Close the page halfway and the game is there when you come back. "Fast" doubles the speed of everything, and the first times you fall on a square, its sign explains itself.
- Slow computers get fewer pixels and no shadows. Without WebGL, the game uses a photo of the map. It also respects reduced motion.
- Spanish and English. Open `index.html` from any web server.

## Files

`rules.js` is the game and the squares of each map, without screen or network. `history.js` has the postcards. `game.js` is the interface and tells what happened. `src/` holds the 3D stage, which is bundled into `stage.js`. After a change there, run `npm install` once in `tools/` and then `tools/build.sh`. `src/worlds.js` says where the coast, the rivers, the hills and the road of each map are; `src/ground.js` turns that into land with numbers only, and `src/map.js` dresses it. `tools/boards.mjs` takes the photos of the menu.

`tools/blender/` makes the models: `kit.py` has the shapes and paints the soft shadow of every corner on them, `models.py` and `panama.py` describe each thing, and `studio.py` takes the pictures. With `pip install bpy`, `tools/models.sh` rebuilds `models.glb` in under a minute and `tools/pictures.sh` renders the cards again.

`tools/sculpt/` makes the travelers. Each one is a formula in C that tells, for any point, how far it is from the skin and which color it has there. `tools/sculpt/make.sh` turns it into one closed mesh of 9,000 triangles with six bones, a normal map and a second face, with its eyes shut and its mouth open. They are sculpted with their arms out, so that the armpit does not stretch when they wave. The eight weigh 3.7 MB together. If they do not arrive, the game uses simpler ones.

Based on the printed game *¡Voy Tarde!* (2024) by Christian Nieto and Josef Tercero-Davis. The rules come from its leaflet. The number of copies of each card is new, because the leaflet does not give it. In the city, squares 65 and 72 changed places, so that the old city is on the coast. The coast of the country comes from Natural Earth (public domain).

## Tests

`npm test` checks the rules and lets machines finish 3,000 games on each map. `npm run e2e` plays whole games in Chrome, including an online one between two browsers (needs `playwright-core` and `peer`).

## Limits

The maps are toys: the outline of the country is real, but north and south are stretched, the roads wind more than the real ones, and the city and the gold road are drawn by hand.

Browsers meet through the public PeerJS server. Some networks that block direct connections between browsers will not be able to play online.
