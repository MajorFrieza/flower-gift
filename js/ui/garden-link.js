/*
 * Turns a garden into a link and back. There is no server: the part of the link
 * after # holds everything.
 *
 * New links start with #h. Five lines of text are joined, empty lines at the end
 * are dropped, and the rest is written in base 64:
 *   1. the name
 *   2. flags: n = night, d = sunset with glowing flowers, b = Bahasa Melayu,
 *      s = the message is the one the page suggests, so it is left out
 *   3. the message
 *   4. background, occasion, then the style of each letter
 *   5. flowers chosen by hand, two characters each (species, colour) or "--"
 *
 * Older links start with #f (base 32) or #g (hexadecimal). They hold the name,
 * message, flowers, look and flags, in that order.
 *
 * Some links also have the flag m, for music. It is ignored now, because every gift
 * plays music when it is opened.
 *
 * Links people have already shared depend on these formats, so do not change them.
 */

const BASE32 = 'abcdefghijklmnopqrstuvwxyz234567';

/** Writes text as base 64, using only characters that are safe in a link. */
function toBase64(text) {
  const encode = (value) =>
    btoa(String.fromCharCode(...new TextEncoder().encode(value)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  const code = encode(text);
  // Chat apps may leave a last - or _ out of the link. A space at the end avoids that.
  return /[-_]$/.test(code) ? encode(text + ' ') : code;
}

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
  const picks = flowers
    .map((flower, i) => (letterPicks[i] ? flower.species.toString(36) + flower.colour : '--'))
    .join('')
    .replace(/-+$/, '');

  let look = '';
  if (backgroundIndex || occasionIndex || flowers.some((flower) => flower.style)) {
    const styles = flowers.map((flower) => flower.style);
    const allSame = styles.every((style) => style === styles[0]);
    look = `${backgroundIndex}${occasionIndex}${allSame ? styles[0] || '' : styles.join('')}`;
  }

  let flags = '';
  if (nightGoal > 0.5) flags += 'n';
  else if (hasGlowingFlower()) flags += 'd';
  if (language === 'ms') flags += 'b';

  const isSuggested = gardenNote === suggestedNoteFor(occasionIndex, language);
  if (isSuggested) flags += 's';

  const message = isSuggested ? '' : gardenNote;
  return 'h' + toBase64([gardenName, flags, message, look, picks].join('\n').trimEnd());
}

/** Reads the # part of a link. Returns null when it does not hold a garden. */
function decodeGarden(hash) {
  try {
    let bytes;
    const isNew = /^#h[\w-]+$/.test(hash);
    if (isNew) {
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
    const [name, message = '', picks = '', look = '', flags = ''] = isNew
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
  applyTheme(garden.background, garden.occasion);
  if (garden.language !== language) {
    setLanguage(garden.language);
  }
  setGiftMode(true);
  setGarden(garden.name, garden.message);
  syncNightWithGlow();
  sealGift(garden.isNight || (!garden.isSunset && hasGlowingFlower()));
}
