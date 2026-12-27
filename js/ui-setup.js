/*
 * ui-setup.js: the setup screen (players, turn order and rules).
 * The order of the name list IS the turn order.
 */
WE.Screens.setup = (function () {
  const { h } = WE.UI;
  const { data, save, startGame } = WE.State;
  const { MAX_PLAYERS, setupProblem } = WE.Rules;

  /** Save, redraw, then put the keyboard focus back on something useful. */
  function refresh(focusId) {
    save();
    WE.UI.render();
    const target = focusId && document.getElementById(focusId);
    if (target) target.focus();
  }

  // ---------- Changing the list ----------

  function addPlayer(event) {
    event.preventDefault();
    const name = document.getElementById('new-name').value.trim();
    if (name) data.setup.names.push(name);
    refresh('new-name');
  }

  function removePlayer(index) {
    data.setup.names.splice(index, 1);
    refresh('new-name');
  }

  /**
   * Swapping (rather than inserting) means that numbers drawn from a hat can be
   * entered one by one without moving the players already placed.
   */
  function swapPlayers(from, to, focusId) {
    const { names } = data.setup;
    [names[from], names[to]] = [names[to], names[from]];
    refresh(focusId);
  }

  function shuffle() {
    const { names } = data.setup;
    for (let i = names.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [names[i], names[j]] = [names[j], names[i]];
    }
    refresh('shuffle');
  }

  // ---------- Drawing ----------

  function playerRow(name, index) {
    const { names } = data.setup;
    const label = name || `player ${index + 1}`;
    const last = names.length - 1;

    return h('li', { class: 'player-row' },
      h('select', {
        id: `place-${index}`,
        'aria-label': `Place in the turn order for ${label}`,
        onchange: (event) => swapPlayers(index, Number(event.target.value), `place-${event.target.value}`),
      }, names.map((_, i) => h('option', { value: i, selected: i === index }, String(i + 1)))),
      h('input', {
        type: 'text', value: name, maxlength: 20, autocomplete: 'off', 'aria-label': `Name of ${label}`,
        oninput: (event) => { names[index] = event.target.value; save(); updateStart(); },
      }),
      h('button', {
        type: 'button', class: 'btn btn-icon', id: `up-${index}`, disabled: index === 0,
        'aria-label': `Move ${label} up`,
        onclick: () => swapPlayers(index, index - 1, `up-${index - 1}`),
      }, '▲'),
      h('button', {
        type: 'button', class: 'btn btn-icon', id: `down-${index}`, disabled: index === last,
        'aria-label': `Move ${label} down`,
        onclick: () => swapPlayers(index, index + 1, `down-${index + 1}`),
      }, '▼'),
      h('button', {
        type: 'button', class: 'btn btn-icon', 'aria-label': `Remove ${label}`,
        onclick: () => removePlayer(index),
      }, '✕')
    );
  }

  function playersPanel() {
    const { names } = data.setup;
    const full = names.length >= MAX_PLAYERS;

    return h('section', { class: 'panel' },
      h('h2', {}, 'Players and turn order'),
      h('form', { class: 'add-form', onsubmit: addPlayer },
        h('input', {
          type: 'text', id: 'new-name', maxlength: 20, autocomplete: 'off', disabled: full,
          placeholder: full ? `${MAX_PLAYERS} players is the most` : 'Player name', 'aria-label': 'Player name',
        }),
        h('button', { class: 'btn btn-green', disabled: full }, 'Add')
      ),
      names.length > 0 && h('ol', { class: 'player-list', style: `--half: ${Math.ceil(names.length / 2)}` }, names.map(playerRow)),
      names.length > 1 && h('div', { class: 'order-tools' },
        h('button', { type: 'button', class: 'btn btn-gold', id: 'shuffle', onclick: shuffle }, 'Shuffle the order'),
        h('p', { class: 'note' }, 'Drew numbers from a hat? Pick each player’s number in the list.')
      )
    );
  }

  function ruleToggle(key, title, detail) {
    const { settings } = data.setup;
    return h('label', { class: 'toggle rule' },
      h('input', {
        type: 'checkbox', checked: settings[key],
        onchange: (event) => { settings[key] = event.target.checked; save(); },
      }),
      h('span', {}, h('strong', {}, title), h('small', {}, detail))
    );
  }

  function rulesPanel() {
    const { settings } = data.setup;
    return h('section', { class: 'panel' },
      h('h2', {}, 'Rules'),
      h('fieldset', { class: 'choice' },
        h('legend', {}, 'A gift locks after'),
        [2, 3].map((limit) => h('label', {},
          h('input', {
            type: 'radio', name: 'steal-limit', value: limit, checked: settings.stealLimit === limit,
            onchange: () => { settings.stealLimit = limit; save(); },
          }),
          h('span', {}, `${limit} steals`)
        ))
      ),
      ruleToggle('noStealBack', 'No immediate steal-back', 'You can’t take back the gift that was just stolen from you.'),
      ruleToggle('finalSwap', 'Player 1 final swap', 'Once every gift is open, player 1 may swap for any unlocked gift.')
    );
  }

  function startPanel() {
    return h('div', { class: 'start' },
      h('button', {
        type: 'button', class: 'btn btn-red btn-big', id: 'start',
        onclick: () => { startGame(); WE.UI.render(); window.scrollTo(0, 0); },
      }, 'Start the game'),
      h('p', { class: 'start-problem', id: 'start-problem', role: 'status' })
    );
  }

  /** Enable or disable Start without redrawing, so typing isn't interrupted. */
  function updateStart(root = document) {
    const problem = setupProblem(data.setup.names);
    root.querySelector('#start').disabled = Boolean(problem);
    root.querySelector('#start-problem').textContent = problem || '';
  }

  return function setupScreen() {
    const start = startPanel();
    updateStart(start);
    return [h('div', { class: 'setup' }, playersPanel(), h('div', {}, rulesPanel(), start))];
  };
})();
