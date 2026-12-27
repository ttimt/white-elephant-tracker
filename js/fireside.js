/*
 * fireside.js: the picture behind the title. A living room at night, with a
 * fire, a tree and stockings. scene.js explains still(), live() and paint().
 */
WE.Fireside = (function () {
  const { noise, pine } = WE.Scene;
  const LIGHTS = ['#ffd45e', '#ff6a5a', '#7fd46a', '#7ab8ff'];

  const centre = (width) => Math.round(width / 2);
  /** Windows repeat outwards from the fireplace, however wide the screen is. */
  const windows = (width) => [-76, 88, -166, 178, -256, 268].map((x) => centre(width) + x);

  function still(paint, width, height) {
    const floor = height - 6;
    const cx = centre(width);

    paint('#6b2f27', 0, 0, width, height);
    for (let x = 0; x < width; x += 10) paint('#76372d', x, 0, 5, floor);
    paint('#4b2018', 0, floor - 7, width, 7);
    paint('#8a4a30', 0, floor - 8, width, 1);
    paint('#a4643a', 0, floor, width, 6);
    for (let x = 0; x < width; x += 18) paint('#7d4626', x, floor, 1, 6);
    paint('#7d4626', 0, floor + 3, width, 1);

    for (const x of windows(width)) {
      paint('#3a1b12', x - 12, 9, 24, 20);
      paint('#d9a15c', x - 11, 10, 22, 18);
      paint('#1b2a5e', x - 9, 12, 18, 14);
      paint('#f3f7ff', x - 9, 24, 18, 2);
      paint('#d9a15c', x - 1, 12, 2, 14);
      paint('#d9a15c', x - 9, 18, 18, 1);
      paint('#b4231f', x - 14, 8, 5, 21);
      paint('#b4231f', x + 9, 8, 5, 21);
      paint('#7d1213', x - 11, 8, 1, 21);
      paint('#7d1213', x + 11, 8, 1, 21);
    }

    // Fireplace
    paint('#3a1b12', cx - 23, floor - 28, 46, 28);
    for (let row = 0; row < 7; row += 1) {
      for (let brick = 0; brick < 7; brick += 1) {
        const x = cx - 22 + brick * 7 - (row % 2 ? 3 : 0);
        const left = Math.max(x, cx - 22);
        const right = Math.min(x + 6, cx + 22);
        if (right > left) paint(noise(row * 9 + brick) > 0.5 ? '#b5563f' : '#a04634', left, floor - 27 + row * 4, right - left, 3);
      }
    }
    paint('#1d0b08', cx - 13, floor - 18, 26, 18);
    paint('#3a1b12', cx - 27, floor - 32, 54, 5);
    paint('#d98f4a', cx - 26, floor - 31, 52, 3);
    paint('#ffc27a', cx - 26, floor - 31, 52, 1);
    for (const [x, colour] of [[-19, '#d8323a'], [15, '#2f8f4e']]) {
      paint(colour, cx + x, floor - 25, 4, 8);
      paint(colour, cx + x, floor - 19, 6, 3);
      paint('#fff', cx + x, floor - 27, 4, 2);
    }
    for (const x of [-20, 18]) { // candles
      paint('#fff0d2', cx + x, floor - 36, 2, 5);
    }

    // Tree with presents
    const tree = cx + 45;
    pine(paint, tree, floor, 27, '#1f5a34', '#2f7d45');
    paint('#ffd45e', tree - 1, floor - 33, 2, 4);
    paint('#ffd45e', tree - 2, floor - 32, 4, 2);
    for (const [x, colour, ribbon] of [[-15, '#3b6fd4', '#ffd45e'], [8, '#d8323a', '#fff'], [17, '#f2b632', '#b4231f']]) {
      paint(colour, tree + x, floor - 6, 8, 7);
      paint(ribbon, tree + x + 3, floor - 7, 2, 8);
    }

    // Armchair
    const chair = cx - 48;
    paint('#174a3c', chair - 7, floor - 19, 14, 17);
    paint('#23705a', chair - 6, floor - 18, 12, 9);
    paint('#174a3c', chair - 10, floor - 11, 20, 10);
    paint('#2f8a70', chair - 9, floor - 11, 4, 8);
    paint('#2f8a70', chair + 5, floor - 11, 4, 8);
    paint('#23705a', chair - 5, floor - 8, 10, 4);

    // Garland along the ceiling
    for (let x = 0; x < width; x += 1) {
      const drop = Math.round(Math.abs(Math.sin(x / 13)) * 4);
      paint(x % 3 ? '#2f7d45' : '#1f5a34', x, drop - 1, 1, 3);
    }
  }

  function live(paint, width, height, tick) {
    const floor = height - 6;
    const cx = centre(width);

    for (let i = 0; i * 9 < width; i += 1) { // garland lights
      const x = i * 9 + 4;
      const on = (i + Math.floor(tick / 4)) % 3 !== 0;
      paint(on ? LIGHTS[i % 4] : '#7a4a35', x, Math.round(Math.abs(Math.sin(x / 13)) * 4) + 1, 2, 2);
    }
    for (let i = 0; i < 11; i += 1) { // tree lights
      const y = 4 + i * 2.2;
      const x = cx + 45 + Math.round((noise(i) - 0.5) * (4 + i));
      paint((i + Math.floor(tick / 5)) % 4 ? LIGHTS[i % 4] : '#2f7d45', x, floor - 30 + y, 1, 1);
    }

    for (let x = -9; x < 9; x += 1) { // fire
      const tall = 5 + noise(x * 3 + tick) * 7 - Math.abs(x) * 0.55;
      const flame = Math.max(1, Math.round(tall));
      paint('#d8431f', cx + x, floor - 2 - flame, 1, flame);
      if (flame > 3) paint('#ff9a2e', cx + x, floor - flame, 1, flame - 2);
      if (flame > 6) paint('#ffe27a', cx + x, floor + 1 - flame, 1, flame - 4);
    }
    paint('#5b2d18', cx - 10, floor - 3, 20, 2);
    paint('#8a4a30', cx - 8, floor - 2, 16, 1);

    for (const x of [-20, 18]) paint('#ffb52e', cx + x + (tick + x) % 2, floor - 38, 1, 2);

    windows(width).forEach((x, w) => { // snow outside
      for (let i = 0; i < 6; i += 1) {
        const across = Math.floor(noise(i + w * 7) * 17) - 8;
        const down = Math.floor(noise(i + 20 + w) * 12 + tick * 0.5) % 12;
        if (across !== 0 && across !== -1 && down !== 6) paint('#fff', x + across, 12 + down);
      }
    });
  }

  return { still, live };
})();
