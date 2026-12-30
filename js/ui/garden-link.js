/*
 * Turns a garden into a link and back. There is no server: the part of the link
 * after # holds everything.
 *
 * Five lines of text are joined, then written in base 32 to keep the link short:
 *   1. the name
 *   2. the message
 *   3. flowers chosen by hand, two characters each (species, colour) or "--"
 *   4. background, occasion, then the style of each letter
 *   5. flags: n = night, d = sunset with glowing flowers, m = music, b = Bahasa Melayu
 *
 * Links people have already shared depend on this format, so do not change it.
 */

const BASE32 = 'abcdefghijklmnopqrstuvwxyz234567';

/** Writes bytes as base 32: every 5 bits become one character. */
function toBase32(bytes) {
  let bitCount = 0;
  let bits = 0;
  let text = '';
  for (const byte of bytes) {
    bits = (bits << 8) | byte;
    bitCount += 8;
    while (bitCount >= 5) {
      bitCount -= 5;
      text += BASE32[(bits >> bitCount) & 31];
      bits &= (1 << bitCount) - 1;
    }
  }
  return bitCount ? text + BASE32[(bits << (5 - bitCount)) & 31] : text;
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
  if (music.on) flags += 'm';
  if (language === 'ms') flags += 'b';

  const text = [gardenName, gardenNote, picks, look, flags].join('\n').trimEnd();
  return 'f' + toBase32(new TextEncoder().encode(text));
}

/** Reads the # part of a link. Returns null when it does not hold a garden. */
function decodeGarden(hash) {
  try {
    let bytes;
    if (/^#g([0-9a-f]{2})+$/.test(hash)) {
      bytes = fromHex(hash.slice(2)); // older links
    } else if (/^#f[a-z2-7]+$/.test(hash)) {
      bytes = fromBase32(hash.slice(2));
    } else {
      return null;
    }

    const text = new TextDecoder().decode(Uint8Array.from(bytes));
    const [name, message = '', picks = '', look = '', flags = ''] = text.split('\n');
    return {
      name: name.slice(0, 14),
      message: message.slice(0, 90),
      picks: (picks.match(/../g) || []).slice(0, 14).map((pair) => {
        const species = parseInt(pair[0], 36);
        const colour = +pair[1];
        return species < FLOWER_NAMES.length && colour < COLOURS.length ? [species, colour] : null;
      }),
      background: BACKGROUNDS[look[0]] ? +look[0] : 0,
      occasion: OCCASIONS[look[1]] ? +look[1] : 0,
      styles: [...look.slice(2, 16)].map((style) => (STYLES[style] ? +style : 0)),
      isNight: flags.includes('n'),
      isSunset: flags.includes('d'),
      hasMusic: flags.includes('m'),
      language: flags.includes('b') ? 'ms' : 'en',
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
  sealGift(garden.isNight || (!garden.isSunset && hasGlowingFlower()), garden.hasMusic);
}
