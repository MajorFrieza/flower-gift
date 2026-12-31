/*
 * A bittersweet waltz made from the name. A slow piano starts alone, a soft voice
 * without words joins in, and strings and a cello lift the melody to its high point
 * before it settles and repeats. Each letter helps pick the notes of the melody.
 */

// Notes are numbered like piano keys: 60 is middle C, and 12 more is an octave up.
const F_MAJOR_7 = { bass: 41, notes: [53, 57, 60, 64, 65] };
const G_MAJOR = { bass: 43, notes: [50, 55, 59, 62, 67] };
const G_OVER_B = { ...G_MAJOR, bass: 47 };
const E_MINOR_7 = { bass: 40, notes: [52, 55, 59, 62, 64] };
const D_MINOR_7 = { bass: 38, notes: [50, 57, 60, 62, 65] };
const A_MINOR = { bass: 45, notes: [52, 57, 60, 64, 69] };
const C_MAJOR = { bass: 48, notes: [52, 55, 60, 64, 67] };
const E_MAJOR = { bass: 40, notes: [52, 56, 59, 64, 68] }; // pulls back towards A minor
const C_OVER_E = { ...C_MAJOR, bass: 40 };

const STEPS_PER_BAR = 6; // three beats of two steps each: a waltz
const BIGGEST_STEP = 5; // how far the melody may move at once
const HALL_SECONDS = 2; // how long the echo of the hall lasts

/*
 * Every list of twelve has one entry for each bar. The tune repeats after the last bar.
 *
 * chords      the harmony
 * shape       the height the melody aims for
 * loudness    how the music swells and fades
 * rhythms     the steps where melody notes play
 * voice       the bars where a voice sings the melody
 * cello       the bars where a cello plays the melody too, one octave lower
 * patterns    two piano patterns that take turns: which chord note plays on each step, or null for silence
 * stepTime    seconds for each step
 * range       lowest and highest melody note
 * brightness  higher lets more sparkle through
 */
const DAY_TUNE = {
  // Bittersweet at first, then it opens up and comes home to C major.
  chords: [
    A_MINOR, F_MAJOR_7, C_OVER_E, G_MAJOR,
    F_MAJOR_7, C_OVER_E, D_MINOR_7, E_MINOR_7,
    F_MAJOR_7, G_MAJOR, C_MAJOR, C_MAJOR,
  ],
  shape: [69, 72, 72, 71, 72, 76, 74, 74, 77, 79, 76, 72],
  loudness: [0.6, 0.65, 0.7, 0.7, 0.75, 0.8, 0.85, 0.9, 1, 1, 0.85, 0.65],
  rhythms: [[0, 4], [0, 4], [0, 2, 4], [0], [0, 4], [0, 4], [0, 2, 4], [0, 4], [0, 2, 4], [0, 3, 4], [0, 4], [0]],
  voice: [4, 5, 6, 7, 8, 9, 10, 11],
  cello: [8, 9, 10],
  patterns: [
    [0, 1, 2, 3, 2, 1],
    [0, 2, 3, 4, 3, 2],
  ],
  stepTime: 0.32,
  range: [67, 79],
  pianoVolume: 0.085,
  stringVolume: 0.02,
  brightness: 2800,
};
const NIGHT_TUNE = {
  // Lonelier and slower, with an aching E major at the end of the first and last lines.
  chords: [
    A_MINOR, F_MAJOR_7, D_MINOR_7, E_MAJOR,
    A_MINOR, C_MAJOR, G_OVER_B, D_MINOR_7,
    F_MAJOR_7, C_OVER_E, D_MINOR_7, E_MAJOR,
  ],
  shape: [69, 69, 72, 71, 72, 76, 74, 74, 77, 76, 74, 71],
  loudness: [0.6, 0.6, 0.65, 0.65, 0.75, 0.8, 0.85, 0.9, 1, 1, 0.8, 0.65],
  rhythms: [[0, 4], [0], [0, 4], [0], [0, 4], [0, 4], [0], [0, 4], [0, 2, 4], [0, 4], [0, 4], [0]],
  voice: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  cello: [7, 8, 9],
  patterns: [
    [0, null, 2, null, 3, null],
    [0, null, 2, 3, 2, null],
  ],
  stepTime: 0.38,
  range: [67, 79],
  pianoVolume: 0.08,
  stringVolume: 0.024,
  brightness: 2000,
};

// The tones inside one piano note: [how many times the pitch, how loud].
const FULL_PIANO = [[1, 1], [2, 0.4], [3, 0.15], [4, 0.08]];
const SOFT_PIANO = [[1, 1], [2, 0.35]]; // for background notes, to keep phones cool

const music = {
  on: false,
  ctx: null,
  bus: null, // every sound goes through here
  stringBus: null, // strings are softened first
  voiceBus: null, // gives the voice its "ooh" sound
  vibrato: null, // the slow wobble of a singing voice
  filter: null, // makes the sound brighter or softer
  tune: DAY_TUNE,
  step: 0, // which beat comes next
  next: 0, // when it should play
  timer: 0,
  melodyNote: DAY_TUNE.shape[0], // the last note of the melody, so the next one can stay close
  melodyCount: 0, // how many notes the melody has played

  /** The pitch of a piano key. */
  hz: (key) => 440 * 2 ** ((key - 69) / 12),

  /** Sets up the sound: a soft filter and a large hall. Returns false if there is no audio. */
  start() {
    const Audio = self.AudioContext || self.webkitAudioContext;
    if (!Audio) return false;
    // iPhones treat web music like a ringtone and mute it in silent mode. This asks
    // for it to be treated like a music player instead.
    if (navigator.audioSession) {
      navigator.audioSession.type = 'playback';
    }
    if (!this.ctx) {
      const x = (this.ctx = new Audio());
      const out = x.createGain();
      const hall = x.createConvolver();
      const hallVolume = x.createGain();
      const filter = (this.filter = x.createBiquadFilter());
      const strings = (this.stringBus = x.createBiquadFilter());
      this.bus = x.createGain();
      out.gain.value = 0.6;
      hall.buffer = this.makeHall();
      hallVolume.gain.value = 0.55;
      filter.type = 'lowpass';
      filter.frequency.value = this.tune.brightness;
      strings.type = 'lowpass';
      strings.frequency.value = 1100;
      strings.connect(this.bus);
      this.makeVoice();
      this.bus.connect(filter);
      filter.connect(out);
      filter.connect(hall);
      hall.connect(hallVolume);
      hallVolume.connect(out);
      out.connect(x.destination);
    }
    this.ctx.resume();
    return true;
  },

  /** A mouth shaped for "ooh" lets two bands of sound through more than the rest. */
  makeVoice() {
    const x = this.ctx;
    const throat = (this.voiceBus = x.createBiquadFilter());
    throat.type = 'lowpass';
    throat.frequency.value = 1300;
    let last = throat;
    for (const [frequency, gain] of [
      [480, 5],
      [900, 4],
    ]) {
      const band = x.createBiquadFilter();
      band.type = 'peaking';
      band.frequency.value = frequency;
      band.Q.value = 1.5;
      band.gain.value = gain;
      last.connect(band);
      last = band;
    }
    last.connect(this.bus);
    this.vibrato = x.createOscillator();
    this.vibrato.frequency.value = 5.1;
    this.vibrato.start();
  },

  /** One sung note. It slides up or down from the note before, and starts to wobble as it is held. */
  sing(hz, fromHz, at, volume, length) {
    const x = this.ctx;
    const g = x.createGain();
    const wobble = x.createGain();
    const end = at + length + 0.35;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(volume, at + 0.18);
    g.gain.setValueAtTime(volume, at + length);
    g.gain.linearRampToValueAtTime(0, end);
    wobble.gain.setValueAtTime(0, at + 0.25);
    wobble.gain.linearRampToValueAtTime(16, at + 0.9);
    this.vibrato.connect(wobble);
    g.connect(this.voiceBus);
    for (const [type, level] of [
      ['triangle', 1],
      ['sawtooth', 0.22],
    ]) {
      const o = x.createOscillator();
      const part = x.createGain();
      o.type = type;
      o.frequency.setValueAtTime(fromHz, at);
      o.frequency.exponentialRampToValueAtTime(hz, at + 0.11);
      part.gain.value = level;
      wobble.connect(o.detune);
      o.connect(part);
      part.connect(g);
      o.start(at);
      o.stop(end + 0.05);
      if (type === 'triangle') {
        o.onended = () => this.vibrato.disconnect(wobble); // let go of the finished note
      }
    }
  },

  /** The echo of a hall is noise that fades away, a little different in each ear. */
  makeHall() {
    const rate = this.ctx.sampleRate;
    const length = Math.round(rate * HALL_SECONDS);
    const buffer = this.ctx.createBuffer(2, length, rate);
    for (let ear = 0; ear < 2; ear++) {
      const samples = buffer.getChannelData(ear);
      for (let i = 0; i < length; i++) {
        samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
      }
    }
    return buffer;
  },

  /** One soft piano note: pure tones that fade away, the high ones first. */
  piano(hz, at, volume, length, tones = FULL_PIANO) {
    const x = this.ctx;
    for (const [multiple, level] of tones) {
      const o = x.createOscillator();
      const g = x.createGain();
      const end = at + length / Math.sqrt(multiple);
      o.frequency.value = hz * multiple;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(volume * level, at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(g);
      g.connect(this.bus);
      o.start(at);
      o.stop(end + 0.05);
    }
  },

  /** One bowed note. Two voices slightly out of tune sound like several players. */
  strings(hz, at, volume, fadeIn, length) {
    const x = this.ctx;
    const g = x.createGain();
    const end = at + length + 1.2;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(volume, at + fadeIn);
    g.gain.setValueAtTime(volume, at + length);
    g.gain.linearRampToValueAtTime(0, end);
    g.connect(this.stringBus);
    for (const cents of [-6, 6]) {
      const o = x.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = hz;
      o.detune.value = cents;
      o.connect(g);
      o.start(at);
      o.stop(end + 0.05);
    }
  },

  /**
   * Picks the next melody note. It stays close to the last one and moves towards
   * the target height, and the letter chooses between the two best notes.
   */
  nextMelodyNote(chord, target) {
    const letter = letterIndex(flowers[this.melodyCount % flowers.length].letter);
    const [lowest, highest] = this.tune.range;
    const choices = [];
    for (let key = lowest; key <= highest; key++) {
      const distance = Math.abs(key - this.melodyNote);
      if (distance > 0 && distance <= BIGGEST_STEP && chord.notes.some((note) => (key - note) % 12 === 0)) {
        choices.push(key);
      }
    }
    choices.sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
    this.melodyNote = choices[(letter + this.melodyCount) % Math.min(2, choices.length)];
    this.melodyCount++;
    return this.melodyNote;
  },

  /** Changes to the day or night tune when the sky has changed. Called between bars. */
  chooseTune(at) {
    if (isExporting) return; // a picture or film is borrowing the sky
    const tune = nightGoal > 0.5 ? NIGHT_TUNE : DAY_TUNE;
    if (tune === this.tune) return;
    this.tune = tune;
    this.step = 0;
    this.filter.frequency.setTargetAtTime(tune.brightness, at, 0.5);
  },

  /** Plays the bass and strings that hold for a whole bar. */
  startBar(chord, at, volume) {
    const { stepTime, stringVolume } = this.tune;
    const length = stepTime * STEPS_PER_BAR;
    this.piano(this.hz(chord.bass), at, 0.13 * volume, 4);
    this.strings(this.hz(chord.bass), at, stringVolume * 1.3 * volume, 0.9, length);
    chord.notes.slice(1, 4).forEach((key) => {
      this.strings(this.hz(key), at, stringVolume * volume, 0.9, length);
    });
  },

  /** Plans the next notes a moment ahead, so the rhythm stays steady. */
  loop() {
    while (this.next < this.ctx.currentTime + 0.6) {
      const at = this.next;
      if (this.step % STEPS_PER_BAR === 0) {
        this.chooseTune(at);
      }
      const { chords, shape, loudness, rhythms, voice, cello, patterns, stepTime, pianoVolume } = this.tune;
      const stepInBar = this.step % STEPS_PER_BAR;
      const bar = Math.floor(this.step / STEPS_PER_BAR) % chords.length;
      const chord = chords[bar];
      const volume = loudness[bar];
      const pianoNote = patterns[bar % patterns.length][stepInBar];
      this.step++;
      if (stepInBar === 0) {
        this.startBar(chord, at, volume);
        if (bar === 0) {
          this.melodyNote = shape[0];
          this.melodyCount = 0;
        }
      }
      if (pianoNote !== null) {
        this.piano(this.hz(chord.notes[pianoNote]), at, pianoVolume * volume, 1.8, SOFT_PIANO);
      }
      if (flowers.length && rhythms[bar].includes(stepInBar)) {
        const lastKey = this.melodyNote;
        const key = this.nextMelodyNote(chord, shape[bar]);
        const nextStep = rhythms[bar].find((step) => step > stepInBar) ?? STEPS_PER_BAR;
        const length = (nextStep - stepInBar) * stepTime;
        const isSung = voice.includes(bar);
        // The piano steps back when the voice takes over the melody.
        this.piano(this.hz(key), at, (isSung ? 0.12 : 0.22) * volume, isSung ? 2 : 3.5, isSung ? SOFT_PIANO : FULL_PIANO);
        if (isSung) {
          this.sing(this.hz(key), this.hz(lastKey), at, 0.12 * volume, length);
        }
        if (cello.includes(bar)) {
          this.strings(this.hz(key - 12), at, 0.045 * volume, 0.25, length);
        }
      }
      this.next += stepTime;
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

  /** The note played when a flower is tapped. These five notes blend with every chord. */
  pluck(n) {
    if (this.on) {
      this.piano(this.hz([69, 71, 74, 76, 81][n % 5]), this.ctx.currentTime, 0.16, 2.2);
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
