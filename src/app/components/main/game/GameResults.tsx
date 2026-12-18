import { Button } from "antd";
import type { GameResultsProps } from "@/types/components/game";
import { useSiteLanguage } from "../../language/SiteLanguageProvider";
import RoundResultCard from "./RoundResultCard";

export default function GameResults({ session, summary, onClose }: GameResultsProps) {
  const { text: { game, results: copy }, formatNumber } = useSiteLanguage();
  const { rounds } = session;
  const { results, contentHeight } = summary;
  const totalScore = results.reduce((total, result) => total + result.score, 0);
  const viewportLimit = "calc(100dvh - 112px)";
  const maxHeight = contentHeight ? `min(${contentHeight}px, ${viewportLimit})` : viewportLimit;

  return (
    <section className="flex min-h-0 flex-col gap-3 text-ink" style={{ maxHeight }}>
      <p className="shrink-0 rounded-xl bg-page px-4 py-2 font-label text-muted">
        {copy.totalScore} <strong className="text-ink tabular-nums">{formatNumber(totalScore)}</strong>
      </p>

      <ol
        aria-label={copy.roundResults}
        tabIndex={0}
        className="min-h-0 flex-auto space-y-3 overflow-y-auto overscroll-contain pr-2"
      >
        {results.map((result, index) => (
          <RoundResultCard
            key={index}
            verse={rounds[index].verse}
            language={rounds[index].language}
            result={result}
            roundNumber={index + 1}
          />
        ))}
      </ol>

      <div className="flex shrink-0 justify-end">
        <Button type="primary" onClick={onClose}>{game.close}</Button>
      </div>
    </section>
  );
}
