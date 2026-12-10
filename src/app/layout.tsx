import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Manrope } from "next/font/google";
import { langBootScript } from "@/lib/i18n/I18nProvider";
import { Providers } from "./providers";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-ar",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GEDAMAK — File d’attente numérique",
  description: "Prenez votre ticket à distance, suivez votre tour en direct et présentez-vous au bon moment.",
  applicationName: "GEDAMAK",
  openGraph: {
    title: "GEDAMAK — قدّامك",
    description: "Votre temps compte. Attendez autrement. · وقتك مهم، وانتظارك أصبح أكثر ذكاءً.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#06402f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" dir="ltr" className={`${manrope.variable} ${plexArabic.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: langBootScript }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
