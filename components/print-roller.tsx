"use client";

import { useEffect, useState } from "react";

/* The ink roller: as you scroll, a riso ink pass lays across the top of
   the sheet, edge to edge, like a roller inking the page. */
export function PrintRoller() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-40 h-[3px] w-full"
    >
      <div
        className="h-full origin-left"
        style={{
          width: `${progress * 100}%`,
          background:
            "linear-gradient(to right, var(--color-riso), color-mix(in srgb, var(--color-riso) 55%, var(--color-ink)))",
        }}
      />
    </div>
  );
}
