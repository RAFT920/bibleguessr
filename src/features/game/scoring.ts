import type { BibleBook } from "@/types/game/bible";
import type { Hint, VerseScorer } from "@/types/game/scoring";
import type { VerseReference } from "@/types/game/verse";

export const MAX_SCORE = 10000;
export const HINT_COST_PERCENT = {
  previous: 10,
  next: 10,
  testament: 5,
  moreTime: 5,
} as const satisfies Record<Hint, number>;

export const CHAPTER_MIN_SCORE = 9000;
export const BOOK_MIN_SCORE = 7500;

function exponentialScore(distance: number, span: number, minimum: number, maximum: number): number {
  if (span === 0) return minimum;

  const progress = distance / span;
  const falloff = 4;
  const remaining = (falloff ** (1 - progress) - 1) / (falloff - 1);
  return Math.floor(minimum + (maximum - minimum) * remaining);
}

export function createVerseScorer(books: readonly BibleBook[]): VerseScorer {
  let verseTotal = 0;
  const bookOffsets = new Map(books.map(({ id, chapters }) => {
    const start = verseTotal;
    const chapterOffsets = new Map(chapters.map(({ number, verseNumbers }) => {
      const offset = verseTotal;
      verseTotal += verseNumbers.length;
      return [number, { offset, verseNumbers }];
    }));
    return [id, { start, end: verseTotal - 1, chapters: chapterOffsets }];
  }));

  function locateVerse({ bookId, chapter, verse }: VerseReference) {
    const book = bookOffsets.get(bookId);
    const chapterData = book?.chapters.get(chapter);
    const verseIndex = chapterData?.verseNumbers.indexOf(verse) ?? -1;
    if (!book || !chapterData || verseIndex < 0) {
      throw new RangeError(`Invalid verse reference: ${bookId} ${chapter}:${verse}`);
    }

    return {
      position: chapterData.offset + verseIndex,
      chapterStart: chapterData.offset,
      chapterEnd: chapterData.offset + chapterData.verseNumbers.length - 1,
      bookStart: book.start,
      bookEnd: book.end,
    };
  }

  return function scoreGuess(guess, answer) {
    const { position } = locateVerse(guess);
    const target = locateVerse(answer);
    const difference = position - target.position;
    if (difference === 0) return MAX_SCORE;

    if (guess.bookId === answer.bookId) {
      if (guess.chapter === answer.chapter) {
        const boundary = difference < 0 ? target.chapterStart : target.chapterEnd;
        return exponentialScore(Math.abs(difference), Math.abs(boundary - target.position), CHAPTER_MIN_SCORE, MAX_SCORE);
      }

      const boundary = difference < 0 ? target.bookStart : target.bookEnd;
      return exponentialScore(Math.abs(difference), Math.abs(boundary - target.position), BOOK_MIN_SCORE, CHAPTER_MIN_SCORE);
    }

    const beforeBook = position < target.bookStart;
    const boundary = beforeBook ? target.bookStart - 1 : target.bookEnd + 1;
    const span = beforeBook ? boundary : verseTotal - 1 - boundary;
    return exponentialScore(Math.abs(position - boundary), span, 0, BOOK_MIN_SCORE - 1);
  };
}

export function applyHintPenalties(baseScore: number, hints: ReadonlySet<Hint>): number {
  let penalty = 0;
  for (const hint of hints) {
    penalty += HINT_COST_PERCENT[hint];
  }
  return Math.ceil(baseScore * (100 - penalty) / 100);
}
