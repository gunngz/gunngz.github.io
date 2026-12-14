import catalog from "../content/catalog.json";
import diagrams from "../content/interactive/diagrams.json";
import { parseGuide } from "./parseGuide.js";

const guideFiles = import.meta.glob("../content/guides/**/*.txt", { query: "?raw", import: "default" });
const templateFiles = import.meta.glob("../content/interactive/templates/*.json", { import: "default", eager: true });
const templates = {};
for (const group of Object.values(templateFiles)) {
  for (const [id, template] of Object.entries(group.templates)) {
    templates[id] = { ...group.defaults, ...template };
  }
}

function groupPages(cards, order) {
  const pages = new Map();
  for (const card of cards) {
    if (!pages.has(card.category)) pages.set(card.category, { category: card.category, cards: [] });
    pages.get(card.category).cards.push(card);
  }
  const extra = [...pages.keys()].filter((category) => !order.includes(category)).sort((a, b) => a.localeCompare(b));
  return [...order, ...extra].filter((category) => pages.has(category)).map((category) => pages.get(category));
}

export async function loadGuide(pathname) {
  const route = pathname.split("/")[1];
  const subjectId = Object.hasOwn(catalog.subjects, route) ? route : catalog.defaultSubject;
  const subject = catalog.subjects[subjectId];
  const files = Object.entries(guideFiles)
    .filter(([path]) => path.startsWith(`../content/guides/${subjectId}/`))
    .sort(([left], [right]) => left.localeCompare(right));
  const lessons = await Promise.all(files.map(async ([path, load]) =>
    parseGuide(path, await load(), { templates, diagrams })
  ));
  const cards = lessons.flat();
  const makeMode = (id, unitId, categories) => ({
    id,
    label: catalog.modeLabels[id],
    pages: groupPages(cards.filter((card) => card.unit === unitId && card.kind === id), categories),
  });
  const sharedModes = Object.entries(subject.sharedModes ?? {}).map(([id, { unit, categories }]) => ({
    ...makeMode(id, unit, categories),
    ignoreDayFilter: true,
  }));
  const units = subject.units.map((unit) => ({
    ...unit,
    modes: [
      ...Object.entries(unit.modes).map(([id, categories]) => makeMode(id, unit.id, categories)),
      ...sharedModes,
    ],
  }));

  return {
    ...subject,
    units,
    search(query) {
      const words = query.toLowerCase().trim().split(/\s+/);
      return cards.filter((card) => words.every((word) => card.searchText.includes(word)));
    },
  };
}
