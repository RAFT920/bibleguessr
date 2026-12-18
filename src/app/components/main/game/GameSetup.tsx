"use client";

import { Alert, Button, Card, Select } from "antd";
import { useState } from "react";
import type { BibleTranslationId } from "@/types/game/bible";
import type { GameSession, RoundStartStatus } from "@/types/game/round";
import { recordGameStart } from "@/features/game/history";
import { BIBLE_TRANSLATION_OPTIONS } from "@/features/game/translations";
import { useBibleTranslation } from "@/features/game/translationPreference";
import { getRandomRounds } from "@/features/game/verses";
import BookIcon from "../../header/BookIcon";
import { useSiteLanguage } from "../../language/SiteLanguageProvider";
import GameModal, { RoundCountSelect, useRoundCountSettings } from "./GameModal";
import GameRules from "./GameRules";
import { createRoundTiming, RoundTimeSelect, useRoundTimeSettings } from "./RoundTimer";
import styles from "../styles/GameSetup.module.css";

export default function GameSetup() {
  const { text: { setup } } = useSiteLanguage();
  const [session, setSession] = useState<GameSession | null>(null);
  const { translation, setTranslation } = useBibleTranslation();
  const timeSelectProps = useRoundTimeSettings();
  const countSelectProps = useRoundCountSettings();
  const [startStatus, setStartStatus] = useState<RoundStartStatus>("idle");

  async function startGame() {
    const startedAt = Date.now();
    setStartStatus("loading");
    try {
      const timeLimit = timeSelectProps.value;
      const { books, rounds } = await getRandomRounds(translation, countSelectProps.value);
      const historyId = recordGameStart(startedAt, rounds.length);
      setSession({ historyId, translation, books, rounds, timeLimit, firstTiming: createRoundTiming(timeLimit) });
      setStartStatus("idle");
    } catch {
      setStartStatus("error");
    }
  }

  return (
    <section aria-labelledby="game-title" className={`${styles.gradient} rounded-game-panel border border-line p-[clamp(24px,5vw,58px)] compact:rounded-2xl compact:p-4 wide-screen:p-16 ultra-wide:p-18`}>
      <div className="mb-4.5 compact:mb-3 compact:[&>img]:size-17 wide-screen:mb-5 wide-screen:[&>img]:size-23 ultra-wide:mb-6 ultra-wide:[&>img]:size-27">
        <BookIcon size={80} />
      </div>
      <h1 id="game-title" className="font-display text-game-title compact:text-[40px] wide-screen:text-[104px] ultra-wide:text-[120px]">{setup.titleFirstLine}<br />{setup.titleSecondLine}</h1>
      <div className="flex flex-row justify-between mt-3.5 mb-6 text-base text-muted compact:mb-4 compact:gap-2 compact:text-sm wide-screen:mt-4 wide-screen:mb-7 wide-screen:text-lg ultra-wide:mb-8 ultra-wide:text-xl">
        <p className="max-w-[34ch]">
          {setup.description}
        </p>
        <GameRules />
      </div>
      <Card className={`${styles.card} @container max-w-xl wide-screen:max-w-2xl ultra-wide:max-w-3xl`} classNames={{ body: "compact:p-4! wide-screen:p-7! ultra-wide:p-8!" }}>
        <div className="grid grid-cols-2 gap-3 compact:gap-2 @min-[31rem]:grid-cols-[2.5fr_1fr_1fr]">
          <div className="col-span-2 min-w-0 @min-[31rem]:col-span-1">
            <label htmlFor="bible-translation" className="mb-2 block font-label">{setup.translation}</label>
            <Select<BibleTranslationId>
              id="bible-translation"
              className={`${styles.translation} w-full`}
              value={translation}
              onChange={setTranslation}
              options={BIBLE_TRANSLATION_OPTIONS}
              disabled={startStatus === "loading"}
              size="large"
            />
          </div>
          <RoundTimeSelect {...timeSelectProps} />
          <RoundCountSelect {...countSelectProps} />
        </div>
        <Button
          className={`${styles.start} mt-3.5 wide-screen:mt-4 wide-screen:h-11! ultra-wide:h-12!`}
          type="primary"
          size="large"
          aria-haspopup="dialog"
          onClick={startGame}
          loading={startStatus === "loading"}
          block
        >
          {setup.start}
        </Button>
        {startStatus === "error" && (
          <Alert className="mt-3" type="error" title={setup.loadError} showIcon />
        )}
      </Card>
      <GameModal session={session} onClose={() => setSession(null)} />
    </section>
  );
}
