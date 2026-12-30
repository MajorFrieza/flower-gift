/*
 * Decorations for special days. They go over any background.
 *
 * Each entry in OCCASIONS may have:
 *   note                the message suggested for that day
 *   drawIcon(g)         the small picture in the theme picker
 *   drawBehind(dusk)    drawn behind the flowers
 *   drawInFront(dusk)   drawn in front of the flowers
 * Keep the order, because shared links store the position in the list.
 */

/* ---------- things to draw ---------- */

function drawGlow(x, y, radius, colour, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, colour + '00');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

/** A woven rice cake, hung up for Hari Raya. */
function drawKetupat(g, size, variant) {
  const [light, dark] = [
    ['#f6dc6a', '#4d9a3f'],
    ['#ffe9a0', '#1f8a72'],
  ][variant % 2];
  g.save();
  g.rotate(Math.PI / 4);
  g.fillStyle = dark;
  g.fillRect(-size / 2, -size / 2, size, size);
  const strip = size / 5;
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 5; x++) {
      if ((x + y) % 2) {
        g.fillStyle = light;
        g.fillRect(-size / 2 + x * strip, -size / 2 + y * strip, strip, strip);
      }
    }
  }
  g.fillStyle = '#0003';
  g.fillRect(0, -size / 2, size / 2, size);
  g.restore();
  g.lineWidth = size * 0.07;
  g.lineCap = 'round';
  g.strokeStyle = dark;
  for (const d of [-1, 1]) {
    g.beginPath();
    g.moveTo(0, size * 0.68);
    g.quadraticCurveTo(d * size * 0.05, size, d * size * 0.22, size * 1.2);
    g.stroke();
  }
}

function drawLantern(g, size) {
  const gradient = g.createLinearGradient(-size * 0.6, 0, size * 0.6, 0);
  gradient.addColorStop(0, '#ff6a4d');
  gradient.addColorStop(0.45, '#e3202f');
  gradient.addColorStop(1, '#96091f');
  g.fillStyle = gradient;
  g.beginPath();
  g.ellipse(0, 0, size * 0.62, size * 0.5, 0, 0, TAU);
  g.fill();
  g.strokeStyle = '#ffd06a88';
  g.lineWidth = size * 0.025;
  for (const k of [0.2, 0.42]) {
    g.beginPath();
    g.ellipse(0, 0, size * k, size * 0.5, 0, 0, TAU);
    g.stroke();
  }
  g.fillStyle = '#ffc94d';
  g.fillRect(-size * 0.24, -size * 0.56, size * 0.48, size * 0.11);
  g.fillRect(-size * 0.24, size * 0.45, size * 0.48, size * 0.11);
  g.strokeStyle = '#ffc94d';
  g.lineWidth = size * 0.04;
  for (const d of [-0.1, 0, 0.1]) {
    g.beginPath();
    g.moveTo(d * size, size * 0.56);
    g.lineTo(d * size * 1.3, size * 1.02);
    g.stroke();
  }
}

function drawBalloon(g, size, colours) {
  g.strokeStyle = '#fff3dcaa';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(0, size * 0.68);
  g.bezierCurveTo(size * 0.22, size * 1.2, -size * 0.22, size * 1.7, 0, size * 2.3);
  g.stroke();
  const gradient = g.createRadialGradient(-size * 0.2, -size * 0.25, 0, 0, 0, size * 0.75);
  gradient.addColorStop(0, colours[0]);
  gradient.addColorStop(0.5, colours[1]);
  gradient.addColorStop(1, colours[2]);
  g.fillStyle = gradient;
  g.beginPath();
  g.moveTo(0, size * 0.62);
  g.bezierCurveTo(-size * 0.7, size * 0.2, -size * 0.6, -size * 0.62, 0, -size * 0.62);
  g.bezierCurveTo(size * 0.6, -size * 0.62, size * 0.7, size * 0.2, 0, size * 0.62);
  g.fill();
  g.beginPath();
  g.moveTo(0, size * 0.58);
  g.lineTo(-size * 0.08, size * 0.72);
  g.lineTo(size * 0.08, size * 0.72);
  g.fill();
  g.fillStyle = '#ffffff70';
  g.beginPath();
  g.ellipse(-size * 0.2, -size * 0.28, size * 0.07, size * 0.14, 0.5, 0, TAU);
  g.fill();
}

function drawGraduationCap(g, size) {
  g.fillStyle = '#10131f';
  g.beginPath();
  g.moveTo(-size * 0.32, 0);
  g.lineTo(-size * 0.32, size * 0.28);
  g.quadraticCurveTo(0, size * 0.46, size * 0.32, size * 0.28);
  g.lineTo(size * 0.32, 0);
  g.fill();
  g.fillStyle = '#262c42';
  g.beginPath();
  g.moveTo(0, -size * 0.3);
  g.lineTo(size * 0.72, 0);
  g.lineTo(0, size * 0.3);
  g.lineTo(-size * 0.72, 0);
  g.fill();
  g.strokeStyle = '#ffc94d';
  g.lineWidth = size * 0.045;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(size * 0.35, size * 0.05, size * 0.5, size * 0.12);
  g.lineTo(size * 0.5, size * 0.42);
  g.stroke();
  drawDot(g, size * 0.5, size * 0.45, size * 0.07, '#ffc94d');
}

/** A crescent moon with a star. */
function drawCrescent(g, x, y, r) {
  g.fillStyle = '#fff0b8';
  g.beginPath();
  g.arc(x, y, r, 0.6, TAU - 0.6);
  g.arc(x + r * 0.42, y, r * 0.72, TAU - 0.85, 0.85, true);
  g.fill();
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const q = i % 2 ? r * 0.13 : r * 0.3;
    const a = (i * TAU) / 10 - Math.PI / 2;
    g.lineTo(x + r * 0.72 + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.fill();
}

/** Hangs something on strings from the top of the page. Phones get fewer. */
function drawHanging(drawOne, size) {
  // [across, how far down]
  const slots =
    width < 620
      ? [
          [0.045, 0.42],
          [0.955, 0.36],
        ]
      : [
          [0.035, 0.3],
          [0.1, 0.5],
          [0.17, 0.22],
          [0.83, 0.24],
          [0.9, 0.46],
          [0.965, 0.3],
        ];
  slots.forEach(([x, drop], i) => {
    const swing = reducedMotion ? 0 : Math.sin(time * 0.8 + i * 1.7) * 0.05;
    const stringLength = horizonY * drop;
    ctx.save();
    ctx.translate(width * x, 0);
    ctx.rotate(swing);
    ctx.strokeStyle = '#ffe2a0aa';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, stringLength);
    ctx.stroke();
    ctx.translate(0, stringLength + size * 0.6);
    drawOne(i);
    ctx.restore();
  });
}

/** Lets something fall slowly from the sky, again and again. */
function drawFalling(count, speed, drawOne) {
  for (let i = 0; i < count; i++) {
    const y =
      ((noise(i) * horizonY * 1.1 + time * speed * (0.6 + noise(i + 7) * 0.8)) % (horizonY * 1.1)) - 20;
    const x = noise(i + 3) * width + Math.sin(time * 0.9 + i) * 18;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * (noise(i) - 0.5) * 2 + i);
    drawOne(i);
    ctx.restore();
  }
}

const CONFETTI_COLOURS = ['#ffd35a', '#fff3dc', '#ff6f9f', '#5fd6c6', '#6f8dff'];
const fallingCount = () => Math.round(clamp(width / 22, 16, 46));
const hangingSize = () => clamp(width * 0.045, 24, 46);

/* ---------- decorations for each occasion ---------- */

function drawRayaDecorations(dusk) {
  drawCrescent(
    ctx,
    width * (width < 620 ? 0.8 : 0.74),
    layout.bottom + horizonY * 0.07,
    clamp(width * 0.035, 17, 30),
  );
  drawHanging((i) => {
    if (dusk > 0.1) {
      drawGlow(0, 0, hangingSize() * 1.7, '#ffd35a', dusk * 0.35);
    }
    drawKetupat(ctx, hangingSize(), i);
  }, hangingSize());
}

/** Bamboo oil lamps (pelita) along the shore. */
function drawOilLamps(dusk) {
  const count = width < 620 ? 5 : 9;
  for (let i = 0; i < count; i++) {
    const x = width * (0.06 + (i * 0.88) / (count - 1));
    const poleHeight = horizonY * 0.1 * (1 + 0.25 * (i % 2));
    const y = horizonY - poleHeight;
    const flicker = reducedMotion ? 0 : Math.sin(time * 9 + i * 2) * 1.2;
    ctx.fillStyle = '#8a5a24';
    ctx.fillRect(x - 3.5, y, 7, poleHeight);
    ctx.fillStyle = '#c4893c';
    ctx.fillRect(x - 3.5, y, 2.5, poleHeight);
    ctx.fillStyle = '#5b3714';
    for (const band of [0, 0.4, 0.75]) {
      ctx.fillRect(x - 4.5, y + poleHeight * band, 9, 2);
    }
    drawGlow(x, y - 8, 34 + dusk * 34, '#ffb53d', 0.5 + 0.35 * dusk);
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 2);
    ctx.quadraticCurveTo(x - 6, y - 11, x + flicker, y - 20);
    ctx.quadraticCurveTo(x + 6, y - 10, x + 5, y - 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.ellipse(x + flicker * 0.3, y - 6, 2.3, 4.6, 0, 0, TAU);
    ctx.fill();
  }
}

function drawLanterns(dusk) {
  drawHanging(() => {
    drawGlow(0, 0, hangingSize() * 2.4, '#ff8a3d', 0.2 + 0.4 * dusk);
    drawLantern(ctx, hangingSize() * 1.35);
  }, hangingSize() * 1.3);

  // Sky lanterns floating up.
  for (let i = 0; i < 9; i++) {
    const progress = (noise(i) + time * 0.012 * (1 + noise(i + 4))) % 1;
    const x = width * (0.08 + 0.84 * noise(i + 11)) + Math.sin(time * 0.4 + i) * 12;
    const y = horizonY * (1 - progress * 0.85);
    const size = lerp(17, 8, progress);
    ctx.globalAlpha = 1;
    drawGlow(x, y, size * 2.6, '#ffb04a', (0.25 + 0.45 * dusk) * clamp((1 - progress) * 4));
    ctx.globalAlpha = clamp((1 - progress) * 4) * clamp(progress * 8);
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(x - size * 0.42, y + size * 0.55);
    ctx.quadraticCurveTo(x - size * 0.75, y - size * 0.7, x, y - size * 0.75);
    ctx.quadraticCurveTo(x + size * 0.75, y - size * 0.7, x + size * 0.42, y + size * 0.55);
    ctx.fill();
    ctx.fillStyle = '#ffe7a0';
    ctx.fillRect(x - size * 0.35, y + size * 0.2, size * 0.7, size * 0.34);
    ctx.globalAlpha = 1;
  }
}

function drawBirthdayDecorations() {
  // A row of paper flags along the top.
  const flagWidth = width < 620 ? 26 : 38;
  const count = Math.ceil(width / flagWidth);
  for (let i = 0; i < count; i++) {
    const stringY = (x) => 5 + Math.sin(clamp(x / width) * Math.PI * (width < 620 ? 2 : 4)) ** 2 * 13;
    const x = i * flagWidth;
    ctx.fillStyle = CONFETTI_COLOURS[i % 5];
    ctx.beginPath();
    ctx.moveTo(x + 1, stringY(x));
    ctx.lineTo(x + flagWidth - 1, stringY(x + flagWidth));
    ctx.lineTo(x + flagWidth / 2, stringY(x + flagWidth / 2) + flagWidth * 0.72);
    ctx.fill();
  }

  // Balloons: [across, down, colour]
  const balloons =
    width < 620
      ? [
          [0.07, 0.42, 1],
          [0.95, 0.5, 3],
          [0.9, 0.33, 5],
        ]
      : [
          [0.05, 0.42, 1],
          [0.115, 0.3, 2],
          [0.175, 0.5, 5],
          [0.835, 0.46, 3],
          [0.895, 0.28, 4],
          [0.955, 0.44, 1],
        ];
  balloons.forEach(([x, y, colour], i) => {
    ctx.save();
    ctx.translate(
      width * x + (reducedMotion ? 0 : Math.sin(time * 0.6 + i) * 8),
      horizonY * y + (reducedMotion ? 0 : Math.sin(time * 0.8 + i * 2) * 9),
    );
    ctx.rotate(reducedMotion ? 0 : Math.sin(time * 0.6 + i) * 0.06);
    drawBalloon(ctx, hangingSize() * 1.5, COLOURS[colour]);
    ctx.restore();
  });

  drawFalling(fallingCount(), 22, (i) => {
    ctx.fillStyle = CONFETTI_COLOURS[i % 5];
    ctx.fillRect(-3, -2, 6, 4 * Math.abs(Math.sin(time * 2 + i)) + 1);
  });
}

function drawFlyingCaps() {
  drawFalling(fallingCount(), 26, (i) => {
    ctx.fillStyle = i % 3 ? '#ffd35a' : '#fff3dc';
    ctx.fillRect(-3.5, -1.5, 7, 3.5 * Math.abs(Math.sin(time * 2 + i)) + 1);
  });
  const count = width < 620 ? 4 : 8;
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1;
    const x = width * (0.5 + side * (width < 620 ? 0.4 : 0.27 + 0.055 * i));
    const progress = reducedMotion ? 0.5 : (time * 0.16 + noise(i)) % 1;
    const y = horizonY * (0.95 - 0.62 * Math.sin(progress * Math.PI) * (0.75 + 0.25 * noise(i + 2)));
    ctx.save();
    ctx.translate(x + Math.sin(i * 4) * 14, y);
    ctx.rotate(Math.sin(time * 0.9 + i) * 0.5);
    drawGraduationCap(ctx, hangingSize() * 1.35);
    ctx.restore();
  }
}

function drawFallingPetals() {
  drawFalling(fallingCount(), 24, (i) => {
    ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(time * 1.6 + i)));
    drawPetal(ctx, 9 + noise(i) * 9, 6 + noise(i) * 4, COLOURS[i % 4 ? 4 : 0], 1, false);
  });
}

/* ---------- the list ---------- */
const OCCASIONS = [
  { name: 'None' },
  {
    name: 'Raya',
    note: 'Selamat Hari Raya, maaf zahir dan batin.',
    drawIcon: (g) => drawKetupat(g, 24, 0),
    drawBehind: drawRayaDecorations,
    drawInFront: drawOilLamps,
  },
  {
    name: 'Lanterns',
    note: 'Gong Xi Fa Cai, happy new year.',
    drawIcon: (g) => drawLantern(g, 30),
    drawBehind: drawLanterns,
  },
  {
    name: 'Birthday',
    note: 'Happy birthday! This garden is yours.',
    drawIcon: (g) => {
      g.translate(0, -3);
      drawBalloon(g, 24, COLOURS[1]);
    },
    drawBehind: drawBirthdayDecorations,
  },
  {
    name: 'Convocation',
    note: 'Tahniah, graduate! You did it.',
    drawIcon: (g) => drawGraduationCap(g, 38),
    drawBehind: drawFlyingCaps,
  },
  {
    name: 'Falling petals',
    drawIcon: (g) => {
      for (const [x, y, a] of [
        [-14, 4, 0.6],
        [3, -5, 2],
        [15, 8, 4],
      ]) {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        drawPetal(g, 17, 9, COLOURS[4], 1, false);
        g.restore();
      }
    },
    drawInFront: drawFallingPetals,
  },
];
