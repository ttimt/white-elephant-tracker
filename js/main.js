/*
 * main.js: starts the app and connects the controls that are always on the page.
 */
(function () {
  const { State, UI, Effects, Screens } = WE;
  const byId = (id) => document.getElementById(id);

  byId('undo').addEventListener('click', () => {
    const before = State.data.game;
    Effects.cancel();
    State.undo();
    Screens.game.reset();
    UI.render();
    Effects.playUndo(before, State.data.game);
  });

  const dialog = byId('confirm-new-game');
  byId('new-game').addEventListener('click', () => {
    dialog.returnValue = '';
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'confirm') return;
    Effects.cancel();
    State.clearGame();
    Screens.game.reset();
    UI.render();
    window.scrollTo(0, 0);
  });

  byId('open-small-print').addEventListener('click', () => byId('small-print').showModal());

  function setPref(name, value) {
    State.data.prefs[name] = value;
    State.save();
    Effects.cancel();
    WE.Ambience.update();
    UI.renderPrefs();
  }
  for (const name of ['animations', 'sound', 'music']) {
    byId(`pref-${name}`).addEventListener('change', (event) => setPref(name, event.target.checked));
  }
  Effects.onReducedMotionChange(UI.renderPrefs);

  // If the game is open in a second tab, keep both showing the same thing.
  window.addEventListener('storage', () => {
    Effects.cancel();
    State.load();
    Screens.game.reset();
    UI.render();
  });

  State.load();
  State.save(); // finds out straight away whether this browser can save
  UI.render();
  WE.Scene.start(byId('scene'));
})();
