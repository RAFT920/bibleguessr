"use client";

import { theme } from "antd";
import type { ThemeConfig } from "antd";
import type { SiteTheme } from "@/types/theme";

export const ANT_THEMES = {
  light: {
    token: {
      colorPrimary: "#216b48",
      colorPrimaryHover: "#1b593c",
      colorPrimaryActive: "#164b32",
      colorPrimaryBg: "#e7f4eb",
      colorPrimaryBgHover: "#d8ecdf",
      colorTextPlaceholder: "#4d685b",
      colorTextDisabled: "#4d685b",
    },
  },
  dark: {
    algorithm: theme.darkAlgorithm,
    token: {
      colorBgBase: "#101a16",
      colorBgContainer: "#17251e",
      colorBgElevated: "#1d2e25",
      colorBgSpotlight: "#294436",
      colorBorder: "#628172",
      colorBorderSecondary: "#3b5448",
      colorText: "var(--color-ink)",
      colorTextSecondary: "var(--color-muted)",
      colorTextTertiary: "var(--color-muted)",
      colorTextPlaceholder: "var(--color-muted)",
      colorTextDisabled: "var(--color-muted)",
      colorPrimary: "#84d8aa",
      colorPrimaryHover: "#a2e6be",
      colorPrimaryActive: "#73c698",
      colorPrimaryBg: "#223b2f",
      colorPrimaryBgHover: "#2b4839",
      colorPrimaryBorder: "#84d8aa",
      colorFill: "#345447",
      colorFillSecondary: "#2b4839",
      colorFillTertiary: "#223b2f",
      colorFillQuaternary: "#1d2e25",
      colorSuccessBg: "#223b2f",
      colorSuccessBorder: "#3b7255",
      colorInfoBg: "#223b2f",
      colorInfoBorder: "#3b7255",
      colorWarningBg: "#3c2e1d",
      colorWarningBorder: "#785c30",
      colorErrorBg: "#3d2426",
      colorErrorBorder: "#8d5253",
    },
    components: {
      Button: { primaryColor: "var(--color-on-brand)" },
      Alert: { colorSuccess: "#84d8aa", colorInfo: "#84d8aa", colorWarning: "#efc88f", colorError: "#ffa6a1" },
    },
  },
} satisfies Record<SiteTheme, ThemeConfig>;
