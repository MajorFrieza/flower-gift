/*
 * The "Theme" panel: choose a background, an occasion and the music.
 */

const DEFAULT_NOTE = 'Every letter grows its own flower.';

function applyTheme(newBackground, newOccasion) {
  backgroundIndex = newBackground;
  occasionIndex = newOccasion;
  document.documentElement.style.setProperty('--panel', BACKGROUNDS[newBackground].panel);
  document.body.style.background = BACKGROUNDS[newBackground].sky[1][0];
}

/** A small picture for a button: the background, or an occasion in front of its sky. */
function createThemeThumb(background, occasion) {
  const thumb = document.createElement('canvas');
  thumb.width = 208;
  thumb.height = 100;
  const g = thumb.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 100);
  const colours = BACKGROUNDS[background];
  colours.sky.forEach((pair, i) => sky.addColorStop(SKY_STOPS[i], pair[0]));
  g.fillStyle = sky;
  g.fillRect(0, 0, 208, 100);
  if (occasion == null) {
    drawDot(g, 104, 66, 26, '#fff3c4');
    g.fillStyle = colours.far[0];
    g.beginPath();
    g.ellipse(50, 96, 90, 26, 0, 0, TAU);
    g.fill();
    g.fillStyle = colours.near[0];
    g.beginPath();
    g.ellipse(160, 100, 100, 24, 0, 0, TAU);
    g.fill();
    g.fillStyle = colours.land[0];
    g.fillRect(0, 90, 208, 10);
  } else {
    g.translate(104, 48);
    g.scale(1.75, 1.75);
    OCCASIONS[occasion].drawIcon?.(g);
  }
  return thumb;
}

function renderThemePicker() {
  fillStrip({
    id: 'scenes',
    items: BACKGROUNDS,
    active: backgroundIndex,
    fillButton: (button, item, i) => button.append(createThemeThumb(i), translate(item.name)),
    onPick: (i) => chooseTheme(i, occasionIndex),
  });
  fillStrip({
    id: 'decos',
    items: OCCASIONS,
    active: occasionIndex,
    fillButton: (button, item, i) =>
      button.append(createThemeThumb(backgroundIndex, i), translate(item.name)),
    onPick: (i) => chooseTheme(backgroundIndex, i),
  });
  fillStrip({
    id: 'songs',
    items: SONGS,
    active: songIndex,
    fillButton: (button, item) => button.append('♪ ' + item.name),
    onPick: (i) => {
      songIndex = i;
      music.set(true); // play it from the start, to hear what it is like
      renderThemePicker();
    },
  });
}

/** Every message the page may suggest, in both languages. */
const suggestedNotes = () =>
  [DEFAULT_NOTE, ...OCCASIONS.map((occasion) => occasion.note)]
    .filter(Boolean)
    .flatMap((note) => [note, MALAY[note] || note]);

const suggestedNote = () => translate(OCCASIONS[occasionIndex].note || DEFAULT_NOTE);

/** Changes the theme and suggests its message. A message the person wrote is never replaced. */
function chooseTheme(newBackground, newOccasion) {
  const currentNote = $('msg').value.trim();
  const suggestions = suggestedNotes();
  applyTheme(newBackground, newOccasion);
  if (suggestions.includes(currentNote)) {
    $('msg').value = gardenNote = suggestedNote();
    $('note').textContent = gardenNote;
    replantInPlace();
  }
  renderThemePicker();
}

$('theme').onclick = () => {
  applyPendingText();
  togglePanel('look', true);
  renderThemePicker();
};

$('lookdone').onclick = () => {
  togglePanel('look', false);
  $('theme').focus();
};

$('lookmix').onclick = () => {
  let background;
  let occasion;
  do {
    background = Math.floor(Math.random() * BACKGROUNDS.length);
    occasion = Math.floor(Math.random() * OCCASIONS.length);
  } while (background === backgroundIndex && occasion === occasionIndex);
  chooseTheme(background, occasion);
};
