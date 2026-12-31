# Flower Gift

Turn a name into a flower garden and send it as a gift. Every letter grows its own flower beside the water, and the garden arrives as a seed packet to tap open.

**[Open the live site](https://majorfrieza.github.io/flower-gift/)**. It's free and no sign-up is needed. You can also [open a sample gift](https://majorfrieza.github.io/flower-gift/#hTWF3YXIKbgpGb3IgeW91LCB3aXRoIGxvdmUu), with sound on.

![A tour of the site: typing the name Mawar and the message "For you, with love", the flowers growing at sunset, switching to night so the name appears in stars, opening the Share window, and tapping the seed packet to see the garden grow the way the other person will](docs/demo.webp)

The site is plain HTML, CSS and JavaScript, with the flowers drawn on a canvas and the music made live in the browser. There is no framework, no build step and no server: a whole garden fits inside its link.

**Contents:** [Screenshots](#screenshots) · [Features](#features) · [Technology stack](#technology-stack) · [Run it locally](#run-it-locally) · [Project layout](#project-layout) · [Technical decisions](#technical-decisions) · [Limits](#current-limits) · [Credits](#credits)

## Screenshots

Taken from the live site. Select an image to see it at full size.

**On a phone.** Making a garden, choosing flowers, the seed packet, and the opened gift.

![Four phone screenshots: the garden for the name Bunga, the flower picker, a seed packet labelled Seeds for Mawar, and the opened night garden with the name in stars](docs/screenshots/phones.webp)

| ![Five flowers for the name Bunga growing by a lake at sunset](docs/screenshots/sunset.webp) | ![Night garden with the name Aisyah drawn as a constellation](docs/screenshots/night.webp) |
| :-- | :-- |
| **Sunset.** One flower for each letter, with reflections in the water. | **Night.** The name turns into a constellation. |
| ![Village background with palm trees, a wooden house and hanging ketupat for Raya](docs/screenshots/raya.webp) | ![Beach background with balloons and bunting for a birthday](docs/screenshots/birthday.webp) |
| **Raya.** Ketupat and a crescent moon over a kampung. | **Birthday.** Balloons and bunting by the beach. |
| ![Flower picker with styles, letters, twelve flowers and six colours](docs/screenshots/flowers.webp) | ![Theme picker with six backgrounds and the occasions, over a rainforest](docs/screenshots/theme.webp) |
| **Flowers.** Choose a flower, colour and style for each letter. | **Theme.** Mix any background with any occasion. |

**Share.** Send a link or QR code, or save a picture, video or GIF.

![Share window with a picture of the garden, a QR code, and buttons to copy the link and save files](docs/screenshots/share.webp)

## Features

### Make a garden

- 12 flowers and 6 colours, picked from the letters, chosen by hand, or shuffled from the ones you tick.
- 4 flower styles that can be mixed: classic, glow, beads, and combo (all three in one flower).
- 6 backgrounds: lake, rainforest, beach, kampung, city and mountain.
- Occasions for Raya, Lunar New Year, birthdays and convocation, each with a suggested message, plus falling petals.
- Tap a flower to scatter its petals, swipe to make wind, and pull the sun down for night.
- Three original songs that follow the letters of the name: Petal Waltz (slow and bittersweet), Sprout Parade (a bouncy adventure) and Dandelion Sky (soaring and full of wonder). Each has a tune for day and another for night.

### Send it as a gift

- Share by link or QR code, or save an HD picture, an HD video or a small GIF.
- The gift opens from a seed packet. The controls stay out of the way while the flowers grow, and the music starts on the first tap.
- Preview exactly what the other person will see before sending.

### Across the site

- English and Bahasa Melayu. It follows the browser's language until someone picks one, and remembers the choice.
- Works on phones and computers.
- Respects the device's reduced motion setting.

## Technology stack

| Area | Tools |
| --- | --- |
| App | HTML, CSS and JavaScript, with no framework or build step |
| Drawing | Canvas 2D |
| Music | Web Audio API |
| Video and GIF | WebCodecs with mp4-muxer, and gifenc |
| QR codes | qrcode-generator |
| Fonts | Yeseva One and Karla |
| Hosting | GitHub Pages |

## Run it locally

Download or clone the project, then open `index.html` in a browser. There is nothing to install or build.

It needs the internet for the fonts, QR codes, videos and GIFs. The libraries for those load only when they are used.

## Project layout

```
index.html          the page
css/styles.css      all styles
js/
  core/             helpers, shared state, translations
    pack-text.js      squeezes names and messages into short links
  scene/            what is in the garden and how it is drawn
    flowers.js        12 flowers, 6 colours, 4 styles
    backgrounds.js    6 backgrounds
    occasions.js      decorations for special days
    garden.js         decides what grows where
    draw-flower.js    draws one flower
    draw-garden.js    draws the full picture and runs the animation
  ui/               buttons, touch, pickers, sharing
    garden-link.js    turns a garden into a link and back
    seed-packet.js    the gift that opens with a tap
    music.js          the day and night tunes
    film.js           makes the video and GIF
  main.js           starts the page
docs/               pictures for this page
```

The scripts load in order at the bottom of `index.html`, and each one starts with a short note about what it does.

## Technical decisions

- **The link is the database.** The name, message and choices are packed into the part of the link after `#`, which browsers never send to the server. Gardens stay private to whoever has the link, and there is nothing to store or maintain. The trade-off is that a long message makes a longer link.
- **Shorter links without breaking old ones.** Common letters and words, in English and Malay, take fewer bits than rare ones, and suggested messages are left out. A simple garden went from 115 characters to 51, and one with a theme, a message and 12 hand-picked flowers from 164 to 103. Each format starts with its own letter, so every link already shared still opens.
- **Music without audio files.** Piano, marimba, strings, a cello and a wordless voice are all made from simple waves with the Web Audio API. Each letter helps choose the next note from the chord that is playing, within a small step of the last one, so every name gets its own melody and still sounds in tune.
- **Sound that starts at the right moment.** Browsers block sound until someone touches the page. Opening the seed packet is that touch, so the music begins as the flowers start to grow.
- **The same input gives the same garden.** Positions and shapes come from repeatable random numbers, so the person opening a gift sees the garden that was made for them.
- **Plain scripts instead of modules.** The page works when `index.html` is opened straight from a folder, which browsers don't allow with JavaScript modules.

## Current limits

- Names can be up to 14 characters, and messages up to 90.
- Making a video needs a browser that supports WebCodecs, such as a recent Chrome, Edge or Safari. The GIF is there for the others.
- There are no automated tests yet.

## Credits

Inspired by [flowers-for-someone](https://github.com/FIQTOR/flowers-for-someone) by FIQTOR. The code and drawings here are written from scratch.

QR codes by [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), GIFs by [gifenc](https://github.com/mattdesl/gifenc), videos by [mp4-muxer](https://github.com/Vanilagy/mp4-muxer).
