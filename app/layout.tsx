import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Background from "@/components/Background";
import EarthBackground from "@/components/cosmos/EarthBackground";

export const metadata: Metadata = {
  title: "TechSprint - Learn Together. Build Together. Uplift Together.",
  description: "Official student-led technical & social community hub: workshops, hackathons, coding arena, tech talks, projects, certificates and placements.",
  openGraph: { title: "TechSprint Community", description: "Premium college community command center.", type: "website" },
  icons: { icon: "/favicon.svg" }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Background />
        <EarthBackground />
        <Navbar />
        <main className="relative z-10 mx-auto min-h-[70vh] w-full max-w-7xl px-4 pb-16 pt-24 sm:px-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
