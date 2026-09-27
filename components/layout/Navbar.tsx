"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mic, Menu, X, Command } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ThemeMenu } from "@/components/system/ThemeSwitcher";
import { ConnectionStatus } from "@/components/system/ConnectionStatus";
import { CommandPalette, useCommandPalette } from "@/components/system/CommandPalette";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const palette = useCommandPalette();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Live Translator", href: "/translator", highlight: true },
    { name: "Interview Practice", href: "/interview-practice" },
    { name: "Meeting Mode", href: "/meeting" },
    { name: "Languages", href: "/languages" },
    { name: "Features", href: "/features" },
    { name: "Pricing", href: "/pricing" },
  ];

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300 ease-out-expo",
          isScrolled ? "glass-panel rounded-none border-x-0 border-t-0 shadow-glass py-2.5" : "bg-transparent py-4"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          {/* Brand */}
          <Link href="/" className="group flex items-center transition-transform hover:scale-[1.02]" aria-label="LinguaBridge AI home">
            <Logo />
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-1 bg-white/4 border border-white/8 p-1 rounded-full backdrop-blur-md">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-xs font-medium transition-all",
                    isActive
                      ? "bg-white/10 text-white border border-white/10"
                      : link.highlight
                      ? "text-secondary hover:text-white hover:bg-secondary/10"
                      : "text-gray-300 hover:text-white hover:bg-white/6"
                  )}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right cluster */}
          <div className="hidden md:flex items-center gap-2">
            <ConnectionStatus />
            <button
              onClick={palette.toggle}
              aria-label="Open command palette"
              title="Command palette (Ctrl+K)"
              className="h-9 px-2.5 rounded-xl flex items-center gap-1.5 text-muted hover:text-white hover:bg-white/8 border border-white/10 transition-all"
            >
              <Command className="w-3.5 h-3.5" aria-hidden />
              <kbd className="text-[10px] font-mono">K</kbd>
            </button>
            <ThemeMenu />
            <Link href="/dashboard">
              <Button variant="secondary" size="sm" className="text-xs">Dashboard</Button>
            </Link>
            <Link href="/translator">
              <Button variant="glow" size="sm" className="text-xs font-semibold">
                <Mic className="w-3.5 h-3.5 mr-1 text-black" aria-hidden />
                Start Translating
              </Button>
            </Link>
          </div>

          {/* Mobile toggle */}
          <div className="md:hidden flex items-center gap-2">
            <ThemeMenu />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/6 border border-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-surface/95 backdrop-blur-2xl border-b border-white/10 px-5 py-5 space-y-4 animate-fade-up">
            <ConnectionStatus />
            <nav aria-label="Mobile" className="flex flex-col space-y-1.5">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={cn(
                    "px-4 py-2.5 rounded-xl text-sm font-medium",
                    pathname === link.href
                      ? "bg-secondary/15 text-secondary border border-secondary/30"
                      : "text-gray-300 hover:bg-white/6"
                  )}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
            <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
              <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="secondary" className="w-full text-sm">Dashboard &amp; History</Button>
              </Link>
              <Link href="/translator" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="glow" className="w-full text-sm">
                  <Mic className="w-4 h-4 mr-2 text-black" aria-hidden />
                  Start Translating Now
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>
      <CommandPalette />
    </>
  );
}

