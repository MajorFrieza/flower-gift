/*
 * Small general helpers used by every other file.
 */

const TAU = Math.PI * 2; // a full circle

const $ = (id) => document.getElementById(id);

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** The value between a and b, where t = 0 gives a and t = 1 gives b. */
const lerp = (a, b, t) => a + (b - a) * t;

/** Eases from 0 to 1 and overshoots a little, like a spring. */
function easeOutBack(t) {
  t = clamp(t) - 1;
  return 1 + 2.4 * t * t * t + 1.4 * t * t;
}

/** A list of numbers from 0 to count - 1. */
const range = (count) => [...Array(count).keys()];

/* ---------- colours ---------- */
const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Mixes two "#rrggbb" colours. */
function blendColours(from, to, t) {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  return `rgb(${a.map((value, i) => Math.round(lerp(value, b[i], t)))})`;
}

/** Adds transparency to a "#rrggbb" colour. */
function withAlpha(hex, alpha) {
  const alphaHex = Math.round(alpha * 255).toString(16);
  return hex + alphaHex.padStart(2, '0');
}

/* ---------- repeatable randomness: the same input always gives the same garden ---------- */

/** A random-looking number from 0 to 1 for a whole number. */
function noise(i) {
  const x = Math.sin(i * 127.1 + 3.7) * 43758.5;
  return x - Math.floor(x);
}

/** Returns a function that works like Math.random() but always repeats for the same seed. */
const createRandom = (seed) => () => {
  seed = (seed * 16807 + 11) % 2147483647;
  return seed / 2147483647;
};
