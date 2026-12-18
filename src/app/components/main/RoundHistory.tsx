"use client";

import { DownOutlined } from "@ant-design/icons";
import { Card, Empty } from "antd";
import { useEffect, useState, useSyncExternalStore } from "react";
import { formatGameAge, getGameHistory, getServerGameHistory, restoreGameRounds, subscribeToGameHistory } from "@/features/game/history";
import type { HistoryRoundListProps } from "@/types/components/game";
import type { PlayedRound } from "@/types/game/history";
import { useSiteLanguage } from "../language/SiteLanguageProvider";
import RoundResultCard from "./game/RoundResultCard";
import styles from "./styles/RoundHistory.module.css";

function HistoryRoundList({ rounds }: HistoryRoundListProps) {
  const { text: { history, results } } = useSiteLanguage();
  const [playedRounds, setPlayedRounds] = useState<readonly PlayedRound[] | null>(null);

  useEffect(() => {
    let active = true;
    void restoreGameRounds(rounds).then((restored) => {
      if (active) setPlayedRounds(restored);
    });
    return () => { active = false; };
  }, [rounds]);

  if (!playedRounds) {
    return <p role="status" className="border-t border-line px-3 py-2 text-sm text-muted">{history.loadingRounds}</p>;
  }

  return (
    <ol aria-label={results.roundResults} className="grid gap-2 border-t border-line bg-page p-2">
      {playedRounds.map((round, index) => (
        <RoundResultCard key={index} {...round} roundNumber={index + 1} />
      ))}
    </ol>
  );
}

export default function RoundHistory() {
  const { language, text: { game: gameText, history }, formatNumber } = useSiteLanguage();
  const games = useSyncExternalStore(subscribeToGameHistory, getGameHistory, getServerGameHistory);
  const [now, setNow] = useState(Date.now);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());
  const hasGames = games.length > 0;

  useEffect(() => {
    if (!hasGames) return;

    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [hasGames]);

  return (
    <aside aria-labelledby="round-history-title">
      <Card className={styles.card} classNames={{ body: "compact:p-4! wide-screen:p-7! ultra-wide:p-8!" }}>
        <h2 id="round-history-title" className="border-b border-line pb-4 text-section-title font-bold compact:pb-3 compact:text-base wide-screen:pb-5 wide-screen:text-xl ultra-wide:pb-6 ultra-wide:text-2xl">{history.title}</h2>
        {hasGames ? (
          <ol aria-labelledby="round-history-title" className="mt-4 max-h-120 space-y-2 overflow-y-auto overscroll-contain pr-1">
            {games.map((game) => {
              const score = game.rounds.reduce((total, { result }) => total + result.score, 0);

              return (
                <li key={game.id}>
                  <details
                    className="group rounded-xl border border-line"
                    onToggle={(event) => {
                      const { open } = event.currentTarget;
                      setExpanded((current) => {
                        const next = new Set(current);
                        if (open) next.add(game.id);
                        else next.delete(game.id);
                        return next;
                      });
                    }}
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 [&::-webkit-details-marker]:hidden">
                      <span className="grid gap-1">
                        <span className="font-label">{history.playedRounds(game.rounds.length, game.roundCount)}</span>
                        <time dateTime={new Date(game.startedAt).toISOString()} className="text-xs text-muted">
                          {formatGameAge(game.startedAt, now, language)}
                        </time>
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-sm font-label text-brand">
                        <span className="tabular-nums">{formatNumber(score)} {gameText.points}</span>
                        <DownOutlined aria-hidden="true" className="text-xs transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                      </span>
                    </summary>

                    {expanded.has(game.id) && (
                      game.rounds.length > 0
                        ? <HistoryRoundList rounds={game.rounds} />
                        : <p className="border-t border-line px-3 py-2 text-sm text-muted">{history.empty}</p>
                    )}
                  </details>
                </li>
              );
            })}
          </ol>
        ) : (
          <Empty
            className={styles.empty}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={history.empty}
          />
        )}
      </Card>
    </aside>
  );
}
