"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { Link } from "../i18n/routing";

const ITEMS = [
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

export function CommandMenu() {
  const t = useTranslations("layout");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setOpen((value) => !value);
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open command menu"
        className="hidden items-center gap-2 border border-ink-line px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-ink-soft transition-colors hover:text-ink sm:flex"
      >
        <span aria-hidden="true">⌘K</span>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-24"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md border border-ink bg-paper-deep p-4"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={t("navigation")}
          >
            <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-ink-soft">
              {t("navigation")}
            </p>
            <ul className="flex flex-col gap-1">
              {ITEMS.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block px-3 py-2 text-sm uppercase tracking-[0.15em] text-ink transition-colors hover:bg-ink hover:text-paper"
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
