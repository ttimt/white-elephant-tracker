/*
 * state.js: holds everything the app remembers and saves it in the browser.
 *
 *   data.setup   the names and rule settings on the setup screen
 *   data.prefs   the switches at the bottom of the page
 *   data.game    the current game (see rules.js), or null on the setup screen
 *   data.undo    earlier versions of the game, oldest first
 */
window.WE = window.WE || {};

WE.State = (function () {
  const STORAGE_KEY = 'white-elephant-tracker';
  const VERSION = 1; // Raise this if the saved shape changes; older saves are then ignored.

  const data = {
    version: VERSION,
    setup: { names: [], settings: { ...WE.Rules.DEFAULT_SETTINGS } },
    prefs: { animations: true, sound: false, music: false, fire: false },
    game: null,
    undo: [],
  };

  /** False when the browser refuses to store data (e.g. some private windows). */
  let canSave = true;

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.version === VERSION) {
        Object.assign(data, saved, { prefs: { ...data.prefs, ...saved.prefs } });
      }
    } catch (error) {
      console.warn('Could not read the saved game', error);
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      canSave = true;
    } catch (error) {
      canSave = false;
    }
  }

  function startGame() {
    data.game = WE.Rules.createGame(data.setup.names, data.setup.settings);
    data.undo = [];
    save();
  }

  /** Make `game` the current game, remembering the previous one for undo. */
  function commit(game) {
    data.undo.push(data.game);
    data.game = game;
    save();
  }

  function undo() {
    if (data.undo.length === 0) return;
    data.game = data.undo.pop();
    save();
  }

  /** Back to setup. Names and settings are kept, ready for another round. */
  function clearGame() {
    data.game = null;
    data.undo = [];
    save();
  }

  return { data, load, save, startGame, commit, undo, clearGame, canSave: () => canSave };
})();
