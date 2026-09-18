"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Eraser,
  Languages,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { useI18n } from "@/components/i18n/LanguageProvider";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";
import { DEFAULT_LOCALE, LOCALES, localeMeta, type LocaleCode } from "@/lib/i18n";
import { phrasebookEntries } from "@/lib/translate";

interface EngineInfo {
  engine: "provider" | "phrasebook";
  provider: string | null;
  maxChars?: number;
}

interface TranslationResult {
  text: string;
  matched: number;
  unmatched: number;
  coverage: number;
  engine: string;
}

/** Fallback pair when the interface itself is running in English. */
function firstOtherLocale(code: LocaleCode): LocaleCode {
  return LOCALES.find((l) => l.code !== code)?.code ?? DEFAULT_LOCALE;
}

export default function LinguaBridge() {
  const { locale, t, ready } = useI18n();

  const [source, setSource] = useState<LocaleCode>(DEFAULT_LOCALE);
  const [target, setTarget] = useState<LocaleCode>(() => firstOtherLocale(DEFAULT_LOCALE));
  const [text, setText] = useState("");
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [engine, setEngine] = useState<EngineInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState("");

  // Pre-select the visitor's own language once it is known, but only ONCE so a
  // manual selection is never overwritten.
  const synced = useRef(false);
  useEffect(() => {
    if (!ready || synced.current) return;
    synced.current = true;
    if (locale !== DEFAULT_LOCALE) {
      setSource(DEFAULT_LOCALE);
      setTarget(locale);
    }
  }, [ready, locale]);

  // Which engine will answer: a configured provider, or the offline phrasebook.
  useEffect(() => {
    let alive = true;
    fetch("/api/translate")
      .then((r) => r.json())
      .then((d: EngineInfo) => {
        if (alive) setEngine(d);
      })
      .catch(() => {
        /* non-fatal: the badge simply stays neutral */
      });
    return () => {
      alive = false;
    };
  }, []);

  async function run() {
    if (busy) return;
    if (!text.trim()) {
      setError(t("translate.empty"));
      return;
    }
    if (source === target) {
      setError(t("translate.sameLanguage"));
      return;
    }
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, source, target }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setError(typeof data?.error === "string" ? data.error : t("translate.error"));
      } else {
        setResult(data as TranslationResult);
      }
    } catch {
      setResult(null);
      setError(t("translate.error"));
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!result?.text) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked by the browser — the text is still selectable */
    }
  }

  function swap() {
    setSource(target);
    setTarget(source);
    setResult(null);
  }

  async function loadSample() {
    setText(t("hero.ctaEvents") + "\n" + t("nav.leaderboard") + "\n" + t("action.joinCommunity"));
    setError("");
  }

  const entries = useMemo(() => phrasebookEntries(target), [target]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.key.toLowerCase().includes(q) ||
        e.en.toLowerCase().includes(q) ||
        e.value.toLowerCase().includes(q)
    );
  }, [entries, query]);

  const coveragePct = result ? Math.round(result.coverage * 100) : 0;

  return (
    <div className="space-y-10">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="space-y-4">
        <p className="chip w-fit">
          <Languages size={12} /> {t("translate.eyebrow")}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-bold sm:text-4xl">
              {t("translate.title")}
            </h1>
            <p className="max-w-2xl text-sm text-muted">{t("translate.sub")}</p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <LanguageSwitcher variant="full" align="right" />
            <p className="max-w-[16rem] text-[11px] text-slate-500 sm:text-right">
              {t("translate.switchHint")}
            </p>
          </div>
        </div>
      </header>

      {/* ── Translator ─────────────────────────────────────────── */}
      <section className="glass p-5 sm:p-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[9rem] flex-1">
            <label className="label" htmlFor="lb-source">
              {t("translate.source")}
            </label>
            <select
              id="lb-source"
              value={source}
              onChange={(e) => setSource(e.target.value as LocaleCode)}
              className="input"
            >
              {LOCALES.map((l) => (
                <option key={l.code} value={l.code} className="bg-panel text-slate-100">
                  {l.nativeName} · {l.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={swap}
            aria-label={t("translate.swap")}
            title={t("translate.swap")}
            className="btn-ghost !px-3 !py-2.5"
          >
            <ArrowLeftRight size={15} />
          </button>

          <div className="min-w-[9rem] flex-1">
            <label className="label" htmlFor="lb-target">
              {t("translate.target")}
            </label>
            <select
              id="lb-target"
              value={target}
              onChange={(e) => setTarget(e.target.value as LocaleCode)}
              className="input"
            >
              {LOCALES.map((l) => (
                <option key={l.code} value={l.code} className="bg-panel text-slate-100">
                  {l.nativeName} · {l.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-2">
            <label className="label" htmlFor="lb-text">
              {t("translate.inputLabel")}
            </label>
            <span className="text-[11px] text-slate-500">
              {text.length}
              {engine?.maxChars ? ` / ${engine.maxChars}` : ""}
            </span>
          </div>
          <textarea
            id="lb-text"
            value={text}
            rows={5}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("translate.inputPlaceholder")}
            className="input resize-y"
            onKeyDown={(e) => {
              // Ctrl/Cmd+Enter translates — same shortcut shape as chat tools.
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                run();
              }
            }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={run} disabled={busy} className="btn-primary">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            {busy ? t("translate.translating") : t("translate.button")}
          </button>
          <button type="button" onClick={loadSample} className="btn-ghost">
            {t("translate.sample")}
          </button>
          <button
            type="button"
            onClick={() => {
              setText("");
              setResult(null);
              setError("");
            }}
            className="btn-ghost"
          >
            <Eraser size={14} /> {t("translate.clear")}
          </button>
          <span className="chip ml-auto" title={t("translate.engine")}>
            {t("translate.engine")}:{" "}
            {engine?.engine === "provider"
              ? t("translate.engineProvider", { provider: engine.provider || "" })
              : t("translate.enginePhrasebook")}
          </span>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
          >
            {error}
          </p>
        )}

        <div className="mt-5">
          <div className="flex items-center justify-between gap-2">
            <label className="label" htmlFor="lb-out">
              {t("translate.outputLabel")}
            </label>
            <button
              type="button"
              onClick={copy}
              disabled={!result?.text}
              className="btn-ghost !px-3 !py-1 !text-xs disabled:opacity-40"
            >
              {copied ? <Check size={13} className="text-cyanx" /> : <Copy size={13} />}
              {copied ? t("translate.copied") : t("translate.copy")}
            </button>
          </div>
          <div
            id="lb-out"
            role="status"
            aria-live="polite"
            className="min-h-[7rem] whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-100"
          >
            {result?.text ? (
              result.text
            ) : (
              <span className="text-slate-500">{t("translate.outputPlaceholder")}</span>
            )}
          </div>
        </div>

        {result && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{t("translate.coverage")}</span>
              <span className="font-semibold text-cyanx">{coveragePct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-electric to-cyanx transition-all duration-500"
                style={{ width: `${coveragePct}%` }}
              />
            </div>
            {result.unmatched > 0 && (
              <p className="text-[11px] text-slate-500">
                {t("translate.unmatched", { count: result.unmatched })}
              </p>
            )}
          </div>
        )}
      </section>

      {/* ── Community phrasebook ───────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold">{t("translate.phrasebook")}</h2>
            <p className="max-w-2xl text-sm text-muted">{t("translate.phrasebookSub")}</p>
          </div>
          <span className="chip">
            {t("translate.entries", { count: entries.length })} ·{" "}
            {localeMeta(target).nativeName}
          </span>
        </div>

        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("translate.searchPhrasebook")}
            aria-label={t("translate.searchPhrasebook")}
            className="input !pl-9"
          />
        </div>

        <div className="glass overflow-hidden">
          <div className="max-h-[26rem] overflow-y-auto">
            <table className="table">
              <thead className="sticky top-0 bg-panel/95 backdrop-blur">
                <tr>
                  <th>{t("translate.phraseKey")}</th>
                  <th>English</th>
                  <th>{localeMeta(target).nativeName}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.key}>
                    <td className="whitespace-nowrap font-mono text-[11px] text-slate-500">
                      {e.key}
                    </td>
                    <td className="text-slate-300">{e.en}</td>
                    <td className="font-medium text-white">{e.value}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-slate-500">
                      {t("translate.noResults")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

    </div>
  );
}
