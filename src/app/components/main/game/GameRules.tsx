import { Button, Modal } from "antd";
import { useState } from "react";
import { MAX_GAMES } from "@/features/game/historyData";
import { BOOK_MIN_SCORE, CHAPTER_MIN_SCORE, HINT_COST_PERCENT, MAX_SCORE } from "@/features/game/scoring";
import { LOCALES } from "@/features/language/messages";
import { useSiteLanguage } from "../../language/SiteLanguageProvider";
import { DEFAULT_ROUND_COUNT, ROUND_COUNT_OPTIONS } from "./GameModal";
import { DEFAULT_TIME_LIMIT, getRoundTimeOptions, MORE_TIME_DIVISOR, READING_DELAY_SECONDS, WARNING_THRESHOLD_SECONDS } from "./RoundTimer";

const SCORE_RANGES = [
  { id: "exact", min: MAX_SCORE, max: MAX_SCORE },
  { id: "chapter", min: CHAPTER_MIN_SCORE, max: MAX_SCORE - 1 },
  { id: "book", min: BOOK_MIN_SCORE, max: CHAPTER_MIN_SCORE - 1 },
  { id: "differentBook", min: 0, max: BOOK_MIN_SCORE - 1 },
] as const;

const HINTS = ["previous", "next", "testament", "moreTime"] as const;

export default function GameRules() {
  const { language, text: { game, hints, rules, timer }, formatNumber } = useSiteLanguage();
  const [open, setOpen] = useState(false);
  const optionList = new Intl.ListFormat(LOCALES[language], { type: "disjunction" });
  const roundCounts = optionList.format(ROUND_COUNT_OPTIONS.map(({ label }) => label));
  const timeLimits = optionList.format(getRoundTimeOptions(language).map(({ label }) => label));

  function closeRules() {
    setOpen(false);
  }

  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>{rules.button}</Button>
      <Modal
        title={rules.title}
        className="wide-screen:w-175! ultra-wide:w-200!"
        classNames={{ container: "compact:p-4! wide-screen:p-7! ultra-wide:p-8!", title: "wide-screen:text-lg! ultra-wide:text-xl!" }}
        open={open}
        onCancel={closeRules}
        closable={{ "aria-label": game.close }}
        footer={<Button onClick={closeRules}>{game.close}</Button>}
        centered
        width={620}
        destroyOnHidden
      >
        <div
          role="region"
          aria-label={rules.details}
          tabIndex={0}
          className="max-h-[calc(100dvh-9rem)] space-y-4 overflow-y-auto overscroll-contain pe-2 text-sm leading-relaxed text-ink wide-screen:space-y-5 wide-screen:text-base ultra-wide:space-y-6 ultra-wide:text-lg ultra-wide:[&_h2]:text-xl"
        >
          <section className="space-y-2">
            <h2 className="text-base font-semibold">{rules.howToPlay}</h2>
            <p>{rules.setup(roundCounts, DEFAULT_ROUND_COUNT)}</p>
            <p>{rules.play}</p>
          </section>

          <section className="space-y-2 border-t border-line pt-4">
            <h2 className="text-base font-semibold">{rules.timer}</h2>
            <p>{rules.timing(timeLimits, timer.limits[DEFAULT_TIME_LIMIT], READING_DELAY_SECONDS, WARNING_THRESHOLD_SECONDS)}</p>
            <p>{rules.timeout}</p>
            <ul className="list-disc space-y-1 ps-5">
              {rules.incomplete.map(({ title, description }) => (
                <li key={title}><strong>{title}</strong> {description}</li>
              ))}
            </ul>
          </section>

          <section className="space-y-2 border-t border-line pt-4">
            <h2 className="text-base font-semibold">{rules.scoring}</h2>
            <p>{rules.scoreExplanation}</p>
            <table className="w-full">
              <thead className="bg-page">
                <tr>
                  <th scope="col" className="px-2 py-1.5 text-start font-semibold">{rules.guess}</th>
                  <th scope="col" className="px-2 py-1.5 text-end font-semibold">{rules.basePoints}</th>
                </tr>
              </thead>
              <tbody>
                {SCORE_RANGES.map(({ id, min, max }) => (
                  <tr key={id} className="border-b border-line">
                    <th scope="row" className="px-2 py-1.5 text-start font-normal">{rules.scoreRanges[id]}</th>
                    <td className="px-2 py-1.5 text-end whitespace-nowrap tabular-nums">
                      {min === max ? formatNumber(max) : `${formatNumber(min)}–${formatNumber(max)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>{rules.totalScore}</p>
          </section>

          <section className="space-y-2 border-t border-line pt-4">
            <h2 className="text-base font-semibold">{hints.title}</h2>
            <p>{rules.hintsAvailability}</p>
            <ul className="list-disc space-y-1 ps-5">
              {HINTS.map((id) => (
                <li key={id}>
                  <strong>{hints.labels[id]} (−{HINT_COST_PERCENT[id]}%).</strong>{" "}
                  {id === "moreTime" ? rules.hintDescriptions.moreTime(MORE_TIME_DIVISOR) : rules.hintDescriptions[id]}
                </li>
              ))}
            </ul>
            <p>{rules.penalties(HINT_COST_PERCENT.previous + HINT_COST_PERCENT.next)}</p>
          </section>

          <section className="space-y-2 border-t border-line pt-4">
            <h2 className="text-base font-semibold">{rules.results}</h2>
            <p>{rules.resultsExplanation}</p>
            <p>{rules.history(MAX_GAMES)}</p>
          </section>
        </div>
      </Modal>
    </>
  );
}
