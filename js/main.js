/*
 * Starts the page. This file is loaded last, when everything else is ready.
 */

// Another shared link was opened in the same tab.
addEventListener('hashchange', () => {
  if (location.hash !== '#' + encodeGarden()) {
    openLinkedGarden();
  }
});

addEventListener('resize', () => {
  if (isExporting) return;
  const isGrown = time - growStart > 5;
  resizeGarden();
  if (isGrown) {
    growStart = time - 99; // keep the flowers open instead of growing them again
  }
});

/** Remembers the English text written in index.html, so it can be translated. */
function registerPageText() {
  const selector =
    'form span, dialog span, footer button, dialog button, dialog h2, #seal h2, #seal p, #seal small, #hint';
  document.querySelectorAll(selector).forEach((element) => {
    const text = element.textContent.trim();
    if (text) {
      setText(element, text);
    }
  });
}

/** The language chosen last time, or else the language of the browser. */
function preferredLanguage() {
  let saved = '';
  try {
    saved = localStorage.getItem('garden-lang');
  } catch {
    // Storage can be blocked. Use the browser's language instead.
  }
  return saved || (/^ms/i.test(navigator.language) ? 'ms' : 'en');
}

gardenNote = $('msg').value;
registerPageText();
setLanguage(preferredLanguage());
resizeGarden();
syncNightWithGlow();
openLinkedGarden();
requestAnimationFrame((milliseconds) => {
  lastFrameTime = milliseconds / 1000;
  renderFrame(milliseconds);
});

// The name in stars is traced from the Karla font, so build it again once that has loaded.
function rebuildNameStars() {
  if (!isExporting) {
    buildNameStars();
  }
}
document.fonts?.load('300 40px Karla').then(rebuildNameStars, () => {});
document.fonts?.ready.then(rebuildNameStars);
