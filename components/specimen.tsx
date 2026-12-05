"use client";

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const WORK = [
  {
    index: "01",
    title: "Vai Brasil!",
    description:
      "Platform and community for translating games into Brazilian Portuguese.",
    href: "https://traducao.yuricunha.com",
  },
  {
    index: "02",
    title: "Nery",
    description: "The mascot and the interactive experiences of my ecosystem.",
    href: "https://github.com/isyuricunha/nery",
  },
  {
    index: "03",
    title: "Top GitHub Users",
    description:
      "A GitHub users ranking, rebuilt from zero on GitHub Actions.",
    href: "https://github.com/isyuricunha/top-github-users",
  },
  {
    index: "04",
    title: "Rain For Relax",
    description: "A rain ambience to relax, static and light.",
    href: "https://github.com/isyuricunha/rain-for-relax",
  },
];

function Cross({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M12 3v18M3 12h18" />
    </svg>
  );
}

function PaperTexture() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.05]"
        style={{
          backgroundImage: GRAIN,
          mixBlendMode: "var(--grain-blend)" as CSSProperties["mixBlendMode"],
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--tex-dot) 0.6px, transparent 0.7px)",
          backgroundSize: "6px 6px",
          mixBlendMode: "var(--tex-blend)" as CSSProperties["mixBlendMode"],
        }}
      />
    </>
  );
}

function RegMarks() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 text-ink/30">
      <Cross className="absolute left-4 top-4 h-5 w-5" />
      <Cross className="absolute right-4 top-4 h-5 w-5" />
      <Cross className="absolute bottom-4 left-4 h-5 w-5" />
      <Cross className="absolute bottom-4 right-4 h-5 w-5" />
    </div>
  );
}

function InkDrift() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        className="absolute -left-24 top-1/4 h-72 w-72 rounded-full opacity-[0.05] blur-3xl"
        style={{
          background: "var(--ink)",
          animation: "drift-a 26s ease-in-out infinite alternate",
        }}
      />
      <div
        className="absolute -right-24 bottom-[8%] h-96 w-96 rounded-full opacity-[0.04] blur-3xl"
        style={{
          background: "var(--riso)",
          animation: "drift-b 32s ease-in-out infinite alternate",
        }}
      />
    </div>
  );
}

function MiniStamp() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-3.5 w-3.5 shrink-0 text-riso"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="8" cy="8" r="1.6" fill="currentColor" />
    </svg>
  );
}

function SectionHead({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      suppressHydrationWarning
      initial={reduce ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center gap-4"
    >
      <MiniStamp />
      <motion.span
        aria-hidden="true"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="h-px w-10 origin-left bg-riso"
      />
      <span className="text-[10px] font-semibold uppercase tracking-[0.35em] text-riso">
        {children}
      </span>
    </motion.div>
  );
}

// Giant name with living risograph misregistration: a blue ink plate sits
// slightly off the black plate and drifts with the cursor.
function MisregisterName() {
  const reduce = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const h1Ref = useRef<HTMLHeadingElement>(null);

  // Ink-bleed settle: the name starts as wet, wobbling ink and dries crisp.
  useEffect(() => {
    if (reduce) return;
    const el = h1Ref.current;
    if (!el) return;
    const disp = document.getElementById("ink-bleed-displace");
    el.style.filter = "url(#ink-bleed)";
    const start = performance.now();
    const dur = 1300;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      if (disp) disp.setAttribute("scale", String(42 * (1 - eased)));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        el.style.filter = "none";
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  useEffect(() => {
    if (reduce) return;
    const onMove = (event: PointerEvent) => {
      px.set(event.clientX / window.innerWidth - 0.5);
      py.set(event.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, px, py]);

  const clamp = (v: number, min: number, max: number) =>
    Math.max(min, Math.min(max, v));
  const bx = useTransform(px, (v) => clamp(v * 26, -9, 9) + 4);
  const by = useTransform(py, (v) => clamp(v * 20, -7, 7) - 3);

  return (
    <motion.h1
      ref={h1Ref}
      suppressHydrationWarning
      initial={reduce ? false : { opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      className="specimen-type relative font-display text-ink"
      style={{
        fontSize: "clamp(3.5rem, 13vw, 12rem)",
        fontWeight: 900,
        lineHeight: 0.9,
        letterSpacing: "-0.02em",
      }}
    >
      <span aria-hidden="true" className="absolute inset-0 text-riso">
        <motion.span style={{ x: bx, y: by }} className="block">
          <span className="block">YURI</span>
          <span className="block">CUNHA</span>
        </motion.span>
      </span>
      <span className="relative block">
        <span className="block">YURI</span>
        <span className="block">CUNHA</span>
      </span>
    </motion.h1>
  );
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;

// A generated personal seal: unique tick ring + monogram, riso overprint,
// pressed into the paper on view.
function Seal() {
  const reduce = useReducedMotion();
  const rnd = mulberry32(20261205);
  const ticks = Array.from({ length: 28 }, (_, i) => ({
    angle: (i / 28) * Math.PI * 2,
    len: 5 + rnd() * 9,
  }));

  return (
    <motion.div
      role="img"
      aria-label="Personal seal of Yuri Cunha"
      suppressHydrationWarning
      initial={reduce ? false : { opacity: 0, scale: 1.25, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="w-fit text-ink transition-transform duration-500 hover:rotate-3"
    >
      <svg viewBox="0 0 120 120" className="h-24 w-24 md:h-28 md:w-28">
        <g className="text-riso" opacity="0.35" transform="translate(2.5, -2)">
          <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </g>
        <g>
          <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="1.5" />
          {ticks.map((t, i) => (
            <line
              key={i}
              x1={r3(60 + Math.cos(t.angle) * 44)}
              y1={r3(60 + Math.sin(t.angle) * 44)}
              x2={r3(60 + Math.cos(t.angle) * (44 + t.len))}
              y2={r3(60 + Math.sin(t.angle) * (44 + t.len))}
              stroke="currentColor"
              strokeWidth="1"
            />
          ))}
        </g>
        <circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" strokeWidth="1" />
        <text
          x="60"
          y="60"
          textAnchor="middle"
          dominantBaseline="central"
          className="font-display"
          fontSize="26"
          fontWeight="900"
          fill="currentColor"
        >
          YC
        </text>
      </svg>
    </motion.div>
  );
}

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

export default function Specimen() {
  const reduce = useReducedMotion();

  return (
    <>
      <PaperTexture />
      <RegMarks />
      <InkDrift />

      <svg aria-hidden="true" className="absolute h-0 w-0">
        <defs>
          <filter id="ink-bleed" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.02"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              id="ink-bleed-displace"
              in="SourceGraphic"
              in2="noise"
              scale="42"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>

      <header className="relative z-10 flex items-center justify-between border-b border-ink px-6 py-4 md:px-12">
        <span className="flex items-center gap-3">
          <MiniStamp />
          <span className="font-display text-sm font-bold tracking-[0.18em]">
            YURI CUNHA
          </span>
        </span>
        <span className="flex items-center gap-4">
          <span className="text-[10px] uppercase tracking-[0.3em] text-ink-soft">
            Specimen N° 01 · Portfolio
          </span>
          <ThemeToggle />
        </span>
      </header>

      <main id="conteudo" className="relative z-10">
        {/* HERO */}
        <section className="px-6 pb-24 pt-20 md:px-12 md:pb-32 md:pt-28">
          <div className="mx-auto max-w-6xl">
            <p className="mb-8 text-[10px] font-semibold uppercase tracking-[0.35em] text-ink-soft">
              Engineering · Data · Product
            </p>

            <MisregisterName />

            <motion.p
              suppressHydrationWarning
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.7 }}
              className="mt-10 max-w-xl text-lg leading-relaxed text-ink-soft md:text-xl"
            >
              I build the invisible part and the part people feel:
              infrastructure, data, and digital products.
            </motion.p>
          </div>
        </section>

        {/* WORK PLATES */}
        <section
          id="trabalhos"
          aria-labelledby="trabalhos-label"
          className="scroll-mt-24 px-6 py-24 md:px-12 md:py-32"
        >
          <div className="mx-auto max-w-6xl">
            <SectionHead>
              <span id="trabalhos-label">Plates · Work</span>
            </SectionHead>

            <ul className="mt-12 border-t border-ink">
              {WORK.map((item, index) => (
                <motion.li
                  key={item.href}
                  suppressHydrationWarning
                  initial={reduce ? false : { opacity: 0, filter: "blur(6px)", y: 16 }}
                  whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                  viewport={{ once: true, margin: "-10% 0px" }}
                  transition={{ duration: 0.7, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
                  className="border-b border-ink-line"
                >
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-6 py-9 transition-transform duration-200 active:scale-[0.99] md:gap-10 md:py-11"
                  >
                    <span className="font-display text-sm font-bold text-riso">
                      {item.index}
                    </span>
                    <span className="flex-1">
                      <span className="relative inline-block font-display text-3xl font-black text-ink transition-transform duration-500 ease-out group-hover:translate-x-2 md:text-5xl">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 translate-x-1 translate-y-1 text-riso opacity-0 transition-all duration-500 ease-out group-hover:-translate-x-1.5 group-hover:translate-y-1.5 group-hover:opacity-40"
                        >
                          {item.title}
                        </span>
                        <span className="relative">{item.title}</span>
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-1 left-0 h-[3px] w-full origin-left scale-x-0 bg-riso transition-transform duration-500 ease-out group-hover:scale-x-100"
                        />
                      </span>
                      <span className="mt-3 block max-w-xl text-ink-soft">
                        {item.description}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="hidden shrink-0 self-center font-display text-2xl text-ink-soft transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:translate-x-1 md:block"
                    >
                      ↗
                    </span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </div>
        </section>

        {/* ABOUT */}
        <section
          id="sobre"
          aria-labelledby="sobre-label"
          className="scroll-mt-24 px-6 py-24 md:px-12 md:py-32"
        >
          <div className="mx-auto max-w-6xl">
            <SectionHead>
              <span id="sobre-label">About</span>
            </SectionHead>

            <motion.blockquote
              suppressHydrationWarning
              initial={reduce ? false : { opacity: 0, filter: "blur(8px)", y: 20 }}
              whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative mt-12 max-w-4xl font-display text-3xl font-black leading-tight text-ink md:text-5xl"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 translate-x-1 translate-y-1 text-riso opacity-20"
              >
                I work with infrastructure and data and build products from zero.
                I care about finish: clean code, intentional design, and
                accessibility <span className="text-riso">that is real</span>.
              </span>
              <span className="relative">
                I work with infrastructure and data and build products from zero.
                I care about finish: clean code, intentional design, and
                accessibility <span className="text-riso">that is real</span>.
              </span>
            </motion.blockquote>
          </div>
        </section>
      </main>

      {/* COLOPHON / CONTACT */}
      <footer className="relative z-10 border-t border-ink px-6 pb-12 pt-16 md:px-12 md:pt-24">
        <div className="mx-auto max-w-6xl">
          <SectionHead>Colophon · Contact</SectionHead>

          <Seal />

          <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-5">
            <a
              href="mailto:me@yuricunha.com"
              className="group relative font-display text-2xl font-bold text-ink md:text-3xl"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 translate-x-1 translate-y-0.5 text-riso opacity-30 transition-transform duration-500 group-hover:translate-x-2 group-hover:translate-y-1"
              >
                me@yuricunha.com
              </span>
              <span className="relative">me@yuricunha.com</span>
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-[3px] w-full origin-left scale-x-0 bg-riso transition-transform duration-500 ease-out group-hover:scale-x-100"
              />
            </a>
            <a
              href="https://github.com/isyuricunha"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink-soft underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              GitHub ↗
            </a>
          </div>

          <div className="mt-16 flex flex-col gap-2 border-t border-ink-line pt-6 text-xs text-ink-soft md:flex-row md:items-center md:justify-between">
            <span>© 2026 Yuri Cunha · São Bernardo do Campo, Brazil</span>
            <span>Set in Fraunces and Instrument Sans · Ink on paper</span>
          </div>
        </div>
      </footer>
    </>
  );
}
