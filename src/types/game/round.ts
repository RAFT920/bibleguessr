import type { BibleBook, BibleLanguage, BibleTranslationId } from "./bible";
import type { Hint } from "./scoring";
import type { RoundTimeLimit, RoundTiming } from "./timer";
import type { Verse } from "./verse";

export type Round = {
  verse: Verse;
  language: BibleLanguage;
  previousVerseText: string | null;
  nextVerseText: string | null;
};

export type GameSession = {
  historyId: string;
  translation: BibleTranslationId;
  books: readonly BibleBook[];
  rounds: readonly Round[];
  timeLimit: RoundTimeLimit;
  firstTiming: RoundTiming;
};

export type GameProgress = {
  roundIndex: number;
  results: readonly RoundResult[];
  timing: RoundTiming;
};

export type RoundStartStatus = "idle" | "loading" | "error";

export type Guess = {
  bookId?: number | null;
  chapter?: number | null;
  verse?: number | null;
};

export type RoundResult = {
  guess: Omit<Verse, "text"> | null;
  score: number;
  correct: boolean;
  timedOut: boolean;
  elapsedSeconds: number;
  hints: readonly Hint[];
};

export type GameSummary = {
  results: readonly RoundResult[];
  contentHeight: number | undefined;
};
