/*
 * The share window: preview, QR code, link and the HD picture.
 * Films are made in film.js.
 */

const QR_LIBRARY = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';

let pictureBlob = null;
let madeFiles = {}; // films already made for this garden, so saving is instant
let previewUrl = '';

/** Loads the QR library the first time it is needed. */
function loadQrLibrary() {
  if (self.qrcode) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = QR_LIBRARY;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

function drawQrCode(g, x, y, size, text) {
  const qr = qrcode(0, 'L');
  qr.addData(text);
  qr.make();
  const modules = qr.getModuleCount();
  const moduleSize = size / (modules + 6); // leaves an empty border of 3 modules
  g.fillStyle = '#fffaf0';
  g.fillRect(x, y, size, size);
  g.fillStyle = '#2a0719';
  for (let i = 0; i < modules; i++) {
    for (let j = 0; j < modules; j++) {
      if (qr.isDark(i, j)) {
        g.fillRect(x + (j + 3) * moduleSize, y + (i + 3) * moduleSize, moduleSize + 0.02, moduleSize + 0.02);
      }
    }
  }
}

const canvasToBlob = (canvasElement) => new Promise((resolve) => canvasElement.toBlob(resolve, 'image/png'));

/** Shows a picture or film in the share window. */
function showPreview(blob) {
  const isVideo = blob.type.startsWith('video');
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }
  previewUrl = URL.createObjectURL(blob);
  $('film').hidden = !isVideo;
  $('shot').hidden = isVideo;
  $('film').pause();
  if (isVideo) {
    $('film').src = previewUrl;
    $('film')
      .play()
      .catch(() => {});
  } else {
    $('shot').src = previewUrl;
  }
}

async function renderPicture() {
  pictureBlob = await withExportCanvas(4, async (paint, saved) => {
    // Long after planting, so every flower is open.
    time = 99;
    growStart = 0;
    nightAmount = nightGoal = saved.nightGoal;
    paint(0);
    if ($('withqr').checked && self.qrcode) {
      const size = 150;
      outputCtx.setTransform(1, 0, 0, 1, 0, 0);
      drawQrCode(
        outputCtx,
        (width - size - 14) * pixelRatio,
        (height - size - 14) * pixelRatio,
        size * pixelRatio,
        shareUrl(),
      );
    }
    return canvasToBlob(targetCanvas);
  });
  showPreview(pictureBlob);
}

/** Downloads a file named after the garden. Returns the message to show. */
function saveFile(blob, extension) {
  const filename =
    (gardenName
      .normalize('NFD')
      .replace(/[^A-Za-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'garden') +
    '-flowers.' +
    extension;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 9000);
  return 'Saved.';
}

/* ---------- buttons ---------- */
$('share').onclick = async () => {
  applyPendingText();
  madeFiles = {};
  setText('gif', 'Make a small GIF');
  setText('mp4', 'Make an HD video');
  $('film').hidden = true;
  $('shot').hidden = false;
  setText('say', '');
  $('card').showModal();
  try {
    await loadQrLibrary();
    const qrCanvas = $('qr');
    qrCanvas.width = qrCanvas.height = 690;
    drawQrCode(qrCanvas.getContext('2d'), 0, 0, 690, shareUrl());
  } catch {
    setText('say', 'The QR code could not load. The link still works.');
  }
  location.hash = encodeGarden();
  await renderPicture();
};

$('withqr').onchange = () => renderPicture();
$('close').onclick = () => $('card').close();
$('card').addEventListener('close', () => $('film').pause());

// The window cannot be closed while a film is being made.
$('card').addEventListener('cancel', (event) => {
  if ($('close').disabled) {
    event.preventDefault();
  }
});

$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(shareUrl());
    setText('say', 'Link copied.');
  } catch {
    setText('say', shareUrl());
  }
};

$('png').onclick = () => {
  if (pictureBlob) {
    setText('say', saveFile(pictureBlob, 'png'));
  }
};
