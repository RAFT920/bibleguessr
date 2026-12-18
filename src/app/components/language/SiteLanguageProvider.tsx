"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import type { PropsWithChildren } from "react";
import { MESSAGES, NUMBER_FORMATS } from "@/features/language/messages";
import { DEFAULT_SITE_LANGUAGE, resolveSiteLanguage, SITE_LANGUAGE_STORAGE_KEY } from "@/features/language/preference";
import type { SiteLanguage } from "@/types/language";

const LANGUAGE_CHANGE_EVENT = "bibleguessr:languagechange";
const SiteLanguageContext = createContext<SiteLanguage>(DEFAULT_SITE_LANGUAGE);

function getLanguage(): SiteLanguage {
  return resolveSiteLanguage(document.documentElement.lang);
}

function getServerLanguage(): SiteLanguage {
  return DEFAULT_SITE_LANGUAGE;
}

function subscribeToLanguage(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key !== SITE_LANGUAGE_STORAGE_KEY && event.key !== null) return;

    try {
      if (event.storageArea !== window.localStorage) return;
    } catch {
      return;
    }

    document.documentElement.lang = resolveSiteLanguage(event.newValue);
    listener();
  }

  window.addEventListener(LANGUAGE_CHANGE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(LANGUAGE_CHANGE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function setSiteLanguage(language: SiteLanguage) {
  document.documentElement.lang = language;
  try {
    window.localStorage.setItem(SITE_LANGUAGE_STORAGE_KEY, language);
  } catch {
    // The selector still works when storage is unavailable.
  }
  window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
}

export function useSiteLanguage() {
  const language = useContext(SiteLanguageContext);
  return { language, text: MESSAGES[language], formatNumber: NUMBER_FORMATS[language].format };
}

export default function SiteLanguageProvider({ children }: PropsWithChildren) {
  const language = useSyncExternalStore(subscribeToLanguage, getLanguage, getServerLanguage);
  return <SiteLanguageContext.Provider value={language}>{children}</SiteLanguageContext.Provider>;
}
