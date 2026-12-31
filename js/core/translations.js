/*
 * The page works in two languages. English text is the key, and MALAY holds the
 * Bahasa Melayu for it. To add new text, write it in English and add a line here.
 */

const MALAY = {
  'Tap a flower, swipe for wind, pull the sun down.': 'Sentuh bunga, leret untuk angin, tarik matahari.',
  'Tap a flower, swipe for wind.': 'Sentuh bunga, leret untuk angin.',
  'A name or word': 'Nama atau perkataan',
  'A line underneath': 'Ayat di bawahnya',
  Shuffle: 'Rombak',
  Reset: 'Set semula',
  Done: 'Siap',
  'Surprise me': 'Beri kejutan',
  Night: 'Malam',
  Sunset: 'Senja',
  Regrow: 'Ulang',
  Flowers: 'Bunga',
  Theme: 'Tema',
  Share: 'Kongsi',
  'Make your own': 'Buat sendiri',
  'Share this garden': 'Kongsi taman ini',
  Close: 'Tutup',
  'Put the QR code on the picture': 'Letak kod QR pada gambar',
  'Copy link': 'Salin pautan',
  'Save HD picture': 'Simpan gambar HD',
  'Make an HD video': 'Buat video HD',
  'Make a small GIF': 'Buat GIF kecil',
  'Save HD video': 'Simpan video HD',
  'Save GIF': 'Simpan GIF',
  'See what they will see': 'Lihat apa mereka akan lihat',
  'Like it?': 'Suka tak?',
  'Buy me a coffee ☕': 'Belanja saya kopi ☕',
  'Someone grew this for you': 'Seseorang menanam ini untuk kamu',
  'Seeds for': 'Benih untuk',
  'Tap to open': 'Sentuh untuk buka',
  'Tick what you want in the mix, then shuffle.': 'Pilih apa yang kamu mahu, kemudian rombak.',
  'Changing the letter {x}.': 'Menukar huruf {x}.',
  All: 'Semua',
  'Saved.': 'Disimpan.',
  'The QR code could not load. The link still works.':
    'Kod QR tidak dapat dimuatkan. Pautan masih berfungsi.',
  'Link copied.': 'Pautan disalin.',
  'This browser cannot make videos. Try the latest Chrome, Edge or Safari, or make a GIF.':
    'Pelayar ini tidak boleh membuat video. Cuba Chrome, Edge atau Safari terkini, atau buat GIF.',
  'Growing it now. Keep this page open.': 'Sedang tumbuh. Jangan tutup halaman ini.',
  'Ready, {x} MB.': 'Siap, {x} MB.',
  'That could not be made. Check your connection and try again.':
    'Tidak dapat dibuat. Semak sambungan internet dan cuba lagi.',
  'Every letter grows its own flower.': 'Setiap huruf menumbuhkan bunganya sendiri.',
  'Gong Xi Fa Cai, happy new year.': 'Gong Xi Fa Cai, selamat tahun baharu.',
  'Happy birthday! This garden is yours.': 'Selamat hari lahir! Taman ini untuk kamu.',
  'Tahniah, graduate! You did it.': 'Tahniah, graduan! Kamu berjaya.',
  Classic: 'Klasik',
  Glow: 'Cahaya',
  Beads: 'Manik',
  Combo: 'Gabungan',
  Hibiscus: 'Bunga raya',
  Frangipani: 'Kemboja',
  Daisy: 'Daisi',
  Tulip: 'Tulip',
  Orchid: 'Orkid',
  Lotus: 'Teratai',
  Allium: 'Alium',
  Bluebell: 'Loceng biru',
  Rose: 'Ros',
  Sunflower: 'Bunga matahari',
  Rafflesia: 'Rafflesia',
  Bougainvillea: 'Bunga kertas',
  Cream: 'Krim',
  Magenta: 'Magenta',
  Marigold: 'Jingga',
  Blue: 'Biru',
  Pink: 'Merah jambu',
  Teal: 'Hijau kebiruan',
  'Lake sunset': 'Tasik senja',
  Rainforest: 'Hutan hujan',
  Beach: 'Pantai',
  City: 'Bandar',
  Mountain: 'Gunung',
  None: 'Tiada',
  Lanterns: 'Tanglung',
  Birthday: 'Hari lahir',
  Convocation: 'Konvokesyen',
  'Falling petals': 'Kelopak gugur',
  Music: 'Muzik',
  // The language button is labelled in the other language on purpose.
  'Tukar ke Bahasa Melayu': 'Change to English',
};

let language = 'en'; // or 'ms'
/** Returns the text in the current language. {x} in the text is replaced by `value`. */
const translate = (english, value) =>
  ((language === 'ms' && MALAY[english]) || english).replace('{x}', value);

/** Shows text on an element (or element id) and remembers it, so it can be translated later. */
function setText(target, english, value = '') {
  target = typeof target === 'string' ? $(target) : target;
  target.dataset.en = english;
  target.dataset.x = value;
  target.textContent = translate(english, value);
}

/** Changes every text on the page. A suggested message is translated, but the person's own is kept. */
function setLanguage(newLanguage) {
  const noteIsSuggested = suggestedNotes().includes($('msg').value.trim());
  language = newLanguage;
  document.documentElement.lang = newLanguage;
  document
    .querySelectorAll('[data-en]')
    .forEach((element) => (element.textContent = translate(element.dataset.en, element.dataset.x)));
  $('lang').textContent = newLanguage === 'ms' ? 'EN' : 'BM';
  $('lang').ariaLabel = translate('Tukar ke Bahasa Melayu');
  $('tune').ariaLabel = $('tune').title = translate('Music');
  if (noteIsSuggested) {
    $('msg').value = gardenNote = suggestedNote();
    $('note').textContent = gardenNote;
    if (flowers.length) {
      replantInPlace();
    }
  }
  if (flowers.length) {
    if (!$('tray').hidden) {
      renderFlowerPicker();
    }
    if (!$('look').hidden) {
      renderThemePicker();
    }
  }
}

$('lang').onclick = () => {
  setLanguage(language === 'ms' ? 'en' : 'ms');
  try {
    localStorage.setItem('garden-lang', language);
  } catch {
    // Storage can be blocked. The page still works, it just forgets the language.
  }
};
