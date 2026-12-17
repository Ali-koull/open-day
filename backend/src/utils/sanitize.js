const sanitizeHtmlLibrary = require("sanitize-html");

const allowedTags = [
  "p",
  "h2",
  "h3",
  "ul",
  "ol",
  "li",
  "a",
  "strong",
  "em",
  "img",
  "br",
  "blockquote",
];

const options = {
  allowedTags,
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"] },
  transformTags: {
    a: sanitizeHtmlLibrary.simpleTransform("a", { rel: "noopener noreferrer" }),
  },
};

function sanitizeHtml(value) {
  return sanitizeHtmlLibrary(String(value || ""), options);
}

function sanitizeLocalized(value) {
  if (!value || typeof value !== "object") return value;
  const output = {};
  for (const [lang, text] of Object.entries(value)) {
    output[lang] = sanitizeHtml(text);
  }
  return output;
}

module.exports = { sanitizeHtml, sanitizeLocalized, options };
