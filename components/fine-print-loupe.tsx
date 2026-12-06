"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

// A magnifying lens for fine print. A scaled copy of the same content is
// clipped to a circle that follows the pointer, so the print under the
// cursor is enlarged in place. Only runs for fine pointers with motion
// allowed; otherwise the page reads normally.
export function FinePrintLoupe({ children }: { children: ReactNode }) {
  const sourceRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (fine.matches && !reduce.matches) setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const source = sourceRef.current;
    const overlay = overlayRef.current;
    if (!source || !overlay) return;

    let raf = 0;
    let lx = 0;
    let ly = 0;
    let active = false;

    const paint = () => {
      raf = 0;
      const rect = source.getBoundingClientRect();
      overlay.style.setProperty("--lx", `${lx}px`);
      overlay.style.setProperty("--ly", `${ly}px`);
      overlay.style.setProperty("--sx", `${rect.left}px`);
      overlay.style.setProperty("--sy", `${rect.top}px`);
      overlay.style.setProperty("--sw", `${rect.width}px`);
    };

    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const onMove = (event: PointerEvent) => {
      const rect = source.getBoundingClientRect();
      active =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      overlay.dataset.active = String(active);
      lx = event.clientX;
      ly = event.clientY;
      queue();
    };

    const onLeave = () => {
      active = false;
      overlay.dataset.active = "false";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  return (
    <div ref={sourceRef} className="relative">
      {children}
      {enabled ? (
        <div
          ref={overlayRef}
          aria-hidden="true"
          className="loupe-overlay"
          data-active="false"
          inert
        >
          <div className="loupe-clip">
            <div className="loupe-copy">{children}</div>
          </div>
          <div className="loupe-ring" />
        </div>
      ) : null}
    </div>
  );
}