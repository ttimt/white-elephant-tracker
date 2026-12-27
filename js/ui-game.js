/*
 * ui-game.js: the main board (turn banner, player cards and history).
 *
 * `mode` is what the host is in the middle of doing:
 *   'choose'   picking a move
 *   'open'     typing what the new gift is
 *   'pick'     tapping the gift to steal (or to swap for, in the final swap)
 */
WE.Screens.game = (function () {
  const { h, svg, giftStatus } = WE.UI;
  const { data } = WE.State;
  const Rules = WE.Rules;

  let mode = 'choose';

  function setMode(newMode) {
    mode = newMode;
    WE.UI.render();
    const target = document.getElementById('gift-name') || document.getElementById('banner');
    if (target) target.focus({ preventScroll: true });
  }

  /** Save a move, redraw the board, then play its animation over the top. */
  function play({ game, event }) {
    WE.Effects.cancel();
    WE.State.commit(game);
    setMode('choose');
    if (game.phase === 'ended') window.scrollTo(0, 0);
    WE.Effects.play(event, game);
  }

  // ---------- Turn banner ----------

  function moveButton(label, colour, problem, onclick) {
    return h('button', { type: 'button', class: `btn btn-big ${colour}`, disabled: Boolean(problem), onclick },
      label, problem && h('small', {}, problem));
  }

  const cancelButton = () =>
    h('button', { type: 'button', class: 'btn btn-big btn-plain', onclick: () => setMode('choose') }, 'Cancel');

  function openForm(game) {
    const submit = (event) => {
      event.preventDefault();
      const name = document.getElementById('gift-name').value.trim();
      if (name) play(Rules.openGift(game, name));
    };
    return h('form', { class: 'open-form', onsubmit: submit },
      h('input', {
        type: 'text', id: 'gift-name', maxlength: 40, required: true, autocomplete: 'off',
        placeholder: 'e.g. Bluetooth speaker', 'aria-label': 'Short description of the gift',
      }),
      h('button', { class: 'btn btn-big btn-green' }, 'Open'),
      cancelButton()
    );
  }

  /** The hint line and buttons for the banner, depending on what's happening. */
  function bannerContent(game) {
    if (game.phase === 'finalSwap') {
      const mine = game.gifts[Rules.giftHeldBy(game, game.active)];
      if (mode === 'pick') return ['Tap the gift to swap for', [cancelButton()]];
      return [`All gifts are open. Keep the ${mine.name}, or swap it?`, [
        moveButton('Keep gift', 'btn-green', null, () => play(Rules.keepGift(game))),
        moveButton('Swap', 'btn-red', Rules.swapProblem(game), () => setMode('pick')),
      ]];
    }
    if (mode === 'pick') return ['Tap the gift to steal', [cancelButton()]];
    if (mode === 'open') return ['Opening a new gift', [openForm(game)]];

    const stolen = game.justStolen === null ? null : game.gifts[game.justStolen].name;
    return [stolen ? `The ${stolen} was just stolen from you` : 'Open a new gift or steal one', [
      moveButton('Open new gift', 'btn-green', null, () => setMode('open')),
      moveButton('Steal', 'btn-red', Rules.stealProblem(game), () => setMode('pick')),
    ]];
  }

  function banner(game) {
    const [hint, actions] = bannerContent(game);
    return h('section', { class: 'banner', id: 'banner', tabindex: -1, 'aria-label': 'Current turn' },
      h('div', { class: 'banner-turn', role: 'status' },
        h('p', { class: 'banner-label' }, game.phase === 'finalSwap' ? 'Final swap:' : 'Whose turn:'),
        h('p', { class: 'banner-name' }, game.players[game.active]),
        h('p', { class: 'banner-hint' }, hint)
      ),
      h('div', { class: 'banner-actions' }, actions)
    );
  }

  // ---------- Player cards ----------

  function giftLine(name, giftId) {
    if (name === null) return h('p', { class: 'card-gift is-empty' }, svg(WE.Art.noGift()), h('span', {}, 'No gift yet'));
    return h('p', { class: name.length > 20 ? 'card-gift is-long' : 'card-gift' }, svg(WE.Art.gift(giftId)), h('span', {}, name));
  }

  function playerCard(game, playerId) {
    const giftId = Rules.giftHeldBy(game, playerId);
    const hasGift = giftId !== null;
    const isActive = playerId === game.active;
    const swapping = game.phase === 'finalSwap';
    const picking = mode === 'pick';

    let block = null;
    if (picking && !hasGift) block = isActive ? 'Your turn' : 'No gift yet';
    else if (picking) block = swapping ? Rules.swapBlock(game, giftId) : Rules.stealBlock(game, giftId);

    const classes = ['card'];
    if (isActive) classes.push('is-active');
    if (hasGift && Rules.isLocked(game, giftId)) classes.push('is-locked');
    if (picking) classes.push(block ? 'is-blocked' : 'is-pickable');

    const content = [
      h('p', { class: 'card-name' }, h('span', { class: 'card-number' }, String(playerId + 1)), game.players[playerId]),
      giftLine(hasGift ? game.gifts[giftId].name : null, giftId),
      hasGift && giftStatus(game, giftId, block === 'Locked' ? null : block),
      !hasGift && block === 'Your turn' && h('p', { class: 'card-block' }, block),
    ];

    const card = picking
      ? h('button', {
          type: 'button', class: classes.join(' '), disabled: Boolean(block),
          onclick: () => play(swapping ? Rules.swapGift(game, giftId) : Rules.stealGift(game, giftId)),
        }, content)
      : h('div', { class: classes.join(' ') }, content);
    return h('li', {}, card);
  }

  // ---------- History ----------

  function history(game) {
    return h('section', { class: 'history' },
      h('h2', {}, 'History'),
      game.log.length === 0
        ? h('p', {}, 'Moves will show up here.')
        : h('ol', { reversed: true, tabindex: 0, 'aria-label': 'Moves, newest first' },
            [...game.log].reverse().map((line) => h('li', {}, line)))
    );
  }

  function gameScreen() {
    const { game } = data;
    return [
      banner(game),
      h('div', { class: 'play' },
        h('ol', { class: 'board' }, game.players.map((_, playerId) => playerCard(game, playerId))),
        history(game)
      ),
    ];
  }

  /** Forget a half-finished move (used by Undo and New game). */
  gameScreen.reset = () => { mode = 'choose'; };

  return gameScreen;
})();
