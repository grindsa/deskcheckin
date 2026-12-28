import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { BuildVersion } from "@/components/BuildVersion";
import { LocaleProvider, localeBootScript } from "@/components/locale-provider";
import {
  ThemeProvider,
  themeBootScript,
} from "@/components/theme-provider";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Desk Check-in",
  applicationName: "Desk Check-in",
  description: "Generate a QR code for desk check-in",
  robots: { index: false, follow: false },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1f6f78" },
    { media: "(prefers-color-scheme: dark)", color: "#172024" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="de"
      className={`${outfit.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <script dangerouslySetInnerHTML={{ __html: localeBootScript }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider>
          <LocaleProvider>{children}</LocaleProvider>
        </ThemeProvider>
        <BuildVersion />
      </body>
    </html>
  );
}
