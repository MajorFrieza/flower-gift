/*
 * Draws one full frame, from back to front:
 * sky, sun, name in stars, hills, scenery, island, grass, flowers, petals, water.
 *
 * Everything above the water is drawn on the hidden `sceneCanvas` (through `ctx`).
 * That picture is then copied to the visible canvas and mirrored to make the water.
 *
 * `dusk` goes from 0 (sunset) to 1 (night) and picks between each pair of colours.
 */

const sunRadius = () => Math.min(width * 0.3, horizonY * 0.27, 190);
const sunY = () => lerp(horizonY - sunRadius() * 1.12, horizonY + sunRadius() * 1.1, nightAmount);

function drawSky(background, dusk) {
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  SKY_STOPS.forEach((stop, i) => sky.addColorStop(stop, duskColour(background.sky[i], dusk)));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizonY);

  ctx.fillStyle = '#fff6e2';
  for (const [x, y, size, phase] of stars) {
    const alpha = clamp(dusk * 1.6 - 0.5) * (0.45 + 0.4 * Math.sin(time * 1.4 + phase));
    if (alpha > 0) {
      ctx.globalAlpha = alpha;
      ctx.fillRect(x, y, size * 1.6, size * 1.6);
    }
  }
  ctx.globalAlpha = 1;
}

function drawSun(dusk) {
  const radius = sunRadius();
  const y = sunY();
  for (const [scale, alpha] of [
    [1.55, 0.13],
    [1.27, 0.18],
  ]) {
    ctx.globalAlpha = alpha * (1 - dusk * 0.6);
    drawDot(ctx, width / 2, y, radius * scale, '#fff0b0');
  }
  ctx.globalAlpha = 1;

  const gradient = ctx.createLinearGradient(0, y - radius, 0, y + radius);
  gradient.addColorStop(0, '#fff6cf');
  gradient.addColorStop(1, blendColours('#ffc861', '#ff7a55', dusk));
  drawDot(ctx, width / 2, y, radius, gradient);
}

/** The name written in stars. It appears from left to right, one line after another. */
function drawNameStars() {
  const amount = clamp((nightAmount - 0.55) / 0.45);
  if (amount <= 0) return;

  ctx.strokeStyle = '#bfeee6';
  ctx.lineWidth = 1.1;
  ctx.globalAlpha = 0.6 * amount;
  ctx.beginPath();
  for (const [from, to] of nameStars.links) {
    const [x1, y1] = nameStars.points[from];
    const [x2, y2] = nameStars.points[to];
    const drawn = clamp(amount * 2 - x1 / width);
    if (drawn <= 0) continue;
    ctx.moveTo(x1, y1);
    ctx.lineTo(lerp(x1, x2, drawn), lerp(y1, y2, drawn));
  }
  ctx.stroke();

  for (const [x, y, size, phase] of nameStars.points) {
    const alpha = clamp(amount * 2.4 - x / width);
    ctx.globalAlpha = alpha * 0.2;
    drawDot(ctx, x, y, size * 2.4, '#fff3dc');
    ctx.globalAlpha = alpha * (0.75 + 0.25 * Math.sin(time * 2 + phase));
    drawDot(ctx, x, y, size * 1.25, '#fffdf4');
  }
  ctx.globalAlpha = 1;
}

/** One row of rolling hills. The same seed always gives the same hills. */
function drawHills(baseHeight, amplitude, colour, seed) {
  const random = createRandom(seed);
  let x = -60;
  let y = horizonY - amplitude * random();
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(x, y);
  while (x < width + 80) {
    const nextX = x + 110 + random() * 150;
    const nextY = horizonY - baseHeight - amplitude * random();
    ctx.bezierCurveTo(x + 55, y, nextX - 55, nextY, nextX, nextY);
    x = nextX;
    y = nextY;
  }
  ctx.lineTo(x, horizonY);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

/** The low mound the flowers grow on. */
function drawIsland(colour) {
  const middle = width / 2;
  const halfWidth = Math.min(width * 0.56, Math.max(230, flowerRadius * 1.35 * flowers.length + 90));
  const topHeight = horizonY * 0.055;
  const top = horizonY - topHeight;
  const slope = horizonY - topHeight * 0.4;
  ctx.beginPath();
  ctx.moveTo(middle - halfWidth, horizonY);
  ctx.bezierCurveTo(middle - halfWidth * 0.6, slope, middle - halfWidth * 0.45, top, middle, top);
  ctx.bezierCurveTo(
    middle + halfWidth * 0.45,
    top,
    middle + halfWidth * 0.6,
    slope,
    middle + halfWidth,
    horizonY,
  );
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

function drawGrass(background, dusk) {
  const darkColour = duskColour(background.tuft, dusk);
  const greenColour = blendColours('#2b5a41', '#0d3c41', dusk);
  for (const blade of grass) {
    const growth = sealedGift
      ? 0
      : reducedMotion
        ? 1
        : easeOutBack(clamp((time - growStart - blade.delay) / 1.3));
    const wind = reducedMotion ? 0 : Math.sin(time * 1.3 + blade.phase) * 5;
    const bladeHeight = blade.h * growth;
    const tipX = blade.x + blade.bend * growth + wind;
    const left = blade.x - blade.w;
    const right = blade.x + blade.w;

    ctx.beginPath();
    ctx.moveTo(left, horizonY);
    ctx.quadraticCurveTo(left, horizonY - bladeHeight * 0.6, tipX, horizonY - bladeHeight);
    ctx.quadraticCurveTo(right, horizonY - bladeHeight * 0.55, right, horizonY);
    ctx.fillStyle = blade.dark ? darkColour : greenColour;
    ctx.fill();
    if (blade.bud) {
      drawDot(ctx, tipX, horizonY - bladeHeight, 4.2 * growth, blade.bud[1]);
      drawDot(ctx, tipX - 1.2, horizonY - bladeHeight - 1.2, 2 * growth, blade.bud[0]);
    }
  }
}

/** Draws a flying seed, letter, bead cluster or petal at the current position. */
function drawParticle(p) {
  if (p.seed) {
    ctx.rotate(p.r);
    ctx.fillStyle = '#3b2416';
    ctx.beginPath();
    ctx.ellipse(0, 0, p.z * 0.5, p.z, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c99a5b';
    ctx.beginPath();
    ctx.ellipse(-p.z * 0.12, -p.z * 0.2, p.z * 0.12, p.z * 0.4, 0, 0, TAU);
    ctx.fill();
    return;
  }
  if (p.letter) {
    ctx.fillStyle = '#fff3dc';
    ctx.font = `${p.z}px "Yeseva One",Georgia,serif`;
    ctx.textAlign = 'center';
    ctx.fillText(p.letter, 0, 0);
    return;
  }

  ctx.rotate(p.r);
  ctx.scale(1, 0.5 + 0.5 * Math.sin(time * 3 + p.s));
  if (p.style === BEADS) {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * p.z * 0.3;
      drawDot(ctx, x, 0, p.z * 0.15, p.ink[2]);
      drawDot(ctx, x, 0, p.z * 0.12, p.ink[1]);
      drawDot(ctx, x - p.z * 0.04, -p.z * 0.04, p.z * 0.04, '#fff');
    }
  } else {
    drawingGlow = p.style === GLOW;
    drawPetal(ctx, p.z, p.z * 0.5, drawingGlow ? p.glow : p.ink, 1, false);
    drawingGlow = false;
  }
}

/** Moves and draws everything in the air. A petal that lands on the water makes a ripple. */
function updateParticles(dt) {
  particles = particles.filter((p) => {
    p.life -= dt;
    p.vx += (Math.sin(time * 2 + p.s) * 16 - p.vx * 0.8) * dt;
    p.vy += (34 - p.vy * 0.8) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.r += p.s * 0.25 * dt;
    if (p.y > horizonY) {
      ripples.push({ x: p.x, y: horizonY + 6 + Math.random() * (height - horizonY) * 0.4, t: 0 });
      return false;
    }
    ctx.save();
    ctx.globalAlpha = clamp(p.life);
    ctx.translate(p.x, p.y);
    drawParticle(p);
    ctx.restore();
    return p.life > 0;
  });
}

/** Mirrors the finished scene in thin strips that slide from side to side. */
function drawReflection(out, waterDepth) {
  const stripHeight = 2;
  const squash = Math.min(2.1, (horizonY / waterDepth) * 0.86);
  for (let y = 0; y < waterDepth; y += stripHeight) {
    const sourceY = Math.max(0, horizonY - (y + stripHeight) * squash);
    const strength = 1 + y * 0.05;
    const shift = reducedMotion
      ? Math.sin(y * 0.35) * strength
      : Math.sin(y * 0.33 - time * 2) * strength + Math.sin(y * 0.11 + time * 1.1) * strength * 0.7;
    out.drawImage(
      sceneCanvas,
      0,
      sourceY * pixelRatio,
      width * pixelRatio,
      stripHeight * squash * pixelRatio,
      shift - 12,
      horizonY + y,
      width + 24,
      stripHeight + 0.6,
    );
  }
}

function drawWater(out, background, dusk) {
  const waterDepth = height - horizonY;
  out.fillStyle = duskColour(background.water, dusk);
  out.fillRect(0, horizonY, width, waterDepth);
  drawReflection(out, waterDepth);

  // Darker towards the bottom. slice() turns "rgb(1,2,3)" into "1,2,3".
  const deepRgb = duskColour(background.deep, dusk).slice(4, -1);
  const gradient = out.createLinearGradient(0, horizonY, 0, height);
  gradient.addColorStop(0, `rgba(${deepRgb},.12)`);
  gradient.addColorStop(0.55, `rgba(${deepRgb},.55)`);
  gradient.addColorStop(1, `rgba(${deepRgb},.93)`);
  out.fillStyle = gradient;
  out.fillRect(0, horizonY, width, waterDepth);

  // Sunlight on the waves.
  const radius = sunRadius();
  out.fillStyle = blendColours('#ffe9a8', '#e9a58a', dusk);
  for (let i = 0; i < 26; i++) {
    const depth = (i / 26) ** 1.4;
    const x = width / 2 + Math.sin(i * 5.1 + time * 0.5) * radius * 0.5;
    const y = horizonY + 3 + depth * waterDepth * 0.8;
    const halfWidth = (1 - depth * 0.4) * radius * (0.25 + 0.45 * Math.abs(Math.sin(i * 2.7 + time * 0.6)));
    out.globalAlpha = 0.42 * (1 - depth) * (1 - dusk * 0.75);
    out.beginPath();
    out.ellipse(x, y, halfWidth, 1 + depth * 1.6, 0, 0, TAU);
    out.fill();
  }
}

function updateRipples(out, dt) {
  out.strokeStyle = '#fff3dc';
  out.lineWidth = 1.2;
  ripples = ripples.filter((ripple) => {
    ripple.t += dt;
    out.globalAlpha = clamp(1 - ripple.t / 1.6) * 0.6;
    out.beginPath();
    out.ellipse(ripple.x, ripple.y, 4 + ripple.t * 24, 1.3 + ripple.t * 6, 0, 0, TAU);
    out.stroke();
    return ripple.t < 1.6;
  });
  out.globalAlpha = 1;
}

/** Draws the whole picture once. `dt` is the time since the last frame, in seconds. */
function drawGarden(dt) {
  const dusk = nightAmount * nightAmount * (3 - 2 * nightAmount);
  const background = BACKGROUNDS[backgroundIndex];
  const occasion = OCCASIONS[occasionIndex];

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.globalAlpha = 1;
  drawSky(background, dusk);
  drawSun(dusk);
  drawNameStars();
  background.drawBehindHills?.(dusk);
  drawHills(horizonY * 0.07, horizonY * 0.13, duskColour(background.far, dusk), 19 + backgroundIndex * 7);
  drawHills(horizonY * 0.015, horizonY * 0.075, duskColour(background.near, dusk), 63 + backgroundIndex * 5);
  background.drawScenery?.(dusk);
  occasion.drawBehind?.(dusk);
  drawIsland(duskColour(background.land, dusk));
  drawGrass(background, dusk);
  // Tall flowers first, so short ones stand in front of them.
  [...flowers].sort((a, b) => b.h - a.h).forEach((flower) => drawFlower(flower, dt));
  occasion.drawInFront?.(dusk);
  updateParticles(dt);

  const out = outputCtx;
  out.setTransform(1, 0, 0, 1, 0, 0);
  out.drawImage(sceneCanvas, 0, 0);
  out.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawWater(out, background, dusk);
  updateRipples(out, dt);
}

/** Moves the sky a little closer to where it should be: sunset (0) or night (1). */
function updateNight(dt) {
  const gap = nightGoal - nightAmount;
  if (reducedMotion || Math.abs(gap) < 0.001) {
    nightAmount = nightGoal;
  } else {
    nightAmount += gap * Math.min(1, dt * (sunDrag ? 14 : 1.5));
  }
}

/** The animation loop. The browser calls it before every screen refresh. */
function renderFrame(milliseconds) {
  requestAnimationFrame(renderFrame);
  const seconds = milliseconds / 1000;
  const dt = Math.min(0.04, seconds - lastFrameTime);
  lastFrameTime = seconds;
  if (isExporting) return; // the canvas is busy making a picture or film

  time += dt;
  updateNight(dt);
  $('title').style.opacity = clamp((0.7 - nightAmount) / 0.2);
  drawGarden(dt);
}
