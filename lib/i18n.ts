export type Locale = "de" | "en";

export const LOCALES: Locale[] = ["de", "en"];
export const LOCALE_STORAGE_KEY = "deskcheckin-locale";

export function isLocale(value: unknown): value is Locale {
  return value === "de" || value === "en";
}

export function detectLocale(language: string | undefined): Locale {
  return language?.toLowerCase().startsWith("de") ? "de" : "en";
}

const messages = {
  de: {
    appName: "Desk Check-in",
    tagline: "QR-Code für den Check-in erzeugen",
    loginTitle: "Zugang",
    tokenLabel: "Zugangscode",
    tokenPlaceholder: "Gruppen-Token",
    login: "Anmelden",
    loginFailed: "Anmeldung fehlgeschlagen.",
    invalidToken: "Zugangscode ungültig.",
    rateLimited: "Zu viele Versuche. Bitte in {seconds} s erneut versuchen.",
    logout: "Abmelden",
    loading: "Laden…",
    language: "Sprache",
    theme: "Farbschema",
    themeLight: "Hell",
    themeDark: "Dunkel",
    themeAuto: "Auto",
    prefixLabel: "Kennung",
    showIdentifier: "Kennung anzeigen",
    hideIdentifier: "Kennung ausblenden",
    sideLabel: "Bereich",
    slotALabel: "Etage",
    slotBLabel: "Tischbereich",
    slotCLabel: "Tisch",
    twoDigitsHint: "Genau zwei Ziffern",
    prefixHint: "Buchstaben, Ziffern, _ und -",
    qrAlt: "QR-Code für den Check-in",
    qrPending: "Bitte alle Felder gültig ausfüllen.",
    payloadLabel: "Inhalt",
    groupLabel: "Gruppe",
  },
  en: {
    appName: "Desk Check-in",
    tagline: "Generate a QR code for check-in",
    loginTitle: "Access",
    tokenLabel: "Access token",
    tokenPlaceholder: "Group token",
    login: "Sign in",
    loginFailed: "Sign-in failed.",
    invalidToken: "Invalid access token.",
    rateLimited: "Too many attempts. Try again in {seconds} s.",
    logout: "Sign out",
    loading: "Loading…",
    language: "Language",
    theme: "Color scheme",
    themeLight: "Light",
    themeDark: "Dark",
    themeAuto: "Auto",
    prefixLabel: "Identifier",
    showIdentifier: "Show identifier",
    hideIdentifier: "Hide identifier",
    sideLabel: "Area",
    slotALabel: "Floor",
    slotBLabel: "Desk-area",
    slotCLabel: "Desk",
    twoDigitsHint: "Exactly two digits",
    prefixHint: "Letters, digits, _ and -",
    qrAlt: "Check-in QR code",
    qrPending: "Fill in every field with a valid value.",
    payloadLabel: "Payload",
    groupLabel: "Group",
  },
} as const;

export type MessageKey = keyof (typeof messages)["de"];

export function t(
  locale: Locale,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  let text: string = messages[locale][key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}
