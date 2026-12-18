import type { ComponentPropsWithoutRef } from "react";
import type { BibleBook } from "../game/bible";
import type { PlayedRound, StoredRound } from "../game/history";
import type { GameSession, GameSummary, Round, RoundResult } from "../game/round";
import type { Hint, VerseScorer } from "../game/scoring";
import type { RoundTimeLimit, RoundTimerConfig, RoundTimerStatus, RoundTiming } from "../game/timer";

export type GameModalProps = {
  session: GameSession | null;
  onClose: () => void;
};

export type GameRoundsProps = {
  session: GameSession;
  onShowResults: (summary: GameSummary) => void;
};

export type GameResultsProps = {
  session: GameSession;
  summary: GameSummary;
  onClose: () => void;
};

export type RoundResultCardProps = PlayedRound & {
  roundNumber: number;
};

export type HistoryRoundListProps = {
  rounds: readonly StoredRound[];
};

export type GameRoundProps = {
  books: readonly BibleBook[];
  round: Round;
  timing: RoundTiming;
  roundNumber: number;
  roundCount: number;
  previousScore: number;
  scoreGuess: VerseScorer;
  onRoundComplete: (result: RoundResult) => void;
  onAdvance: (result: RoundResult) => void;
};

export type RoundCountSelectProps = {
  value: number;
  onChange: (count: number) => void;
};

export type VersePromptProps = {
  round: Round;
  revealedHints: ReadonlySet<Hint>;
};

export type RoundHintsProps = {
  round: Round;
  revealedHints: ReadonlySet<Hint>;
  extraTimeSeconds: number | null;
  locked: boolean;
  canReveal: () => boolean;
  onReveal: (hint: Hint) => void;
};

export type RoundTimeSelectProps = {
  value: RoundTimeLimit;
  onChange: (value: RoundTimeLimit) => void;
};

export type RoundTimerProps = {
  timer: RoundTimerConfig;
  status: RoundTimerStatus;
  onExpire: () => void;
};

export type RoundStatProps = ComponentPropsWithoutRef<"span"> & {
  label: string;
  value: string;
  delta?: string;
};
