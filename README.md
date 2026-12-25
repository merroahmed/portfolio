# Mariam Adel, portfolio

Vite, plain JavaScript, GSAP, Lenis, Three.js and hand-written WebGL shaders.

```
npm install
npm run dev       # http://localhost:5210
npm run build     # writes dist/, one HTML file per page
npm run preview   # serves dist/ at http://localhost:5211
```

For GitHub Pages in a repository called `portfolio`, build with the environment variable `BASE_PATH=/portfolio/`.

## Where things are

| To change | Edit |
| --- | --- |
| Projects, case studies, Launched or Building | `src/data/projects.js` |
| Creative work gallery | `src/data/gallery.js` |
| What Zeebo says | `src/data/lines.json`, then `npm run voice -- <line id>` |
| Terminal text | `SCRIPT` in `src/intro.js` |
| Colours, type, layout | `src/style.css` |
| Zeebo's shape and face | `src/metal/body.js` |
| Zeebo's movement | `src/companion.js` |
| Email, Instagram, Discord, CV | `CONTACT` in `src/ui.js` |

## Zeebo's voice

`npm run voice` sends the lines to Microsoft's Edge speech service and saves the audio in `public/voice`, with the time of every word in `src/data/timings.json`.
To use your own recording, replace the MP3 of the same name and adjust its word times in `timings.json`.
