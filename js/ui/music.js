/*
 * Soft music made from the name. Each letter is a note on a five-note scale,
 * where any two notes sound good together.
 */

const music = {
  on: false,
  ctx: null,
  bus: null, // every sound goes through here
  step: 0, // which beat comes next
  next: 0, // when it should play
  timer: 0,

  /** The pitch of note number n, starting from middle C. */
  hz: (n) => 261.63 * 2 ** (([0, 2, 4, 7, 9][n % 5] + 12 * Math.floor(n / 5)) / 12),

  /** Sets up the sound: a soft filter with a little echo. Returns false if there is no audio. */
  start() {
    const Audio = self.AudioContext || self.webkitAudioContext;
    if (!Audio) return false;
    if (!this.ctx) {
      const x = (this.ctx = new Audio());
      const out = x.createGain();
      const echo = x.createDelay(1);
      const echoVolume = x.createGain();
      const filter = x.createBiquadFilter();
      this.bus = x.createGain();
      out.gain.value = 0.5;
      echo.delayTime.value = 0.42;
      echoVolume.gain.value = 0.34;
      filter.type = 'lowpass';
      filter.frequency.value = 2600;
      this.bus.connect(filter);
      filter.connect(out);
      filter.connect(echo);
      echo.connect(echoVolume);
      echoVolume.connect(echo);
      echoVolume.connect(out);
      out.connect(x.destination);
    }
    this.ctx.resume();
    return true;
  },

  /** One plucked note, like a music box: three pure tones that fade away. */
  note(hz, at, volume, length) {
    const x = this.ctx;
    for (const [multiple, level] of [
      [1, 1],
      [2, 0.32],
      [5.4, 0.06],
    ]) {
      const o = x.createOscillator();
      const g = x.createGain();
      o.frequency.value = hz * multiple;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(volume * level, at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, at + length / Math.sqrt(multiple));
      o.connect(g);
      g.connect(this.bus);
      o.start(at);
      o.stop(at + length + 0.05);
    }
  },

  /** A long quiet note in the background. */
  pad(hz, at) {
    const x = this.ctx;
    const o = x.createOscillator();
    const g = x.createGain();
    o.type = 'triangle';
    o.frequency.value = hz;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.085, at + 1.4);
    g.gain.linearRampToValueAtTime(0, at + 4.6);
    o.connect(g);
    g.connect(this.bus);
    o.start(at);
    o.stop(at + 4.7);
  },

  /** Plans the next beats a moment ahead, so the rhythm stays steady. */
  loop() {
    const beat = 0.4;
    while (this.next < this.ctx.currentTime + 0.6) {
      const notes = flowers.map((f) => letterIndex(f.letter));
      const i = this.step++;
      const bar = Math.floor(i / 8);
      const at = this.next;
      if (i % 8 === 0) {
        const root = [0, 3, 4, 2][bar % 4];
        this.pad(this.hz(root) / 2, at);
        this.pad(this.hz(root + 2) / 2, at);
      }
      if ([0, 2, 3, 5, 6].includes(i % 8) && !(bar % 4 === 3 && i % 8 > 4)) {
        const letter = notes[(i + bar) % notes.length];
        this.note(this.hz(letter % 10), at + (noise(i) - 0.5) * 0.02, 0.16 + 0.07 * (i % 8 === 0), 2.2);
      }
      this.next += beat;
    }
  },

  set(isOn) {
    if (isOn && !this.start()) return;
    this.on = isOn;
    $('tune').setAttribute('aria-pressed', isOn);
    clearInterval(this.timer);
    if (isOn) {
      this.step = 0;
      this.next = this.ctx.currentTime + 0.15;
      this.timer = setInterval(() => this.loop(), 150);
      this.loop();
    } else {
      this.ctx?.suspend();
    }
  },

  /** The note played when a flower is tapped. */
  pluck(n) {
    if (this.on) {
      this.note(this.hz((n % 10) + 5), this.ctx.currentTime, 0.2, 1.8);
    }
  },
};

$('tune').onclick = () => music.set(!music.on);

// Stay quiet while the page is in the background.
document.addEventListener('visibilitychange', () => {
  if (!music.on) return;
  if (document.hidden) {
    clearInterval(music.timer);
    music.ctx.suspend();
  } else {
    music.set(true);
  }
});
