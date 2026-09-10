"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Mic, History, Sparkles, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/translator", label: "Translate", icon: Mic },
  { href: "/sessions", label: "History", icon: History },
  { href: "/interview-practice", label: "Practice", icon: Sparkles },
  { href: "/dashboard", label: "Profile", icon: User },
];

/** App-like bottom navigation for mobile (requirement 31). */
export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 glass-panel border-t border-white/10 rounded-t-none safe-area-bottom"
    >
      <ul className="flex items-stretch justify-around px-1 pt-1.5 pb-1.5">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 py-1.5 rounded-xl text-[10px] font-medium transition-colors min-h-[52px] justify-center",
                  active ? "text-secondary" : "text-muted hover:text-white"
                )}
              >
                <span
                  className={cn(
                    "w-9 h-8 rounded-lg flex items-center justify-center transition-colors",
                    active && "bg-secondary/15"
                  )}
                >
                  <Icon className="w-4.5 h-4.5 w-[18px] h-[18px]" aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
