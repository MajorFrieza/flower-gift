/*
 * The sideways-scrolling rows of buttons used by the flower and theme pickers.
 */

/**
 * Fills one row with buttons.
 *   id          the element to fill
 *   items       one button is made for each item
 *   active      the position that is on, or a list of positions
 *   fillButton  (button, item, i) puts the text or picture on a button
 *   onPick      (i) runs when a button is tapped
 */
function fillStrip({ id, items, active, fillButton, onPick }) {
  const box = $(id);
  const scrollX = box.scrollLeft; // stay in the same place after refilling
  box.replaceChildren(
    ...items.map((item, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-pressed', Array.isArray(active) ? active.includes(i) : i === active);
      fillButton(button, item, i);
      button.onclick = () => {
        onPick(i);
        box.children[i]?.focus({ preventScroll: true });
      };
      return button;
    }),
  );
  box.scrollLeft = scrollX;
}
