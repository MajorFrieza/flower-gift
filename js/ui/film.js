/*
 * Makes the HD video (MP4) and the small GIF.
 */

const GIF_LIBRARY = 'https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.esm.js';
const MP4_LIBRARY = 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.1/build/mp4-muxer.mjs';

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

/**
 * Plays the garden from seed to night and hands over the frames.
 * The scene moves in steps of 1/30 s, and every `skip` steps one frame is taken.
 */
async function recordFilm(paint, skip, holdSeconds, takeFrame) {
  const growSeconds = 2.7 + flowers.length * 0.28;
  const totalSteps = Math.round((growSeconds + 4.6 + holdSeconds) * 30);
  const frames = Math.ceil(totalSteps / skip);
  time = growStart = 0;
  nightAmount = nightGoal = 0;
  const startNight = hasGlowingFlower() ? 0.5 : 0;
  for (let i = 0; i < frames; i++) {
    for (let k = 0; k < skip; k++) {
      const at = (i * skip + k) / 30;
      const u = clamp((at - growSeconds - 0.7) / 1.9);
      nightAmount = lerp(startNight, 1, u * u * (3 - 2 * u));
      time += 1 / 30;
      if (k === skip - 1) {
        paint(1 / 30);
      } else {
        flowers.forEach((flower) => swayInWind(flower, 1 / 30));
      }
    }
    await takeFrame(i, i === frames - 1);
    $('bar2').value = (i + 1) / frames;
    await wait(); // let the page update the progress bar
  }
}

/** An error with a message that can be shown to the person. */
const noVideoError = () =>
  Object.assign(Error('no video encoder'), {
    userMessage: 'This browser cannot make videos. Try the latest Chrome, Edge or Safari, or make a GIF.',
  });

/** Finds a video format this browser can write. H.264 comes first because it plays everywhere. */
async function findVideoConfig() {
  if (!self.VideoEncoder) throw noVideoError();
  for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'vp09.00.40.08']) {
    const config = { codec, width: 1080, height: 1350, bitrate: 9_000_000, framerate: 30 };
    try {
      if ((await VideoEncoder.isConfigSupported(config)).supported) return config;
    } catch {
      // This format is unknown here, so try the next one.
    }
  }
  throw noVideoError();
}

const makers = {
  async gif() {
    const { GIFEncoder, quantize, applyPalette } = await import(GIF_LIBRARY);
    return withExportCanvas(
      0.75,
      async (paint) => {
        const encoder = GIFEncoder();
        await recordFilm(paint, 3, 0, (i, isLast) => {
          const { width, height } = targetCanvas;
          const pixels = outputCtx.getImageData(0, 0, width, height).data;
          const palette = quantize(pixels, 256);
          const delay = isLast ? 1500 : 100;
          encoder.writeFrame(applyPalette(pixels, palette), width, height, { palette, delay });
        });
        encoder.finish();
        return new Blob([encoder.bytes()], { type: 'image/gif' });
      },
      true,
    );
  },

  async mp4() {
    const config = await findVideoConfig();
    const { Muxer, ArrayBufferTarget } = await import(MP4_LIBRARY);
    return withExportCanvas(2, async (paint) => {
      let failure;
      const muxer = new Muxer({
        target: new ArrayBufferTarget(),
        fastStart: 'in-memory',
        video: { codec: config.codec.startsWith('avc') ? 'avc' : 'vp9', width: 1080, height: 1350 },
      });
      const encoder = new VideoEncoder({
        output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
        error: (error) => (failure = error),
      });
      encoder.configure(config);
      try {
        await recordFilm(paint, 1, 2, async (i) => {
          if (failure) throw failure;
          const microseconds = Math.round((i * 1_000_000) / 30);
          const frame = new VideoFrame(targetCanvas, { timestamp: microseconds, duration: 33333 });
          encoder.encode(frame, { keyFrame: i % 60 === 0 });
          frame.close();
          // Do not run far ahead of the encoder.
          while (encoder.encodeQueueSize > 4 && !failure) {
            await wait(4);
          }
        });
        await encoder.flush();
        if (failure) throw failure;
      } finally {
        if (encoder.state !== 'closed') {
          encoder.close();
        }
      }
      muxer.finalize();
      return new Blob([muxer.target.buffer], { type: 'video/mp4' });
    });
  },
};

/** Makes a film the first time the button is tapped, and saves it the second time. */
async function makeFile(kind, label) {
  if (madeFiles[kind]) {
    setText('say', saveFile(madeFiles[kind], kind));
    return;
  }
  const setButtonsDisabled = (isDisabled) => {
    for (const id of ['gif', 'mp4', 'png', 'close', 'withqr', 'peek']) {
      $(id).disabled = isDisabled;
    }
  };
  setButtonsDisabled(true);
  $('film').pause();
  $('bar2').value = 0;
  $('bar2').hidden = false;
  setText('say', 'Growing it now. Keep this page open.');
  try {
    const blob = (madeFiles[kind] = await makers[kind]());
    showPreview(blob);
    setText(kind, 'Save ' + label);
    setText('say', 'Ready, {x} MB.', (blob.size / 1048576).toFixed(1));
  } catch (error) {
    console.warn(error);
    setText('say', error?.userMessage || 'That could not be made. Check your connection and try again.');
  }
  setButtonsDisabled(false);
  $('bar2').hidden = true;
}

$('gif').onclick = () => makeFile('gif', 'GIF');
$('mp4').onclick = () => makeFile('mp4', 'HD video');
