const SUPPORTED = ["fr", "ar", "en"];
const FALLBACK = "fr";

function normalizeLang(value) {
  if (!value) return FALLBACK;
  const primary = String(value).split(",")[0].trim().slice(0, 2).toLowerCase();
  return SUPPORTED.includes(primary) ? primary : FALLBACK;
}

function resolveLang(req) {
  return normalizeLang(req.query?.lang || req.get?.("accept-language") || FALLBACK);
}

function pickLocalized(value, lang = FALLBACK) {
  if (value == null) return "";
  if (typeof value === "string") return value;
  return value[lang] || value[FALLBACK] || Object.values(value).find(Boolean) || "";
}

function localizeDoc(doc, lang, fields) {
  if (!doc) return doc;
  const source = typeof doc.toObject === "function" ? doc.toObject() : doc;
  const output = { ...source };
  for (const field of fields) {
    if (output[field] !== undefined) output[field] = pickLocalized(output[field], lang);
  }
  return output;
}

module.exports = { SUPPORTED, FALLBACK, normalizeLang, resolveLang, pickLocalized, localizeDoc };
