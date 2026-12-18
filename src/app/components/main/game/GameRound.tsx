import { Alert, Button, Select } from "antd";
import { useId, useState } from "react";
import type { GameRoundProps } from "@/types/components/game";
import type { Guess, RoundResult } from "@/types/game/round";
import { applyHintPenalties, MAX_SCORE } from "@/features/game/scoring";
import { useSiteLanguage } from "../../language/SiteLanguageProvider";
import RoundHints, { useRoundHints } from "./RoundHints";
import RoundStat from "./RoundStat";
import { getRoundElapsedSeconds, getTimerExtension, hasTimerExpired, RoundTimer } from "./RoundTimer";
import VersePrompt from "./VersePrompt";

const searchByLabel = { optionFilterProp: "label" };

function numberOptions(numbers: readonly number[]) {
  return numbers.map((value) => ({ value, label: String(value) }));
}

export default function GameRound({
  books,
  round,
  timing,
  roundNumber,
  roundCount,
  previousScore,
  scoreGuess,
  onRoundComplete,
  onAdvance,
}: GameRoundProps) {
  const { text: { game, timer: timerText }, formatNumber } = useSiteLanguage();
  const { verse } = round;
  const { openedAt, timer: baseTimer } = timing;
  const fieldId = useId();
  const [guess, setGuess] = useState<Guess>({});
  const { revealedHints, revealHint } = useRoundHints();
  const [result, setResult] = useState<RoundResult | null>(null);
  const extension = getTimerExtension(baseTimer);
  const timer = revealedHints.has("moreTime") && extension ? extension.timer : baseTimer;

  const { bookId, chapter, verse: guessedVerse } = result?.guess ?? guess;
  const bookOptions = books.map(({ id, name }) => ({ value: id, label: name }));
  const book = books.find(({ id }) => id === bookId);
  const selectedChapter = book?.chapters.find(({ number }) => number === chapter);
  const submitted = result !== null;
  const canSend = !submitted
    && (selectedChapter?.verseNumbers.includes(guessedVerse ?? 0) ?? false);
  const reference = `${verse.bookName} ${verse.chapter}:${verse.verse}`;
  const resultMessage = (
    <>{result?.correct ? game.correct : game.answer} <span lang={round.language}>{reference}</span>.</>
  );
  const totalScore = previousScore + (result?.score ?? 0);

  function finishRound(timedOut: boolean) {
    if (submitted) return;

    const completedChapter = selectedChapter ?? book?.chapters[0];
    const completedGuess = book && completedChapter
      ? {
        bookId: book.id,
        bookName: book.name,
        chapter: completedChapter.number,
        verse: guessedVerse ?? completedChapter.verseNumbers[0],
      }
      : null;
    const baseScore = completedGuess ? scoreGuess(completedGuess, verse) : 0;
    const elapsedSeconds = getRoundElapsedSeconds(openedAt, timer, timedOut);
    const completedResult: RoundResult = {
      guess: completedGuess,
      score: applyHintPenalties(baseScore, revealedHints),
      correct: baseScore === MAX_SCORE,
      timedOut,
      elapsedSeconds,
      hints: [...revealedHints],
    };
    setResult((current) => current ?? completedResult);
    onRoundComplete(completedResult);
  }

  function canEditRound() {
    if (submitted) return false;
    if (hasTimerExpired(timer)) {
      finishRound(true);
      return false;
    }
    return true;
  }

  function updateGuess(nextGuess: Guess) {
    if (canEditRound()) setGuess(nextGuess);
  }

  return (
    <form
      className="grid gap-5 pt-2 text-ink compact:gap-3 wide-screen:gap-6 ultra-wide:gap-7"
      onSubmit={(event) => {
        event.preventDefault();
        if (canEditRound() && canSend) finishRound(false);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-label text-muted compact:gap-1 compact:text-xs wide-screen:text-base">
        <span className="rounded-full bg-page px-3 py-1 compact:px-2">{game.roundProgress(roundNumber, roundCount)}</span>
        <RoundTimer
          timer={timer}
          status={result ? (result.timedOut ? "expired" : "finished") : "running"}
          onExpire={() => finishRound(true)}
        />
        <RoundStat
          aria-live="polite"
          label={game.score}
          value={formatNumber(totalScore)}
          delta={result ? `+${formatNumber(result.score)}` : undefined}
        />
      </div>

      <VersePrompt round={round} revealedHints={revealedHints} />

      <div className="grid grid-cols-2 gap-3 compact:gap-2 sm:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-2 min-w-0 sm:col-span-1">
          <label className="mb-1.5 block font-label" htmlFor={`${fieldId}-book`}>{game.book}</label>
          <Select
            id={`${fieldId}-book`}
            className="w-full"
            size="large"
            placeholder={game.chooseBook}
            options={bookOptions}
            showSearch={searchByLabel}
            value={bookId ?? null}
            onChange={(bookId) => updateGuess({ bookId })}
            disabled={submitted}
          />
        </div>
        <div className="min-w-0">
          <label className="mb-1.5 block font-label" htmlFor={`${fieldId}-chapter`}>{game.chapter}</label>
          <Select
            id={`${fieldId}-chapter`}
            className="w-full"
            size="large"
            placeholder={game.chapter}
            options={numberOptions(book?.chapters.map(({ number }) => number) ?? [])}
            showSearch={searchByLabel}
            value={chapter ?? null}
            onChange={(chapter) => updateGuess({ bookId, chapter })}
            disabled={!book || submitted}
          />
        </div>
        <div className="min-w-0">
          <label className="mb-1.5 block font-label" htmlFor={`${fieldId}-verse`}>{game.verse}</label>
          <Select
            id={`${fieldId}-verse`}
            className="w-full"
            size="large"
            placeholder={game.verse}
            options={numberOptions(selectedChapter?.verseNumbers ?? [])}
            showSearch={searchByLabel}
            value={guessedVerse ?? null}
            onChange={(verse) => updateGuess({ bookId, chapter, verse })}
            disabled={!selectedChapter || submitted}
          />
        </div>
      </div>

      {result && (
        <Alert
          type={result.timedOut ? "warning" : result.correct ? "success" : "info"}
          title={result.timedOut ? timerText.timeUp : resultMessage}
          description={result.timedOut ? resultMessage : undefined}
          showIcon
        />
      )}

      <div className="flex items-center justify-between gap-2 wide-screen:[&>.ant-btn-lg]:h-11! ultra-wide:[&>.ant-btn-lg]:h-12!">
        <RoundHints
          round={round}
          revealedHints={revealedHints}
          extraTimeSeconds={extension?.extraSeconds ?? null}
          locked={submitted}
          canReveal={canEditRound}
          onReveal={revealHint}
        />
        {result ? (
          <Button type="primary" size="large" htmlType="button" onClick={() => onAdvance(result)}>
            {roundNumber === roundCount ? game.checkResults : game.continue}
          </Button>
        ) : (
          <Button type="primary" size="large" htmlType="submit" disabled={!canSend}>{game.send}</Button>
        )}
      </div>
    </form>
  );
}
