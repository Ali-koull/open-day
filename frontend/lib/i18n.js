import fr from "@/messages/fr.json";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";

export const locales = ["fr", "ar", "en"];
export const defaultLocale = "fr";

export const localeMeta = {
  fr: { label: "Français", short: "FR", dir: "ltr", htmlLang: "fr" },
  ar: { label: "العربية", short: "AR", dir: "rtl", htmlLang: "ar" },
  en: { label: "English", short: "EN", dir: "ltr", htmlLang: "en" },
};

const dictionaries = { fr, ar, en };

export function isValidLocale(locale) {
  return locales.includes(locale);
}

export function getLocaleMeta(locale) {
  return localeMeta[locale] || localeMeta[defaultLocale];
}

export function getMessages(locale) {
  return dictionaries[locale] || dictionaries[defaultLocale];
}

export function t(messages, key, values) {
  const parts = key.split(".");
  let current = messages;
  for (const part of parts) {
    current = current?.[part];
    if (current === undefined) return key;
  }
  if (typeof current !== "string") return key;
  if (!values) return current;
  return current.replace(/\{(\w+)\}/g, (_, name) =>
    values[name] !== undefined ? String(values[name]) : `{${name}}`,
  );
}

export function localized(value, locale) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value;
  return value[locale] || value[defaultLocale] || value.en || "";
}

export function localeHref(locale, path = "") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean === "/" ? "" : clean}`;
}

export function swapLocaleInPath(pathname, nextLocale) {
  const segments = (pathname || "/").split("/");
  if (locales.includes(segments[1])) {
    segments[1] = nextLocale;
    return segments.join("/") || `/${nextLocale}`;
  }
  return `/${nextLocale}${pathname === "/" ? "" : pathname}`;
}
