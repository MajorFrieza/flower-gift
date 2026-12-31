/*
 * Everything the page remembers while it is open. The other files read and
 * change these values.
 */

const canvas = $('scene');
const sceneCanvas = document.createElement('canvas'); // hidden: the scene above the water
const ctx = sceneCanvas.getContext('2d');
const PAGE_URL = location.href.split('#')[0]; // where shared links point

/* ---------- what the person chose ---------- */
let gardenName = 'Bunga';
let gardenNote = '';
let letterPicks = []; // [species, colour] for each letter chosen by hand
let letterStyles = []; // one style for each letter, see STYLES in flowers.js
let backgroundIndex = 0; // see BACKGROUNDS
let occasionIndex = 0; // see OCCASIONS
let songIndex = 0; // see SONGS in music.js
let selectedLetter = -1; // letter being edited in the flower picker, -1 means all
let sealedGift = null; // { dark } while a seed packet waits to be opened

/* ---------- where things are drawn ---------- */
let targetCanvas = canvas; // swapped for a hidden canvas while exporting
let outputCtx = canvas.getContext('2d');
let isExporting = false;
let width;
let height;
let pixelRatio;
let horizonY; // where the land meets the water
let flowerRadius;
let layout = {}; // where the title sits: titleY, titleHeight, bottom

/* ---------- things in the garden ---------- */
let flowers = [];
let grass = [];
let particles = []; // petals, seeds and letters in the air
let ripples = [];
let stars = []; // [x, y, size, phase]
let nameStars = { points: [], links: [] }; // the name drawn as a constellation

/* ---------- time ---------- */
let time = 0; // seconds since the page opened
let lastFrameTime = 0;
let growStart = 0; // when the flowers started growing
let nightAmount = 0; // 0 is sunset, 1 is night
let nightGoal = 0; // nightAmount moves smoothly towards this
let reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
