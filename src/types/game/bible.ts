import type { Verse } from "./verse";

export type BibleTranslationId = "en-nkjv" | "uk" | "ru-rst";
export type BibleCatalogId = BibleTranslationId | "ru-rst";

export type BibleLanguage = "en" | "uk" | "ru";

export type BibleTranslationInfo = {
  label: string;
  fileName: string;
  language: BibleLanguage;
};

export type BibleChapter = {
  number: number;
  verseNumbers: readonly number[];
};

export type BibleBook = {
  id: number;
  name: string;
  chapters: readonly BibleChapter[];
};

export type BibleCatalog = {
  books: readonly BibleBook[];
  verses: readonly Verse[];
};
