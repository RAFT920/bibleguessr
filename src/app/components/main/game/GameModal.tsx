import { Modal, Select } from "antd";
import { useMemo, useRef, useState } from "react";
import type { GameModalProps, GameRoundsProps, RoundCountSelectProps } from "@/types/components/game";
import type { GameProgress, GameSummary, RoundResult } from "@/types/game/round";
import { recordGameRound } from "@/features/game/history";
import { createVerseScorer } from "@/features/game/scoring";
import { useSiteLanguage } from "../../language/SiteLanguageProvider";
import GameResults from "./GameResults";
import GameRound from "./GameRound";
import { createRoundTiming } from "./RoundTimer";

export const DEFAULT_ROUND_COUNT = 3;
export const ROUND_COUNT_OPTIONS = [1, 3, 5, 10].map((count) => ({
  value: count,
  label: String(count),
}));

export function useRoundCountSettings() {
  const [roundCount, setRoundCount] = useState(DEFAULT_ROUND_COUNT);
  return { value: roundCount, onChange: setRoundCount };
}

export function RoundCountSelect({ value, onChange }: RoundCountSelectProps) {
  const { text: { setup } } = useSiteLanguage();

  return (
    <div className="min-w-0">
      <label htmlFor="round-count" className="mb-2 block font-label">{setup.roundCount}</label>
      <Select
        id="round-count"
        className="w-full"
        value={value}
        onChange={onChange}
        options={ROUND_COUNT_OPTIONS}
        size="large"
      />
    </div>
  );
}

function GameRounds({ session, onShowResults }: GameRoundsProps) {
  const { historyId, translation, books, rounds, timeLimit, firstTiming } = session;
  const scoreGuess = useMemo(() => createVerseScorer(books), [books]);
  const roundContent = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState<GameProgress>({
    roundIndex: 0,
    results: [],
    timing: firstTiming,
  });
  const { roundIndex, results, timing } = progress;
  const roundNumber = roundIndex + 1;
  const previousScore = results.reduce((total, result) => total + result.score, 0);

  function advanceRound(result: RoundResult) {
    if (roundNumber === rounds.length) {
      onShowResults({
        results: [...results, result],
        contentHeight: roundContent.current?.offsetHeight,
      });
      return;
    }

    const nextTiming = createRoundTiming(timeLimit);
    setProgress((current) => {
      if (current.roundIndex !== roundIndex) return current;

      return {
        roundIndex: roundIndex + 1,
        results: [...current.results, result],
        timing: nextTiming,
      };
    });
  }

  return (
    <div ref={roundContent}>
      <GameRound
        key={roundIndex}
        books={books}
        round={rounds[roundIndex]}
        timing={timing}
        roundNumber={roundNumber}
        roundCount={rounds.length}
        previousScore={previousScore}
        scoreGuess={scoreGuess}
        onRoundComplete={(result) => {
          const { verse, language } = rounds[roundIndex];
          recordGameRound(historyId, roundNumber, { verse, language, result }, translation);
        }}
        onAdvance={advanceRound}
      />
    </div>
  );
}

export default function GameModal({ session, onClose }: GameModalProps) {
  const { text } = useSiteLanguage();
  const [summary, setSummary] = useState<GameSummary | null>(null);

  function closeGame() {
    setSummary(null);
    onClose();
  }

  return (
    <Modal
      title={summary ? text.results.title : text.game.title}
      className="wide-screen:w-150! ultra-wide:w-175!"
      classNames={{ container: "compact:p-4! wide-screen:p-7! ultra-wide:p-8!", title: "wide-screen:text-lg! ultra-wide:text-xl!" }}
      open={session !== null}
      onCancel={closeGame}
      closable={{ "aria-label": text.game.close }}
      footer={null}
      mask={{ closable: false }}
      centered
      destroyOnHidden
    >
      {session && (
        summary
          ? <GameResults session={session} summary={summary} onClose={closeGame} />
          : <GameRounds session={session} onShowResults={setSummary} />
      )}
    </Modal>
  );
}
