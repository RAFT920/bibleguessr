import { useId } from "react";
import type { RoundResultCardProps } from "@/types/components/game";
import { useSiteLanguage } from "../../language/SiteLanguageProvider";
import { formatTime } from "./RoundTimer";

export default function RoundResultCard({ verse, language, result, roundNumber }: RoundResultCardProps) {
  const { text: { game, hints, results, timer }, formatNumber } = useSiteLanguage();
  const hintsLabelId = useId();
  const { guess } = result;

  return (
    <li className="rounded-xl border border-line bg-surface p-4 compact:p-3 wide-screen:p-5 ultra-wide:p-6">
      <div className="grid gap-2">
        <div className="grid grid-cols-3 items-baseline gap-x-2 text-sm font-label text-muted compact:gap-x-1 compact:text-xs">
          <span>{game.round} {roundNumber}</span>
          <strong className="text-center text-brand tabular-nums">+{formatNumber(result.score)} {game.points}</strong>
          <span className="text-right">{timer.time} <span className="tabular-nums">{formatTime(result.elapsedSeconds)}</span></span>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 lang={language} className="text-base font-bold">
            {verse.bookName} {verse.chapter}:{verse.verse}
          </h3>
          {!result.correct && (
            <p className="text-base font-semibold">
              {guess ? (
                <>{results.yourGuess} <span lang={language}>{guess.bookName} {guess.chapter}:{guess.verse}</span></>
              ) : results.noGuess}
            </p>
          )}
        </div>
      </div>

      <blockquote lang={verse.text ? language : undefined} className="mt-3 border-s-2 border-line ps-3 font-display text-base leading-snug wide-screen:text-lg ultra-wide:text-xl">
        {verse.text || game.unavailableVerse}
      </blockquote>

      {result.hints.length > 0 && (
        <div className="mt-3 space-y-1.5 text-xs text-muted">
          <p id={hintsLabelId} className="font-label">{hints.used}</p>
          <ul aria-labelledby={hintsLabelId} className="flex flex-wrap gap-1.5">
            {result.hints.map((hint) => (
              <li key={hint} className="rounded-full bg-page px-2 py-1">{hints.labels[hint]}</li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}
