/*
 * scene.js: puts the pixel-art picture behind the title and keeps it moving.
 *
 * The picture itself is in fireside.js, which provides two functions:
 *   still(paint, width, height)        everything that doesn't move, drawn once
 *   live(paint, width, height, tick)   the moving parts, drawn about 6 times a second
 * Sizes are in big "scene pixels". paint(colour, x, y, w, h) fills a rectangle.
 */
window.WE = window.WE || {};

WE.Scene = (function () {
  const FRAME_LENGTH = 160;
  const background = document.createElement('canvas');
  let canvas;
  let tick = 0;

  const painter = (target) => {
    const context = target.getContext('2d');
    return (colour, x, y, w = 1, h = 1) => {
      context.fillStyle = colour;
      context.fillRect(Math.round(x), Math.round(y), w, h);
    };
  };

  /** Match the canvas to its box, then draw the still parts. */
  function resize() {
    const { clientWidth, clientHeight } = canvas;
    const scale = Math.max(2, Math.round(clientHeight / 42));
    for (const target of [canvas, background]) {
      target.width = Math.ceil(clientWidth / scale);
      target.height = Math.ceil(clientHeight / scale);
    }
    WE.Fireside.still(painter(background), background.width, background.height);
    draw();
  }

  function draw() {
    canvas.getContext('2d').drawImage(background, 0, 0);
    WE.Fireside.live(painter(canvas), canvas.width, canvas.height, tick);
  }

  function start(element) {
    canvas = element;
    new ResizeObserver(resize).observe(canvas);
    setInterval(() => {
      if (document.hidden || !WE.Effects.animationsOn()) return;
      tick += 1;
      draw();
    }, FRAME_LENGTH);
  }

  /** A repeatable "random" number from 0 to 1, so scenery stays put. */
  const noise = (n) => {
    const value = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return value - Math.floor(value);
  };

  /** A pine tree standing on `ground`, built from stepped triangles. */
  function pine(paint, x, ground, height, dark, light) {
    paint('#4a2a1a', x - 1, ground - 3, 2, 3);
    for (let i = 0; i < height; i += 1) {
      const half = 1 + Math.floor((i % 7) * 0.7 + i / 5);
      const y = ground - 3 - height + i;
      paint(dark, x - half, y, half * 2, 1);
      paint(light, x - half, y, Math.max(1, half - 1), 1);
    }
  }

  return { start, noise, pine };
})();
