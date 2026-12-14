import { templateSearchText } from "./template-format.js";

function readFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { metadata: {}, body: source };

  const metadata = {};
  for (const line of match[1].split(/\r?\n/)) {
    const separator = line.indexOf(":");
    if (separator >= 0) metadata[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
  }
  return { metadata, body: match[2] };
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function splitAt(text, separator, fallback) {
  const index = text.indexOf(separator);
  return index < 0 ? fallback : [text.slice(0, index).trim(), text.slice(index + separator.length).trim()];
}

export function parseGuide(path, source, widgets) {
  const { metadata, body } = readFrontmatter(source);
  const { unit = "u1p1", kind = "vocabulary", category = "Study Basics" } = metadata;
  const file = path.split("/").pop().replace(/\.txt$/, "");

  return body.split(/^###\s+/m).slice(1).map((chunk, index) => {
    const [heading, content] = splitAt(chunk, "\n", [chunk.trim(), ""]);
    const priority = heading.match(/\s+\{priority(?:=(provisional|high))?\}$/);
    const headingWithoutPriority = priority ? heading.slice(0, priority.index) : heading;
    const dayTag = headingWithoutPriority.match(/\s+\{days=([0-9,]+)\}$/);
    const title = (dayTag ? headingWithoutPriority.slice(0, dayTag.index) : headingWithoutPriority).trim();
    const [fullQuestion, answer] = splitAt(content, "<!-- answer -->", ["", content]);
    const [questionBody, choices] = splitAt(fullQuestion, "<!-- choices -->", [fullQuestion, ""]);
    const figureBlock = /<!-- figure -->([\s\S]*?)<!-- \/figure -->/;
    const widgetId = answer.match(/^\{\{([\w-]+)\}\}$/)?.[1];
    const template = widgetId && widgets.templates[widgetId];
    const diagram = widgetId && widgets.diagrams[widgetId];

    return {
      id: [unit, kind, slug(category), file, index, slug(title)].join(":"),
      unit,
      kind,
      category,
      title,
      days: dayTag ? dayTag[1].split(",") : [],
      priority: Boolean(priority),
      priorityHigh: priority?.[1] === "high",
      priorityProvisional: priority?.[1] === "provisional",
      question: questionBody.replace(figureBlock, "").trim(),
      figure: questionBody.match(figureBlock)?.[1].trim() || "",
      choices,
      answer,
      template,
      diagram,
      hasDiagram: Boolean(diagram) || /\]\(\.\/diagrams\/|src="\.\/diagrams\//.test(answer),
      searchText: [title, fullQuestion, template ? templateSearchText(template) : answer]
        .join(" ").replace(/==/g, "").replace(/[*_#|]/g, "").toLowerCase(),
    };
  }).filter((card) => card.title && card.answer);
}
