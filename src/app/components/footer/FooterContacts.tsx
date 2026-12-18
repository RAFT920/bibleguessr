"use client";

import { GithubOutlined, InstagramOutlined, TelegramFilled } from "@ant-design/icons";
import { useSiteLanguage } from "../language/SiteLanguageProvider";

function GmailIcon() {
  return (
    <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="none">
      <path d="M3 19V5l9 6.5L21 5v14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const CONTACT_LINKS = [
  { name: "Telegram", href: process.env.NEXT_PUBLIC_BIBLEGUESSR_TELEGRAM_URL, Icon: TelegramFilled },
  { name: "Instagram", href: process.env.NEXT_PUBLIC_BIBLEGUESSR_INSTAGRAM_URL, Icon: InstagramOutlined },
  { name: "GitHub", href: process.env.NEXT_PUBLIC_BIBLEGUESSR_GITHUB_URL, Icon: GithubOutlined },
  { name: "Gmail", href: process.env.NEXT_PUBLIC_BIBLEGUESSR_GMAIL_URL, Icon: GmailIcon },
].filter(({ href }) => href);

export default function FooterContacts() {
  const { text: { footer } } = useSiteLanguage();

  if (CONTACT_LINKS.length === 0) return null;

  return (
    <div className="space-y-2">
      <p>{footer.feedback}</p>
      <ul aria-label={footer.contacts} className="flex flex-wrap gap-2">
        {CONTACT_LINKS.map(({ name, href, Icon }) => (
          <li key={name}>
            <a
              href={href}
              aria-label={name}
              className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-page text-lg text-brand transition-colors hover:border-brand hover:bg-brand hover:text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand wide-screen:size-12 wide-screen:text-xl ultra-wide:size-14 ultra-wide:text-2xl"
            >
              <Icon aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
