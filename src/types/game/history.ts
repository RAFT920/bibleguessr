import type { Round, RoundResult } from "./round";
import type { BibleCatalogId, BibleLanguage } from "./bible";
import type { VerseReference } from "./verse";

export type PlayedRound = Pick<Round, "verse"> & {
  language: BibleLanguage | "ru";
  result: RoundResult;
};

export type GameHistoryEntry = {
  id: string;
  startedAt: number;
  roundCount: number;
  rounds: readonly PlayedRound[];
};

export type StoredRound = {
  translation: BibleCatalogId;
  verse: VerseReference;
  result: Omit<RoundResult, "guess"> & { guess: VerseReference | null };
};

export type StoredGame = Omit<GameHistoryEntry, "rounds"> & {
  rounds: readonly StoredRound[];
};
