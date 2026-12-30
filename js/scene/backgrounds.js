/*
 * The six backgrounds. Every colour is a pair: [sunset, night].
 *
 * To add one, add an entry to the end of BACKGROUNDS. It may have:
 *   drawScenery(dusk)      things in front of the hills, such as trees
 *   drawBehindHills(dusk)  things behind the hills, such as mountains
 * Keep the order, because shared links store the position in the list.
 */

// How far down the sky each of the four `sky` colours sits (0 = top, 1 = horizon).
const SKY_STOPS = [0, 0.5, 0.85, 1];

/** Mixes a [sunset, night] pair. dusk = 0 is sunset and 1 is night. */
const duskColour = (pair, dusk) => blendColours(pair[0], pair[1], dusk);

/* ---------- scenery ---------- */

/** A round clump of leaves. */
function drawFoliage(x, y, radius, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 9; i++) {
    const angle = (i * TAU) / 9;
    const leafRadius = radius * (0.55 + 0.12 * noise(i + x));
    ctx.moveTo(x, y);
    ctx.arc(x + Math.cos(angle) * radius * 0.55, y + Math.sin(angle) * radius * 0.36, leafRadius, 0, TAU);
  }
  ctx.fill();
}

function drawPalm(x, y, treeHeight, lean, dark, light) {
  const topX = x + lean * treeHeight;
  const topY = y - treeHeight;
  const swing = reducedMotion ? 0 : Math.sin(time * 0.9 + x) * treeHeight * 0.012;
  ctx.lineCap = 'round';
  ctx.strokeStyle = dark;
  ctx.lineWidth = treeHeight * 0.045;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * treeHeight * 0.15, y - treeHeight * 0.6, topX, topY);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const angle = -Math.PI * (1.12 - i * 0.155);
    const length = treeHeight * (0.42 + 0.07 * noise(i));
    const endX = topX + Math.cos(angle) * length + swing;
    const endY = topY + Math.sin(angle) * length * 0.55 + treeHeight * 0.13;
    const middleX = topX + Math.cos(angle) * length * 0.55;
    const middleY = topY + Math.sin(angle) * length * 0.75 - treeHeight * 0.07;
    ctx.fillStyle = i % 2 ? dark : light;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(middleX, middleY - treeHeight * 0.03, endX, endY);
    ctx.quadraticCurveTo(middleX, middleY + treeHeight * 0.075, topX, topY);
    ctx.fill();
  }
  for (const d of [-1, 0, 1]) {
    drawDot(ctx, topX + d * treeHeight * 0.03, topY + treeHeight * 0.03, treeHeight * 0.024, dark);
  }
}

function drawRainforest(dusk) {
  for (let row = 0; row < 2; row++) {
    const colour = duskColour(row ? ['#1f6650', '#082c27'] : ['#569f80', '#12443c'], dusk);
    const count = Math.ceil(width / 62) + 2;
    for (let i = 0; i < count; i++) {
      const x = i * 62 - 20 + noise(i + row * 40) * 36;
      const tallness = noise(i * 3 + row * 9);
      const edge = Math.abs(x / width - 0.5) * 2;
      const treeHeight =
        horizonY * (0.05 + (0.1 + 0.2 * tallness) * (row ? edge * 0.85 : 0.55 + edge * 0.35));
      ctx.fillStyle = colour;
      ctx.fillRect(x - 3, horizonY - treeHeight, 6, treeHeight);
      drawFoliage(x, horizonY - treeHeight, 24 + tallness * 20, colour);
      drawFoliage(x + 14, horizonY - treeHeight * 0.45, 26, colour);
    }

    // Drifting mist.
    ctx.globalAlpha = row ? 0.16 : 0.26;
    ctx.fillStyle = blendColours('#f4fbe0', '#9fc9b8', dusk);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(
        width * (0.1 + i * 0.28) + (reducedMotion ? 0 : Math.sin(time * 0.12 + i * 2) * 50),
        horizonY * (0.86 - row * -0.07 - (i % 2) * 0.05),
        width * 0.24,
        horizonY * 0.022,
        0,
        0,
        TAU,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function drawBeach(dusk) {
  const x = width * 0.5 + width * 0.3 * Math.sin(reducedMotion ? 1 : time * 0.03 + 1);
  const size = Math.min(34, width * 0.06);
  const y = horizonY - 3;
  // A sailing boat: big sail, small sail, hull.
  ctx.fillStyle = blendColours('#fffaf0', '#c9d6de', dusk);
  ctx.beginPath();
  ctx.moveTo(x, y - size * 0.35);
  ctx.lineTo(x, y - size * 2.1);
  ctx.quadraticCurveTo(x + size * 1.1, y - size, x + size * 0.95, y - size * 0.35);
  ctx.fill();
  ctx.fillStyle = blendColours('#ff7d5c', '#a8524c', dusk);
  ctx.beginPath();
  ctx.moveTo(x - size * 0.12, y - size * 0.35);
  ctx.lineTo(x - size * 0.12, y - size * 1.7);
  ctx.lineTo(x - size * 0.8, y - size * 0.35);
  ctx.fill();
  ctx.fillStyle = blendColours('#7a3524', '#1d2233', dusk);
  ctx.beginPath();
  ctx.moveTo(x - size, y - size * 0.25);
  ctx.lineTo(x + size * 1.1, y - size * 0.25);
  ctx.lineTo(x + size * 0.7, y + size * 0.15);
  ctx.lineTo(x - size * 0.65, y + size * 0.15);
  ctx.fill();

  const dark = duskColour(['#175443', '#06222f'], dusk);
  const light = duskColour(['#2f8a5f', '#0e3a47'], dusk);
  const palmHeight = horizonY * 0.62;
  drawPalm(width * 0.07, horizonY, palmHeight, 0.1, dark, light);
  drawPalm(width * 0.02, horizonY, palmHeight * 0.74, 0.2, dark, light);
  drawPalm(width * 0.95, horizonY, palmHeight * 0.8, -0.12, dark, light);
}

function drawKampung(dusk) {
  const dark = duskColour(['#5c3513', '#10181f'], dusk);
  const light = duskColour(['#8a7a22', '#25332c'], dusk);
  drawPalm(width * 0.03, horizonY, horizonY * 0.6, 0.07, dark, light);
  drawPalm(width * 0.96, horizonY, horizonY * 0.68, -0.06, dark, light);
  drawPalm(width * 0.89, horizonY, horizonY * 0.46, 0.05, dark, light);

  // A wooden house on stilts: stilts, walls, planks, windows, door, roof.
  const size = clamp(width * 0.2, 96, 190);
  const x = width * 0.055;
  const y = horizonY - size * 0.14;
  ctx.fillStyle = dark;
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(x + size * (0.1 + i * 0.2), y - size * 0.12, size * 0.035, size * 0.28);
  }
  ctx.fillStyle = duskColour(['#a5622a', '#3a2a26'], dusk);
  ctx.fillRect(x + size * 0.06, y - size * 0.42, size * 0.88, size * 0.32);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  for (let i = 1; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(x + size * (0.06 + i * 0.098), y - size * 0.42);
    ctx.lineTo(x + size * (0.06 + i * 0.098), y - size * 0.1);
    ctx.stroke();
  }
  ctx.fillStyle = duskColour(['#ffe9a0', '#ffc562'], dusk);
  for (const windowX of [0.17, 0.65]) {
    ctx.fillRect(x + size * windowX, y - size * 0.35, size * 0.16, size * 0.15);
  }
  ctx.fillStyle = dark;
  ctx.fillRect(x + size * 0.42, y - size * 0.36, size * 0.15, size * 0.26);
  ctx.beginPath();
  ctx.moveTo(x - size * 0.06, y - size * 0.4);
  ctx.lineTo(x + size * 0.2, y - size * 0.76);
  ctx.lineTo(x + size * 0.8, y - size * 0.76);
  ctx.lineTo(x + size * 1.06, y - size * 0.4);
  ctx.fill();
  ctx.lineWidth = size * 0.03;
  ctx.beginPath();
  ctx.moveTo(x + size * 0.16, y - size * 0.84);
  ctx.lineTo(x + size * 0.24, y - size * 0.72);
  ctx.moveTo(x + size * 0.84, y - size * 0.84);
  ctx.lineTo(x + size * 0.76, y - size * 0.72);
  ctx.stroke();
}

function drawCity(dusk) {
  for (let row = 0; row < 2; row++) {
    let x = -10;
    let i = row * 50;
    const colour = duskColour(row ? ['#3a4d86', '#0e1a3b'] : ['#7f88b8', '#1c2c5a'], dusk);
    while (x < width + 20) {
      const buildingWidth = 34 + noise(i) * 42;
      const edge = Math.abs((x + buildingWidth / 2) / width - 0.5) * 2;
      const buildingHeight =
        horizonY * (row ? 0.07 + edge * (0.14 + 0.26 * noise(i + 9)) : 0.16 + 0.24 * noise(i + 5));
      const top = horizonY - buildingHeight;
      ctx.fillStyle = colour;
      ctx.fillRect(x, top, buildingWidth, buildingHeight);
      // Some buildings get a tower or a dome.
      if (noise(i + 2) > 0.6) {
        ctx.fillRect(
          x + buildingWidth * 0.42,
          top - buildingHeight * 0.16,
          buildingWidth * 0.16,
          buildingHeight * 0.17,
        );
        ctx.fillRect(x + buildingWidth * 0.49, top - buildingHeight * 0.3, 2, buildingHeight * 0.3);
      } else if (noise(i + 2) < 0.22) {
        ctx.beginPath();
        ctx.arc(x + buildingWidth / 2, top + 1, buildingWidth * 0.36, Math.PI, 0);
        ctx.fill();
      }

      // Lit windows, brighter at night.
      ctx.fillStyle = '#ffd98a';
      for (let floor = 0; floor < Math.floor(buildingHeight / 13) - 1; floor++) {
        for (let column = 0; column < Math.floor(buildingWidth / 11); column++) {
          const brightness = noise(i * 31 + floor * 7 + column * 3);
          if (brightness > 0.45) {
            ctx.globalAlpha = (row ? 0.95 : 0.6) * lerp(brightness > 0.8 ? 0.5 : 0.08, 1, dusk);
            ctx.fillRect(x + 6 + column * 11, top + 8 + floor * 13, 4.5, 6);
          }
        }
      }
      ctx.globalAlpha = 1;
      x += buildingWidth + (row ? 5 : 0);
      i++;
    }
  }
}

function drawMountains(dusk) {
  const peakHeight = horizonY * 0.62;
  const peakWidth = Math.max(width * 0.42, peakHeight * 0.95);
  const drawPeak = (x, scale, colour) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x - peakWidth * scale, horizonY);
    ctx.quadraticCurveTo(
      x - peakWidth * scale * 0.35,
      horizonY - peakHeight * scale * 0.45,
      x - peakWidth * 0.07 * scale,
      horizonY - peakHeight * scale,
    );
    ctx.quadraticCurveTo(
      x,
      horizonY - peakHeight * scale * 1.03,
      x + peakWidth * 0.07 * scale,
      horizonY - peakHeight * scale,
    );
    ctx.quadraticCurveTo(
      x + peakWidth * scale * 0.35,
      horizonY - peakHeight * scale * 0.45,
      x + peakWidth * scale,
      horizonY,
    );
    ctx.fill();
  };
  for (const [x, scale] of [
    [width * 0.12, 0.62],
    [width * 0.86, 0.92],
  ]) {
    drawPeak(x, scale, duskColour(scale < 0.8 ? ['#e79bb0', '#4a4c78'] : ['#c9719a', '#383f6b'], dusk));

    // Snow: the same peak again in white, cut off below the snow line, with a jagged edge.
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, horizonY - peakHeight * scale * 0.7);
    ctx.clip();
    drawPeak(x, scale, duskColour(['#fff6f0', '#c8cbe6'], dusk));
    ctx.restore();
    ctx.fillStyle = duskColour(['#fff6f0', '#c8cbe6'], dusk);
    const y = horizonY - peakHeight * scale * 0.705;
    const half = peakWidth * scale * 0.2;
    ctx.beginPath();
    ctx.moveTo(x - half, y);
    for (let i = 0; i <= 6; i++) {
      ctx.lineTo(x - half + (half * 2 * (i + 0.5)) / 7, y + (i % 2 ? 0.02 : 0.075) * peakHeight * scale);
    }
    ctx.lineTo(x + half, y);
    ctx.fill();
  }
}

/* ---------- the list ---------- */
const BACKGROUNDS = [
  {
    name: 'Lake sunset',
    panel: '#3a0b24',
    sky: [
      ['#d42f56', '#06202f'],
      ['#f4655a', '#0d414f'],
      ['#ffab62', '#2f6a6b'],
      ['#ffd98c', '#c98570'],
    ],
    far: ['#e8705f', '#1c5359'],
    near: ['#a83355', '#0c3a45'],
    land: ['#4a0f2c', '#04202a'],
    tuft: ['#5b1636', '#062a33'],
    water: ['#c23a58', '#0a3440'],
    deep: ['#8e1f49', '#04222d'],
  },
  {
    name: 'Rainforest',
    panel: '#0b2f2a',
    sky: [
      ['#14655c', '#04211f'],
      ['#3f9c82', '#0a3b38'],
      ['#a9d6a0', '#2b6656'],
      ['#f1f3c2', '#a3b288'],
    ],
    far: ['#7fbf9d', '#1b5148'],
    near: ['#3b8a6d', '#0e3b35'],
    land: ['#0f3d33', '#03201d'],
    tuft: ['#14503f', '#062b26'],
    water: ['#2f8a74', '#08302c'],
    deep: ['#0f4d43', '#031c1a'],
    drawScenery: drawRainforest,
  },
  {
    name: 'Beach',
    panel: '#0b2c4d',
    sky: [
      ['#0f6fae', '#061c3d'],
      ['#36a6cf', '#0f3f69'],
      ['#a5dcd9', '#30708f'],
      ['#ffeab8', '#dca58a'],
    ],
    far: ['#6cbfc6', '#1b4f6e'],
    near: ['#2f8f97', '#103a58'],
    land: ['#e3bd7f', '#2a3f54'],
    tuft: ['#2d7358', '#0b2d42'],
    water: ['#28a3b8', '#0b3454'],
    deep: ['#0c6a92', '#051d3a'],
    drawScenery: drawBeach,
  },
  {
    name: 'Kampung',
    panel: '#3d2408',
    sky: [
      ['#b4541d', '#141d2c'],
      ['#e8913a', '#38404a'],
      ['#ffcb6b', '#8b6148'],
      ['#fff0b5', '#e3a062'],
    ],
    far: ['#dd9a45', '#4a4a4a'],
    near: ['#a8a03a', '#33402f'],
    land: ['#5a3f12', '#141c1a'],
    tuft: ['#877a1c', '#222e22'],
    water: ['#c98a35', '#2a333a'],
    deep: ['#7d4a14', '#10181f'],
    drawScenery: drawKampung,
  },
  {
    name: 'City',
    panel: '#141f42',
    sky: [
      ['#1f4384', '#080f28'],
      ['#5a7dbd', '#182a55'],
      ['#e3a7b0', '#3f4f80'],
      ['#ffd3a6', '#cf8278'],
    ],
    far: ['#9d95bd', '#26386a'],
    near: ['#5b6ba3', '#172650'],
    land: ['#1f2d54', '#060d22'],
    tuft: ['#2b3d6b', '#0b1633'],
    water: ['#5a74ad', '#101d42'],
    deep: ['#25396f', '#070e26'],
    drawScenery: drawCity,
  },
  {
    name: 'Mountain',
    panel: '#401c38',
    sky: [
      ['#b9466f', '#111a36'],
      ['#ec86a0', '#2f3a60'],
      ['#ffc4bb', '#7d6080'],
      ['#ffeeda', '#e9a699'],
    ],
    far: ['#d989a5', '#3b4169'],
    near: ['#a95a80', '#232c50'],
    land: ['#6b2a4c', '#0c132b'],
    tuft: ['#86365c', '#141d3b'],
    water: ['#d0718f', '#232f55'],
    deep: ['#8b3560', '#0d1530'],
    drawBehindHills: drawMountains,
  },
];
