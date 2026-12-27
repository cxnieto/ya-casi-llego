# ¡Ya casi llego!

A board game for the browser. Everybody leaves home in Panamá Oeste, everybody is late, and the first one to reach the locks of the canal wins.

- Play against three machines, on one screen, or online: 2 to 4 people, one room code, no account.
- The host's browser runs the rules. Guests only receive what they may see, so nobody can read another hand from the console.
- Whoever leaves an online game is replaced by a machine until they are back. If the host leaves, the game ends.
- Spanish and English. No build step: open `index.html` from any web server.

Based on the printed game *¡Voy Tarde!* (2024) by Christian Nieto and Josef Tercero-Davis. The rules come from its leaflet. The number of copies of each card is new, because the leaflet does not give it.

## Tests

`npm test` checks the rules and lets machines finish 3,000 games. `npm run e2e` plays whole games in Chrome, including an online one between two browsers (needs `playwright-core` and `peer`).

## Limits

Browsers meet through the public PeerJS server. Some networks that block direct connections between browsers will not be able to play online.
