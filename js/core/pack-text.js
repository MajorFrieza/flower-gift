/*
 * Packs text into as few bits as possible, to keep links short. Common letters and
 * words get short codes and rare ones get long codes, in English and Bahasa Melayu.
 *
 * Links people have already shared depend on this table, so do not change it.
 */

const END = Symbol('end of the text');
const OTHER = Symbol('any other character, written out in full');

/** Each list holds the letters and words whose code is that many bits long. */
const CODE_LENGTHS = {
  3: [
    ' ',
  ],
  4: [
    END, 'e', 'i',
  ],
  5: [
    '.', 'a', 'h', 'o', 'r', 's', 'u',
  ],
  6: [
    'an', 'b', 'd', 'k', 'l', 'm', 't', 'w',
  ],
  7: [
    ' you', ',', 'A', 'I', 'M', 'S', 'ar', 'at', 'c', 'er', 'f', 'g', 'ing', 'ma', 'n', 'ng', 'p', 'th',
    'v', 'y', 'ya', 'z',
  ],
  8: [
    ' for ', '!', 'B', 'C', 'D', 'F', 'G', 'H', 'Happy ', 'L', 'Selamat ', 'T', 'Y', 'ay', 'aya ', 'ayang',
    'day', 'emoga ', 'en', 'ha', 'hari ', 'in', 'j', 'la', 'on', 'ou', 'q', 're', 'the', 'x',
  ],
  9: [
    ' my ', ' of ', ' to ', ' untuk ', "'", 'J', 'K', 'N', OTHER, 'W', 'awak', 'erima kasih', 'ka', 'kamu',
    'love', 'you',
  ],
  10: [
    ' and ', ' is ', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '?', 'E', 'P', 'R', 'Thank you', 'U',
    'all', 'birthday',
  ],
  11: [
    'O', 'Q', 'V', 'X', 'Z',
  ],
  14: [
    '+', '-', '/', ':', ';', '<', '=', '>', '@', '[', '\\', ']', '^', '_', '`', '{', '|', '}', '~', '’',
  ],
  15: [
    '"', '#', '$', '%', '&', '(', ')', '*',
  ],
};

/** Gives every entry its own code. No code is the start of another one, so they need no gaps. */
const TEXT_CODES = new Map();
const TEXT_FROM_CODE = new Map();
{
  let code = 0;
  let lastLength = 0;
  for (const [length, entries] of Object.entries(CODE_LENGTHS)) {
    code <<= length - lastLength;
    lastLength = +length;
    for (const entry of entries) {
      const bits = code.toString(2).padStart(length, '0');
      TEXT_CODES.set(entry, bits);
      TEXT_FROM_CODE.set(bits, entry);
      code++;
    }
  }
}

const toBits = (number, length) => number.toString(2).padStart(length, '0');

/** Turns text into a string of 0s and 1s, using the mix of letters and words that comes out shortest. */
function packText(text) {
  // best[i] is the shortest way to write the first i characters.
  const best = [''];
  for (let i = 0; i < text.length; i++) {
    if (best[i] === undefined) continue; // the middle of an emoji
    const offer = (end, bits) => {
      if (best[end] === undefined || best[i].length + bits.length < best[end].length) {
        best[end] = best[i] + bits;
      }
    };
    for (const [entry, bits] of TEXT_CODES) {
      if (typeof entry === 'string' && text.startsWith(entry, i)) {
        offer(i + entry.length, bits);
      }
    }
    const number = text.codePointAt(i);
    const isLarge = number > 0xffff; // most emoji
    offer(i + (isLarge ? 2 : 1), TEXT_CODES.get(OTHER) + (isLarge ? '1' + toBits(number, 21) : '0' + toBits(number, 16)));
  }
  return best[text.length] + TEXT_CODES.get(END);
}

/** Reads a string of 0s and 1s piece by piece. Fails when a damaged link ends too early. */
function createBitReader(bits) {
  let position = 0;
  const take = (length) => {
    if (position + length > bits.length) throw Error('the link is not complete');
    position += length;
    return bits.slice(position - length, position);
  };
  const number = (length) => parseInt(take(length), 2);
  /** For parts that were added later, which older links do not have. */
  const numberOrZero = (length) => (position + length > bits.length ? 0 : number(length));
  const text = () => {
    let result = '';
    for (;;) {
      let code = '';
      while (!TEXT_FROM_CODE.has(code)) code += take(1);
      const entry = TEXT_FROM_CODE.get(code);
      if (entry === END) return result;
      result += entry === OTHER ? String.fromCodePoint(number(number(1) ? 21 : 16)) : entry;
    }
  };
  return { number, numberOrZero, text };
}
