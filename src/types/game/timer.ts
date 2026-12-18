export type RoundTimeLimit = number | "unlimited";
export type RoundTimerStatus = "running" | "finished" | "expired";

export type RoundTimerConfig = {
  durationSeconds: number;
  startsAt: number;
  deadline: number;
} | null;

export type RoundTiming = {
  openedAt: number;
  timer: RoundTimerConfig;
};

export type RoundTimeOption = {
  value: RoundTimeLimit;
  label: string;
};
