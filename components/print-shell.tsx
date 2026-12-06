import Link from "next/link";
import type { ReactNode } from "react";

function MiniStamp() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-riso" aria-hidden="true">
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
  );
}

export function PrintShell({
  eyebrow,
  title,
  description,
  folio,
  backHref = "/",
  backLabel = "Home",
  pageClass,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  folio: string;
  backHref?: string;
  backLabel?: string;
  pageClass?: string;
  children: ReactNode;
}) {
  return (
    <main id="conteudo" className={`relative z-10 ${pageClass ?? ""}`}>
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-14 md:px-12 md:pb-32 md:pt-16">
        <Link
          href={backHref}
          aria-label={backLabel}
          className="letterpress print-reveal mb-10 inline-flex h-10 w-10 items-center justify-center border border-ink text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          <span aria-hidden="true" className="text-lg leading-none">
            ←
          </span>
        </Link>

        <div
          className="print-reveal mb-8 flex items-center justify-between gap-4 border-b border-ink-line pb-3"
          style={{ animationDelay: "90ms" }}
        >
          <span className="flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.35em] text-riso">
            <MiniStamp />
            {eyebrow}
          </span>
          <span className="text-[10px] uppercase tracking-[0.3em] text-ink-soft">
            {folio}
          </span>
        </div>

        <h1
          className="ink-fill font-display text-4xl font-black text-ink md:text-6xl"
          data-animate="true"
        >
          {title}
        </h1>

        {description ? (
          <p
            className="print-reveal mt-6 max-w-2xl text-lg text-ink-soft"
            style={{ animationDelay: "320ms" }}
          >
            {description}
          </p>
        ) : null}

        <div
          className="print-reveal"
          style={{ animationDelay: "440ms" }}
        >
          {children}
        </div>
      </div>
    </main>
  );
}
