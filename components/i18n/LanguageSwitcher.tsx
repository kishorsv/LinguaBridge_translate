"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Languages } from "lucide-react";
import { useI18n } from "./LanguageProvider";

/**
 * Language picker bound to LanguageProvider.
 *
 * `compact` (default) is the navbar pill: globe + two-letter code.
 * `full` shows the language endonym, for wider contexts such as the translator.
 */
export default function LanguageSwitcher({
  variant = "compact",
  align = "right",
  className = "",
}: {
  variant?: "compact" | "full";
  align?: "left" | "right";
  className?: string;
}) {
  const { locale, locales, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);

  // Close on outside click / Escape, matching how the mobile drawer behaves.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const active = locales.find((l) => l.code === locale) || locales[0];

  return (
    <div ref={box} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={t("action.changeLanguage")}
        aria-label={t("action.currentLanguage", { language: active.nativeName })}
        className="btn-ghost !gap-1.5 !px-3 !py-1.5 !text-xs"
      >
        <Languages size={14} className="text-cyanx" />
        {variant === "full" ? (
          <span className="font-semibold">{active.nativeName}</span>
        ) : (
          <span className="font-semibold uppercase">{active.short}</span>
        )}
        <ChevronDown
          size={12}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t("action.selectLanguage")}
          className={`absolute z-[60] mt-2 w-44 overflow-hidden rounded-2xl border border-white/10 bg-[#070b18]/95 p-1.5 shadow-2xl backdrop-blur-2xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {locales.map((l) => {
            const isActive = l.code === locale;
            return (
              <button
                key={l.code}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  setLocale(l.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] transition ${
                  isActive ? "bg-white/[0.08] text-white" : "text-slate-300 hover:bg-white/5"
                }`}
              >
                <span className="flex flex-col leading-tight">
                  <span className="font-semibold">{l.nativeName}</span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-500">
                    {l.name}
                  </span>
                </span>
                {isActive && <Check size={14} className="shrink-0 text-cyanx" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}