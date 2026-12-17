const UNITS = { ms: 1, s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000, w: 7 * 24 * 60 * 60 * 1000 };

function parseDuration(value, fallbackMs = 15 * 60 * 1000) {
  const match = /^(\d+)\s*(ms|s|m|h|d|w)$/i.exec(String(value || "").trim());
  if (!match) return fallbackMs;
  return Number(match[1]) * UNITS[match[2].toLowerCase()];
}

module.exports = { parseDuration };
