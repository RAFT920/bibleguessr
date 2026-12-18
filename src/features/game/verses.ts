import type { BibleBook, BibleCatalog, BibleCatalogId, BibleChapter, BibleTranslationId } from "@/types/game/bible";
import type { Round } from "@/types/game/round";
import type { Verse } from "@/types/game/verse";
import { BIBLE_CATALOGS, BIBLE_TRANSLATIONS, getBookName } from "./translations";

const bibleLoads = new Map<BibleCatalogId, Promise<BibleCatalog>>();

async function loadBible(translation: BibleCatalogId): Promise<BibleCatalog> {
  const { fileName } = BIBLE_CATALOGS[translation];
  const response = await fetch(`/bible/bibleguessr_xml/${fileName}`);
  if (!response.ok) {
    throw new Error(`Could not load the Bible translation: ${translation}.`);
  }

  const bible = new DOMParser().parseFromString(await response.text(), "application/xml");
  const books: BibleBook[] = [];
  const verses: Verse[] = [];

  for (const book of bible.querySelectorAll("XMLBIBLE > BIBLEBOOK")) {
    const bookId = Number(book.getAttribute("bnumber"));
    const xmlName = book.getAttribute("bname");
    if (!Number.isInteger(bookId) || bookId < 1 || !xmlName) continue;

    const bookName = getBookName(translation, bookId, xmlName);
    const chapters: BibleChapter[] = [];

    for (const chapterElement of book.querySelectorAll(":scope > CHAPTER")) {
      const chapter = Number(chapterElement.getAttribute("cnumber"));
      if (!Number.isInteger(chapter) || chapter < 1) continue;

      const verseNumbers: number[] = [];
      for (const verseElement of chapterElement.querySelectorAll(":scope > VERS")) {
        const verse = Number(verseElement.getAttribute("vnumber"));
        const text = verseElement.textContent?.trim();
        if (!Number.isInteger(verse) || verse < 1 || !text) continue;

        verseNumbers.push(verse);
        verses.push({ bookId, bookName, chapter, verse, text });
      }

      if (verseNumbers.length > 0) chapters.push({ number: chapter, verseNumbers });
    }

    if (chapters.length > 0) books.push({ id: bookId, name: bookName, chapters });
  }

  if (books.length === 0 || bible.querySelector("parsererror")) {
    throw new Error(`The Bible translation contains no readable verses: ${translation}.`);
  }

  return { books, verses };
}

export function getBibleCatalog(translation: BibleCatalogId) {
  const bibleLoad = bibleLoads.get(translation) ?? loadBible(translation).catch((error) => {
    bibleLoads.delete(translation);
    throw error;
  });
  bibleLoads.set(translation, bibleLoad);
  return bibleLoad;
}

export async function getRandomRounds(translation: BibleTranslationId, count: number) {
  const { books, verses } = await getBibleCatalog(translation);
  const { language } = BIBLE_TRANSLATIONS[translation];
  const available = verses.map((_, index) => index);

  const rounds = Array.from({ length: count }, (): Round => {
    const slot = Math.floor(Math.random() * (available.length || verses.length));
    const index = available[slot] ?? slot;

    // Choose without replacement while there are unused verses.
    if (available.length > 0) {
      available[slot] = available[available.length - 1];
      available.pop();
    }

    return {
      verse: verses[index],
      language,
      previousVerseText: verses[index - 1]?.text ?? null,
      nextVerseText: verses[index + 1]?.text ?? null,
    };
  });
  return { books, rounds };
}
