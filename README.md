# White Elephant Tracker

A scoreboard for a White Elephant gift exchange. One host runs it on a laptop, tablet or phone (mirrored to a TV if you like), and everyone can see whose turn it is, who holds which gift, and how close each gift is to being locked.

**Live app:** https://ttimt.github.io/white-elephant-tracker/

## Run it locally

Download or clone this repo and open `index.html` in a browser. There is nothing to install or build.

## On game night

1. **Add the players** (5 to 15).
2. **Set the turn order.** Tap *Shuffle the order*, or set it by hand with the arrows or the number beside each name. If people drew numbers from a hat, pick each person's number as they call it out.
3. **Choose the rules**, then tap *Start the game*.
4. **On each turn**, the banner shows who is up:
   - *Open new gift*: type a short description, e.g. "Bluetooth speaker".
   - *Steal*: tap the gift being stolen. Greyed-out cards say why they can't be taken.
5. **At the end**, the app shows who got what and the most-stolen gift.

Good to know:

- **Undo** steps back one move at a time, as far as the start of the game.
- The game is saved in this browser after every move, so refreshing or closing the page is safe. It is not shared between devices or people: anyone else who opens the link starts with an empty setup screen.
- **New game** asks first, then clears the game but keeps the names and rules.
- The switches at the bottom of every screen control *Animations*, *Sound effects* (steals and locks) and *Background music* (quiet carols with a crackling fire). All the sound starts switched off. Browsers only allow it after a tap, so after a refresh the music comes back on your first tap.
- On an iPhone or iPad, silent mode can mute the sounds.
- Tap anywhere to skip an animation. Animations stay off if the device is set to reduce motion.
- On laptops and TVs the cards resize to fill the window, whether there are 5 players or 15. Press F11 (or use full screen) for the biggest cards.

## Rules it enforces

- On your turn, open a new gift or steal an opened one.
- If your gift is stolen, it is your turn straight away: open a new gift or steal a different one.
- Play moves to the next person in the order only when someone opens a new gift.
- A gift locks after **3 steals** (or 2, if you choose). Locked gifts can't be stolen.
- **No immediate steal-back** (on by default): you can't take the gift that was just stolen from you. The block covers only your most recent loss, and ends once someone else has to move.
- **Player 1 final swap** (on by default): once every gift is open, player 1 keeps their gift or swaps it for any unlocked one, and the game ends. The swap is a trade, so it doesn't add to the steal count. Player 1 can swap even if their own gift is locked.

## How the code is organised

Plain HTML, CSS and JavaScript, with no frameworks or build step. The scripts are ordinary `<script>` files (not modules) because browsers block modules when a page is opened straight from disk. Each file adds one part to a shared `WE` object.

| File | What it does |
| --- | --- |
| `index.html` | The page, and the order the scripts load in |
| `css/theme.css` | The Fireside colours and font |
| `css/style.css` | Layout, shapes and animations |
| `js/rules.js` | The game rules only: no display code, so it can be changed and tested alone |
| `js/state.js` | Current game, undo history and saving |
| `js/ui.js` | Shared display helpers, and switching between screens |
| `js/ui-setup.js`, `js/ui-game.js`, `js/ui-end.js` | One file per screen |
| `js/effects.js` | Shouts, screen shake and padlock animations |
| `js/layout.js` | Sizes the cards to fit the screen and the number of players |
| `js/scene.js`, `js/fireside.js` | The moving picture behind the title |
| `js/sounds.js` | The steal and locked sounds |
| `js/ambience.js` | Background music with a crackling fire; volumes are at the top |
| `js/art.js` | Gifts, padlocks and shouts, as inline SVG pixel art |
| `fonts/` | The Jersey 10 font and its licence (SIL Open Font License) |
| `js/main.js` | Starts the app and connects the always-visible buttons |

A move always goes the same way: `rules.js` works out the new game, `state.js` saves it, the screen is redrawn, and then `effects.js` plays the animation on top.

## Contact

The *Small print* link at the bottom of the page has a contact link that opens a pre-filled [GitHub issue](https://github.com/ttimt/white-elephant-tracker/issues) on this repo.

## Credits

The font is [Jersey 10](https://github.com/scfried/soft-type-jersey). The music is an original arrangement of *Deck the Halls*, *Silent Night* and *Jingle Bells*, whose melodies are in the public domain.

## Deployment

**After changing any `css` or `js` file, raise the `?v=` numbers in `index.html`** (find and replace, e.g. `?v=5` to `?v=6`). Browsers keep copies of files for a while, and a new page with an old script can stop the app from starting.

GitHub Pages serves the `main` branch as it is, so merging to `main` updates the live app within a minute or two. To set it up on a new copy of the repo: **Settings > Pages > Deploy from a branch > `main`, `/ (root)`**.

Ideas for later are in [ROADMAP.md](ROADMAP.md).
