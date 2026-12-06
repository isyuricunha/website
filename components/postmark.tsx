"use client";

import { useRef, useState } from "react";

// The direct email address on an airmail card. Hovering stamps a dated
// postmark over it; the copy button stamps again and announces the copy.
export function Postmark({
  email,
  copyLabel,
  copiedMessage,
}: {
  email: string;
  copyLabel: string;
  copiedMessage: string;
}) {
  const [stamped, setStamped] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  const stamp = () => {
    setStamped(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStamped(false), 2600);
  };

  const onCopy = async () => {
    stamp();
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const today = new Date().toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <div className="relative mt-4 inline-flex flex-wrap items-baseline gap-x-4 gap-y-2">
      <a
        href={`mailto:${email}`}
        onMouseEnter={stamp}
        className="ink-underline font-display text-xl font-bold text-riso"
      >
        {email}
      </a>
      <button
        type="button"
        onClick={onCopy}
        className="letterpress border border-ink px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-paper"
      >
        {copyLabel}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? copiedMessage : ""}
      </span>
      <div
        aria-hidden="true"
        className={`postmark ${stamped ? "postmark-active" : ""}`}
      >
        <svg viewBox="0 0 120 120" className="h-32 w-32">
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <circle
            cx="60"
            cy="60"
            r="46"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="6 5"
          />
          <text
            x="60"
            y="44"
            textAnchor="middle"
            fontSize="9"
            letterSpacing="1.5"
          >
            YURI CUNHA
          </text>
          <text
            x="60"
            y="60"
            textAnchor="middle"
            fontSize="11"
            fontWeight="bold"
          >
            {today}
          </text>
          <text
            x="60"
            y="74"
            textAnchor="middle"
            fontSize="8"
            letterSpacing="3"
          >
            BRASIL
          </text>
          <path
            d="M12 92 q6 7 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M12 100 q6 6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>
      </div>
    </div>
  );
}