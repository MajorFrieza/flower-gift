/*
 * Draws one flower: stem, leaves, trailing threads and the flower head.
 * Called for every flower on every frame, so heads are drawn once to a hidden
 * canvas (a "sprite") and that picture is moved around.
 */

/** Lets the wind push a flower. It behaves like a spring that slowly settles. */
function swayInWind(flower, dt) {
  const wind = reducedMotion
    ? 0
    : Math.sin(time * 1.1 + flower.phase) * 0.035 + Math.sin(time * 0.43 + flower.x * 0.006) * 0.03;
  flower.tiltSpeed += ((wind - flower.tilt) * 22 - flower.tiltSpeed * 2.6) * dt;
  flower.tilt += flower.tiltSpeed * dt;
}

/** Works out where the stem starts, bends and ends right now. */
function stemShape(flower, growth) {
  const eased = 1 - (1 - growth) ** 3;
  const stemHeight = flower.h * eased;
  const swayX = flower.x + flower.tilt * flower.h * 0.9;
  return {
    baseX: flower.baseX,
    bendX: lerp(flower.baseX, flower.x, 0.25),
    bendY: horizonY - stemHeight * 0.55,
    headX: lerp(flower.baseX, swayX, eased),
    headY: horizonY - stemHeight + Math.abs(flower.tilt) * stemHeight * 0.14,
  };
}

/** A point on the stem, where t = 0 is the ground and t = 1 is the flower head. */
function pointOnStem(stem, t) {
  return [
    (1 - t) ** 2 * stem.baseX + 2 * (1 - t) * t * stem.bendX + t * t * stem.headX,
    (1 - t) ** 2 * horizonY + 2 * (1 - t) * t * stem.bendY + t * t * stem.headY,
  ];
}

function drawStem(flower, stem, dark, light) {
  const { r, style } = flower;
  const glowColours = GLOW_COLOURS[flower.colour];
  const stroke = (colour, lineWidth, offsetX) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.moveTo(stem.baseX + offsetX, horizonY);
    ctx.quadraticCurveTo(stem.bendX + offsetX, stem.bendY, stem.headX + offsetX, stem.headY);
    ctx.stroke();
  };

  ctx.lineCap = 'round';
  if (style === GLOW) {
    stroke(withAlpha(glowColours[1], 0.2), r * 0.13, 0);
    stroke(withAlpha(glowColours[0], 0.75), Math.max(1, r * 0.025), 0);
  } else if (style === BEADS || style === COMBO) {
    const beadWidth = r * 0.13;
    if (style === COMBO) {
      for (const glowWidth of [0.19, 0.25, 0.32, 0.4]) {
        stroke(withAlpha(glowColours[1], 0.09), r * glowWidth, 0);
      }
    }
    // Dashes of almost no length with round ends look like a string of beads.
    ctx.setLineDash([0.01, beadWidth * 0.98]);
    stroke(dark, beadWidth, 0);
    stroke(light, beadWidth * 0.76, 0);
    ctx.globalAlpha = 0.6;
    stroke('#fff', beadWidth * 0.2, -beadWidth * 0.16);
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
  } else {
    stroke(dark, r * 0.12, 0);
    stroke(light, r * 0.04, -r * 0.025);
  }
}

/** Beaded leaves are slow to draw, so each flower keeps a day and a night picture. */
function drawBeadedLeaf(flower, size) {
  const { r } = flower;
  const half = r * 1.2;
  flower.leafSprites ??= [
    ['#7cc35f', '#2c8a4c', '#12543a'],
    ['#2f8f86', '#12565f', '#08323f'],
  ].map((colours) =>
    renderBeads((g) => drawPetal(g, r * 1.15, r * 0.4, colours, 0.7), half, r / 15, pixelRatio),
  );
  const [dayLeaf, nightLeaf] = flower.leafSprites;

  ctx.scale(size / r / 1.15, size / r / 1.15);
  ctx.drawImage(dayLeaf, -half, -half, half * 2, half * 2);
  if (nightAmount > 0.01) {
    ctx.globalAlpha = nightAmount;
    ctx.drawImage(nightLeaf, -half, -half, half * 2, half * 2);
    ctx.globalAlpha = 1;
  }
}

function drawLeaves(flower, stem, growth, dark, light) {
  const { r, style, tilt } = flower;
  const glowColours = GLOW_COLOURS[flower.colour];

  [0.24, 0.42, 0.6].forEach((t, i) => {
    if (growth < t * 0.8) return;
    const unfold = easeOutBack((growth - t * 0.8) * 4);
    const [x, y] = pointOnStem(stem, t);
    const side = (i % 2 ? 1 : -1) * flower.leaf;
    const length = r * (1.15 - i * 0.18);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(side * (1.05 - tilt * side) + tilt * 2);
    if (style === BEADS) {
      drawBeadedLeaf(flower, unfold * length);
    } else if (style === GLOW) {
      drawingGlow = true;
      ctx.globalCompositeOperation = 'lighter';
      const colours = [glowColours[1], glowColours[2], glowColours[2]];
      drawPetal(ctx, length * unfold * 0.9, length * 0.27 * unfold, colours, 0.7);
      drawingGlow = false;
    } else {
      drawPetal(ctx, length * unfold, r * 0.34 * unfold, [light, dark, dark], 0.7);
    }
    ctx.restore();
  });
}

/** A soft light around the flower head at night. */
function drawHalo(flower, bloom) {
  const { headX, headY, ink } = flower;
  const radius = flower.r * 2;
  const gradient = ctx.createRadialGradient(headX, headY, 0, headX, headY, radius);
  gradient.addColorStop(0, ink[1]);
  gradient.addColorStop(1, ink[1] + '00');
  ctx.globalAlpha = nightAmount * 0.22 * bloom;
  ctx.fillStyle = gradient;
  ctx.fillRect(headX - radius, headY - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

/** Long glowing threads that trail in the wind (glow and combo styles). */
function drawThreads(flower, bloom) {
  const { r, headX, headY } = flower;
  const glowColours = GLOW_COLOURS[flower.colour];

  ctx.save();
  ctx.globalCompositeOperation = flower.style === COMBO && nightAmount < 0.5 ? 'source-over' : 'lighter';
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const speed = 0.55 + noise(i + flower.letterIndex) * 0.4;
    const wave = (k) => (reducedMotion ? 0 : Math.sin(time * speed - k * 1.5 + i * 1.3 + flower.phase));
    const length = r * (2 + 2.6 * noise(i * 5 + flower.letterIndex)) * bloom;
    const spread = (i - 3) * r * 0.42;
    const drag = -flower.tilt * flower.h * 0.9;
    const endX = headX + spread * 1.5 + drag * 1.5 + wave(2) * r * 0.7;
    const endY = Math.min(horizonY - 2, headY + length);

    const gradient = ctx.createLinearGradient(0, headY, 0, endY);
    gradient.addColorStop(0, withAlpha(glowColours[0], 0.7));
    gradient.addColorStop(0.5, withAlpha(glowColours[1], 0.42));
    gradient.addColorStop(1, withAlpha(glowColours[1], 0));
    ctx.strokeStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(headX, headY + r * 0.1);
    ctx.bezierCurveTo(
      headX + spread * 0.2,
      headY + (endY - headY) * 0.35,
      headX + spread * 1.8 + drag + wave(1) * r * 0.6,
      headY + (endY - headY) * 0.5,
      endX,
      endY,
    );

    // The same line twice: wide and faint, then thin and bright.
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = r * 0.085;
    ctx.stroke();
    ctx.globalAlpha = 0.9;
    ctx.lineWidth = Math.max(0.7, r * 0.018);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFlowerHead(flower, stem, bloom) {
  const { r, style } = flower;
  flower.hop *= 0.93;
  const hopScale = 1 + flower.hop * 0.22 * Math.sin(time * 18);

  ctx.save();
  ctx.translate(flower.headX, flower.headY);
  ctx.rotate(flower.tilt * 1.6 + ((flower.headX - stem.bendX) / flower.h) * 0.5);
  ctx.scale(hopScale, hopScale);
  if (bloom < 1 && style === CLASSIC) {
    // While opening, classic flowers are redrawn so each petal can unfold.
    flower.drawHead(ctx, r, easeOutBack(bloom), flower.ink, flower.variant);
  } else {
    flower.headSprite ??= renderFlower(flower.species, flower.colour, flower.variant, r, pixelRatio, style);
    if (bloom < 1) {
      const scale = Math.max(0.01, easeOutBack(bloom));
      ctx.scale(scale, scale);
      ctx.rotate((1 - bloom) * 1.4);
    }
    if (style === GLOW) {
      ctx.globalAlpha = clamp(bloom * 1.5);
    }
    ctx.drawImage(flower.headSprite, -r * 2, -r * 2, r * 4, r * 4);
  }
  ctx.restore();
}

/** Draws a whole flower at its current stage of growth. */
function drawFlower(flower, dt) {
  // 0 is a seed and 1 is fully grown.
  const growth = sealedGift ? 0 : reducedMotion ? 1 : clamp((time - growStart - flower.delay) / 2.1);
  if (growth <= 0) return;

  swayInWind(flower, dt);
  const stem = stemShape(flower, growth);
  const dark = blendColours('#1d4a3a', '#0a2a30', nightAmount);
  const light = blendColours('#4f8a4a', '#1a5358', nightAmount);
  drawStem(flower, stem, dark, light);
  drawLeaves(flower, stem, growth, dark, light);

  // The head opens during the last part of the growth.
  const bloom = clamp((growth - 0.62) / 0.38);
  flower.headX = stem.headX;
  flower.headY = stem.headY;
  flower.open = bloom;
  if (bloom <= 0) return;

  if (nightAmount > 0.02) {
    drawHalo(flower, bloom);
  }
  if (flower.style === GLOW || flower.style === COMBO) {
    drawThreads(flower, bloom);
  }
  drawFlowerHead(flower, stem, bloom);
}
