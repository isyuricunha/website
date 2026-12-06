"use client";

import { type ReactNode, useEffect, useRef } from "react";

// Presses each direct child of the content into the sheet like a rubber
// stamp as it scrolls into view. Base state is untouched, so the page
// reads normally without JavaScript or under reduced motion.
export function StampReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const body = root.querySelector<HTMLElement>(":scope > .mdx-body");
    const items = Array.from(
      (body ?? root).querySelectorAll<HTMLElement>(":scope > *"),
    );
    items.forEach((el) => el.classList.add("stamp-item"));

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-stamped", "true");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 },
    );

    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return <div ref={ref}>{children}</div>;
}