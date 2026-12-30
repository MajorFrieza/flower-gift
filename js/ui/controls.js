/*
 * The text boxes and the row of buttons at the bottom of the page.
 */

function setGarden(newName, newNote) {
  gardenName = newName.trim() || 'You';
  gardenNote = newNote.trim();
  $('title').textContent = gardenName;
  $('note').textContent = gardenNote;
  plantGarden();
  if (!$('tray').hidden) {
    renderFlowerPicker();
  }
}

/** Someone opening a gift sees one button, "Make your own", instead of the editing tools. */
function setGiftMode(isGift) {
  for (const id of ['form', 'pick', 'theme', 'share']) {
    $(id).hidden = isGift;
  }
  $('own').hidden = !isGift;
  if (isGift) {
    $('tray').hidden = true;
    $('look').hidden = true;
  }
}

/** Opens or closes a picker panel. The normal controls make room for it. */
function togglePanel(id, isOpen) {
  $(id).hidden = !isOpen;
  for (const other of ['form', 'bar', 'hint']) {
    $(other).hidden = isOpen;
  }
}

/* ---------- typing: the garden replants shortly after the last key press ---------- */
let typingTimer;
const applyTypedText = () => setGarden($('name').value, $('msg').value);

/** Uses text that was typed a moment ago without waiting for the timer. */
function applyPendingText() {
  clearTimeout(typingTimer);
  if ($('name').value.trim() !== gardenName || $('msg').value.trim() !== gardenNote) {
    applyTypedText();
  }
}

$('form').addEventListener('input', () => {
  clearTimeout(typingTimer);
  typingTimer = setTimeout(applyTypedText, 350);
});

$('form').addEventListener('submit', (event) => {
  event.preventDefault();
  applyTypedText();
});

/* ---------- buttons ---------- */
function setNight(amount) {
  nightGoal = amount;
  setText('night', amount > 0.5 ? 'Sunset' : 'Night');
}

$('night').onclick = () => setNight(nightGoal > 0.5 ? 0 : 1);

$('again').onclick = () => {
  setNight(hasGlowingFlower() ? 1 : 0);
  plantGarden();
};

$('own').onclick = () => {
  setGiftMode(false);
  $('name').focus();
};
