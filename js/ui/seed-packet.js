/*
 * A shared garden arrives as a sealed seed packet. Tapping it opens the packet,
 * scatters the seeds and starts the flowers growing.
 */

/** Shows the packet, with a small picture of up to three of the flowers on it. */
function sealGift(isNight) {
  sealedGift = { dark: isNight };
  setNight(isNight ? 1 : 0);
  nightGoal = nightAmount = isNight ? 0.5 : 0;
  document.body.classList.add('sealed');
  $('seal').className = '';
  $('seal').hidden = false;
  $('forwho').textContent = gardenName;
  const seedCanvas = $('seedpic');
  const g = seedCanvas.getContext('2d');
  const background = BACKGROUNDS[backgroundIndex];
  const sky = g.createLinearGradient(0, 0, 0, 380);
  g.setTransform(1, 0, 0, 1, 0, 0);
  background.sky.forEach((x, i) => sky.addColorStop(SKY_STOPS[i], duskColour(x, isNight ? 1 : 0)));
  g.fillStyle = sky;
  g.fillRect(0, 0, 500, 380);
  if (!isNight) {
    drawDot(g, 250, 235, 120, '#fff3c4');
  }
  g.fillStyle = duskColour(background.land, isNight ? 1 : 0);
  g.fillRect(0, 345, 500, 35);
  const shownFlowers =
    flowers.length > 2 ? [flowers[0], flowers[Math.floor(flowers.length / 2)], flowers.at(-1)] : flowers;
  shownFlowers.forEach((flower, i) => {
    // With three flowers, the middle one is bigger and higher.
    const n = shownFlowers.length;
    const x = n === 1 ? 250 : n === 2 ? 160 + i * 180 : [118, 250, 382][i];
    const y = n === 3 && i !== 1 ? 215 : 150;
    const r = n === 3 && i !== 1 ? 66 : 80;
    g.strokeStyle = '#1d4a3a';
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x, 300, 250 + (x - 250) * 0.75, 350);
    g.stroke();
    g.drawImage(
      renderFlower(flower.species, flower.colour, flower.variant, r, 1.5, flower.style),
      x - r * 2,
      y - r * 2,
      r * 4,
      r * 4,
    );
  });
}

$('packet').onclick = () => {
  if (!sealedGift) return;
  const { dark } = sealedGift;
  const box = $('packet').getBoundingClientRect();
  $('seal').classList.add('open');
  document.body.classList.remove('sealed');
  sealedGift = null;
  plantGarden();
  growStart = time + (reducedMotion ? 0 : 0.9);
  if (!reducedMotion) {
    for (let i = 0; i < 34; i++) {
      particles.push({
        seed: 1,
        x: box.left + box.width * (0.15 + 0.7 * Math.random()),
        y: box.top + box.height * (0.12 + 0.2 * Math.random()),
        vx: (Math.random() - 0.5) * 150,
        vy: -60 - Math.random() * 150,
        r: Math.random() * 6,
        s: 3 + Math.random() * 5,
        z: 4 + Math.random() * 3,
        life: 7,
      });
    }
  }
  setNight(dark ? 1 : 0);
  // Browsers only allow sound after a tap, so the music starts here. The sky is
  // already set, so a night gift starts with the night tune.
  music.set(true);
  setTimeout(() => ($('seal').hidden = true), 1500);
};

// "See what they will see" in the share window.
$('peek').onclick = () => {
  $('card').close();
  setGiftMode(true);
  sealGift(nightGoal > 0.5);
};
