import type { BibleCatalogId } from "@/types/game/bible";
import type { PlayedRound, StoredGame, StoredRound } from "@/types/game/history";
import type { VerseReference } from "@/types/game/verse";
import { HINT_COST_PERCENT } from "./scoring";
import { BIBLE_CATALOGS } from "./translations";

export const MAX_GAMES = 10;
export const MAX_HISTORY_ROUNDS = 10;
export const MAX_GAME_ID_LENGTH = 64;

export function toStoredRound(round: PlayedRound, translation: BibleCatalogId): StoredRound {
  function reference({ bookId, chapter, verse }: VerseReference): VerseReference {
    return { bookId, chapter, verse };
  }

  const { result } = round;
  return {
    translation,
    verse: reference(round.verse),
    result: { ...result, guess: result.guess && reference(result.guess) },
  };
}

function isByte(value: number) {
  return Number.isInteger(value) && value > 0 && value <= 255;
}

function isReference(ref: VerseReference | null | undefined): ref is VerseReference {
  return !!ref && isByte(ref.bookId) && isByte(ref.chapter) && isByte(ref.verse);
}

function isStoredRound(round: StoredRound | null) {
  const result = round?.result;
  return !!round && Object.hasOwn(BIBLE_CATALOGS, round.translation) && isReference(round.verse)
    && !!result && (result.guess === null || isReference(result.guess))
    && Number.isInteger(result.score) && result.score >= 0 && result.score <= 65535
    && Number.isSafeInteger(result.elapsedSeconds) && result.elapsedSeconds >= 0
    && typeof result.correct === "boolean" && typeof result.timedOut === "boolean"
    && Array.isArray(result.hints) && result.hints.length <= 4
    && result.hints.every((hint: unknown) => typeof hint === "string" && Object.hasOwn(HINT_COST_PERCENT, hint));
}

export function isStoredGame(game: StoredGame | null): game is StoredGame {
  return !!game && typeof game.id === "string" && game.id.length <= MAX_GAME_ID_LENGTH && /^[a-zA-Z0-9-]+$/.test(game.id)
    && Number.isSafeInteger(game.startedAt) && game.startedAt >= 0
    && !Number.isNaN(new Date(game.startedAt).getTime())
    && Number.isInteger(game.roundCount) && game.roundCount > 0 && game.roundCount <= MAX_HISTORY_ROUNDS
    && Array.isArray(game.rounds) && game.rounds.length <= game.roundCount && game.rounds.every(isStoredRound);
}

export function mergeGameHistory(current: readonly StoredGame[], incoming: readonly StoredGame[]) {
  const games = new Map(current.map((game) => [game.id, game]));
  for (const game of incoming) {
    const existing = games.get(game.id);
    if (!existing || game.rounds.length > existing.rounds.length) games.set(game.id, game);
  }
  return [...games.values()].sort((a, b) => b.startedAt - a.startedAt).slice(0, MAX_GAMES);
}
