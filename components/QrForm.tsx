"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import { AppChrome } from "@/components/AppChrome";
import { useLocale } from "@/components/locale-provider";
import {
  DEFAULT_PREFIX,
  DEFAULT_SIDE,
  FIXED_D,
  PLACEHOLDER_SLOT_A,
  PLACEHOLDER_SLOT_B,
  PLACEHOLDER_SLOT_C,
  PREFIX_MAX_LENGTH,
  SIDE_OPTIONS,
  buildPayload,
  isTwoDigits,
  isValidPrefix,
  sanitizeTwoDigits,
  type SideOption,
} from "@/lib/payload";

export function QrForm({ groupName }: { groupName: string }) {
  const router = useRouter();
  const { t } = useLocale();
  const prefixId = useId();
  const sideId = useId();
  const slotAId = useId();
  const slotBId = useId();
  const slotCId = useId();

  const [prefix, setPrefix] = useState(DEFAULT_PREFIX);
  const [showIdentifier, setShowIdentifier] = useState(false);
  const [side, setSide] = useState<SideOption>(DEFAULT_SIDE);
  const [slotA, setSlotA] = useState("");
  const [slotB, setSlotB] = useState("");
  const [slotC, setSlotC] = useState("");
  const [qr, setQr] = useState<{ payload: string; url: string } | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const payload = useMemo(
    () => buildPayload({ prefix, side, slotA, slotB, slotC }),
    [prefix, side, slotA, slotB, slotC],
  );

  useEffect(() => {
    let cancelled = false;
    if (!payload) return;
    void QRCode.toDataURL(payload, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 320,
      color: { dark: "#111111", light: "#ffffff" },
    }).then((url) => {
      if (!cancelled) setQr({ payload, url });
    });
    return () => {
      cancelled = true;
    };
  }, [payload]);

  const qrDataUrl = payload && qr?.payload === payload ? qr.url : null;

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const prefixInvalid = prefix.length > 0 && !isValidPrefix(prefix);
  const identifierVisible = showIdentifier || prefixInvalid;
  const slotAInvalid = slotA.length > 0 && !isTwoDigits(slotA);
  const slotBInvalid = slotB.length > 0 && !isTwoDigits(slotB);
  const slotCInvalid = slotC.length > 0 && !isTwoDigits(slotC);

  return (
    <main className="relative mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col px-4 py-12 sm:px-6">
      <AppChrome />

      <div className="mt-10 flex flex-1 flex-col gap-8">
        <header className="text-center">
          <p className="text-3xl font-semibold tracking-tight text-accent sm:text-4xl">
            {t("appName")}
          </p>
          <p className="mt-2 text-sm text-muted">{t("tagline")}</p>
          <p className="mt-1 text-xs text-muted">
            {t("groupLabel")}: {groupName}
          </p>
        </header>

        <form
          className="flex flex-col gap-4 rounded-2xl border border-hairline bg-panel p-4 sm:p-5"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="flex flex-col gap-4 font-mono text-sm">
            {identifierVisible ? (
              <Field
                id={prefixId}
                label={t("prefixLabel")}
                hint={prefixInvalid ? t("prefixHint") : undefined}
                invalid={prefixInvalid}
                align="start"
              >
                <input
                  id={prefixId}
                  value={prefix}
                  maxLength={PREFIX_MAX_LENGTH}
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) => setPrefix(e.target.value)}
                  className={inputClass(prefixInvalid, "w-full")}
                />
              </Field>
            ) : null}
            <div className="flex flex-wrap items-end justify-between gap-x-1 gap-y-3 sm:flex-nowrap sm:gap-2">
              <Field id={sideId} label={t("sideLabel")}>
                <select
                  id={sideId}
                  value={side}
                  onChange={(e) => setSide(e.target.value as SideOption)}
                  className={inputClass(false, "w-[3.75rem] sm:w-[4.5rem]")}
                >
                  {SIDE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </Field>
              <span className="pb-3 text-muted">.</span>
              <Field
                id={slotAId}
                label={t("slotALabel")}
                hint={slotAInvalid ? t("twoDigitsHint") : undefined}
                invalid={slotAInvalid}
              >
                <input
                  id={slotAId}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={2}
                  placeholder={PLACEHOLDER_SLOT_A}
                  value={slotA}
                  onChange={(e) => setSlotA(sanitizeTwoDigits(e.target.value))}
                  className={inputClass(slotAInvalid, "w-[3.35rem] text-center sm:w-[4.25rem]")}
                />
              </Field>
              <span className="pb-3 text-muted">.</span>
              <Field
                id={slotBId}
                label={t("slotBLabel")}
                hint={slotBInvalid ? t("twoDigitsHint") : undefined}
                invalid={slotBInvalid}
              >
                <input
                  id={slotBId}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={2}
                  placeholder={PLACEHOLDER_SLOT_B}
                  value={slotB}
                  onChange={(e) => setSlotB(sanitizeTwoDigits(e.target.value))}
                  className={inputClass(slotBInvalid, "w-[3.35rem] text-center sm:w-[4.25rem]")}
                />
              </Field>
              <span className="pb-3 text-muted">.</span>
              <span className="rounded-lg bg-surface px-1.5 py-3 text-muted sm:px-2">
                {FIXED_D}
              </span>
              <Field
                id={slotCId}
                label={t("slotCLabel")}
                hint={slotCInvalid ? t("twoDigitsHint") : undefined}
                invalid={slotCInvalid}
              >
                <input
                  id={slotCId}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={2}
                  placeholder={PLACEHOLDER_SLOT_C}
                  value={slotC}
                  onChange={(e) => setSlotC(sanitizeTwoDigits(e.target.value))}
                  className={inputClass(slotCInvalid, "w-[3.35rem] text-center sm:w-[4.25rem]")}
                />
              </Field>
            </div>
            <button
              type="button"
              onClick={() => {
                if (identifierVisible) {
                  if (!isValidPrefix(prefix)) setPrefix(DEFAULT_PREFIX);
                  setShowIdentifier(false);
                  return;
                }
                setShowIdentifier(true);
              }}
              className="self-start text-xs text-muted underline-offset-4 hover:text-foreground hover:underline"
            >
              {identifierVisible ? t("hideIdentifier") : t("showIdentifier")}
            </button>
          </div>
        </form>

        <section className="flex flex-col items-center gap-3 rounded-2xl border border-hairline bg-panel p-5">
          {qrDataUrl && payload ? (
            <>
              {/* Data URL from the qrcode library; next/image is unnecessary here. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={t("qrAlt")}
                width={320}
                height={320}
                className="h-auto w-full max-w-[320px] rounded-xl bg-white p-2"
              />
              <p className="text-xs uppercase tracking-wide text-muted">
                {t("payloadLabel")}
              </p>
              <p className="text-center font-mono text-sm">{payload}</p>
            </>
          ) : (
            <p className="py-16 text-center text-sm text-muted">{t("qrPending")}</p>
          )}
        </section>

        <button
          type="button"
          onClick={() => void logout()}
          disabled={loggingOut}
          className="self-center text-sm text-muted underline-offset-4 hover:text-foreground hover:underline disabled:opacity-50"
        >
          {t("logout")}
        </button>
      </div>
    </main>
  );
}

function inputClass(invalid: boolean, extra: string) {
  return [
    "rounded-xl border bg-panel-strong px-2 py-3 text-base outline-none ring-accent placeholder:text-muted/55 focus:placeholder:text-transparent focus:ring-2 sm:px-3",
    invalid ? "border-danger" : "border-hairline",
    extra,
  ].join(" ");
}

function Field({
  id,
  label,
  hint,
  invalid,
  align = "center",
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  invalid?: boolean;
  align?: "center" | "start";
  children: ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      className={`flex shrink-0 flex-col gap-1 ${align === "start" ? "items-stretch" : "items-center"}`}
    >
      <span className="whitespace-nowrap text-[0.65rem] font-medium uppercase tracking-wide text-muted sm:text-[0.7rem]">
        {label}
      </span>
      {children}
      {hint ? (
        <span className={`text-[0.7rem] ${invalid ? "text-danger" : "text-muted"}`}>
          {hint}
        </span>
      ) : null}
    </label>
  );
}
