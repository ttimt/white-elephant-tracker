/*
 * ui.js: shared display helpers, and the switch between screens.
 *
 * Each screen lives in its own file and adds itself to WE.Screens. A screen is
 * a function that returns the elements to show; it is redrawn after each move.
 */
window.WE = window.WE || {};
WE.Screens = {};

WE.UI = (function () {
  const { data } = WE.State;

  /**
   * Build an element: h('button', { class: 'btn', onclick: fn }, 'Steal').
   * Text is always added as text, never as HTML, so names are safe to show.
   */
  function h(tag, props = {}, ...children) {
    const element = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key.startsWith('on')) element.addEventListener(key.slice(2), value);
      else if (value === true) element.setAttribute(key, '');
      else if (value !== false && value != null) element.setAttribute(key, value);
    }
    element.append(...children.flat().filter((child) => child != null && child !== false));
    return element;
  }

  /** Turn trusted SVG text from art.js into an element. */
  function svg(markup) {
    const template = document.createElement('template');
    template.innerHTML = markup;
    return template.content.firstElementChild;
  }

  /**
   * The padlocks and steal count for one gift. effects.js animates this.
   * `note` replaces the count in words, e.g. 'Just stolen from you'.
   */
  function giftStatus(game, giftId, note) {
    const { steals } = game.gifts[giftId];
    const limit = game.settings.stealLimit;
    const locked = WE.Rules.isLocked(game, giftId);

    const locks = h('div', { class: 'locks' });
    if (locked) locks.append(svg(WE.Art.bigLock()));
    else for (let i = 0; i < steals; i += 1) locks.append(svg(WE.Art.smallLock()));

    const text = h('p', { class: 'steal-text' });
    if (note) text.append(h('span', { class: 'card-block' }, note));
    else if (steals === 0) text.append(game.phase === 'ended' ? 'Never stolen' : 'Not stolen yet');
    else text.append(h('strong', {}, locked ? 'Locked' : 'Stolen'), ` ${steals} of ${limit}`);

    return h('div', { class: 'gift-status', 'data-gift': giftId }, locks, text);
  }

  /** Redraw everything from the saved state. */
  function render() {
    const { game } = data;
    const name = !game ? 'setup' : game.phase === 'ended' ? 'end' : 'game';

    document.getElementById('screen').replaceChildren(...WE.Screens[name]());
    document.getElementById('game-actions').hidden = !game;
    document.getElementById('undo').disabled = data.undo.length === 0;
    WE.Layout.apply();
    renderPrefs();
  }

  function renderPrefs() {
    const animations = document.getElementById('pref-animations');
    const reduced = WE.Effects.reducedMotion();
    animations.checked = data.prefs.animations && !reduced;
    animations.disabled = reduced;
    for (const name of ['sound', 'music', 'fire']) {
      document.getElementById(`pref-${name}`).checked = data.prefs[name];
    }

    const notes = [];
    if (reduced) notes.push('Animations are off because this device asks for reduced motion.');
    if (!WE.State.canSave()) notes.push("This browser isn't saving the game, so don't refresh the page.");
    const note = document.getElementById('pref-note');
    note.textContent = notes.join(' ');
    note.hidden = notes.length === 0;
  }

  return { h, svg, giftStatus, render, renderPrefs };
})();
