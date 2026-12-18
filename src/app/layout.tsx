import type { Metadata } from "next";
import { DEFAULT_SITE_LANGUAGE, INITIALIZE_SITE_LANGUAGE } from "@/features/language/preference";
import { INITIALIZE_SITE_THEME } from "@/features/theme/preference";
import SiteLanguageProvider from "./components/language/SiteLanguageProvider";
import SiteThemeProvider from "./components/theme/SiteThemeProvider";
import "antd/dist/antd.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "BibleGuessr",
  description: "Read a Bible verse and guess where it is found.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={DEFAULT_SITE_LANGUAGE} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${INITIALIZE_SITE_THEME}\n${INITIALIZE_SITE_LANGUAGE}` }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-page font-sans text-base text-ink">
        <SiteLanguageProvider>
          <SiteThemeProvider>{children}</SiteThemeProvider>
        </SiteLanguageProvider>
      </body>
    </html>
  );
}
