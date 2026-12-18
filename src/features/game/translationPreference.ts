import { useSyncExternalStore } from "react";
import type { BibleTranslationId } from "@/types/game/bible";
import { isBibleTranslationId } from "./translations";

const STORAGE_KEY = "bibleguessr:translation";
const DEFAULT_TRANSLATION: BibleTranslationId = "uk";
const listeners = new Set<() => void>();
let unsavedTranslation: BibleTranslationId | undefined;

function getDefaultTranslation() {
  return DEFAULT_TRANSLATION;
}

function getTranslation(): BibleTranslationId {
  if (unsavedTranslation) return unsavedTranslation;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isBibleTranslationId(saved)) return saved;
  } catch {
    // Use the default when storage is unavailable.
  }
  return DEFAULT_TRANSLATION;
}

function subscribeToTranslation(listener: () => void) {
  listeners.add(listener);

  function onStorage(event: StorageEvent) {
    if (event.key !== STORAGE_KEY && event.key !== null) return;

    try {
      if (event.storageArea !== window.localStorage) return;
    } catch {
      return;
    }

    unsavedTranslation = undefined;
    listener();
  }

  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function setTranslation(translation: BibleTranslationId) {
  try {
    window.localStorage.setItem(STORAGE_KEY, translation);
    unsavedTranslation = undefined;
  } catch {
    unsavedTranslation = translation;
  }

  for (const listener of listeners) listener();
}

export function useBibleTranslation() {
  const translation = useSyncExternalStore(subscribeToTranslation, getTranslation, getDefaultTranslation);
  return { translation, setTranslation };
}
