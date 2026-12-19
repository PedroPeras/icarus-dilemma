# What is "safe enough"? Autonomous vehicles and the Icarus Dilemma

Final report of group CS2 for the course AI and Society (Master's in Artificial Intelligence, FCUP, 2026/2027), published as a blog post.

Authors: Eduarda Neves, Francisco Carqueija, Pedro Pereira, Simão Gomes, Soraia Costa.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The article |
| `css/style.css` | Look and feel |
| `js/charts.js` | Draws the survey charts and quotes from `data/survey.js` (no libraries) |
| `data/survey.js` | Anonymised answers of the 16 students, coded in English; free text in the original Portuguese |
| `assets/materials/` | Final presentation (classroom photo removed), classroom slides, character sheets |
| `assets/images/` | Images used in the article |

The site is plain HTML, CSS and JavaScript with no build step. It is published with GitHub Pages from the `main` branch, root folder.

## Survey data notes

- Before and after answers are paired by an anonymous session code.
- One student has no after form. One sent the before form after the after form, with identical answers, so it is marked `pre_valid: false`. The before/after charts therefore use 14 students.
- "Who is responsible" allowed several answers, so its bars can add up to more than 100%.
- The quotes shown in the article are our English translations; answers that repeat another one are left out.

## Editing

After changing `css/style.css`, `js/charts.js` or `data/survey.js`, raise the `?v=` number on their links at the top and bottom of `index.html`, so browsers load the new version instead of a cached one.

Review mode: open `index.html?review` to outline the blocks a teammate still has to check.
