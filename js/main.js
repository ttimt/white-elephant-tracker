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

  function setPref(name, value) {
    State.data.prefs[name] = value;
    State.save();
    Effects.cancel();
    UI.renderPrefs();
  }
  byId('pref-animations').addEventListener('change', (event) => setPref('animations', event.target.checked));
  byId('pref-sound').addEventListener('change', (event) => setPref('sound', event.target.checked));
  Effects.onReducedMotionChange(UI.renderPrefs);

  State.load();
  UI.render();
  WE.Scene.start(byId('scene'));
})();
