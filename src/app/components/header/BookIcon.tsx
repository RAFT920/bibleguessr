import Image from "next/image";
import type { BookIconProps } from "@/types/components/header";

export default function BookIcon({ size = 36 }: BookIconProps) {
  return (
    <Image
      src="/bibleguessr-logo.png"
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-xl bg-brand/10 dark:bg-transparent dark:invert"
    />
  );
}
