/* scene-candy.js: a gingerbread town under a pink sky, with icing along the top. */
WE.Scenes.candy = (function () {
  const { noise, snow } = WE.Scene;
  const SWEETS = ['#ff5d7e', '#59cfae', '#ffd45e', '#a977e0', '#6ab8ff'];

  function house(paint, x, ground, w, h, id) {
    const top = ground - h;
    paint('#6b3216', x - 1, top, w + 2, h);
    paint('#c47a3c', x, top, w, h);
    paint('#a8602b', x + w - 3, top, 3, h);
    const roof = Math.floor(w / 2);
    for (let i = 0; i <= roof - 1; i += 1) {
      const y = top - 1 - Math.floor(i / 1.3);
      paint('#6b3216', x - 4 + i, y - 1, w + 8 - i * 2, 1);
      paint('#fff', x - 3 + i, y, w + 6 - i * 2, 1);
      if (i % 4 === 2) for (let s = 0; s < 3; s += 1) paint(SWEETS[(s + id + i) % 5], x + i + s * 6, y, 2, 2);
    }
    for (let i = 0; i < w + 4; i += 3) paint('#fff', x - 2 + i, top, 2, 1 + (i % 2) + 1); // icing drips
    paint('#fff', x + roof - 3, ground - 9, 6, 9);
    paint(SWEETS[id % 5], x + roof - 2, ground - 8, 4, 8);
    for (const side of [x + 2, x + w - 7]) {
      paint('#fff', side, top + 4, 5, 5);
      paint('#ffe27a', side + 1, top + 5, 3, 3);
    }
  }

  function cane(paint, x, ground) {
    for (let i = 0; i < 15; i += 1) paint(i % 4 < 2 ? '#e0244f' : '#fff', x, ground - 15 + i, 3, 1);
    paint('#fff', x + 1, ground - 18, 6, 3);
    paint('#e0244f', x, ground - 17, 2, 2);
    paint('#e0244f', x + 4, ground - 18, 2, 3);
    paint('#fff', x + 6, ground - 17, 3, 5);
    paint('#e0244f', x + 6, ground - 14, 3, 2);
  }

  function lollipop(paint, x, ground, colour, height) {
    paint('#fff', x - 1, ground - height, 2, height);
    paint(colour, x - 4, ground - height - 7, 8, 6);
    paint(colour, x - 3, ground - height - 8, 6, 8);
    paint('#fff', x - 3, ground - height - 6, 2, 2);
    paint('#fff', x - 1, ground - height - 4, 2, 2);
    paint('#fff', x + 1, ground - height - 2, 2, 2);
  }

  function still(paint, width, height) {
    const ground = height - 5;
    ['#f58fb0', '#f9a5bf', '#fcbccd', '#ffd3da', '#ffe6df'].forEach((colour, i, all) => {
      const band = Math.ceil(ground / all.length);
      paint(colour, 0, i * band, width, band);
      if (i) for (let x = 0; x < width; x += 2) paint(all[i - 1], x, i * band);
    });
    for (let x = 0; x < width; x += 1) {
      const hill = Math.round(10 + Math.sin(x / 21) * 5);
      paint('#a9f0d6', x, ground - hill, 1, hill);
      const near = Math.round(4 + Math.sin(x / 12 + 1) * 2);
      paint('#fff', x, ground - near, 1, near);
    }
    for (let x = 4, i = 0; x < width; i += 1) {
      if (i % 2 === 0) {
        const w = 22 + Math.floor(noise(i) * 7);
        house(paint, x + 3, ground, w, 13 + Math.floor(noise(i + 4) * 4), i / 2);
        x += w + 12;
      } else {
        cane(paint, x, ground);
        lollipop(paint, x + 18, ground, SWEETS[i % 5], 10 + Math.floor(noise(i) * 5));
        for (let g = 0; g < 2; g += 1) { // gumdrops
          paint(SWEETS[(i + g + 1) % 5], x + 27 + g * 8, ground - 5, 6, 5);
          paint(SWEETS[(i + g + 1) % 5], x + 28 + g * 8, ground - 6, 4, 1);
          paint('#fff', x + 28 + g * 8, ground - 4);
        }
        x += 44;
      }
    }
    paint('#fff', 0, ground, width, 5);
    paint('#ffc9d6', 0, ground + 3, width, 2);
    for (let x = 0; x < width; x += 1) { // icing along the top
      const drip = Math.round(2 + Math.max(0, Math.sin(x / 4.2)) * (2 + noise(Math.floor(x / 26)) * 4));
      paint('#fff', x, 0, 1, drip);
      paint('#f58fb0', x, drip, 1, 1);
    }
  }

  function live(paint, width, height, tick) {
    for (let i = 0; i < width * 0.12; i += 1) { // sprinkles drifting down
      const y = (noise(i) * height + tick * (0.3 + noise(i + 5) * 0.3)) % (height - 5);
      if (y > 6) paint(SWEETS[i % 5], noise(i + 60) * width, y, i % 2 ? 2 : 1, i % 2 ? 1 : 2);
    }
    snow(paint, width, height, tick, '#fff', 0.08);
  }

  return { still, live };
})();
