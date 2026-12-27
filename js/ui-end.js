/*
 * ui-end.js: the end screen (who got what, and the most-stolen gift).
 */
WE.Screens.end = function endScreen() {
  const { h, svg, giftStatus } = WE.UI;
  const { game } = WE.State.data;

  const winners = WE.Rules.mostStolen(game).map((giftId) => game.gifts[giftId]);
  const steals = winners.length ? winners[0].steals : 0;

  const mostStolen = h('section', { class: 'banner most-stolen' },
    h('div', { class: 'banner-turn' },
      h('p', { class: 'banner-label' }, winners.length > 1 ? 'Most-stolen gifts:' : 'Most-stolen gift:'),
      winners.length === 0
        ? h('p', { class: 'banner-name' }, 'Nobody stole a thing')
        : winners.map((gift) => h('p', { class: 'banner-name' }, gift.name)),
      winners.length > 0 && h('p', { class: 'banner-hint' },
        `Stolen ${steals} time${steals === 1 ? '' : 's'}${winners.length > 1 ? ' each' : ''}`)
    )
  );

  const results = h('section', { class: 'panel results' },
    h('h2', {}, 'Who got what'),
    h('ol', {}, game.players.map((name, playerId) => {
      const giftId = WE.Rules.giftHeldBy(game, playerId);
      return h('li', {},
        svg(WE.Art.gift(giftId)),
        h('span', { class: 'result-name' }, name),
        h('span', { class: 'result-gift' }, game.gifts[giftId].name),
        giftStatus(game, giftId)
      );
    }))
  );

  return [mostStolen, results];
};
