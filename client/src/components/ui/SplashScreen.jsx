import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";

/**
 * Full-screen GSAP splash loader using DineMate's theme tokens:
 * - Background: `--color-paper` (#FFF6E9)
 * - Wordmark ink & stroke: `--color-paprika` (#701313)
 * - Font family: `--font-logo` (Abril Fatface)
 *
 * Calls `onRevealStart` once as the overlay begins fading out so the
 * landing page entrance plays a single time with zero double-load flash.
 */
export default function SplashScreen({ onRevealStart, onComplete }) {
  const overlayRef = useRef(null);
  const revealFired = useRef(false);

  useLayoutEffect(() => {
    const overlay = overlayRef.current;

    const triggerReveal = () => {
      if (revealFired.current) return;
      revealFired.current = true;
      onRevealStart?.();
    };

    // Respect reduced-motion preferences by skipping the intro immediately
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      triggerReveal();
      onComplete?.();
      return;
    }

    let cancelled = false;

    const ctx = gsap.context(() => {
      gsap.set(overlay, { opacity: 1 });
      gsap.set("#logo-wrapper", { opacity: 1, y: 0 });
      gsap.set("#stroke-text", { attr: { "stroke-dashoffset": 480 } });
      gsap.set("#ink-clip-rect", { attr: { width: 0 } });
      gsap.set("#finish-line", { attr: { "stroke-dashoffset": 470 } });

      const playIntro = () => {
        if (cancelled) return;

        const tl = gsap.timeline({
          onComplete: () => {
            triggerReveal();
            onComplete?.();
          },
        });

        // 1A. Pen-stroke outline writing animation
        tl.to("#stroke-text", {
          attr: { "stroke-dashoffset": 0 },
          duration: 1.35,
          ease: "power2.inOut",
        })
          // 1B. Left-to-right solid #701313 ink fill wipe
          .to(
            "#ink-clip-rect",
            {
              attr: { width: 640 },
              duration: 1.2,
              ease: "power2.inOut",
            },
            "-=1.1",
          )
          // 1C. Completion underline stroke
          .to(
            "#finish-line",
            {
              attr: { "stroke-dashoffset": 0 },
              duration: 0.4,
              ease: "power2.out",
            },
            "-=0.3",
          )
          // 2A. Lift and fade out the finished wordmark
          .to(
            "#logo-wrapper",
            {
              opacity: 0,
              y: -14,
              duration: 0.35,
              ease: "power2.in",
            },
            "+=0.15",
          )
          // 2B. Start Hero entrance and dissolve the cream overlay simultaneously
          .call(triggerReveal)
          .to(
            overlay,
            {
              opacity: 0,
              duration: 0.45,
              ease: "power2.out",
            },
            "<",
          );
      };

      // Wait for the theme's Abril Fatface webfont to load before running the SVG stroke animation
      if (document.fonts?.ready) {
        document.fonts.ready.then(playIntro);
      } else {
        playIntro();
      }
    }, overlay);

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, [onRevealStart, onComplete]);

  return (
    <div
      ref={overlayRef}
      id="splash-overlay"
      className="fixed inset-0 z-[300] flex items-center justify-center overflow-hidden bg-paper pointer-events-none"
      aria-label="DINEMATE AI Loading Screen"
    >
      {/* SVG Writing Animation */}
      <div id="logo-wrapper" className="relative z-10 w-[92vw] max-w-[640px] px-4">
        <svg viewBox="0 0 640 160" className="h-auto w-full overflow-visible" role="img" aria-label="DINEMATE AI">
          <defs>
            {/* Left-to-right ink reveal mask */}
            <clipPath id="ink-clip">
              <rect id="ink-clip-rect" x="0" y="0" width="0" height="160" />
            </clipPath>
          </defs>

          {/* Layer A: Hand-drawn outline stroke */}
          <text
            id="stroke-text"
            x="320"
            y="92"
            textAnchor="middle"
            strokeDasharray="480"
            strokeDashoffset="480"
            className="font-logo fill-transparent stroke-paprika stroke-[1.75]"
            style={{ fontFamily: "var(--font-logo)", strokeLinecap: "round", strokeLinejoin: "round" }}
          >
            <tspan className="text-[60px] tracking-[3px]">DINEMATE</tspan>
            <tspan className="text-[30px] tracking-[1.5px]" dx="14" dy="-20">
              AI
            </tspan>
          </text>

          {/* Layer B: Solid #701313 ink fill swept in behind the stroke */}
          <g clipPath="url(#ink-clip)">
            <text
              x="320"
              y="92"
              textAnchor="middle"
              className="font-logo fill-paprika"
              style={{ fontFamily: "var(--font-logo)" }}
            >
              <tspan className="text-[60px] tracking-[3px]">DINEMATE</tspan>
              <tspan className="text-[30px] tracking-[1.5px]" dx="14" dy="-20">
                AI
              </tspan>
            </text>
          </g>

          {/* Completion baseline flourish */}
          <line
            id="finish-line"
            x1="85"
            y1="116"
            x2="555"
            y2="116"
            strokeDasharray="470"
            strokeDashoffset="470"
            className="stroke-paprika stroke-[2] opacity-40"
            style={{ strokeLinecap: "round" }}
          />
        </svg>
      </div>
    </div>
  );
}
