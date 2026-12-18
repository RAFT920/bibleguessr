export type Verse = {
  bookId: number;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
};

export type VerseReference = Pick<Verse, "bookId" | "chapter" | "verse">;
