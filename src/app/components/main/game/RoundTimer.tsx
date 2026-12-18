import { Select } from "antd";
import { useEffect, useEffectEvent, useState } from "react";
import { MESSAGES } from "@/features/language/messages";
import type { RoundTimeSelectProps, RoundTimerProps } from "@/types/components/game";
import type { RoundTimeLimit, RoundTimeOption, RoundTimerConfig, RoundTiming } from "@/types/game/timer";
import type { SiteLanguage } from "@/types/language";
import { useSiteLanguage } from "../../language/SiteLanguageProvider";
import styles from "../styles/RoundTimer.module.css";
import RoundStat from "./RoundStat";

const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
export const READING_DELAY_SECONDS = 2;
export const WARNING_THRESHOLD_SECONDS = 15;
export const MORE_TIME_DIVISOR = 3;
const PROGRESS_REFRESH_MS = 200;
const TIMER_OUTLINE = "M52 1H90a13 13 0 0 1 0 26H14a13 13 0 0 1 0-26H52Z";
export const DEFAULT_TIME_LIMIT = SECONDS_PER_MINUTE;
const TIME_LIMITS = [30, 60, 120, "unlimited"] as const;

export function getRoundTimeOptions(language: SiteLanguage): RoundTimeOption[] {
  return TIME_LIMITS.map((value) => ({ value, label: MESSAGES[language].timer.limits[value] }));
}

export function useRoundTimeSettings() {
  const [timeLimit, setTimeLimit] = useState<RoundTimeLimit>(DEFAULT_TIME_LIMIT);
  return { value: timeLimit, onChange: setTimeLimit };
}

export function createRoundTiming(timeLimit: RoundTimeLimit): RoundTiming {
  const openedAt = Date.now();
  if (timeLimit === "unlimited") return { openedAt, timer: null };

  const startsAt = openedAt + READING_DELAY_SECONDS * MILLISECONDS_PER_SECOND;
  return {
    openedAt,
    timer: {
      durationSeconds: timeLimit,
      startsAt,
      deadline: startsAt + timeLimit * MILLISECONDS_PER_SECOND,
    },
  };
}

export function RoundTimeSelect({ value, onChange }: RoundTimeSelectProps) {
  const { language, text: { timer } } = useSiteLanguage();

  return (
    <div className="min-w-0">
      <label htmlFor="round-time" className="mb-2 block font-label">{timer.roundTime}</label>
      <Select
        id="round-time"
        className="w-full"
        value={value}
        onChange={onChange}
        options={getRoundTimeOptions(language)}
        size="large"
      />
    </div>
  );
}

export function hasTimerExpired(timer: RoundTimerConfig) {
  return timer !== null && Date.now() >= timer.deadline;
}

export function getTimerExtension(timer: RoundTimerConfig) {
  if (timer === null) return null;

  const extraSeconds = timer.durationSeconds / MORE_TIME_DIVISOR;
  return {
    extraSeconds,
    timer: { ...timer, deadline: timer.deadline + extraSeconds * MILLISECONDS_PER_SECOND },
  };
}

export function getRoundElapsedSeconds(openedAt: number, timer: RoundTimerConfig, timedOut: boolean) {
  const startedAt = timer?.startsAt ?? openedAt;
  const finishedAt = timedOut && timer !== null ? timer.deadline : Date.now();
  return Math.floor(Math.max(0, finishedAt - startedAt) / MILLISECONDS_PER_SECOND);
}

export function formatTime(seconds: number) {
  const minutes = String(Math.floor(seconds / SECONDS_PER_MINUTE)).padStart(2, "0");
  const remainder = String(seconds % SECONDS_PER_MINUTE).padStart(2, "0");
  return `${minutes}:${remainder}`;
}

export function RoundTimer({ timer, status, onExpire }: RoundTimerProps) {
  const { text: { timer: timerText } } = useSiteLanguage();
  const startsAt = timer?.startsAt ?? null;
  const deadline = timer?.deadline ?? null;
  const [sampledAt, setSampledAt] = useState<number | null>(null);
  const [hasWarned, setHasWarned] = useState(false);
  const sampleTimer = useEffectEvent((now: number) => {
    if (timer === null || status !== "running") return 0;

    const remainingMs = timer.deadline - now;
    if (remainingMs <= 0) {
      onExpire();
      return 0;
    }

    if (!hasWarned && remainingMs <= WARNING_THRESHOLD_SECONDS * MILLISECONDS_PER_SECOND) {
      setHasWarned(true);
    }

    setSampledAt(now);
    return remainingMs;
  });

  useEffect(() => {
    if (startsAt === null || deadline === null || status !== "running") return;

    let active = true;
    let timeout: number;
    const tick = () => {
      if (!active) return;

      const now = Date.now();
      if (now < startsAt) {
        timeout = window.setTimeout(tick, startsAt - now);
        return;
      }

      const remainingMs = sampleTimer(now);
      if (remainingMs <= 0) return;

      const seconds = Math.ceil(remainingMs / MILLISECONDS_PER_SECOND);
      const nextSecondMs = remainingMs - (seconds - 1) * MILLISECONDS_PER_SECOND;
      timeout = window.setTimeout(tick, Math.min(PROGRESS_REFRESH_MS, nextSecondMs));
    };

    timeout = window.setTimeout(tick, Math.max(0, startsAt - Date.now()));
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [startsAt, deadline, status]);

  if (timer === null) {
    return <RoundStat role="timer" label={timerText.time} value={timerText.limits.unlimited} />;
  }

  const remainingMs = status === "expired"
    ? 0
    : sampledAt === null ? null : Math.max(0, timer.deadline - sampledAt);
  if (remainingMs === null) return null;

  const timeLabel = formatTime(Math.ceil(remainingMs / MILLISECONDS_PER_SECOND));
  const progress = Math.min(100, remainingMs / (timer.deadline - timer.startsAt) * 100);
  return (
    <RoundStat
      role="timer"
      aria-label={timerText.timeRemaining}
      label={timerText.time}
      value={timeLabel}
      className={`${styles.appear}${hasWarned ? ` ${styles.warning}` : ""}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 104 28"
        fill="none"
        strokeWidth={2}
        className="pointer-events-none absolute inset-0 size-full"
      >
        <path
          d={TIMER_OUTLINE}
          pathLength={100}
          strokeDasharray="100 100"
          strokeDashoffset={progress - 100}
          strokeLinecap="round"
          opacity={progress === 0 ? 0 : 1}
          className={`stroke-brand ${styles.progress}`}
        />
      </svg>
    </RoundStat>
  );
}
