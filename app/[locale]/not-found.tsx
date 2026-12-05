"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 pb-24 pt-20 md:px-12 md:pb-32 md:pt-28">
      <p className="mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.35em] text-riso">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="8" cy="8" r="1.6" fill="currentColor" />
        </svg>
        404
      </p>

      <h1 className="font-display text-4xl font-black text-ink md:text-6xl">
        {t("badge")}
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-ink-soft">{t("subtitle")}</p>

      <Link
        href="/"
        aria-label="Home"
        className="mt-10 inline-block text-2xl text-ink-soft transition-colors hover:text-riso"
      >
        ←
      </Link>
    </main>
  );
}
