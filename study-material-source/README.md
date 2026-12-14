# Study Guide Creator

A React/Vite site for AP Statistics, AP Chemistry, Calculus BC, U.S. History, and USACO. Vite loads the study materials from `content/`. React handles navigation, search, answer masking, and rendering.

```text
content/
  catalog.json                  Subjects, units, tabs, and category order
  guides/<subject>/<unit>/      Lesson cards in plain-text files
  media/diagrams/               Images used by lesson cards
  interactive/
    templates/                  Sentence frames, example choices, and slot values
    diagrams.json               Interactive diagram options
    diagrams/                   SVGs displayed by interactive cards
src/                            Loading, parsing, and interface code
scripts/                        Diagram generators
```

## How a page is built

1. `main.jsx` asks `loadGuide(pathname)` for the selected subject. The production build groups each subject’s lesson files into one downloadable file.
2. `parseGuide.js` turns lesson headings and answer blocks into cards. `content.js` orders those cards using the catalog and makes them searchable across the subject.
3. `useGuideView.js` selects the active unit, tab, day, and category. The URL stores the selection and search query, so a shared link or a refresh opens the same view (for example, `/ap-statistics/?unit=u2p2&tab=calculations`).
4. `StudyCard.jsx` displays the card using the Markdown renderer, template picker, or interactive diagram.

## Edit a study guide

Create a `.txt` file under the relevant subject and unit in `content/guides/`. Match the unit ID and tab kind in `content/catalog.json`. Write one heading per card.

```text
---
unit: u1p1
kind: vocabulary
category: Study Basics
---

### A term or question
- One point per line.
- ✓ **Key idea:** A short explanation.
```

New files and categories appear automatically. Add a category to a mode's list in the catalog to set its position. A subject-wide tab can use `sharedModes` to point every unit to the same content. Edit the catalog to add units or tabs. Add `{days=1,3}` to a heading to list it under those lesson days. Add `{priority}`, `{priority=high}`, or `{priority=provisional}` after any day tag to mark a card for review.

Use `==important wording==` for highlights, `**[placeholders]**` for template slots, and `\( ... \)` or `\[ ... \]` for MathJax. Use Markdown tables for comparisons. Write student-facing material in English.

### Questions and diagrams

Put a matching question before `<!-- answer -->` to keep the question visible when the answer is masked. Use `<!-- figure -->` and `<!-- /figure -->` around an image and caption to place them beside the question, and put `<!-- choices -->` before the multiple-choice options. Keep the original stem, choices, required figures, and scoring points together when available. Identify any summary as review context.

Save a static illustration in `content/media/diagrams/` and reference it as `![Description](./diagrams/filename.svg)`. A comparison can use `<div class="diagram-comparison">` with those same paths in its image tags. The diagram generators write into the content directory.

### Interactive cards

A card body consisting of a token such as `{{z-sentence-template}}` reads the matching entry from `content/interactive/templates/` or `content/interactive/diagrams.json`. Template files contain a `templates` object keyed by token name and optional shared `defaults`. Keep the sentence frames fixed and put each choice's fill-ins in `values`. For a template that shares the Speed/Kinetic energy control, use `hasAxis: true` and put the fill-ins in `axes.speed` and `axes.energy`. Search indexes all template choices.

Interactive diagram entries specify their labels, choices, and SVG filenames. Place the SVGs in `content/interactive/diagrams/`. Keep scientific sketches labeled and use MathJax for display equations. In Chemistry calculations, put dimensional-analysis conversion factors, units, and the result on one display line.

## Run locally

```sh
npm install
npm run dev
```

Open `/ap-statistics/`, `/ap-chemistry/`, `/calculus-bc/`, `/us-history/`, or `/usaco/` on the local server. GitHub Pages uses a relative-path build with `GITHUB_PAGES=true npm run build` and serves the same build from each subject directory.
