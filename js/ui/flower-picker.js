/*
 * The "Flowers" panel: choose the style, species and colour of every letter.
 */

// Colours for the species buttons while no colour is ticked.
const SAMPLE_COLOURS = [4, 0, 4, 1, 3, 1, 3, 5, 1, 2, 1, 4];

/** A small picture of a flower for a button. */
function createFlowerThumb(species, colour, style) {
  const thumb = document.createElement('canvas');
  thumb.width = thumb.height = 96;
  const g = thumb.getContext('2d');
  const radius = species === 3 || species === 5 ? 34 : species === 7 ? 36 : 41;
  g.drawImage(
    renderFlower(species, colour, 3, radius, 1, style),
    48 - radius * 2,
    (species === 7 ? 54 : 48) - radius * 2,
    radius * 4,
    radius * 4,
  );
  return thumb;
}

const hasGlowingFlower = () => flowers.some((f) => f.style === GLOW);

let hadGlowingFlower = false;

/** Glowing flowers bring the night with them. */
function syncNightWithGlow() {
  const glowing = hasGlowingFlower();
  if (glowing !== hadGlowingFlower) {
    hadGlowingFlower = glowing;
    setNight(glowing ? 1 : 0);
  }
}

// What is ticked while "All" is chosen.
let mixPool = { species: [], colours: [], styles: [] };

/** Picks at random like dealing cards: every item turns up, and never twice in a row. */
function dealOut(items, count) {
  const dealt = [];
  while (dealt.length < count) {
    const deck = [...items];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    if (deck.length > 1 && deck[0] === dealt.at(-1)) {
      deck.push(deck.shift());
    }
    dealt.push(...deck);
  }
  return dealt.slice(0, count);
}

/** Ticks or unticks something in the mix. `key` is species, colours or styles. */
function toggleInMix(key, index) {
  const before = mixPool[key];
  mixPool[key] = before.includes(index) ? before.filter((x) => x !== index) : [...before, index];
  const ticked = mixPool[key];
  const count = flowers.length;
  if (key === 'styles') {
    letterStyles = ticked.length ? dealOut(ticked, count) : [];
  } else {
    const dealt = dealOut(ticked.length ? ticked : range(COLOURS.length), count);
    letterPicks = flowers.map((f, j) =>
      key === 'species'
        ? [ticked.length ? dealt[j] : letterIndex(f.letter) % FLOWER_NAMES.length, f.colour]
        : [f.species, dealt[j]],
    );
  }
  refreshFlowers();
}

/** Changes only the letter being edited. */
function changeLetter(species, colour, style) {
  letterPicks[selectedLetter] = [species, colour];
  letterStyles = flowers.map((f, i) => (i === selectedLetter ? style : f.style));
  refreshFlowers();
}

/** Shows new choices in the garden and in the picker. */
function refreshFlowers() {
  replantInPlace();
  syncNightWithGlow();
  flowers.forEach((f, i) => {
    if (selectedLetter < 0 || i === selectedLetter) {
      f.hop = 1;
    }
  });
  renderFlowerPicker();
}

/** The flower shown on a species button: like the letter being edited, or a sample of the mix. */
function createSpeciesThumb(species, flower) {
  if (flower) return createFlowerThumb(species, flower.colour, flower.style);
  const { colours, styles } = mixPool;
  const colour = colours.length ? colours[species % colours.length] : SAMPLE_COLOURS[species];
  const style = styles.length ? styles[species % styles.length] : CLASSIC;
  return createFlowerThumb(species, colour, style);
}

/**
 * Fills the flower picker. With "All" chosen, taps tick what may appear in the
 * garden. With a letter chosen, taps change that flower alone.
 */
function renderFlowerPicker() {
  selectedLetter = Math.min(selectedLetter, flowers.length - 1);
  const flower = flowers[selectedLetter]; // undefined while "All" is chosen
  if (flower) {
    setText('which', 'Changing the letter {x}.', flower.letter);
  } else {
    setText('which', 'Tick what you want in the mix, then shuffle.');
  }

  fillStrip({
    id: 'styles',
    items: STYLES,
    active: flower ? flower.style : mixPool.styles,
    fillButton: (button, style) => button.append(translate(style)),
    onPick: (i) => (flower ? changeLetter(flower.species, flower.colour, i) : toggleInMix('styles', i)),
  });

  fillStrip({
    id: 'slots',
    items: [null, ...flowers], // null is the "All" button
    active: selectedLetter + 1,
    fillButton: (button, item) => {
      if (!item) {
        button.append(translate('All'));
        button.ariaLabel = 'All letters';
        return;
      }
      button.append(createFlowerThumb(item.species, item.colour, item.style), item.letter);
      button.ariaLabel = item.letter + ', ' + translate(FLOWER_NAMES[item.species]);
    },
    onPick: (i) => {
      selectedLetter = i - 1;
      renderFlowerPicker();
      if (selectedLetter >= 0) {
        flowers[selectedLetter].hop = 1;
      }
    },
  });

  fillStrip({
    id: 'kinds',
    items: FLOWER_NAMES,
    active: flower ? flower.species : mixPool.species,
    fillButton: (button, name, i) => {
      button.append(createSpeciesThumb(i, flower));
      button.title = button.ariaLabel = translate(name);
      button.style.height = '46px';
    },
    onPick: (i) => (flower ? changeLetter(i, flower.colour, flower.style) : toggleInMix('species', i)),
  });

  fillStrip({
    id: 'inks',
    items: COLOUR_NAMES,
    active: flower ? flower.colour : mixPool.colours,
    fillButton: (button, name, i) => {
      const [light, main, dark] = COLOURS[i];
      button.title = button.ariaLabel = translate(name);
      button.style.background = `linear-gradient(135deg,${light},${main} 55%,${dark})`;
    },
    onPick: (i) => (flower ? changeLetter(flower.species, i, flower.style) : toggleInMix('colours', i)),
  });
}

/* ---------- buttons ---------- */
$('pick').onclick = () => {
  applyPendingText();
  togglePanel('tray', true);
  renderFlowerPicker();
};

$('done').onclick = () => {
  togglePanel('tray', false);
  $('pick').focus();
};

$('mix').onclick = () => {
  const count = flowers.length;
  const allOr = (ticked, all) => (ticked.length ? ticked : range(all.length));
  const species = dealOut(allOr(mixPool.species, FLOWER_NAMES), count);
  const colours = dealOut(allOr(mixPool.colours, COLOURS), count);
  letterPicks = flowers.map((_, i) => [species[i], colours[i]]);
  if (mixPool.styles.length) {
    letterStyles = dealOut(mixPool.styles, count);
  }
  selectedLetter = -1;
  refreshFlowers();
};

$('reset').onclick = () => {
  letterPicks = [];
  letterStyles = [];
  mixPool = { species: [], colours: [], styles: [] };
  selectedLetter = -1;
  refreshFlowers();
};
