import { defaultLang, ui, type Lang, type UIKey, languages } from "./ui";
import { sectionSlugs, type Section } from "./routes";

export { defaultLang, languages, type Lang };

export function getLangFromUrl(url: URL): Lang {
  const [, lang] = url.pathname.split("/");
  if (lang === "es" || lang === "en") return lang;
  return defaultLang;
}

export function useTranslations(lang: Lang) {
  return function t(key: UIKey): string {
    return ui[lang][key] ?? ui[defaultLang][key];
  };
}

/** Swap lang prefix and remap localized section slugs (e.g. /es/portafolio → /en/portfolio). */
export function altLangUrl(currentUrl: URL, targetLang: Lang): string {
  const segments = currentUrl.pathname
    .replace(/\/$/, "")
    .split("/")
    .filter(Boolean);
  if (segments.length === 0) return `/${targetLang}/`;
  const [currentLang, ...rest] = segments;
  if (currentLang !== "es" && currentLang !== "en") return `/${targetLang}/`;

  const remapped = rest.map((seg, i) => {
    if (i === 0) {
      const sourceSlugs = sectionSlugs[currentLang as Lang];
      const section = (Object.keys(sourceSlugs) as Section[]).find(
        (k) => sourceSlugs[k] === seg,
      );
      if (section) return sectionSlugs[targetLang][section];
    }
    return seg;
  });

  return `/${targetLang}/${remapped.join("/")}`;
}
