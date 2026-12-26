"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { LoopsiiButton, LoopsiiWordmark } from "./LoopsiiSvg";

export function LandingNav() {
  const [compact, setCompact] = useState(false);
  const [inverse, setInverse] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setCompact(y > 320);

      const darkEl = document.getElementById("distraction-band");
      if (darkEl) {
        const r = darkEl.getBoundingClientRect();
        setInverse(r.top < 80 && r.bottom > 80);
      } else {
        setInverse(false);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="lp-nav-shell">
      <div className={`lp-nav-pill ${compact ? "is-compact" : ""} ${inverse ? "is-inverse" : ""}`}>
        <Link
          href="/"
          className="relative z-10 shrink-0 block"
          style={{ width: "max(72px, calc(113 * var(--lp-s)))" }}
          aria-label="Loopsii"
        >
          <LoopsiiWordmark />
        </Link>

        <nav
          aria-label="Sections"
          className="hidden lg:flex items-center gap-[calc(54*var(--lp-s))] text-[max(12px,calc(16*var(--lp-s)))] font-medium tracking-[-0.03em]"
        >
          <a href="#why-loopsii" className="hover:font-bold transition-all duration-150">
            Why Loopsii
          </a>
          <a href="#features" className="hover:font-bold transition-all duration-150">
            Features
          </a>
          <a href="#pricing" className="hover:font-bold transition-all duration-150">
            Pricing
          </a>
        </nav>

        <div className="relative z-10 shrink-0 flex items-center gap-3 sm:gap-5">
          <Link
            href="/login"
            className="hidden sm:inline-block text-[max(12px,calc(16*var(--lp-s)))] font-medium tracking-[-0.02em] hover:font-bold transition-all duration-150 whitespace-nowrap"
          >
            Log in
          </Link>
          <LoopsiiButton href="/sign-up" size={compact ? "sm" : "md"}>
            Sign up for free
          </LoopsiiButton>
        </div>
      </div>
    </div>
  );
}
