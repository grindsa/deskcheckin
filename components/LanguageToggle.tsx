"use client";

import { useLocale } from "./locale-provider";
import type { Locale } from "@/lib/i18n";

const OPTIONS: { value: Locale; label: string }[] = [
  { value: "de", label: "DE" },
  { value: "en", label: "EN" },
];

export function LanguageToggle() {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="inline-flex items-center gap-0.5 rounded-full border border-hairline bg-toggle-track p-1 text-xs font-medium"
    >
      {OPTIONS.map((option) => {
        const active = locale === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => setLocale(option.value)}
            className={[
              "rounded-full px-2.5 py-1 transition-colors duration-200",
              active
                ? "bg-toggle-active text-toggle-active-fg shadow-sm"
                : "text-muted hover:bg-surface hover:text-foreground",
            ].join(" ")}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
