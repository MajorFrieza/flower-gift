# Flower Gift

Turn a name into a flower garden and send it as a gift. Every letter grows into its own flower beside the water.

**Live:** https://majorfrieza.github.io/flower-gift/

![Flower Gift](preview.jpg)

## What it does

- 12 flowers and 6 colours, picked from the letters, chosen by hand or shuffled from the ones you tick
- 4 styles that can be mixed: classic, glow, beads, and combo (all three in one flower)
- 6 backgrounds: lake, rainforest, beach, kampung, city and mountain
- Themes for Raya, Lunar New Year, birthdays and convocation
- Tap a flower to scatter petals, swipe to make wind, pull the sun down to see the name in stars
- Shared gardens arrive as a seed packet to tap open
- Soft music made from the letters of the name
- English and Bahasa Melayu
- Share by link or QR code, or save an HD picture, HD video or small GIF

## How it works

Plain HTML, CSS and JavaScript drawn on a canvas, with no framework and no build step. There is no server and no database. The name, message and choices are packed into the part of the link after `#`.

```
index.html          the page
css/styles.css      all styles
js/
  core/             helpers, shared state, translations
  scene/            what is in the garden and how it is drawn
    flowers.js        12 flowers, 6 colours, 4 styles
    backgrounds.js    6 backgrounds
    occasions.js      decorations for special days
    garden.js         decides what grows where
    draw-flower.js    draws one flower
    draw-garden.js    draws the full picture and runs the animation
  ui/               buttons, touch, pickers, links, music, sharing, film
  main.js           starts the page
```

The scripts are loaded in order at the bottom of `index.html`, and each one starts with a short note about what it does.

## Run it

Open `index.html` in a browser. It needs the internet for the fonts, the QR code, the video and the GIF.

## Credits

Inspired by [flowers-for-someone](https://github.com/FIQTOR/flowers-for-someone) by FIQTOR. The code and drawings here are written from scratch.
QR codes by [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), GIFs by [gifenc](https://github.com/mattdesl/gifenc), videos by [mp4-muxer](https://github.com/Vanilagy/mp4-muxer).
