# What is "safe enough"? Autonomous vehicles and the Icarus Dilemma

Final report of group CS2 for the course AI and Society (Master's in Artificial Intelligence, FCUP, 2026/2027), published as a blog post.

Authors: Eduarda Neves, Francisco Carqueija, Pedro Pereira, Simão Gomes, Soraia Costa.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The article |
| `css/style.css` | Look and feel |
| `js/charts.js` | Draws the survey charts and quotes from `data/survey.js` (no libraries) |
| `js/toc.js` | Highlights the current section in the side menu shown on large screens |
| `js/characters.js` | Flips the four character cards (Rita, Sr. Manuel, Agente Sousa, Carla) when tapped |
| `js/brake-game.js` | The "Can you brake in time?" game, adapted from the [full-page version](https://simao-g.github.io/can-you-brake/) |
| `js/side-road.js` | On very large screens, draws a winding road beside the article and moves a small car down it as the reader scrolls (decorative) |
| `data/survey.js` | Anonymised answers of the 16 students, coded in English; free text in the original Portuguese |
| `assets/materials/` | Final presentation (classroom photo removed), classroom slides, character sheets |
| `assets/images/` | Images used in the article |
| `assets/fonts/` | Newsreader (text and headings) and IBM Plex Sans (labels, captions, menu), served with the site; both under the SIL Open Font License (`OFL-*.txt`) |

The site is plain HTML, CSS and JavaScript with no build step. It is published with GitHub Pages from the `main` branch, root folder.

## Survey data notes

- Before and after answers are paired by an anonymous session code.
- "Who is responsible" allowed several answers, so its bars can add up to more than 100%.
- The quotes shown in the article are our English translations; answers that repeat another one are left out.

## Editing

After changing `css/style.css`, `js/charts.js`, `js/toc.js`, `js/characters.js`, `js/brake-game.js`, `js/side-road.js` or `data/survey.js`, raise the `?v=` number on their links at the top and bottom of `index.html`, so browsers load the new version instead of a cached one.

