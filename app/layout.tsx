import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DemoBanner } from "@/components/system/DemoBanner";
import { ThemeProvider } from "@/components/system/ThemeProvider";
import { MobileNav } from "@/components/layout/MobileNav";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "LinguaBridge AI — Real-Time Multilingual Speech Communication",
  description:
    "Speak naturally in your language. Be understood everywhere. Real-time AI speech translation and interview practice platform with low latency and human-centered ethics.",
  keywords: [
    "real-time translation",
    "speech-to-speech",
    "Kannada to English translation",
    "multilingual speech AI",
    "interview practice",
    "voice translation",
    "LinguaBridge AI",
  ],
  authors: [{ name: "LinguaBridge AI" }],
  openGraph: {
    title: "LinguaBridge AI — Real-Time Multilingual Speech Communication",
    description:
      "Speak naturally in your language. Be understood everywhere. Real-time speech translation and AI interview practice.",
    url: "https://linguabridge.ai",
    siteName: "LinguaBridge AI",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LinguaBridge AI",
    description: "Speak naturally. Be understood everywhere.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

/** Applies the stored theme before first paint — prevents any flash. */
const noFlashScript = `
(function(){try{
var d=document.documentElement;
var t=localStorage.getItem('lb-theme')||'midnight';
var m=localStorage.getItem('lb-theme-mode')||'dark';
d.dataset.theme=t;
d.dataset.mode=(m==='system')?(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m;
if(localStorage.getItem('lb-reduced-motion')==='true'){d.dataset.reducedMotion='true';}
}catch(e){}})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="midnight" data-mode="dark" className="scroll-smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashScript }} />
      </head>
      <body
        className={`${inter.variable} ${jakarta.variable} font-sans bg-background text-white antialiased selection:bg-secondary/20 min-h-screen flex flex-col`}
      >
        <ThemeProvider>
          <Navbar />
          <div className="pt-[76px]">
            <DemoBanner />
          </div>
          <main className="flex-1 pt-4 pb-20 lg:pb-4">{children}</main>
          <Footer />
          <MobileNav />
        </ThemeProvider>
      </body>
    </html>
  );
}

