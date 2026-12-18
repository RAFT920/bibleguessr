"use client";

import { ConfigProvider } from "antd";
import enUS from "antd/locale/en_US";
import ruRU from "antd/locale/ru_RU";
import ukUA from "antd/locale/uk_UA";
import { createContext, useContext, useSyncExternalStore } from "react";
import type { PropsWithChildren } from "react";
import { ANT_THEMES } from "@/features/theme/theme";
import { SITE_THEME_STORAGE_KEY } from "@/features/theme/preference";
import type { SiteTheme } from "@/types/theme";
import { useSiteLanguage } from "../language/SiteLanguageProvider";

const THEME_CHANGE_EVENT = "bibleguessr:themechange";
const SiteThemeContext = createContext<SiteTheme>("light");
const ANT_LOCALES = { en: enUS, uk: ukUA, ru: ruRU };

function getTheme(): SiteTheme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerTheme(): SiteTheme {
  return "light";
}

function subscribeToTheme(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key !== SITE_THEME_STORAGE_KEY && event.key !== null) return;

    try {
      if (event.storageArea !== window.localStorage) return;
    } catch {
      return;
    }

    document.documentElement.dataset.theme = event.newValue === "dark" ? "dark" : "light";
    listener();
  }

  window.addEventListener(THEME_CHANGE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function setSiteTheme(nextTheme: SiteTheme) {
  document.documentElement.dataset.theme = nextTheme;
  try {
    window.localStorage.setItem(SITE_THEME_STORAGE_KEY, nextTheme);
  } catch {
    // The theme still changes when the browser blocks storage.
  }
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function useSiteTheme() {
  return useContext(SiteThemeContext);
}

export default function SiteThemeProvider({ children }: PropsWithChildren) {
  const siteTheme = useSyncExternalStore(subscribeToTheme, getTheme, getServerTheme);
  const { language } = useSiteLanguage();

  return (
    <SiteThemeContext.Provider value={siteTheme}>
      <ConfigProvider theme={ANT_THEMES[siteTheme]} locale={ANT_LOCALES[language]}>
        {children}
      </ConfigProvider>
    </SiteThemeContext.Provider>
  );
}
