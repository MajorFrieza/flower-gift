/*
 * Touching the garden: tap a flower to scatter petals, swipe to make wind,
 * and drag the sun down for night.
 */

let sunDrag = null; // set while the sun is being dragged
let pressStart = null; // where the finger or mouse button went down
let lastPointer = null; // the previous position, to measure swipe speed

/** Petals fly off, the flower hops, its letter floats up and its note plays. */
function scatterPetals(flower) {
  music.pluck(letterIndex(flower.letter));
  flower.hop = 1;
  flower.tiltSpeed += (Math.random() - 0.5) * 2.4;
  if (reducedMotion) return;
  // x, y: position, vx, vy: speed, r: rotation, s: spin, z: size, life: seconds left
  for (let i = 0; i < 16; i++) {
    const angle = Math.random() * TAU;
    const speed = 50 + Math.random() * 110;
    particles.push({
      x: flower.headX,
      y: flower.headY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      r: angle,
      s: 4 + Math.random() * 9,
      z: flower.r * (0.22 + Math.random() * 0.16),
      ink: flower.ink,
      glow: GLOW_COLOURS[flower.colour],
      style: flower.style,
      life: 6,
    });
  }
  particles.push({
    letter: flower.letter.toUpperCase(),
    x: flower.headX,
    y: flower.headY - flower.r * 1.1,
    vx: 0,
    vy: -75,
    r: 0,
    s: 0,
    z: Math.max(30, flower.r * 0.8),
    life: 1.7,
  });
}

canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  pressStart = lastPointer = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  if (Math.hypot(e.clientX - width / 2, e.clientY - Math.min(sunY(), horizonY - 10)) < sunRadius() * 1.15) {
    sunDrag = { startNight: nightGoal, isMoving: false };
  }
});

canvas.addEventListener('pointermove', (e) => {
  const p = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  if (lastPointer) {
    const vx = clamp((p.x - lastPointer.x) / Math.max(8, p.t - lastPointer.t), -2.5, 2.5);
    if (!sunDrag?.isMoving && !reducedMotion) {
      for (const f of flowers) {
        const d = Math.abs((f.headX ?? f.x) - p.x);
        if (d < flowerRadius * 4) {
          f.tiltSpeed += vx * 0.32 * (1 - d / (flowerRadius * 4));
        }
      }
    }
  }
  if (sunDrag && pressStart) {
    const dy = p.y - pressStart.y;
    const dx = p.x - pressStart.x;
    if (!sunDrag.isMoving && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
      sunDrag.isMoving = true;
    }
    if (sunDrag.isMoving) {
      nightGoal = clamp(sunDrag.startNight + dy / (sunRadius() * 1.7));
    }
  }
  lastPointer = e.pointerType === 'mouse' || pressStart ? p : null;
});

function handlePointerUp(event) {
  // Hardly moved: this was a tap, not a swipe.
  if (pressStart && Math.hypot(event.clientX - pressStart.x, event.clientY - pressStart.y) < 9) {
    const nearest = flowers
      .filter((f) => f.open > 0.9)
      .map((f) => [Math.hypot(f.headX - event.clientX, f.headY - event.clientY), f])
      .sort((a, b) => a[0] - b[0])[0];
    if (nearest && nearest[0] < Math.max(26, nearest[1].r * 1.1)) {
      scatterPetals(nearest[1]);
      if (!$('tray').hidden) {
        selectedLetter = flowers.indexOf(nearest[1]);
        renderFlowerPicker();
      }
    } else if (event.clientY > horizonY) {
      ripples.push({ x: event.clientX, y: event.clientY, t: 0 });
    }
  }
  if (sunDrag?.isMoving) {
    // A third of the way is enough to change between sunset and night.
    setNight(nightGoal > (sunDrag.startNight > 0.5 ? 0.7 : 0.3) ? 1 : 0);
  }
  pressStart = sunDrag = null;
  if (event.pointerType !== 'mouse') {
    lastPointer = null;
  }
}

canvas.addEventListener('pointerup', handlePointerUp);

canvas.addEventListener('pointercancel', () => {
  if (sunDrag?.isMoving) {
    setNight(nightGoal > 0.5 ? 1 : 0);
  }
  pressStart = sunDrag = lastPointer = null;
});
