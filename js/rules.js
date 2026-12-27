/*
 * rules.js: the game rules, and nothing else.
 *
 * Nothing here touches the page, storage or animations. Every move takes a
 * game and returns { game, event }: a NEW game object (the old one is never
 * changed, which is what makes undo simple) and a description of what happened.
 *
 * A game looks like this:
 *   phase        'playing' | 'finalSwap' | 'ended'
 *   settings     { stealLimit: 2 | 3, noStealBack: bool, finalSwap: bool }
 *   players      ['Priya', 'Sam', ...]   in turn order; a player's id is their index
 *   gifts        [{ name, holder, steals }]   a gift's id is its index
 *   turn         whose place in the turn order we are on
 *   active       who must act right now (differs from turn after a steal)
 *   justStolen   id of the gift taken from the active player, or null
 *   log          ['Priya opened the Candle', ...]   oldest first
 */
window.WE = window.WE || {};

WE.Rules = (function () {
  const MIN_PLAYERS = 5;
  const MAX_PLAYERS = 15;
  const DEFAULT_SETTINGS = { stealLimit: 3, noStealBack: true, finalSwap: true };

  // ---------- Setup ----------

  /** Why these names can't start a game yet, or null if they can. */
  function setupProblem(names) {
    const clean = names.map((name) => name.trim().toLowerCase());
    if (clean.length < MIN_PLAYERS) {
      const missing = MIN_PLAYERS - clean.length;
      return `Add ${missing} more player${missing === 1 ? '' : 's'} to start`;
    }
    if (clean.length > MAX_PLAYERS) return `The most you can have is ${MAX_PLAYERS} players`;
    if (clean.includes('')) return 'One player has no name';
    if (new Set(clean).size < clean.length) return 'Two players have the same name';
    return null;
  }

  function createGame(names, settings) {
    return {
      phase: 'playing',
      settings: { ...settings },
      players: names.map((name) => name.trim()),
      gifts: [],
      turn: 0,
      active: 0,
      justStolen: null,
      log: [],
    };
  }

  // ---------- Questions about a game ----------

  function isLocked(game, giftId) {
    return game.gifts[giftId].steals >= game.settings.stealLimit;
  }

  /** The id of the gift a player holds, or null. */
  function giftHeldBy(game, playerId) {
    const giftId = game.gifts.findIndex((gift) => gift.holder === playerId);
    return giftId === -1 ? null : giftId;
  }

  /** Why the active player can't steal this gift, or null if they can. */
  function stealBlock(game, giftId) {
    if (isLocked(game, giftId)) return 'Locked';
    if (game.settings.noStealBack && game.justStolen === giftId) return 'Just stolen from you';
    return null;
  }

  /** Why the active player can't steal anything at all, or null if they can. */
  function stealProblem(game) {
    if (game.gifts.length === 0) return 'Nothing opened yet';
    const blocks = game.gifts.map((_, giftId) => stealBlock(game, giftId));
    if (blocks.includes(null)) return null;
    return blocks.every((block) => block === 'Locked') ? 'All gifts are locked' : 'Nothing you can steal';
  }

  /** Why player 1 can't swap for this gift at the end, or null if they can. */
  function swapBlock(game, giftId) {
    if (game.gifts[giftId].holder === game.active) return 'Your own gift';
    if (isLocked(game, giftId)) return 'Locked';
    return null;
  }

  /** Why player 1 can't swap at all, or null if they can. */
  function swapProblem(game) {
    const canSwap = game.gifts.some((_, giftId) => swapBlock(game, giftId) === null);
    return canSwap ? null : 'All other gifts are locked';
  }

  /** The most-stolen gift ids (more than one if tied, empty if nothing was stolen). */
  function mostStolen(game) {
    const most = Math.max(0, ...game.gifts.map((gift) => gift.steals));
    if (most === 0) return [];
    return game.gifts.map((_, giftId) => giftId).filter((giftId) => game.gifts[giftId].steals === most);
  }

  // ---------- Moves ----------

  function openGift(game, description) {
    const name = description.trim();
    if (game.phase !== 'playing') throw new Error('Gifts can only be opened during play');
    if (!name) throw new Error('A gift needs a description');

    const next = copy(game);
    next.gifts.push({ name, holder: game.active, steals: 0 });
    next.log.push(`${game.players[game.active]} opened the ${bare(name)}`);
    next.justStolen = null;

    if (next.gifts.length < next.players.length) {
      next.turn += 1;
      next.active = next.turn;
    } else if (next.settings.finalSwap) {
      next.phase = 'finalSwap';
      next.active = 0;
    } else {
      next.phase = 'ended';
    }
    return { game: next, event: { type: 'open', giftId: next.gifts.length - 1 } };
  }

  function stealGift(game, giftId) {
    if (game.phase !== 'playing') throw new Error('Gifts can only be stolen during play');
    const block = stealBlock(game, giftId);
    if (block) throw new Error(block);

    const next = copy(game);
    const gift = next.gifts[giftId];
    const victim = gift.holder;
    gift.holder = game.active;
    gift.steals += 1;
    next.active = victim;
    next.justStolen = giftId;

    const locked = isLocked(next, giftId);
    const count = `${gift.steals}/${next.settings.stealLimit}${locked ? ', locked' : ''}`;
    next.log.push(
      `${game.players[game.active]} stole the ${bare(gift.name)} from ${game.players[victim]} (${count})`
    );
    return { game: next, event: { type: 'steal', giftId, locked } };
  }

  function keepGift(game) {
    if (game.phase !== 'finalSwap') throw new Error('There is no final swap right now');
    const next = copy(game);
    const gift = next.gifts[giftHeldBy(next, next.active)];
    next.log.push(`${next.players[next.active]} kept the ${bare(gift.name)}`);
    next.phase = 'ended';
    return { game: next, event: { type: 'keep' } };
  }

  /** The final swap is a trade, not a steal, so it doesn't add to the steal count. */
  function swapGift(game, giftId) {
    if (game.phase !== 'finalSwap') throw new Error('There is no final swap right now');
    const block = swapBlock(game, giftId);
    if (block) throw new Error(block);

    const next = copy(game);
    const mine = next.gifts[giftHeldBy(next, next.active)];
    const theirs = next.gifts[giftId];
    const other = theirs.holder;
    theirs.holder = next.active;
    mine.holder = other;
    next.log.push(
      `${next.players[next.active]} swapped the ${bare(mine.name)} for the ${bare(theirs.name)} from ${next.players[other]}`
    );
    next.phase = 'ended';
    return { game: next, event: { type: 'swap', giftId } };
  }

  // ---------- Helpers ----------

  function copy(game) {
    return { ...game, gifts: game.gifts.map((gift) => ({ ...gift })), log: [...game.log] };
  }

  /** "A mug" -> "mug", so the log can say "opened the mug". */
  function bare(name) {
    return name.replace(/^(a|an|the)\s+(?=\S)/i, '');
  }

  return {
    MIN_PLAYERS, MAX_PLAYERS, DEFAULT_SETTINGS,
    setupProblem, createGame,
    isLocked, giftHeldBy, stealBlock, stealProblem, swapBlock, swapProblem, mostStolen,
    openGift, stealGift, keepGift, swapGift,
  };
})();
