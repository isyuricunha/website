"use client";

import { type CSSProperties, useEffect, useState } from "react";

// The requested path is fed through a paper shredder: it renders in a
// strip bar, then falls apart in vertical cuts. Reduced motion keeps the
// path readable without the shredding.
export function ShreddedPath() {
  const [path, setPath] = useState<string | null>(null);
  const [shredding, setShredding] = useState(false);

  useEffect(() => {
    const current = window.location.pathname;
    setPath(current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const settle = Math.min(1100 + current.length * 22 + 700, 4200);
    const t1 = window.setTimeout(() => setShredding(true), 1100);
    const t2 = window.setTimeout(() => setShredding(false), settle);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (path === null) return null;

  return (
    <div className="mt-6">
      <div
        aria-hidden="true"
        className="shred-bar"
      >
        {path.split("").map((char, index) => (
          <span
            key={`${char}-${index}`}
            className={`shred-strip ${shredding ? "is-shredding" : ""}`}
            style={{ "--shred-i": Math.min(index, 68) } as CSSProperties}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </div>
      <span className="sr-only">{path}</span>
    </div>
  );
}