import type { BibleCatalogId, BibleTranslationId, BibleTranslationInfo } from "@/types/game/bible";

export const BIBLE_TRANSLATIONS = {
  "en-nkjv": {
    label: "English - New King James Version",
    fileName: "Bible_English_NKJV.xml",
    language: "en",
  },
  uk: {
    label: "Українська - Переклад Огієнка",
    fileName: "Bible_Ukraine.xml",
    language: "uk",
  },
  "ru-rst": {
    label: "Русский - РБО",
    fileName: "Bible_Russian_RST_Strong.xml",
    language: "ru",
  },
} satisfies Record<BibleTranslationId, BibleTranslationInfo>;

export const BIBLE_CATALOGS = {
  ...BIBLE_TRANSLATIONS,
  // Available to restore rounds from older history entries.
  "ru-rst": { fileName: "Bible_Russian_RST_Strong.xml", language: "ru" },
} as const;

export function isBibleTranslationId(value: unknown): value is BibleTranslationId {
  return typeof value === "string" && Object.hasOwn(BIBLE_TRANSLATIONS, value);
}

export const BIBLE_TRANSLATION_OPTIONS = Object.entries(BIBLE_TRANSLATIONS).map(([value, { label }]) => ({
  value,
  label,
}));

const LOCALIZED_BOOK_NAMES = [
  ["Буття", "Бытие"],
  ["Вихід", "Исход"],
  ["Левит", "Левит"],
  ["Числа", "Числа"],
  ["Повторення Закону", "Второзаконие"],
  ["Ісус Навин", "Иисус Навин"],
  ["Суддів", "Судьи"],
  ["Рут", "Руфь"],
  ["1 Самуїлова", "1 Царств"],
  ["2 Самуїлова", "2 Царств"],
  ["1 Царів", "3 Царств"],
  ["2 Царів", "4 Царств"],
  ["1 Хронік", "1 Паралипоменон"],
  ["2 Хронік", "2 Паралипоменон"],
  ["Ездра", "Ездра"],
  ["Неемія", "Неемия"],
  ["Естер", "Есфирь"],
  ["Йов", "Иов"],
  ["Псалми", "Псалтирь"],
  ["Приповісті", "Притчи"],
  ["Екклезіяст", "Екклезиаст"],
  ["Пісня над піснями", "Песнь песней"],
  ["Ісая", "Исаия"],
  ["Єремія", "Иеремия"],
  ["Плач Єремії", "Плач Иеремии"],
  ["Єзекіїль", "Иезекииль"],
  ["Даниїл", "Даниил"],
  ["Осія", "Осия"],
  ["Йоїл", "Иоиль"],
  ["Амос", "Амос"],
  ["Овдій", "Авдий"],
  ["Йона", "Иона"],
  ["Михей", "Михей"],
  ["Наум", "Наум"],
  ["Авакум", "Аввакум"],
  ["Софонія", "Софония"],
  ["Огій", "Аггей"],
  ["Захарія", "Захария"],
  ["Малахія", "Малахия"],
  ["Від Матвія", "От Матфея"],
  ["Від Марка", "От Марка"],
  ["Від Луки", "От Луки"],
  ["Від Івана", "От Иоанна"],
  ["Дії Апостолів", "Деяния апостолов"],
  ["До Римлян", "К Римлянам"],
  ["1 до Коринтян", "1-е Коринфянам"],
  ["2 до Коринтян", "2-е Коринфянам"],
  ["До Галатів", "К Галатам"],
  ["До Ефесян", "К Ефесянам"],
  ["До Филип'ян", "К Филиппийцам"],
  ["До Колосян", "К Колоссянам"],
  ["1 до Солунян", "1-е Фессалоникийцам"],
  ["2 до Солунян", "2-е Фессалоникийцам"],
  ["1 до Тимофія", "1-е Тимофею"],
  ["2 до Тимофія", "2-е Тимофею"],
  ["До Тита", "К Титу"],
  ["До Филимона", "К Филимону"],
  ["До євреїв", "К Евреям"],
  ["Якова", "Иакова"],
  ["1 Петра", "1-е Петра"],
  ["2 Петра", "2-е Петра"],
  ["1 Івана", "1-е Иоанна"],
  ["2 Івана", "2-е Иоанна"],
  ["3 Івана", "3-е Иоанна"],
  ["Юди", "Иуды"],
  ["Об'явлення", "Откровение"],
] as const;

export function getBookName(translation: BibleCatalogId, bookId: number, xmlName: string): string {
  if (translation === "en-nkjv") return xmlName;

  return LOCALIZED_BOOK_NAMES[bookId - 1]?.[translation === "uk" ? 0 : 1] ?? xmlName;
}
