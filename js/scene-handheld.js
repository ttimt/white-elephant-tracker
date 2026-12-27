/* scene-handheld.js: a present train crossing the snow, in four shades of green. */
WE.Scenes.handheld = (function () {
  const { noise, snow, pine } = WE.Scene;
  const [DARK, MID, SOFT, PALE] = ['#10290f', '#3f7032', '#97b957', '#dfeca9'];

  function still(paint, width, height) {
    const ground = height - 7;
    paint(PALE, 0, 0, width, height);
    for (let y = 1; y < 12; y += 1) { // dithered sky
      for (let x = y % 2; x < width; x += y < 4 ? 2 : y < 8 ? 4 : 8) paint(SOFT, x, y);
    }
    for (let i = 0; i * 58 < width; i += 1) { // clouds
      const x = i * 58 + Math.floor(noise(i) * 30);
      const y = 5 + Math.floor(noise(i + 9) * 7);
      paint(SOFT, x + 1, y + 2, 20, 5);
      paint('#f3f9cf', x, y + 2, 20, 4);
      paint('#f3f9cf', x + 4, y - 1, 9, 4);
    }
    for (let x = 0; x < width; x += 1) {
      const hill = Math.round(9 + Math.sin(x / 19) * 5);
      paint(SOFT, x, ground - hill, 1, hill);
      if ((x + hill) % 4 === 0) paint(PALE, x, ground - hill + 2, 1, 1);
    }
    for (let i = 0; i * 34 < width; i += 1) {
      pine(paint, i * 34 + Math.floor(noise(i + 5) * 16), ground, 14 + Math.floor(noise(i) * 9), DARK, MID, '#f3f9cf');
    }
    paint(DARK, 0, ground, width, 7); // track
    paint(SOFT, 0, ground, width, 1);
    for (let x = 0; x < width; x += 6) paint(MID, x, ground + 2, 3, 2);
    paint(PALE, 0, ground + 5, width, 2);
  }

  function live(paint, width, height, tick) {
    const ground = height - 7;
    const cars = 4;
    const length = 26 + cars * 21;
    const front = (Math.floor(tick * 1.2) + Math.round(width * 0.62)) % (width + length + 20);
    const bump = Math.floor(tick / 2) % 2;

    const wheels = (x, count) => {
      for (let i = 0; i < count; i += 1) {
        paint(DARK, x + 1 + i * 7, ground - 4, 5, 4);
        paint(PALE, x + 3 + i * 7 - bump, ground - 3 + bump);
      }
    };

    const engine = front - 22;
    paint(DARK, engine, ground - 18, 11, 15);
    paint(PALE, engine + 2, ground - 16, 6, 5);
    paint(MID, engine + 1, ground - 10, 9, 6);
    paint(DARK, engine + 10, ground - 12, 13, 9);
    paint(MID, engine + 11, ground - 11, 10, 3);
    paint(DARK, engine + 16, ground - 18, 4, 7);
    paint(DARK, engine + 15, ground - 19, 6, 2);
    paint(DARK, engine - 1, ground - 20, 13, 2);
    wheels(engine, 3);
    for (let i = 0; i < 4; i += 1) { // steam
      const age = (tick * 0.8 + i * 5) % 20;
      const size = 2 + Math.floor(age / 5);
      paint('#f3f9cf', engine + 17 - age * 1.6, ground - 22 - age * 0.6, size + 1, size);
    }

    for (let i = 0; i < cars; i += 1) {
      const x = engine - 21 * (i + 1);
      paint(DARK, x + 17, ground - 6, 5, 1);
      paint(DARK, x, ground - 11, 18, 8);
      paint(MID, x + 1, ground - 10, 16, 5);
      paint(DARK, x + 3, ground - 19, 12, 9);
      paint(i % 2 ? PALE : SOFT, x + 4, ground - 18, 10, 7);
      paint(i % 2 ? '#a81e22' : DARK, x + 8, ground - 18, 2, 7);
      paint(i % 2 ? '#a81e22' : DARK, x + 6, ground - 21, 6, 2);
      wheels(x + 1, 2);
    }
    snow(paint, width, height - 7, tick, '#f3f9cf', 0.1);
  }

  return { still, live };
})();
