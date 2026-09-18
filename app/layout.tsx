import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import IntelligenceBackground from "@/components/IntelligenceBackground";
import LanguageProvider from "@/components/i18n/LanguageProvider";
import T from "@/components/i18n/T";

export const metadata: Metadata = {
  title: "TechSprint — Learn Together. Build Together. Uplift Together.",
  description:
    "Official student-led technical & social community hub: workshops, hackathons, coding arena, tech talks, projects, certificates and placements.",
  keywords: [
    "student community",
    "coding club",
    "hackathons",
    "workshops",
    "technical community",
    "college tech ecosystem",
  ],
  openGraph: {
    title: "TechSprint Community",
    description: "Premier college technology ecosystem — Learn, Build, Connect, Create Impact.",
    type: "website",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: LanguageProvider sets lang/dir on <html> after
    // mount, which React would otherwise flag as a hydration difference.
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- App Router root layout: global font link */}
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <IntelligenceBackground />
        <LanguageProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-electric focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
          >
            <T k="action.skipToContent" />
          </a>
          <Navbar />
          <main
            id="main"
            className="relative z-10 mx-auto min-h-[70vh] w-full max-w-7xl px-4 pb-24 pt-28 sm:px-6 md:pb-16"
          >
            {children}
          </main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
