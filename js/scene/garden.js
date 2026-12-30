/*
 * Decides what grows where: flowers, grass, stars and the name as a constellation.
 * Nothing is drawn here. See draw-garden.js for that.
 */

/** A = 0, B = 1 and so on. Accents are ignored, and other characters also get a number from 0 to 25. */
function letterIndex(letter) {
  const code = letter.normalize('NFD').toUpperCase().charCodeAt(0);
  return code > 64 && code < 91 ? code - 65 : code % 26;
}

/** Finds where the title and message are, so the flowers can stay below them. */
function measureTitle() {
  const title = $('title').getBoundingClientRect();
  const note = $('note').getBoundingClientRect();
  layout = {
    titleY: title.top + title.height / 2,
    titleHeight: title.height,
    bottom: Math.max(title.bottom, note.bottom),
  };
}

/** Picks a species and colour from the letter, unless the person chose them by hand. */
function chooseFlower(id, position, usedColours) {
  if (letterPicks[position]) return letterPicks[position];
  const species = id % FLOWER_DRAWERS.length;
  let colour = (id * 5 + (id >> 3)) % COLOURS.length;
  while (usedColours.slice(-3).includes(colour)) {
    colour = (colour + 1) % COLOURS.length; // neighbours should not look the same
  }
  return [species, colour];
}

function createFlowers(letters, topY, room, spacing) {
  const usedColours = [];
  return letters.map((letter, i) => {
    const id = letterIndex(letter);
    const random = createRandom(id * 97 + i * 31 + 7);
    random(); // the first number is too similar between seeds

    const [species, colour] = chooseFlower(id, i, usedColours);
    usedColours.push(colour);
    const x = width / 2 + (i - (letters.length - 1) / 2) * spacing;
    const r = flowerRadius * (0.88 + random() * 0.22);
    const lift = [0.3, 0.85, 0.05, 0.6, 0.15, 1][(i + 1) % 6]; // tall and short flowers take turns
    return {
      letter,
      letterIndex: id,
      species,
      colour,
      style: letterStyles.length ? letterStyles[i % letterStyles.length] : CLASSIC,
      ink: COLOURS[colour],
      drawHead: FLOWER_DRAWERS[species],
      variant: id % 5,
      // size and position
      x,
      baseX: width / 2 + (x - width / 2) * 0.8,
      h: horizonY - (topY + r * 1.1 + lift * Math.min(room * 0.38, r * 2.6)),
      r,
      // movement
      tilt: 0,
      tiltSpeed: 0,
      hop: 0,
      phase: random() * 9,
      delay: 0.25 + i * 0.28,
      leaf: random() > 0.5 ? 1 : -1, // which side the first leaf is on
    };
  });
}

function createGrass(halfWidth, room) {
  const random = createRandom(42);
  return Array.from({ length: Math.round(halfWidth / 5) }, () => {
    const u = random() * 2 - 1; // -1 is the left end and 1 is the right end
    return {
      x: width / 2 + u * halfWidth,
      h: room * (0.08 + 0.26 * random() * (1 - u * u * 0.6)),
      bend: (random() - 0.5) * 46,
      w: 2 + random() * 3.5,
      phase: random() * 9,
      bud: random() > 0.8 ? COLOURS[Math.floor(random() * 6)] : null,
      delay: random() * 0.9,
      dark: random() > 0.5,
    };
  });
}

/** Makes a new garden from the current name and choices, and starts it growing. */
function plantGarden() {
  const letters = [...gardenName].filter((character) => character.trim());
  const count = Math.max(1, letters.length);
  if (targetCanvas === canvas) {
    measureTitle();
  }

  const topY = layout.bottom + 14;
  const room = horizonY - topY;
  const usableWidth = Math.min(width * 0.9, 980);
  flowerRadius = clamp((usableWidth / count) * 0.62, 20, Math.min(room * 0.2, width * 0.15, 88));
  const spacing = Math.min((usableWidth - 2 * flowerRadius) / Math.max(1, count - 1), flowerRadius * 1.75);

  flowers = createFlowers(letters, topY, room, spacing);
  grass = createGrass(Math.min(width * 0.5, spacing * count * 0.55 + flowerRadius * 1.5), room);
  particles = [];
  ripples = [];
  growStart = time;
  buildNameStars();
}

/** Plants again without replaying the growing animation. */
function replantInPlace() {
  const age = time - growStart;
  plantGarden();
  growStart = time - age;
}

/**
 * Turns the name into a constellation: writes it on a hidden canvas, scatters
 * stars on the letters, then joins the ones that are close together.
 */
function buildNameStars() {
  const textCanvas = document.createElement('canvas');
  const textWidth = Math.ceil(width);
  const textHeight = Math.ceil(layout.titleHeight * 1.7);
  textCanvas.width = textWidth;
  textCanvas.height = textHeight;
  const g = textCanvas.getContext('2d', { willReadFrequently: true });
  let fontSize = layout.titleHeight * 1.25;
  g.font = `300 ${fontSize}px Karla,sans-serif`;
  fontSize *= Math.min(1, (width * 0.88) / g.measureText(gardenName).width);
  g.font = `300 ${fontSize}px Karla,sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(gardenName, textWidth / 2, textHeight / 2);
  const pixels = g.getImageData(0, 0, textWidth, textHeight).data;
  const isInk = (x, y) => pixels[(Math.round(y) * textWidth + Math.round(x)) * 4 + 3] > 90;
  const random = createRandom(77);
  const inkPixels = [];
  const points = [];
  const links = [];
  const gap = Math.max(5, fontSize * 0.115);
  for (let y = 0; y < textHeight; y++) {
    for (let x = 0; x < textWidth; x++) {
      if (pixels[(y * textWidth + x) * 4 + 3] > 150) {
        inkPixels.push([x, y]);
      }
    }
  }
  for (let i = 0; i < 9000 && inkPixels.length; i++) {
    const a = inkPixels[Math.floor(random() * inkPixels.length)];
    if (points.every(([x, y]) => Math.hypot(x - a[0], y - a[1]) > gap)) {
      points.push([...a, 0.7 + random() * 1.3, random() * 9]);
    }
  }
  for (let i = 0; i < points.length; i++) {
    for (let j = 0; j < i; j++) {
      const A = points[i];
      const B = points[j];
      if (
        Math.hypot(A[0] - B[0], A[1] - B[1]) < gap * 2.05 &&
        [0.2, 0.35, 0.5, 0.65, 0.8].every((t) => isInk(lerp(A[0], B[0], t), lerp(A[1], B[1], t)))
      ) {
        links.push([i, j]);
      }
    }
  }

  // Move the stars to where the title is on the page.
  const offsetY = layout.titleY - textHeight / 2;
  points.forEach((point) => (point[1] += offsetY));
  nameStars = { points, links };
}

/** Fits the canvases to the window, then plants everything again. */
function resizeGarden() {
  if (targetCanvas === canvas) {
    width = innerWidth;
    height = innerHeight;
    pixelRatio = Math.min(devicePixelRatio || 1, 2);
  }
  horizonY = Math.round(height * (height < 620 ? 0.68 : 0.72));
  targetCanvas.width = Math.round(width * pixelRatio);
  targetCanvas.height = Math.round(height * pixelRatio);
  sceneCanvas.width = Math.round(width * pixelRatio);
  sceneCanvas.height = Math.round(horizonY * pixelRatio);
  const random = createRandom(5);
  stars = Array.from({ length: Math.round((width * horizonY) / 4200) }, () => [
    random() * width,
    random() * horizonY * 0.95,
    0.4 + random() * 0.9,
    random() * 9,
  ]);
  plantGarden();
}
