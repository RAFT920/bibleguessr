import { UpOutlined } from "@ant-design/icons";
import { Button, Dropdown } from "antd";
import { useState } from "react";
import type { RoundHintsProps } from "@/types/components/game";
import type { Hint } from "@/types/game/scoring";
import { HINT_COST_PERCENT } from "@/features/game/scoring";
import { useSiteLanguage } from "../../language/SiteLanguageProvider";
import styles from "../styles/RoundHints.module.css";

export function useRoundHints() {
  const [revealedHints, setRevealedHints] = useState<ReadonlySet<Hint>>(() => new Set<Hint>());

  function revealHint(hint: Hint) {
    setRevealedHints((current) => new Set(current).add(hint));
  }

  return { revealedHints, revealHint };
}

export default function RoundHints({
  round,
  revealedHints,
  extraTimeSeconds,
  locked,
  canReveal,
  onReveal,
}: RoundHintsProps) {
  const { text: { hints, timer } } = useSiteLanguage();
  const { previousVerseText, nextVerseText } = round;

  const options = [
    { key: "previous", available: previousVerseText !== null },
    { key: "next", available: nextVerseText !== null },
    { key: "testament", available: true },
    { key: "moreTime", available: extraTimeSeconds !== null },
  ] as const;

  const items = options.map(({ key, available }) => {
    const disabled = locked || !available || revealedHints.has(key);
    const price = `−${HINT_COST_PERCENT[key]}% ${hints.points}`;
    const details = key === "moreTime" && extraTimeSeconds !== null
      ? `+${extraTimeSeconds} ${timer.seconds}, ${price}`
      : price;

    return {
      key,
      label: `${hints.labels[key]} (${details})`,
      disabled,
      onClick: () => {
        if (!disabled && canReveal()) onReveal(key);
      },
    };
  });

  return (
    <Dropdown
      trigger={["click"]}
      placement="topLeft"
      disabled={items.every((item) => item.disabled)}
      autoFocus
      menu={{ items }}
    >
      <Button
        aria-haspopup="menu"
        className={styles.trigger}
        htmlType="button"
        color="primary"
        variant="filled"
        size="medium"
        icon={<UpOutlined aria-hidden="true" />}
        iconPlacement="end"
      >
        {hints.title}
      </Button>
    </Dropdown>
  );
}
