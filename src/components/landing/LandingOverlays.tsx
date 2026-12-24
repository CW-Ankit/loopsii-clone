"use client";

import React, { useEffect, useState } from "react";
import { LoopsiiDoubleLoop } from "./LoopsiiSvg";

/** Exact brief lime preloader + bottom-left cookie consent banner matching loopsii.com */
export function LandingOverlays() {
  const [showLoader, setShowLoader] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loaderLeaving, setLoaderLeaving] = useState(false);
  const [showCookies, setShowCookies] = useState(false);

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem("loopsii_preloader_seen");
      if (!seen) {
        setShowLoader(true);
        sessionStorage.setItem("loopsii_preloader_seen", "1");
        let p = 0;
        const id = setInterval(() => {
          p = Math.min(100, p + 18);
          setProgress(p);
          if (p >= 100) {
            clearInterval(id);
            setLoaderLeaving(true);
            setTimeout(() => setShowLoader(false), 420);
          }
        }, 70);
        return () => clearInterval(id);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      const accepted = localStorage.getItem("loopsii_cookies_ok");
      if (!accepted) {
        const t = setTimeout(() => setShowCookies(true), 1200);
        return () => clearTimeout(t);
      }
    } catch {
      // ignore
    }
  }, []);

  const acceptCookies = () => {
    try {
      localStorage.setItem("loopsii_cookies_ok", "1");
    } catch {
      // ignore
    }
    setShowCookies(false);
  };

  return (
    <>
      {showLoader && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[100] bg-[#c4f041] flex flex-col items-center justify-center transition-opacity duration-400 ${
            loaderLeaving ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <div className="relative w-64 h-64 border border-black/20 flex flex-col items-center justify-center gap-4">
            <span className="lp-dot" style={{ left: 0, top: 0 }} />
            <span className="lp-dot" style={{ left: "100%", top: 0 }} />
            <span className="lp-dot" style={{ left: 0, top: "100%" }} />
            <span className="lp-dot" style={{ left: "100%", top: "100%" }} />
            <LoopsiiDoubleLoop className="w-16 h-12 text-black" />
            <div className="font-mono-code text-sm font-medium text-black">
              {String(progress).padStart(3, "0")} %
            </div>
          </div>
        </div>
      )}

      {showCookies && (
        <div
          role="dialog"
          aria-label="Cookie notice"
          className="fixed bottom-4 left-4 z-50 flex items-center gap-3 rounded-full border border-black/20 bg-white/95 backdrop-blur-md px-4 py-2.5 shadow-lg text-[12px] text-black"
        >
          <span>We use cookies to improve your experience</span>
          <button
            type="button"
            onClick={acceptCookies}
            className="rounded-full bg-black px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#c4f041] hover:text-black transition cursor-pointer"
          >
            OK
          </button>
        </div>
      )}
    </>
  );
}
