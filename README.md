# vsinha.fyi

Personal site. Plain HTML and CSS, plus one TypeScript module for the cube, built with Vite.

- `index.html`: all the content
- `src/style.css`: all the styling
- `src/cube.ts`: the working 3x3, and which section is on which side
- `src/panels.ts`: opens a section from the cube
- `src/timer.ts`: the timer on the Cubing side

The cube is the navigation. The sections in `index.html` are hidden while it runs and copied into
full-screen panels; if the script can't load, they show as a plain scrolling page.

`npm run dev` to work on it, `npm run build` to build. Pushing to `main` deploys to GitHub Pages.
