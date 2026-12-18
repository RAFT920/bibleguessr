import type { VerseReference } from "./verse";

export type Hint = "previous" | "next" | "testament" | "moreTime";

export type VerseScorer = (guess: VerseReference, answer: VerseReference) => number;
