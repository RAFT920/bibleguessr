import { LOCALES } from "@/features/language/messages";
import type { BibleCatalog, BibleTranslationId } from "@/types/game/bible";
import type { GameHistoryEntry, PlayedRound, StoredGame, StoredRound } from "@/types/game/history";
import type { VerseReference } from "@/types/game/verse";
import type { SiteLanguage } from "@/types/language";
import englishBookIndex from "./nkjv-book-index.json";
import { isStoredGame, mergeGameHistory, toStoredRound } from "./historyData";
import { BIBLE_CATALOGS, getBookName } from "./translations";
import { getBibleCatalog } from "./verses";

const HISTORY_URL = "/api/game-history";
const HISTORY_CHANNEL = "bibleguessr-game-history";
const LEGACY_HISTORY_KEY = "bibleguessr:games:v1";
const EMPTY_HISTORY: readonly StoredGame[] = [];
const listeners = new Set<() => void>();
let records = EMPTY_HISTORY;
let dirty = false;
let queue = Promise.resolve();
let channel: BroadcastChannel | undefined;

export function getServerGameHistory() {
  return EMPTY_HISTORY;
}

export function getGameHistory(): readonly StoredGame[] {
  return records;
}

function refreshHistory() {
  queueSync();
}

export function subscribeToGameHistory(listener: () => void) {
  if (listeners.size === 0) {
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(HISTORY_CHANNEL);
      channel.addEventListener("message", refreshHistory);
    }
    window.addEventListener("focus", refreshHistory);
    refreshHistory();
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      channel?.close();
      channel = undefined;
      window.removeEventListener("focus", refreshHistory);
    }
  };
}

function readLegacyHistory() {
  try {
    const raw = window.localStorage.getItem(LEGACY_HISTORY_KEY);
    if (raw === null) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;

    const games = parsed.flatMap((game: GameHistoryEntry | null) => {
      try {
        if (!game || !Array.isArray(game.rounds)) return [];
        const rounds = game.rounds.map((round: PlayedRound) => {
          const translation = round.language === "ru" ? "ru-rst" : round.language === "uk" ? "uk" : "en-nkjv";
          return toStoredRound(round, translation);
        });
        const migrated = { id: game.id, startedAt: game.startedAt, roundCount: game.roundCount, rounds };
        return isStoredGame(migrated) ? [migrated] : [];
      } catch {
        return [];
      }
    });
    return { raw, games };
  } catch {
    return null;
  }
}

async function requestHistory(games?: readonly StoredGame[]): Promise<StoredGame[]> {
  const response = await fetch(HISTORY_URL, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    ...(games && {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(games),
      keepalive: true,
    }),
  });
  if (!response.ok) throw new Error("Could not sync game history");
  return response.json();
}

async function syncHistory() {
  const legacy = readLegacyHistory();
  if (legacy?.games.length) {
    records = mergeGameHistory(records, legacy.games);
    dirty = true;
  }
  if (!dirty) {
    records = await requestHistory();
    return;
  }

  records = await requestHistory(records);
  if (legacy?.games.length) {
    const saved = await requestHistory();
    const migrated = records.every((game) => saved.some((entry) => (
      entry.id === game.id && entry.rounds.length >= game.rounds.length
    )));
    if (migrated && window.localStorage.getItem(LEGACY_HISTORY_KEY) === legacy.raw) {
      window.localStorage.removeItem(LEGACY_HISTORY_KEY);
    }
  }
  dirty = false;
  channel?.postMessage("updated");
}

function restoreRound({ translation, verse, result }: StoredRound, catalog: BibleCatalog | null): PlayedRound {
  function withBookName(reference: VerseReference) {
    const bookName = catalog?.books.find((book) => book.id === reference.bookId)?.name
      ?? getBookName(translation, reference.bookId, englishBookIndex.find(({ id }) => id === reference.bookId)?.name ?? String(reference.bookId));
    return { ...reference, bookName };
  }

  const original = catalog?.verses.find((original) => original.bookId === verse.bookId
    && original.chapter === verse.chapter && original.verse === verse.verse);
  return {
    verse: original ?? { ...withBookName(verse), text: "" },
    language: BIBLE_CATALOGS[translation].language,
    result: { ...result, guess: result.guess && withBookName(result.guess) },
  };
}

export async function restoreGameRounds(rounds: readonly StoredRound[]) {
  const translations = new Set(rounds.map((round) => round.translation));
  const catalogs = new Map(await Promise.all([...translations].map(async (translation) => (
    [translation, await getBibleCatalog(translation).catch(() => null)] as const
  ))));
  return rounds.map((round) => restoreRound(round, catalogs.get(round.translation) ?? null));
}

function queueSync(update?: (current: readonly StoredGame[]) => readonly StoredGame[]) {
  queue = queue.then(async () => {
    if (update) {
      const updated = update(records);
      dirty ||= updated !== records;
      records = updated;
    }

    try {
      // Serialize cookie read-modify-write requests across tabs where Web Locks are available.
      if (navigator.locks) await navigator.locks.request(HISTORY_CHANNEL, syncHistory);
      else await syncHistory();
    } catch {
      // Keep unsaved rounds in memory and retry on the next sync.
    }

    for (const listener of listeners) listener();
  });
}

export function recordGameStart(startedAt: number, roundCount: number): string {
  const id = window.crypto?.randomUUID?.() ?? `${startedAt}-${Math.random().toString(36).slice(2)}`;
  const game = { id, startedAt, roundCount, rounds: [] };
  queueSync((current) => mergeGameHistory(current, [game]));
  return id;
}

export function recordGameRound(id: string, roundNumber: number, round: PlayedRound, translation: BibleTranslationId) {
  queueSync((games) => {
    const game = games.find((entry) => entry.id === id);
    if (!game || roundNumber !== game.rounds.length + 1 || roundNumber > game.roundCount) return games;

    const updated = { ...game, rounds: [...game.rounds, toStoredRound(round, translation)] };
    return mergeGameHistory(games, [updated]);
  });
}

const DAY_SECONDS = 24 * 60 * 60;
const AGE_UNITS = [
  ["year", 365 * DAY_SECONDS],
  ["month", 30 * DAY_SECONDS],
  ["week", 7 * DAY_SECONDS],
  ["day", DAY_SECONDS],
  ["hour", 60 * 60],
  ["minute", 60],
  ["second", 1],
] as const;
const relativeTimeFormats = {
  uk: new Intl.RelativeTimeFormat(LOCALES.uk),
  ru: new Intl.RelativeTimeFormat(LOCALES.ru),
};

export function formatGameAge(startedAt: number, now: number, language: SiteLanguage = "en"): string {
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000));
  const [unit, scale] = AGE_UNITS.find(([, scale]) => seconds >= scale) ?? ["second", 1];
  const amount = Math.floor(seconds / scale);
  if (language !== "en") return relativeTimeFormats[language].format(-amount, unit);

  const label = unit === "minute" ? "min" : unit === "second" ? "sec" : unit;
  return `${amount} ${label}${amount === 1 ? "" : "s"} ago`;
}
