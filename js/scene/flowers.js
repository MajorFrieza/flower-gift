/*
 * The flowers: their names, colours and shapes, and the four styles they come in.
 *
 * Keep every list in this file in the same order, because shared links store positions.
 * FLOWER_NAMES matches FLOWER_DRAWERS, and COLOUR_NAMES matches COLOURS and GLOW_COLOURS.
 *
 * In drawing code, `g` is the canvas context to draw on.
 */

const STYLES = ['Classic', 'Glow', 'Beads', 'Combo'];
const [CLASSIC, GLOW, BEADS, COMBO] = range(STYLES.length);

const FLOWER_NAMES = [
  'Hibiscus',
  'Frangipani',
  'Daisy',
  'Tulip',
  'Orchid',
  'Lotus',
  'Allium',
  'Bluebell',
  'Rose',
  'Sunflower',
  'Rafflesia',
  'Bougainvillea',
];

const COLOUR_NAMES = ['Cream', 'Magenta', 'Marigold', 'Blue', 'Pink', 'Teal'];

/* ---------- colours, in the same order as COLOUR_NAMES: [light, main, dark, heart] ---------- */
const COLOURS = [
  ['#ffffff', '#fff0dd', '#eebfb4', '#ffb21a'],
  ['#ff6f9f', '#cf1557', '#83083a', '#ffd35a'],
  ['#ffdc6b', '#ffb01f', '#d06a0c', '#7a1f1a'],
  ['#6f8dff', '#2a48cc', '#15257d', '#ffe28a'],
  ['#ffe3ec', '#ffb3cb', '#e06a94', '#a30f45'],
  ['#5fd6c6', '#168d8c', '#07565e', '#fff0b8'],
];

// Used by the glow and combo styles.
const GLOW_COLOURS = [
  ['#e4f5ff', '#8fc8ff', '#3f78d8', '#ffffff'],
  ['#ffb3dc', '#ff4fa6', '#a8157a', '#fff0d0'],
  ['#fff0b0', '#ffb63d', '#d8641a', '#ffffff'],
  ['#b8ccff', '#5a84ff', '#2f3fe0', '#e6fbff'],
  ['#ffe0f4', '#ff9ad2', '#b657d0', '#fff6d8'],
  ['#c4fff2', '#3fe6cf', '#0b8fae', '#ffffff'],
];

/* ---------- petals and dots ---------- */
let drawingGlow = false; // on while a glowing flower is being drawn
let drawingBold = false; // on while a flower is being drawn to become beads

/** A see-through petal: soft fill, bright edge and a few thin lines inside. */
function drawGlowPetal(g, length, halfWidth, colours, tip) {
  const gradient = g.createLinearGradient(0, 0, 0, -length);
  gradient.addColorStop(0, withAlpha(colours[0], 0.8));
  gradient.addColorStop(0.3, withAlpha(colours[1], 0.34));
  gradient.addColorStop(0.75, withAlpha(colours[1], 0.2));
  gradient.addColorStop(1, withAlpha(colours[0], 0.5));
  const outline = (scale) => {
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-halfWidth * scale, -length * 0.25, -halfWidth * tip * scale, -length * 0.98, 0, -length);
    g.bezierCurveTo(halfWidth * tip * scale, -length * 0.98, halfWidth * scale, -length * 0.25, 0, 0);
  };
  g.globalAlpha = 1;
  outline(1);
  g.fillStyle = gradient;
  g.fill();
  g.strokeStyle = colours[0];
  g.lineWidth = Math.max(0.4, length * 0.013);
  g.globalAlpha = 0.75;
  g.stroke();
  if (length > 9) {
    g.lineWidth = Math.max(0.3, length * 0.007);
    g.globalAlpha = 0.34;
    for (const scale of [0.72, 0.45, 0.18]) {
      outline(scale);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}

/** Draws one petal pointing up from (0, 0). `tip` above 1 makes the end wider. */
function drawPetal(g, length, halfWidth, colours, tip = 1, vein = true) {
  if (drawingGlow) {
    drawGlowPetal(g, length, halfWidth, colours, tip);
    return;
  }
  const halfOutline = (s) => {
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(s * halfWidth, -length * 0.25, s * halfWidth * tip, -length * 0.98, 0, -length);
  };
  const gradient = g.createLinearGradient(0, 0, 0, -length);
  gradient.addColorStop(0, colours[2]);
  gradient.addColorStop(0.45, colours[1]);
  gradient.addColorStop(1, colours[0]);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(-halfWidth, -length * 0.25, -halfWidth * tip, -length * 0.98, 0, -length);
  g.bezierCurveTo(halfWidth * tip, -length * 0.98, halfWidth, -length * 0.25, 0, 0);
  g.fillStyle = gradient;
  g.fill();
  g.globalAlpha = drawingBold ? 0.38 : 0.2;
  halfOutline(1);
  g.fillStyle = colours[2];
  g.fill();
  g.globalAlpha = 1;
  if (drawingBold) {
    // Outlines keep petals apart once they turn into beads.
    g.strokeStyle = colours[2];
    g.lineWidth = Math.max(0.8, length * 0.055);
    for (const q of [-1, 1]) {
      halfOutline(q);
      g.stroke();
    }
  }
  if (vein) {
    g.beginPath();
    g.moveTo(0, -length * 0.12);
    g.lineTo(0, -length * 0.8);
    g.strokeStyle = colours[2];
    g.globalAlpha = 0.45;
    g.lineWidth = Math.max(0.6, length * 0.018);
    g.stroke();
    g.globalAlpha = 1;
  }
}

/** Draws the same thing `count` times in a circle, like petals around a flower. */
function repeatAround(g, count, offset, drawOne) {
  for (let i = 0; i < count; i++) {
    g.save();
    g.rotate(offset + (i * TAU) / count);
    drawOne(i);
    g.restore();
  }
}

function drawDot(g, x, y, radius, colour) {
  g.beginPath();
  g.arc(x, y, radius, 0, TAU);
  g.fillStyle = colour;
  g.fill();
}

/*
 * ---------- one function for each flower ----------
 * g: canvas context, r: radius, open: 0 (closed) to 1 (open),
 * colours: [light, main, dark, heart], variant: 0 to 4, changes the petal count
 */
const FLOWER_DRAWERS = [
  function hibiscus(g, r, open, colours) {
    repeatAround(g, 5, 0.2, () => drawPetal(g, r * open, r * 0.72 * open, colours, 1.15));
    drawDot(g, 0, 0, r * 0.2, colours[2]);
    g.strokeStyle = colours[3];
    g.lineWidth = r * 0.07;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(r * 0.2 * open, -r * 0.3 * open, r * 0.55 * open, -r * 0.5 * open);
    g.stroke();
    for (let i = 0; i < 7; i++) {
      drawDot(
        g,
        r * (0.34 + 0.035 * i) * open + (i % 2 ? r * 0.06 : -r * 0.04),
        -r * (0.36 + 0.03 * i) * open + (i % 2 ? r * 0.05 : -r * 0.07),
        r * 0.05,
        colours[3],
      );
    }
  },

  function frangipani(g, r, open, colours) {
    repeatAround(g, 5, 0, () => {
      g.rotate((1 - open) * 1.2);
      g.transform(1, 0, -0.28, 1, 0, 0);
      drawPetal(g, r * open, r * 0.6 * open, colours, 1, false);
    });
    const gradient = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.55);
    gradient.addColorStop(0, colours[3]);
    gradient.addColorStop(1, colours[3] + '00');
    g.fillStyle = gradient;
    g.beginPath();
    g.arc(0, 0, r * 0.55 * open, 0, TAU);
    g.fill();
  },

  function daisy(g, r, open, colours, variant) {
    repeatAround(g, variant + 9, 0.1, () => drawPetal(g, r * 0.94 * open, r * 0.17, colours, 1.1, false));
    repeatAround(g, variant + 9, 0.25, () => drawPetal(g, r * 0.72 * open, r * 0.15, colours, 1.1, false));
    drawDot(g, 0, 0, r * 0.29, colours[3]);
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4;
      const q = r * 0.045 * Math.sqrt(i);
      drawDot(g, Math.cos(a) * q, Math.sin(a) * q, r * 0.022, i % 2 ? colours[2] : colours[0]);
    }
  },

  function tulip(g, r, open, colours) {
    g.translate(0, r * 0.75);
    for (const [a, w] of [
      [-0.42, 0.55],
      [0.42, 0.55],
      [-0.2, 0.6],
      [0.2, 0.6],
      [0, 0.62],
    ]) {
      g.save();
      g.rotate(a * open);
      drawPetal(g, r * 1.65 * (0.4 + 0.6 * open), r * w, colours, 0.75, a === 0);
      g.restore();
    }
  },

  function orchid(g, r, open, colours) {
    repeatAround(g, 3, 0, () => drawPetal(g, r * open, r * 0.38 * open, colours, 1));
    for (const s of [-1, 1]) {
      g.save();
      g.rotate(s * 1.15);
      drawPetal(g, r * 0.98 * open, r * 0.78 * open, colours, 1.1);
      g.restore();
    }
    g.save();
    g.rotate(Math.PI);
    drawPetal(g, r * 0.6 * open, r * 0.5 * open, [colours[3], colours[2], colours[2]], 1.2);
    g.restore();
    drawDot(g, 0, 0, r * 0.13, colours[3]);
  },

  function lotus(g, r, open, colours) {
    g.translate(0, r * 0.45);
    for (const row of [
      [1.25, 0.95, 1.2],
      [0.95, 0.62, 1.3],
      [0.5, 0.33, 1.36],
      [0, 0, 1.4],
    ]) {
      for (const s of row[0] ? [-1, 1] : [1]) {
        g.save();
        g.rotate(s * row[0] * open);
        drawPetal(g, r * row[2] * (0.4 + 0.6 * open) * (row[0] > 1 ? 0.85 : 1), r * 0.42, colours, 0.7);
        g.restore();
      }
    }
  },

  function allium(g, r, open, colours, variant) {
    for (const [q, m, s] of [
      [0.95, variant + 13, 0.13],
      [0.68, variant + 8, 0.15],
      [0.4, variant + 2, 0.16],
      [0.12, 4, 0.17],
    ]) {
      repeatAround(g, m, q * 7, () => {
        g.strokeStyle = colours[2];
        g.lineWidth = r * 0.018;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -r * q * open);
        g.stroke();
        g.translate(0, -r * q * open);
        repeatAround(g, 5, 0, () => drawPetal(g, r * s * open, r * s * 0.6, colours, 1, false));
        drawDot(g, 0, 0, r * 0.03, colours[3]);
      });
    }
  },

  function bluebell(g, r, open, colours) {
    g.strokeStyle = '#1d4a3a';
    g.lineWidth = r * 0.07;
    for (const [x, y, s] of [
      [-0.62, 0.12, 0.9],
      [0.62, 0.02, 0.9],
      [-0.38, -0.5, 0.8],
      [0.4, -0.6, 0.75],
      [0, -0.95, 0.62],
    ]) {
      g.beginPath();
      g.moveTo(0, y * r + r * 0.25);
      g.quadraticCurveTo(x * r * 0.6, y * r - r * 0.3, x * r * open, y * r);
      g.stroke();
      g.save();
      g.translate(x * r * open, y * r);
      g.scale(s * open, s * open);
      const gradient = g.createLinearGradient(-r * 0.3, 0, r * 0.3, 0);
      gradient.addColorStop(0, colours[0]);
      gradient.addColorStop(0.5, colours[1]);
      gradient.addColorStop(1, colours[2]);
      g.beginPath();
      g.moveTo(0, -r * 0.05);
      g.bezierCurveTo(-r * 0.34, 0, -r * 0.2, r * 0.4, -r * 0.38, r * 0.56);
      g.quadraticCurveTo(-r * 0.2, r * 0.5, -r * 0.13, r * 0.62);
      g.quadraticCurveTo(0, r * 0.5, r * 0.13, r * 0.62);
      g.quadraticCurveTo(r * 0.2, r * 0.5, r * 0.38, r * 0.56);
      g.bezierCurveTo(r * 0.2, r * 0.4, r * 0.34, 0, 0, -r * 0.05);
      g.fillStyle = gradient;
      g.fill();
      drawDot(g, 0, r * 0.62, r * 0.06, colours[3]);
      g.restore();
    }
  },

  function rose(g, r, open, colours) {
    for (const [q, m, w] of [
      [1, 5, 0.86],
      [0.8, 5, 0.72],
      [0.6, 4, 0.6],
      [0.4, 3, 0.44],
    ]) {
      repeatAround(g, m, q * 9, () => drawPetal(g, r * q * open, r * w * open, colours, 1.25, false));
    }
    drawDot(g, 0, 0, r * 0.17 * open, colours[1]);
    g.strokeStyle = colours[2];
    g.lineWidth = r * 0.03;
    g.beginPath();
    for (let a = 0; a < 9; a += 0.2) {
      g.lineTo(Math.cos(a) * r * 0.018 * a * open, Math.sin(a) * r * 0.018 * a * open);
    }
    g.stroke();
  },

  function sunflower(g, r, open, colours) {
    repeatAround(g, 15, 0, () => drawPetal(g, r * open, r * 0.2, colours, 0.8));
    repeatAround(g, 15, 0.21, () => drawPetal(g, r * 0.86 * open, r * 0.18, colours, 0.8));
    drawDot(g, 0, 0, r * 0.45, '#4a1f12');
    drawDot(g, 0, 0, r * 0.4, '#6b3216');
    for (let i = 0; i < 80; i++) {
      const a = i * 2.4;
      const q = r * 0.042 * Math.sqrt(i);
      drawDot(g, Math.cos(a) * q, Math.sin(a) * q, r * 0.02, i % 3 ? '#2c0f08' : '#d08a35');
    }
  },

  function rafflesia(g, r, open, colours) {
    repeatAround(g, 5, 0.6, () => {
      drawPetal(g, r * 1.05 * open, r * 0.78 * open, colours, 1.3, false);
      for (const [x, y, z] of [
        [-0.2, 0.55, 0.05],
        [0.12, 0.62, 0.065],
        [-0.04, 0.8, 0.05],
        [0.26, 0.8, 0.045],
        [-0.26, 0.77, 0.04],
        [0.02, 0.95, 0.03],
      ]) {
        drawDot(g, x * r * open, -y * r * open, z * r, '#fff0dd');
      }
    });
    drawDot(g, 0, 0, r * 0.47 * open, colours[2]);
    drawDot(g, 0, 0, r * 0.42 * open, colours[0]);
    drawDot(g, 0, r * 0.02, r * 0.31 * open, '#3b0a18');
    repeatAround(g, 9, 0, () =>
      drawPetal(g, r * 0.2 * open, r * 0.05, [colours[3], colours[3], colours[2]], 1, false),
    );
  },

  function bougainvillea(g, r, open, colours) {
    const drawBloom = (a) =>
      repeatAround(g, 3, a, () => {
        drawPetal(g, r * 0.46 * open, r * 0.36 * open, colours, 0.8);
        drawDot(g, 0, -r * 0.12 * open, r * 0.045, '#fffbe9');
      });
    repeatAround(g, 6, 0.3, (i) => {
      g.translate(0, -r * 0.62 * open);
      drawBloom(i);
    });
    drawBloom(0.5);
  },
];

/* ---------- sprites: a flower is drawn once to a hidden canvas, because moving a picture is cheap ---------- */

/** Makes a square hidden canvas with (0, 0) in the middle. */
function createSheet(half, ratio) {
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = Math.max(1, Math.round(half * 2 * ratio));
  const g = sheet.getContext('2d');
  g.scale(sheet.width / (half * 2), sheet.width / (half * 2));
  g.translate(half, half);
  return [sheet, g];
}

/** Turns any drawing into beads: draws it very small, then replaces each pixel with one bead. */
function renderBeads(paint, half, beadSize, ratio) {
  const columns = Math.ceil((half * 2) / beadSize);
  const tiny = document.createElement('canvas');
  tiny.width = tiny.height = columns;
  const tinyCtx = tiny.getContext('2d', { willReadFrequently: true });
  tinyCtx.scale(1 / beadSize, 1 / beadSize);
  tinyCtx.translate(half, half);
  drawingBold = true;
  try {
    paint(tinyCtx);
  } finally {
    drawingBold = false;
  }
  const pixels = tinyCtx.getImageData(0, 0, columns, columns).data;
  const [sheet, g] = createSheet(half, ratio);
  const bright = (x) => clamp((x - 128) * 1.25 + 134, 0, 255) | 0;
  for (let y = 0; y < columns; y++) {
    for (let x = 0; x < columns; x++) {
      const i = (y * columns + x) * 4;
      if (pixels[i + 3] < 115) continue;
      const variation = (noise(x * 7 + y * 131) - 0.5) * 22;
      const [red, green, blue] = [0, 1, 2].map((j) => bright(pixels[i + j] + variation));
      const centreX = (x + 0.5) * beadSize - half;
      const centreY = (y + 0.5) * beadSize - half;
      g.fillStyle = `rgb(${(red * 0.5) | 0},${(green * 0.46) | 0},${(blue * 0.52) | 0})`;
      g.beginPath();
      g.roundRect(
        centreX - beadSize * 0.54,
        centreY - beadSize * 0.54,
        beadSize * 1.08,
        beadSize * 1.08,
        beadSize * 0.3,
      );
      g.fill();
      drawDot(
        g,
        centreX - beadSize * 0.03,
        centreY - beadSize * 0.03,
        beadSize * 0.41,
        `rgb(${red},${green},${blue})`,
      );
      drawDot(g, centreX - beadSize * 0.14, centreY - beadSize * 0.15, beadSize * 0.13, '#ffffffb0');
    }
  }
  return sheet;
}

function renderClassicFlower(species, colour, variant, radius, ratio) {
  const [sheet, g] = createSheet(radius * 2, ratio);
  FLOWER_DRAWERS[species](g, radius, 1, COLOURS[colour], variant);
  return sheet;
}

function renderGlowFlower(species, colour, variant, radius, ratio) {
  const half = radius * 2;
  const [sheet, g] = createSheet(half, ratio);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.6;
  drawingGlow = true;
  try {
    FLOWER_DRAWERS[species](g, radius, 1, GLOW_COLOURS[colour], variant);
  } finally {
    drawingGlow = false;
  }

  // Soft light: shrink the drawing, then stretch it back underneath.
  const [softSheet, softCtx] = createSheet(half, ratio);
  softCtx.imageSmoothingQuality = 'high';
  for (const [size, alpha] of [
    [half * 0.7, 0.75],
    [half * 0.28, 0.8],
  ]) {
    const small = document.createElement('canvas');
    small.width = small.height = Math.max(6, Math.round(size));
    const smallCtx = small.getContext('2d');
    smallCtx.imageSmoothingQuality = 'high';
    smallCtx.drawImage(sheet, 0, 0, small.width, small.height);
    softCtx.globalAlpha = alpha;
    softCtx.drawImage(small, -half, -half, half * 2, half * 2);
  }
  softCtx.globalAlpha = 1;
  softCtx.drawImage(sheet, -half, -half, half * 2, half * 2);
  return softSheet;
}

function renderBeadFlower(species, colour, variant, radius, ratio) {
  const paint = (g) => FLOWER_DRAWERS[species](g, radius, 1, COLOURS[colour], variant);
  return renderBeads(paint, radius * 2, radius / 15, ratio);
}

/** All three styles in one: light behind, classic petals inside, beads at the tips, glowing edges on top. */
function renderComboFlower(species, colour, variant, radius, ratio) {
  const half = radius * 2;
  const area = [-half, -half, half * 2, half * 2];
  const [sheet, g] = createSheet(half, ratio);
  const glow = renderGlowFlower(species, colour, variant, radius, ratio);
  const beads = renderBeadFlower(species, colour, variant, radius, ratio);
  const classic = renderClassicFlower(species, colour, variant, radius, ratio);

  // Fade out the beads in the middle so the classic petals show through.
  const beadsCtx = beads.getContext('2d');
  const mask = beadsCtx.createRadialGradient(0, 0, radius * 0.5, 0, 0, radius * 0.68);
  mask.addColorStop(0, '#0000');
  mask.addColorStop(1, '#000');
  beadsCtx.globalCompositeOperation = 'destination-in';
  beadsCtx.fillStyle = mask;
  beadsCtx.fillRect(...area);

  g.drawImage(glow, ...area);
  g.drawImage(classic, ...area);
  g.drawImage(beads, ...area);
  g.globalCompositeOperation = 'screen';
  g.globalAlpha = 0.36;
  g.drawImage(glow, ...area);
  return sheet;
}

/** Returns a canvas with an open flower on it, in the chosen style. */
function renderFlower(species, colour, variant, radius, ratio, style) {
  const render = [renderClassicFlower, renderGlowFlower, renderBeadFlower, renderComboFlower][style];
  return render(species, colour, variant, radius, ratio);
}
