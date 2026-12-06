"use client";

import { useState } from "react";

// The offline sheet carries a perforated stub. Pressing reload tears the
// stub away first, then reloads. Reduced motion reloads immediately.
export function TearReload({ label }: { label: string }) {
  const [tearing, setTearing] = useState(false);

  const reload = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.location.reload();
      return;
    }
    setTearing(true);
    window.setTimeout(() => window.location.reload(), 540);
  };

  return (
    <div className={tearing ? "tear-in-progress" : "tear-idle"}>
      <div aria-hidden="true" className="tear-stub" />
      <button
        type="button"
        onClick={reload}
        className="border border-ink px-4 py-2 text-[10px] uppercase tracking-[0.25em] text-ink transition-colors hover:bg-ink hover:text-paper"
      >
        {label}
      </button>
    </div>
  );
}