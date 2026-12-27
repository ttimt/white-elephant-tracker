/*
 * effects.js: the shouts, the screen shake and the padlock animations.
 *
 * The board is always drawn in its finished state first. Effects only play over
 * the top, so stopping one early (cancel) can never leave the board wrong.
 * The movements themselves are CSS animations at the end of css/style.css.
 */
window.WE = window.WE || {};

WE.Effects = (function () {
  // When each part of a steal happens, in milliseconds. The padlock delays in
  // css/style.css (.pop-in, .squeeze, .slam) follow the same timeline.
  const SHOUT_LENGTH = 1250;
  const BIG_LOCK_AT = 1650;
  const LOCKED_SHOUT_AT = 1900;

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = () => motionQuery.matches;
  const onReducedMotionChange = (callback) => motionQuery.addEventListener('change', callback);

  const animationsOn = () => WE.State.data.prefs.animations && !reducedMotion();
  const soundOn = () => WE.State.data.prefs.sound;

  // ---------- Things to stop or put back if the host moves on ----------

  let timers = [];
  let cleanups = [];

  const later = (delay, action) => timers.push(setTimeout(action, delay));

  function cancel() {
    timers.forEach(clearTimeout);
    timers = [];
    cleanups.forEach((cleanup) => cleanup());
    cleanups = [];
  }

  // A tap anywhere skips the effects and still does its normal job. A tap on the
  // shout itself only skips, so it can't press a button hidden underneath.
  document.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('.shout')) cancel();
  }, true);

  // ---------- Pieces ----------

  function shout(kind) {
    const element = document.createElement('div');
    element.className = 'shout';
    element.style.setProperty('--shout-length', `${SHOUT_LENGTH}ms`);
    element.innerHTML = WE.Art.shout(kind);
    element.addEventListener('click', cancel);
    document.body.append(element);
    cleanups.push(() => element.remove());
    later(SHOUT_LENGTH, () => element.remove());
    shake();
  }

  function shake() {
    const screen = document.getElementById('screen');
    screen.classList.remove('shake');
    void screen.offsetWidth; // Makes the browser restart the animation.
    screen.classList.add('shake');
    cleanups.push(() => screen.classList.remove('shake'));
  }

  const statusOf = (giftId) => document.querySelector(`.gift-status[data-gift="${giftId}"]`);

  /** A normal steal: the newest small padlock pops on. */
  function popNewestLock(giftId) {
    const newest = statusOf(giftId).querySelector('.lock-small:last-child');
    newest.classList.add('pop-in');
    cleanups.push(() => newest.classList.remove('pop-in'));
  }

  /** The last steal: small padlocks squeeze together and the big one slams on. */
  function lockGift(giftId, limit) {
    const status = statusOf(giftId);
    const card = status.closest('.card');
    const finished = [...status.childNodes];

    status.innerHTML = `
      <div class="locks squeeze">${WE.Art.smallLock().repeat(limit)}</div>
      <p class="steal-text"><strong>Stolen</strong> ${limit} of ${limit}</p>`;
    status.querySelector('.lock-small:last-child').classList.add('pop-in');
    card.classList.remove('is-locked');

    const finish = () => {
      status.replaceChildren(...finished);
      card.classList.add('is-locked');
    };
    const bigLock = finished[0].firstElementChild;
    cleanups.push(finish, () => bigLock.classList.remove('slam'));
    later(BIG_LOCK_AT, () => {
      finish();
      bigLock.classList.add('slam');
    });
  }

  // ---------- Called after each move ----------

  function play(event, game) {
    if (event.type !== 'steal') return;
    const animate = animationsOn();

    if (soundOn()) {
      WE.Sounds.steal();
      if (event.locked) later(animate ? BIG_LOCK_AT : 450, WE.Sounds.lock);
    }
    if (!animate) return;

    shout('steal');
    if (event.locked) {
      lockGift(event.giftId, game.settings.stealLimit);
      later(LOCKED_SHOUT_AT, () => shout('locked'));
    } else {
      popNewestLock(event.giftId);
    }
  }

  /** Undoing a lock: the big padlock bursts back into small ones. */
  function playUndo(before, after) {
    if (!animationsOn()) return;
    after.gifts.forEach((_, giftId) => {
      if (!WE.Rules.isLocked(before, giftId) || WE.Rules.isLocked(after, giftId)) return;
      const locks = statusOf(giftId).querySelector('.locks');
      locks.classList.add('burst-out');
      cleanups.push(() => locks.classList.remove('burst-out'));
    });
  }

  return { play, playUndo, cancel, animationsOn, reducedMotion, onReducedMotionChange };
})();
