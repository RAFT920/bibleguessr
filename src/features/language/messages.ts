import type { SiteLanguage } from "@/types/language";
import { english } from "./en";
import { russian } from "./ru";
import { ukrainian } from "./uk";

export const MESSAGES = { en: english, uk: ukrainian, ru: russian } satisfies Record<SiteLanguage, typeof english>;

export const LOCALES = { en: "en-US", uk: "uk-UA", ru: "ru-RU" } satisfies Record<SiteLanguage, string>;

export const NUMBER_FORMATS = {
  en: new Intl.NumberFormat(LOCALES.en),
  uk: new Intl.NumberFormat(LOCALES.uk),
  ru: new Intl.NumberFormat(LOCALES.ru),
};
