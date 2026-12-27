/* scene-village.js: a snowy town at night, with lit windows and falling snow. */
WE.Scenes.village = (function () {
  const { noise, snow, pine } = WE.Scene;
  const WALLS = ['#a5483a', '#c98b4e', '#4f6db3', '#7a4f9c', '#b0683f'];

  /** The row of houses: position, size and colour of each. */
  function houses(width) {
    const list = [];
    for (let x = 6, i = 0; x < width; i += 1) {
      const w = 18 + Math.floor(noise(i) * 9);
      list.push({ x, w, h: 11 + Math.floor(noise(i + 40) * 6), wall: WALLS[i % 5], id: i });
      x += w + 9 + Math.floor(noise(i + 80) * 14);
    }
    return list;
  }

  function still(paint, width, height) {
    const ground = height - 5;
    ['#131a4a', '#1a2460', '#253279', '#354590', '#4d5da6'].forEach((colour, i, all) => {
      const band = Math.ceil(ground / all.length);
      paint(colour, 0, i * band, width, band);
      if (i) for (let x = 0; x < width; x += 2) paint(all[i - 1], x, i * band);
    });
    const moon = Math.round(width * 0.62);
    paint('#fff3c4', moon - 3, 3, 8, 10);
    paint('#fff3c4', moon - 4, 4, 10, 8);
    paint('#e9d79a', moon + 2, 5, 2, 2);
    paint('#e9d79a', moon - 2, 8, 2, 2);

    for (let x = 0; x < width; x += 1) { // hills
      const far = Math.round(9 + Math.sin(x / 23) * 4 + Math.sin(x / 9) * 1.5);
      paint('#6d7fc4', x, ground - far - 5, 1, far + 5);
      const near = Math.round(6 + Math.sin(x / 31 + 2) * 3);
      paint('#a3b4e6', x, ground - near, 1, near);
    }
    for (let i = 0; i * 21 < width; i += 1) {
      pine(paint, i * 21 + Math.floor(noise(i + 7) * 12), ground, 11 + Math.floor(noise(i + 3) * 9), '#17464f', '#256873', '#f3f7ff');
    }

    for (const { x, w, h, wall } of houses(width)) {
      const top = ground - h;
      const roof = Math.floor(w / 2);
      paint('#0c1136', x - 1, top, w + 2, h);
      paint(wall, x, top, w, h);
      for (let i = 0; i <= roof - 2; i += 1) { // snowy stepped roof
        const y = top - 1 - Math.floor(i / 1.4);
        paint('#0c1136', x - 3 + i, y - 1, w + 6 - i * 2, 1);
        paint(i % 3 === 0 ? '#c5d3f5' : '#fff', x - 2 + i, y, w + 4 - i * 2, 1);
      }
      paint('#5b2d18', x + Math.floor(w / 2) - 2, ground - 7, 4, 7);
      paint('#ffd45e', x + Math.floor(w / 2) + 1, ground - 4, 1, 1);
      paint('#2f8f4e', x + Math.floor(w / 2) - 1, ground - 6, 2, 2);
    }

    paint('#f3f7ff', 0, ground, width, 5);
    paint('#c5d3f5', 0, ground + 3, width, 2);
    for (let x = 0; x < width; x += 7) paint('#fff', x, ground - 1, 4, 1);

    const man = Math.round(width * 0.45); // snowman
    paint('#dbe6ff', man - 4, ground - 7, 9, 7);
    paint('#fff', man - 4, ground - 7, 7, 6);
    paint('#fff', man - 2, ground - 12, 6, 5);
    paint('#c21f3f', man - 3, ground - 8, 8, 2);
    paint('#0c1136', man - 3, ground - 13, 8, 1);
    paint('#0c1136', man - 1, ground - 17, 4, 4);
    paint('#0c1136', man - 1, ground - 11);
    paint('#0c1136', man + 2, ground - 11);
    paint('#ff9a2e', man + 1, ground - 10, 3, 1);
  }

  function live(paint, width, height, tick) {
    const ground = height - 5;
    for (let i = 0; i < width / 6; i += 1) { // stars
      if ((i + Math.floor(tick / 6)) % 5) paint(i % 4 ? '#c9d4ff' : '#fff', noise(i) * width, noise(i + 31) * ground * 0.45);
    }
    for (const { x, w, h, id } of houses(width)) { // windows
      const lit = (id + Math.floor(tick / 40)) % 6 ? '#ffd45e' : '#8a6a4a';
      for (const side of [x + 2, x + w - 6]) {
        paint('#0c1136', side - 1, ground - h + 2, 6, 6);
        paint(lit, side, ground - h + 3, 4, 4);
        paint('#0c1136', side + 2, ground - h + 3, 1, 4);
      }
      if (id % 2 === 0) { // chimney smoke
        for (let i = 0; i < 3; i += 1) {
          const rise = (tick * 0.5 + i * 4) % 12;
          paint('#aab8e0', x + w - 5 + Math.sin(rise) * 1.2, ground - h - 9 - rise, 2, 2);
        }
      }
    }
    snow(paint, width, height, tick, '#fff', 0.22);
  }

  return { still, live };
})();
