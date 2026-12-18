import type { VersePromptProps } from "@/types/components/game";
import { useSiteLanguage } from "../../language/SiteLanguageProvider";

const FIRST_NEW_TESTAMENT_BOOK_ID = 40;

export default function VersePrompt({ round, revealedHints }: VersePromptProps) {
  const { text: { hints } } = useSiteLanguage();
  const { verse, language, previousVerseText, nextVerseText } = round;
  const showTestament = revealedHints.has("testament");
  const testament = verse.bookId < FIRST_NEW_TESTAMENT_BOOK_ID ? hints.oldTestament : hints.newTestament;

  return (
    <div className={`grid gap-2${showTestament ? " -mt-3" : ""}`}>
      <div aria-live="polite" className="w-full empty:sr-only">
        {showTestament && (
          <span className="inline-block rounded-full bg-page px-3 py-1 font-label text-ink">
            {testament}
          </span>
        )}
      </div>
      <div aria-live="polite" className="w-full empty:sr-only">
        {revealedHints.has("previous") && (
          <blockquote lang={language} className="rounded-xl border border-line px-4 py-3 text-base text-muted compact:px-3 compact:py-2">
            {previousVerseText}
          </blockquote>
        )}
      </div>

      <blockquote lang={language} className="w-full rounded-2xl border border-line bg-page p-5 font-display text-2xl leading-snug compact:p-4 compact:text-xl wide-screen:p-6 wide-screen:text-[28px] ultra-wide:p-7 ultra-wide:text-[32px]">
        {verse.text}
      </blockquote>

      <div aria-live="polite" className="w-full empty:sr-only">
        {revealedHints.has("next") && (
          <blockquote lang={language} className="rounded-xl border border-line px-4 py-3 text-base text-muted compact:px-3 compact:py-2">
            {nextVerseText}
          </blockquote>
        )}
      </div>
    </div>
  );
}
