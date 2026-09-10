"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Mic,
  Sparkles,
  History,
  Activity,
  Settings,
  Languages,
  CircleHelp,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { ConnectionStatus } from "@/components/system/ConnectionStatus";
import { cn } from "@/lib/utils";

const navSections = [
  {
    title: "Workspace",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Translator", href: "/translator", icon: Mic },
      { label: "Interview Practice", href: "/interview-practice", icon: Sparkles },
      { label: "History", href: "/sessions", icon: History },
      { label: "Analytics", href: "/analytics", icon: Activity },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Languages", href: "/languages", icon: Languages },
      { label: "Settings", href: "/settings", icon: Settings },
      { label: "Help", href: "/how-it-works", icon: CircleHelp },
    ],
  },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [userName, setUserName] = useState<string>("Guest");
  const [userInitials, setUserInitials] = useState<string>("LB");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.authenticated) {
          setUserName(data.user.name || "Member");
          const parts = (data.user.name || "LB").split(" ");
          setUserInitials((parts[0]?.[0] ?? "L") + (parts[1]?.[0] ?? "B"));
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
    }
  };


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex gap-6 items-start">
      {/* Collapsible sidebar (desktop) */}
      <aside
        className={cn(
          "hidden lg:flex flex-col sticky top-24 glass-panel rounded-2xl transition-[width] duration-300 ease-out-expo",
          collapsed ? "w-[76px]" : "w-64"
        )}
        style={{ height: "calc(100vh - 130px)" }}
        aria-label="Workspace navigation"
      >
        <div className={cn("flex items-center gap-3 p-4 border-b border-white/8", collapsed && "justify-center px-0")}>
          <div className="w-10 h-10 rounded-xl bg-brand-gradient-soft border border-primary/30 flex items-center justify-center font-bold text-white shrink-0">
            {userInitials}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white truncate">{userName}</h3>
              <span className="text-[11px] text-secondary font-mono">Workspace</span>
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-5">
          {navSections.map((section) => (
            <div key={section.title}>
              {!collapsed && (
                <p className="px-2 pb-1.5 text-[10px] font-mono uppercase tracking-wider text-muted">{section.title}</p>
              )}
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-3 rounded-xl text-sm font-medium transition-all min-h-[42px]",
                          collapsed ? "justify-center px-0" : "px-3",
                          isActive
                            ? "bg-secondary/15 text-white border border-secondary/30"
                            : "text-gray-300 hover:bg-white/6 hover:text-white border border-transparent"
                        )}
                      >
                        <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-secondary" : "text-muted")} aria-hidden />
                        {!collapsed && <span>{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/8 space-y-2">
          <ConnectionStatus compact={!collapsed} />
          <div className={cn("flex gap-1.5", collapsed && "flex-col items-center")}>
            <button
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="flex-1 flex items-center justify-center gap-2 min-h-[38px] rounded-xl text-xs font-medium text-danger hover:bg-danger/12 border border-danger/20 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden />
              {!collapsed && "Sign Out"}
            </button>
            <button
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className="flex items-center justify-center w-[38px] min-h-[38px] rounded-xl text-muted hover:text-white hover:bg-white/8 border border-white/10 transition-all"
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" aria-hidden /> : <PanelLeftClose className="w-4 h-4" aria-hidden />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

