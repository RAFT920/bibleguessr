"use client";

import { useSiteLanguage } from "../language/SiteLanguageProvider";
import FooterContacts from "./FooterContacts";

export default function SiteFooter() {
  const { text: { footer } } = useSiteLanguage();

  return (
    <footer className="border-t border-line bg-surface py-6 px-5 text-sm text-muted compact:py-5 wide-screen:py-8 wide-screen:text-base ultra-wide:py-9 ultra-wide:text-lg">
      <div className="grid gap-7 px-3 py-2 compact:gap-4 compact:px-3 game-wide:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] game-wide:px-6 wide-screen:gap-10 wide-screen:px-8 ultra-wide:gap-12 ultra-wide:px-10">
        <div className="space-y-2">
          <p className="font-label text-ink">©Bibleguessr 2026</p>
          <p>{footer.inspiration}</p>
          <p>{footer.mission}</p>
        </div>
        <FooterContacts />
      </div>
    </footer>
  );
}
