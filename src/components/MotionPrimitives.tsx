"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Lightweight GPU scroll reveal using a single-shot IntersectionObserver.
 * Unobserves immediately once revealed so scroll performance stays zero-overhead.
 */
export function Reveal({
  children,
  className = "",
  delayMs = 0,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<"idle" | "hidden" | "visible">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Respect reduced motion
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setState("visible");
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setState("visible");
      return;
    }

    setState("hidden");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setState("visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "40px 0px" }
    );

    observer.observe(el);

    // Safety fallback so nothing ever stays hidden
    const fallback = setTimeout(() => setState("visible"), 1800);

    return () => {
      clearTimeout(fallback);
      observer.disconnect();
    };
  }, []);

  const revealClass =
    state === "hidden"
      ? "noor-reveal noor-reveal-hidden"
      : state === "visible"
        ? "noor-reveal noor-reveal-visible"
        : "";

  return (
    <div
      ref={ref}
      className={`${revealClass} ${className}`}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
}

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
  formatLocale?: boolean;
}

export function AnimatedCounter({
  target,
  suffix = "",
  prefix = "",
  durationMs = 850,
  formatLocale = true,
}: AnimatedCounterProps) {
  const [value, setValue] = useState(target);
  const hasRun = useRef(false);
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasRun.current) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const startAnimation = () => {
      if (hasRun.current) return;
      hasRun.current = true;
      const start = performance.now();
      const base = Math.round(target * 0.45);

      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        // Ease-out cubic from 45% to 100% for zero flicker
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(base + (target - base) * eased));
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          setValue(target);
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, durationMs]);

  const formatted = formatLocale
    ? new Intl.NumberFormat("id-ID").format(value)
    : String(value);

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Lightweight passive RAF-throttled reading progress bar + Back to Top button.
 */
export function ScrollEnhancements() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, scrollTop / docHeight) : 0;
      setProgress(pct);
      setShowTop(scrollTop > 420);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Top Scroll Progress Bar (uses GPU scaleX transform) */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none origin-left bg-gradient-to-r from-[#00236f] via-amber-500 to-sky-500 transition-transform duration-75"
        style={{ transform: `scaleX(${progress})` }}
      />

      {/* Back to Top Button */}
      <button
        type="button"
        aria-label="Kembali ke Atas"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`fixed bottom-5 right-5 z-40 w-11 h-11 rounded-2xl bg-white/95 hover:bg-amber-400 text-[#00236f] border border-slate-200/90 shadow-lg flex items-center justify-center transition-all duration-300 cursor-pointer ${
          showTop
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <ArrowUp className="w-4 h-4" />
      </button>
    </>
  );
}
