export const languages = ["vi", "en"] as const;
export type Language = (typeof languages)[number];
export const defaultLanguage: Language = "vi";

/** Remembers the visitor's choice; the middleware reads it. */
export const LANGUAGE_COOKIE = "tforart-language";
export const LANGUAGE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const isLanguage = (value: unknown): value is Language =>
  languages.includes(value as Language);

/** Vietnamese keeps unprefixed URLs (`/faq`); English is prefixed (`/en/faq`). */
export const localizePath = (path: string, lang: Language) => {
  if (lang === defaultLanguage || !path.startsWith("/")) return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
};

/** `/en/faq` -> `/faq`. */
export const stripLanguage = (pathname: string) => {
  const [, first, ...rest] = pathname.split("/");
  return isLanguage(first) ? `/${rest.join("/")}` : pathname;
};
