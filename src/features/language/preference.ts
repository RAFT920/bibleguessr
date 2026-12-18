import type { SiteLanguage } from "@/types/language";

export const DEFAULT_SITE_LANGUAGE: SiteLanguage = "uk";
export const SITE_LANGUAGE_STORAGE_KEY = "bibleguessr:language";
const SITE_LANGUAGES = ["en", "uk", "ru"] satisfies SiteLanguage[];

export function resolveSiteLanguage(value: string | null): SiteLanguage {
  return SITE_LANGUAGES.find((language) => language === value) ?? DEFAULT_SITE_LANGUAGE;
}

export const INITIALIZE_SITE_LANGUAGE = `try {
  const savedLanguage = localStorage.getItem(${JSON.stringify(SITE_LANGUAGE_STORAGE_KEY)});
  document.documentElement.lang = ${JSON.stringify(SITE_LANGUAGES)}.includes(savedLanguage)
    ? savedLanguage
    : ${JSON.stringify(DEFAULT_SITE_LANGUAGE)};
} catch {}`;
