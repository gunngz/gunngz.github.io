import DOMPurify from "dompurify";
import { Marked, Renderer } from "marked";

const icons = { "×": "avoid", "✓": "check", "!": "note" };

function renderFormula(raw) {
  const display = raw.startsWith("\\[") || raw.startsWith("$$");
  const text = raw.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<span class="math${display ? " math--display" : ""}">${text}</span>`;
}

const markdown = new Marked({
  gfm: true,
  breaks: true,
  extensions: [{
    name: "formula",
    level: "inline",
    start: (source) => source.search(/\\[([]|\$/),
    tokenizer(source) {
      const match = /^(?:\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$|\$(?![\s$])[^$\n]*?[^\s$]\$(?!\d))/.exec(source);
      if (match) return { type: "formula", raw: match[0] };
    },
    renderer: ({ raw }) => renderFormula(raw),
  }, {
    // A standalone multi-line equation may contain Markdown block syntax, such as a line of "=".
    name: "displayFormula",
    level: "block",
    tokenizer(source) {
      const match = /^(\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$)/.exec(source);
      if (match?.[0].includes("\n") && /^(?:[ \t]*\n[ \t]*\n|\s*$)/.test(source.slice(match[0].length))) {
        return { type: "displayFormula", raw: match[0] };
      }
    },
    renderer: ({ raw }) => `<p>${renderFormula(raw)}</p>\n`,
  }, {
    name: "keyPhrase",
    level: "inline",
    start: (source) => source.indexOf("=="),
    tokenizer(source) {
      const match = /^==([\s\S]+?)==/.exec(source);
      if (match) return { type: "keyPhrase", raw: match[0], tokens: this.lexer.inlineTokens(match[1]) };
    },
    renderer({ tokens }) {
      return `<mark class="key">${this.parser.parseInline(tokens)}</mark>`;
    },
  }],
});

function searchRenderer(query) {
  const terms = [...new Set(query.toLowerCase().trim().split(/\s+/))];
  const escaped = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`(${escaped.join("|")})`, "gi");
  const renderer = new Renderer();
  renderer.text = function (token) {
    if (token.tokens || token.escaped) return Renderer.prototype.text.call(this, token);
    return token.text.split(pattern).map((part, index) => {
      const text = Renderer.prototype.text.call(this, { ...token, text: part });
      return index % 2 ? `<mark class="search-hit">${text}</mark>` : text;
    }).join("");
  };
  return renderer;
}

export function renderMarkdown(source, inline = false, query = "") {
  const content = source.replace(/^(\s*[-*]\s*)([×✓!])/gm, (_, bullet, marker) =>
    `${bullet}<span class="content-icon content-icon--${icons[marker]}" aria-hidden="true">${marker}</span> `);
  const options = query.trim() ? { renderer: searchRenderer(query) } : {};
  const html = inline ? markdown.parseInline(content, options) : markdown.parse(content, options);
  return DOMPurify.sanitize(html.replaceAll(' src="./diagrams/', ` src="${import.meta.env.BASE_URL}diagrams/`));
}
