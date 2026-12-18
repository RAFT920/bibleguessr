"use client";

import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { Button, Select, Tooltip } from "antd";
import type { SiteLanguage } from "@/types/language";
import type { SiteTheme } from "@/types/theme";
import { setSiteLanguage, useSiteLanguage } from "../language/SiteLanguageProvider";
import { setSiteTheme, useSiteTheme } from "../theme/SiteThemeProvider";
import BookIcon from "./BookIcon";
import styles from "./SiteHeader.module.css";

export default function SiteHeader() {
  const siteTheme = useSiteTheme();
  const { language, text: { navigation } } = useSiteLanguage();

  return (
    <header className="border-b border-line bg-surface">
      <div className="site-container flex min-h-19 flex-wrap items-center gap-x-5 gap-y-3 py-3.5 compact:gap-x-2 compact:gap-y-2 compact:py-2.5 header-wide:flex-nowrap header-wide:gap-7 header-wide:py-0 wide-screen:min-h-22 wide-screen:gap-9 ultra-wide:min-h-25 ultra-wide:gap-10">
        <span className="flex items-center gap-2.5 text-section-title font-wordmark whitespace-nowrap compact:gap-1.5 compact:text-base compact:[&>img]:size-8 wide-screen:gap-3 wide-screen:text-[21px] wide-screen:[&>img]:size-11 ultra-wide:text-2xl ultra-wide:[&>img]:size-13">
          <BookIcon />
          BibleGuessr
        </span>
        <nav className={`${styles.navigation} order-1 flex basis-full flex-wrap items-center gap-2 compact:gap-1 header-wide:order-0 header-wide:basis-auto`} aria-label={navigation.main}>
          <Button className={styles.home} type="text" aria-current="page">{navigation.home}</Button>
          <Tooltip title={navigation.comingSoon} placement="bottom" trigger={["hover", "focus"]}>
            <Button type="text">{navigation.leaderboard}</Button>
          </Tooltip>
          <Tooltip title={navigation.comingSoon} placement="bottom" trigger={["hover", "focus"]}>
            <Button type="text">Bibleguessr 2.0</Button>
          </Tooltip>
        </nav>
        <div className={`${styles.settings} flex flex-wrap items-center justify-between gap-2 compact:ml-8 game-wide:ms-auto`}>
          <Select<SiteLanguage>
            aria-label={navigation.interfaceLanguage}
            value={language}
            onChange={setSiteLanguage}
            className="w-15 bg-transparent wide-screen:w-17 ultra-wide:w-19"
            options={[
              { value: "en", label: "en", title: "English" },
              { value: "uk", label: "uk", title: "Українська" },
              { value: "ru", label: "ru", title: "Русский" },
            ]}
          />
          <Select<SiteTheme>
            aria-label={navigation.theme}
            value={siteTheme}
            onChange={setSiteTheme}
            className="w-15 bg-transparent wide-screen:w-17 ultra-wide:w-19"
            options={[
              {
                value: "light",
                label: <SunOutlined aria-label={navigation.lightTheme} />,
                title: navigation.lightTheme,
              },
              {
                value: "dark",
                label: <MoonOutlined aria-label={navigation.darkTheme} />,
                title: navigation.darkTheme,
              },
            ]}
          />
        </div>
      </div>
    </header>
  );
}
