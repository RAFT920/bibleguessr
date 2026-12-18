import type { BibleCatalogId } from "@/types/game/bible";
import type { StoredGame, StoredRound } from "@/types/game/history";
import type { Hint } from "@/types/game/scoring";
import type { VerseReference } from "@/types/game/verse";
import { isStoredGame, MAX_GAME_ID_LENGTH, MAX_GAMES, MAX_HISTORY_ROUNDS } from "./historyData";

const TRANSLATIONS = ["en-nkjv", "uk", "ru-rst"] as const satisfies readonly BibleCatalogId[];
const HINTS = ["previous", "next", "testament", "moreTime"] as const satisfies readonly Hint[];
const HINT_BASE = HINTS.length + 1;
const GAME_HEADER_BYTES = 11;
const ROUND_BYTES = 19;
const MAX_BYTES = MAX_GAMES * (GAME_HEADER_BYTES + MAX_GAME_ID_LENGTH + MAX_HISTORY_ROUNDS * ROUND_BYTES);

function writeReference(buffer: Buffer, offset: number, reference: VerseReference | null) {
  buffer[offset] = reference?.bookId ?? 0;
  buffer[offset + 1] = reference?.chapter ?? 0;
  buffer[offset + 2] = reference?.verse ?? 0;
}

function readReference(buffer: Buffer, offset: number): VerseReference {
  return { bookId: buffer[offset], chapter: buffer[offset + 1], verse: buffer[offset + 2] };
}

function writeRound(buffer: Buffer, offset: number, { translation, verse, result }: StoredRound) {
  buffer[offset] = TRANSLATIONS.indexOf(translation);
  writeReference(buffer, offset + 1, verse);
  writeReference(buffer, offset + 4, result.guess);
  buffer.writeUInt16BE(result.score, offset + 7);
  buffer.writeBigUInt64BE(BigInt(result.elapsedSeconds), offset + 9);
  const hintCode = result.hints.reduceRight((code, hint) => code * HINT_BASE + HINTS.indexOf(hint) + 1, 0);
  const flags = Number(result.correct) + 2 * Number(result.timedOut);
  buffer.writeUInt16BE(hintCode * 4 + flags, offset + 17);
}

function readRound(buffer: Buffer, offset: number): StoredRound {
  const translation = TRANSLATIONS[buffer[offset]];
  const guess = readReference(buffer, offset + 4);
  const flags = buffer.readUInt16BE(offset + 17);
  const hints: Hint[] = [];

  for (let code = flags >> 2; code > 0; code = Math.floor(code / HINT_BASE)) {
    const hint = HINTS[code % HINT_BASE - 1];
    if (!hint) throw new Error("Invalid history hint");
    hints.push(hint);
  }

  return {
    translation,
    verse: readReference(buffer, offset + 1),
    result: {
      guess: guess.bookId === 0 ? null : guess,
      score: buffer.readUInt16BE(offset + 7),
      elapsedSeconds: Number(buffer.readBigUInt64BE(offset + 9)),
      correct: (flags & 1) !== 0,
      timedOut: (flags & 2) !== 0,
      hints,
    },
  };
}

export function encodeHistory(games: readonly StoredGame[]) {
  // At capacity, 10 games with 64-byte IDs and 10 rounds each use at most 2,650 bytes before base64url.
  const records = games.map(({ id, startedAt, roundCount, rounds }) => {
    const record = Buffer.alloc(GAME_HEADER_BYTES + id.length + rounds.length * ROUND_BYTES);
    record.writeBigUInt64BE(BigInt(startedAt));
    record[8] = id.length;
    record[9] = roundCount;
    record[10] = rounds.length;
    record.write(id, GAME_HEADER_BYTES, "ascii");
    rounds.forEach((round, index) => writeRound(record, GAME_HEADER_BYTES + id.length + index * ROUND_BYTES, round));
    return record;
  });
  return Buffer.concat(records).toString("base64url");
}

export function decodeHistory(value: string | undefined): StoredGame[] {
  if (!value || value.length > Math.ceil(MAX_BYTES * 4 / 3) || !/^[a-zA-Z0-9_-]+$/.test(value)) return [];

  const buffer = Buffer.from(value, "base64url");
  const games: StoredGame[] = [];
  let offset = 0;
  try {
    while (offset < buffer.length && games.length < MAX_GAMES) {
      const startedAt = Number(buffer.readBigUInt64BE(offset));
      const idLength = buffer.readUInt8(offset + 8);
      const roundCount = buffer.readUInt8(offset + 9);
      const playedCount = buffer.readUInt8(offset + 10);
      if (idLength > MAX_GAME_ID_LENGTH || playedCount > MAX_HISTORY_ROUNDS) return [];
      const idStart = offset + GAME_HEADER_BYTES;
      const id = buffer.toString("latin1", idStart, idStart + idLength);
      offset = idStart + idLength;

      const rounds = Array.from({ length: playedCount }, () => {
        const round = readRound(buffer, offset);
        offset += ROUND_BYTES;
        return round;
      });
      const game = { id, startedAt, roundCount, rounds };
      if (!isStoredGame(game)) return [];
      games.push(game);
    }
  } catch {
    return [];
  }
  return offset === buffer.length ? games : [];
}
