"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  LOCALE_STORAGE_KEY,
  detectLocale,
  isLocale,
  t,
  type Locale,
  type MessageKey,
} from "@/lib/i18n";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);
const LOCALE_EVENT = "deskcheckin-locale";

function readLocale(): Locale {
  const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  if (isLocale(stored)) return stored;
  return detectLocale(window.navigator.language);
}

function subscribeLocale(onStoreChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === LOCALE_STORAGE_KEY || event.key === null) onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(LOCALE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LOCALE_EVENT, onStoreChange);
  };
}

function getServerLocale(): Locale {
  return "de";
}

function setLocale(next: Locale) {
  window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
  window.dispatchEvent(new Event(LOCALE_EVENT));
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    readLocale,
    getServerLocale,
  );

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <LocaleContext.Provider
      value={{
        locale,
        setLocale,
        t: (key, vars) => t(locale, key, vars),
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}

/** Inline before paint so the html lang matches the stored preference. */
export const localeBootScript = `(function(){try{var k=${JSON.stringify(LOCALE_STORAGE_KEY)};var p=localStorage.getItem(k);if(p!=="de"&&p!=="en"){p=(navigator.language||"").toLowerCase().indexOf("de")===0?"de":"en";}document.documentElement.lang=p;}catch(e){document.documentElement.lang="de";}})();`;
