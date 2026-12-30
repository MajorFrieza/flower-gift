/*
 * Pictures and films are the same garden drawn on a hidden 4:5 canvas.
 */

/**
 * Switches drawing to a hidden 540 x 675 canvas, runs `work`, then puts everything back.
 *   ratio        makes the result larger: 2 gives 1080 x 1350
 *   work         gets paint(dt), which draws one frame, and the saved state of the page
 *   readsPixels  true when `work` reads the pixels back, as a GIF does
 */
async function withExportCanvas(ratio, work, readsPixels = false) {
  const saved = { nightAmount, nightGoal, time, reducedMotion, age: time - growStart };
  isExporting = true;
  reducedMotion = false;
  targetCanvas = document.createElement('canvas');
  outputCtx = targetCanvas.getContext('2d', { willReadFrequently: readsPixels });
  width = 540;
  height = 675;
  pixelRatio = ratio;

  // Shrink long names and wrap the message so both fit.
  let fontSize = 62;
  outputCtx.font = `${fontSize}px "Yeseva One",Georgia,serif`;
  fontSize *= Math.min(1, 470 / outputCtx.measureText(gardenName).width);
  outputCtx.font = '19px Karla,sans-serif';
  const lines = [''];
  for (const word of gardenNote.split(/\s+/)) {
    const longer = (lines.at(-1) + ' ' + word).trim();
    if (outputCtx.measureText(longer).width > 440 && lines.at(-1)) {
      lines.push(word);
    } else {
      lines[lines.length - 1] = longer;
    }
  }
  layout = {
    titleY: 62,
    titleHeight: fontSize * 1.05,
    bottom: 62 + fontSize * 0.55 + (gardenNote ? 10 + lines.length * 24 : 0),
  };

  // On the page the title is HTML. In a picture it has to be drawn.
  const paint = (dt) => {
    drawGarden(dt);
    outputCtx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    outputCtx.fillStyle = '#fff3dc';
    outputCtx.textAlign = 'center';
    outputCtx.textBaseline = 'middle';
    outputCtx.globalAlpha = clamp((0.7 - nightAmount) / 0.2);
    outputCtx.font = `${fontSize}px "Yeseva One",Georgia,serif`;
    outputCtx.fillText(gardenName, width / 2, layout.titleY);
    outputCtx.globalAlpha = 1;
    outputCtx.font = '19px Karla,sans-serif';
    lines.forEach((line, i) => outputCtx.fillText(line, width / 2, 62 + fontSize * 0.55 + 22 + i * 24));
  };

  try {
    resizeGarden();
    return await work(paint, saved);
  } finally {
    targetCanvas = canvas;
    outputCtx = canvas.getContext('2d');
    ({ nightAmount, nightGoal, time, reducedMotion } = saved);
    resizeGarden();
    growStart = time - Math.max(saved.age, 99);
    isExporting = false;
  }
}
