/*
 * layout.js: shares the screen out between the player cards.
 *
 * On larger screens it tries every number of rows and keeps the one that gives
 * the biggest cards, so 5 players and 15 players both fill the window without
 * scrolling. On phones the page scrolls and only the columns are worked out.
 */
window.WE = window.WE || {};

WE.Layout = (function () {
  const CARD_SHAPE = 1.4;       // a comfortable card is this much wider than tall
  const PHONE_CARD_WIDTH = 185; // px; roughly the width to aim for when scrolling

  /** The number of rows that gives the biggest cards in a width x height space. */
  function bestRows(players, width, height) {
    let best = { rows: 1, size: 0 };
    for (let rows = 1; rows <= players; rows += 1) {
      const columns = Math.ceil(players / rows);
      const size = Math.min(width / columns / CARD_SHAPE, height / rows);
      if (size > best.size) best = { rows, size };
    }
    return best.rows;
  }

  /** How many cards go in each row, as evenly as possible: 11 in 3 -> 4, 4, 3. */
  function rowSizes(players, rows) {
    return Array.from({ length: rows }, (_, row) =>
      Math.floor(players / rows) + (row < players % rows ? 1 : 0));
  }

  function apply() {
    const play = document.querySelector('.play');
    if (!play) return;
    const board = play.querySelector('.board');
    const cards = [...board.children];

    const fitted = window.innerWidth >= 900 && window.innerHeight >= 560;
    play.classList.toggle('is-fitted', fitted);

    let rows;
    if (fitted) {
      const top = play.getBoundingClientRect().top + window.scrollY;
      const switches = document.querySelector('.prefs').offsetHeight; // keep these in view too
      const height = Math.max(window.innerHeight - top - switches - 22, 330);
      play.style.height = `${height}px`;
      rows = bestRows(cards.length, board.clientWidth, height);
    } else {
      play.style.height = '';
      const columns = Math.max(2, Math.round(board.clientWidth / PHONE_CARD_WIDTH));
      rows = Math.ceil(cards.length / columns);
    }

    // Rows hold either `most` or `most - 1` cards. Splitting the grid into
    // most * (most - 1) tracks lets both kinds of row fill the full width.
    const sizes = rowSizes(cards.length, rows);
    const most = sizes[0];
    const tracks = most * Math.max(most - 1, 1);
    board.style.setProperty('--tracks', tracks);
    let next = 0;
    for (const size of sizes) {
      for (let i = 0; i < size; i += 1) cards[next++].style.gridColumn = `span ${tracks / size}`;
    }
  }

  window.addEventListener('resize', apply);
  if (document.fonts) document.fonts.ready.then(apply);

  return { apply, bestRows, rowSizes };
})();
