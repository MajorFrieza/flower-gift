/*
 * Turns a garden into a link and back. There is no server: the part of the link
 * after # holds everything.
 *
 * New links start with #j. The garden is written as bits, and every 6 bits become
 * one character:
 *   night, sunset with glowing flowers, Bahasa Melayu    1 bit each
 *   the name                                             see pack-text.js
 *   is it the message the page suggests?                 1 bit, and the message if not
 *   is there a theme or a style?                         1 bit, and if so:
 *     background and occasion                            4 bits each
 *     styles                                             a list with 2 bits for each letter
 *   flowers chosen by hand                               a list with 4 bits for the flower and 3 for the colour
 *   the song                                             3 bits, left out for the first song
 * A list starts with its length, in 4 bits. Bits missing at the end count as 0.
 *
 * Older links start with #h (base 64), #f (base 32) or #g (hexadecimal) and hold lines
 * of text. In #h the lines are the name, flags, message, look and flowers. In #f and #g
 * they are the name, message, flowers, look and flags. The flags are n = night,
 * d = sunset with glowing flowers, b = Bahasa Melayu, s = suggested message, and
 * m = music, which is ignored now because every gift plays music when it is opened.
 *
 * Links people have already shared depend on these formats, so do not change them.
 */

const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const NOT_CHOSEN = 127; // a letter without a flower chosen by hand
const BASE32 = 'abcdefghijklmnopqrstuvwxyz234567';

/** Writes a string of 0s and 1s with characters that are safe in a link. */
function bitsToCode(bits) {
  const code = bits.replace(/.{1,6}/g, (six) => BASE64[parseInt(six.padEnd(6, '0'), 2)]);
  // Chat apps may leave a last - or _ out of the link. Extra zeros at the end are ignored.
  return /[-_]$/.test(code) ? code + 'A' : code;
}

const codeToBits = (code) => [...code].map((character) => toBits(BASE64.indexOf(character), 6)).join('');

function fromBase64(code) {
  const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function fromBase32(text) {
  const bytes = [];
  let bitCount = 0;
  let bits = 0;
  for (const character of text) {
    bits = (bits << 5) | BASE32.indexOf(character);
    bitCount += 5;
    if (bitCount >= 8) {
      bitCount -= 8;
      bytes.push((bits >> bitCount) & 255);
      bits &= (1 << bitCount) - 1;
    }
  }
  return bytes;
}

const fromHex = (text) => text.match(/../g).map((pair) => parseInt(pair, 16));

/** The message the page suggests for an occasion, in the language of the link. */
function suggestedNoteFor(occasion, linkLanguage) {
  const note = OCCASIONS[occasion].note || DEFAULT_NOTE;
  return (linkLanguage === 'ms' && MALAY[note]) || note;
}

/** Packs the current garden into the text that goes after # in the link. */
function encodeGarden() {
  const bit = (isOn) => (isOn ? '1' : '0');
  const list = (items, write) => toBits(items.length, 4) + items.map(write).join('');
  const isNight = nightGoal > 0.5;
  const isSuggested = gardenNote === suggestedNoteFor(occasionIndex, language);

  let bits = bit(isNight) + bit(!isNight && hasGlowingFlower()) + bit(language === 'ms');
  bits += packText(gardenName);
  bits += bit(isSuggested) + (isSuggested ? '' : packText(gardenNote));

  let styles = flowers.map((flower) => flower.style || 0);
  if (styles.every((style) => style === styles[0])) {
    styles = styles[0] ? [styles[0]] : [];
  }
  const hasLook = Boolean(backgroundIndex || occasionIndex || styles.length);
  bits += bit(hasLook);
  if (hasLook) {
    bits += toBits(backgroundIndex, 4) + toBits(occasionIndex, 4) + list(styles, (style) => toBits(style, 2));
  }

  const picks = flowers.map((flower, i) =>
    letterPicks[i] ? flower.species * 8 + flower.colour : NOT_CHOSEN,
  );
  while (picks.at(-1) === NOT_CHOSEN) picks.pop();
  bits += list(picks, (pick) => toBits(pick, 7));
  if (songIndex) bits += toBits(songIndex, 3);

  return 'j' + bitsToCode(bits);
}

/** Reads a link that starts with #j. */
function decodePackedGarden(code) {
  const read = createBitReader(codeToBits(code));
  const list = (readItem) => Array.from({ length: read.number(4) }, readItem);
  const isNight = read.number(1) === 1;
  const isSunset = read.number(1) === 1;
  const linkLanguage = read.number(1) ? 'ms' : 'en';
  const name = read.text();
  const note = read.number(1) ? null : read.text(); // null means the suggested message

  let background = 0;
  let occasion = 0;
  let styles = [];
  if (read.number(1)) {
    background = read.number(4);
    occasion = read.number(4);
    styles = list(() => read.number(2));
  }
  background = BACKGROUNDS[background] ? background : 0;
  occasion = OCCASIONS[occasion] ? occasion : 0;

  const picks = list(() => {
    const pick = read.number(7);
    const species = pick >> 3;
    const colour = pick & 7;
    return species < FLOWER_NAMES.length && colour < COLOURS.length ? [species, colour] : null;
  });
  const song = read.numberOrZero(3);
  return {
    name: name.slice(0, 14),
    message: note === null ? suggestedNoteFor(occasion, linkLanguage) : note.slice(0, 90),
    picks,
    background,
    occasion,
    styles,
    isNight,
    isSunset,
    language: linkLanguage,
    song: SONGS[song] ? song : 0,
  };
}

/** Reads the # part of a link. Returns null when it does not hold a garden. */
function decodeGarden(hash) {
  try {
    if (/^#j[\w-]+$/.test(hash)) {
      return decodePackedGarden(hash.slice(2));
    }

    let bytes;
    const isBase64 = /^#h[\w-]+$/.test(hash);
    if (isBase64) {
      bytes = fromBase64(hash.slice(2));
    } else if (/^#g([0-9a-f]{2})+$/.test(hash)) {
      bytes = fromHex(hash.slice(2)); // older links
    } else if (/^#f[a-z2-7]+$/.test(hash)) {
      bytes = fromBase32(hash.slice(2));
    } else {
      return null;
    }

    const text = new TextDecoder().decode(Uint8Array.from(bytes));
    const lines = text.trimEnd().split('\n');
    const [name, message = '', picks = '', look = '', flags = ''] = isBase64
      ? [lines[0], lines[2], lines[4], lines[3], lines[1]]
      : lines;
    const occasion = OCCASIONS[look[1]] ? +look[1] : 0;
    const linkLanguage = flags.includes('b') ? 'ms' : 'en';
    return {
      name: name.slice(0, 14),
      message: flags.includes('s') ? suggestedNoteFor(occasion, linkLanguage) : message.slice(0, 90),
      picks: (picks.match(/../g) || []).slice(0, 14).map((pair) => {
        const species = parseInt(pair[0], 36);
        const colour = +pair[1];
        return species < FLOWER_NAMES.length && colour < COLOURS.length ? [species, colour] : null;
      }),
      background: BACKGROUNDS[look[0]] ? +look[0] : 0,
      occasion,
      styles: [...look.slice(2, 16)].map((style) => (STYLES[style] ? +style : 0)),
      isNight: flags.includes('n'),
      isSunset: flags.includes('d'),
      language: linkLanguage,
    };
  } catch {
    return null;
  }
}

const shareUrl = () => PAGE_URL + '#' + encodeGarden();

/** When the page was opened from a shared link, shows that garden as a sealed gift. */
function openLinkedGarden() {
  const garden = decodeGarden(location.hash);
  if (!garden) return;

  $('name').value = garden.name;
  $('msg').value = garden.message;
  letterPicks = garden.picks;
  letterStyles = garden.styles;
  songIndex = garden.song || 0; // older links have no song
  applyTheme(garden.background, garden.occasion);
  if (garden.language !== language) {
    setLanguage(garden.language);
  }
  setGiftMode(true);
  setGarden(garden.name, garden.message);
  syncNightWithGlow();
  sealGift(garden.isNight || (!garden.isSunset && hasGlowingFlower()));
}
