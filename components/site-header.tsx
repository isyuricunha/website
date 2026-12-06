"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { CommandMenu } from "./command-menu";
import { Link, usePathname } from "../i18n/routing";

const NAV = [
  { href: "/", key: "home" },
  { href: "/blog", key: "blog" },
  { href: "/projects", key: "projects" },
  { href: "/snippets", key: "snippets" },
  { href: "/about", key: "about" },
  { href: "/now", key: "now" },
  { href: "/uses", key: "uses" },
  { href: "/contact", key: "contact" },
  { href: "/sitemap", key: "sitemap" },
] as const;

function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem("theme");
    } catch {
      stored = null;
    }
    if (stored === "light" || stored === "dark") {
      setTheme(stored);
      document.documentElement.dataset.theme = stored;
    }
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* storage unavailable; theme still applies for this visit */
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle between dark and light theme"
      className="border border-ink px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-ink transition-colors hover:bg-ink hover:text-paper"
    >
      {theme === "dark" ? "Paper" : "Charcoal"}
    </button>
  );
}

export function SiteHeader() {
  const t = useTranslations("layout");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="relative z-20 border-b border-ink">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4 md:px-12">
        <Link href="/" className="flex items-center gap-3">
          <svg
            viewBox="0 0 16 16"
            className="h-4 w-4 text-riso"
            aria-hidden="true"
          >
            <circle
              cx="8"
              cy="8"
              r="6.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <circle cx="8" cy="8" r="1.6" fill="currentColor" />
          </svg>
          <span className="font-display text-sm font-bold tracking-[0.18em] text-ink">
            YURI CUNHA
          </span>
        </Link>

        <nav className="hidden items-center gap-5 md:flex" aria-label={t("navigation")}>
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={
                  "whitespace-nowrap text-[11px] uppercase tracking-[0.2em] transition-colors " +
                  (active ? "text-riso" : "text-ink-soft hover:text-ink")
                }
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <CommandMenu />
          <ThemeToggle />
          <button
            type="button"
            className="md:hidden"
            aria-label={t("toggle-menu")}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-ink"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      {open ? (
        <nav
          className="border-t border-ink px-6 py-4 md:hidden"
          aria-label={t("navigation")}
        >
          <ul className="flex flex-col gap-3">
            {NAV.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="text-sm uppercase tracking-[0.2em] text-ink-soft hover:text-ink"
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
