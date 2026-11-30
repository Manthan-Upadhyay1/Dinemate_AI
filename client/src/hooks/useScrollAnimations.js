import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Coordinates GSAP + ScrollTrigger entrance, stagger, and parallax animations
 * across the landing page once the initial splash screen finishes.
 */
export function useScrollAnimations(ready = true) {
  useLayoutEffect(() => {
    if (!ready) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      /* ---------- 1. Hero entrance (plays immediately after splash) ---------- */
      const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
      heroTl
        .from("[data-hero-line]", {
          y: 36,
          opacity: 0,
          duration: 0.8,
          stagger: 0.12,
          clearProps: "transform,opacity",
        })
        .from(
          "[data-hero-pill]",
          {
            scale: 0.75,
            opacity: 0,
            duration: 0.65,
            ease: "back.out(1.6)",
            clearProps: "transform,opacity",
          },
          "-=0.55",
        )
        .from(
          "[data-hero-leaf]",
          {
            scale: 0.6,
            rotation: -22,
            opacity: 0,
            duration: 0.7,
            ease: "back.out(1.5)",
            clearProps: "transform,opacity",
          },
          "-=0.55",
        )
        .from(
          "[data-hero-aside]",
          {
            y: 22,
            opacity: 0,
            duration: 0.7,
            clearProps: "transform,opacity",
          },
          "-=0.55",
        )
        .from(
          "[data-hero-media]",
          {
            y: 28,
            scale: 0.97,
            opacity: 0,
            duration: 0.9,
            clearProps: "transform,opacity",
          },
          "-=0.5",
        );

      /* Subtle parallax on hero image while scrolling down */
      gsap.to("[data-hero-parallax]", {
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: "#home",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      /* ---------- 2. Generic section headings & blocks ---------- */
      gsap.utils.toArray("[data-reveal-up]").forEach((el) => {
        gsap.from(el, {
          y: 32,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      /* ---------- 3. Staggered groups (menu items, steps, stats, thumbs, cards) ---------- */
      gsap.utils.toArray("[data-stagger-group]").forEach((group) => {
        const items = group.querySelectorAll("[data-stagger-item]");
        if (!items.length) return;
        gsap.from(items, {
          y: 26,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: group,
            start: "top 84%",
            once: true,
          },
        });
      });

      /* ---------- 4. Image frame reveals & gentle parallax ---------- */
      gsap.utils.toArray("[data-image-reveal]").forEach((frame) => {
        const img = frame.querySelector("img");
        gsap.from(frame, {
          y: 34,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: frame,
            start: "top 86%",
            once: true,
          },
        });
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.08 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: frame,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      });

      /* ---------- 5. About floating cards parallax depth ---------- */
      gsap.from("[data-float-left]", {
        y: 36,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        clearProps: "opacity",
        scrollTrigger: { trigger: "#about", start: "top 75%", once: true },
      });
      gsap.from("[data-float-right]", {
        y: 48,
        opacity: 0,
        duration: 0.85,
        delay: 0.15,
        ease: "power3.out",
        clearProps: "opacity",
        scrollTrigger: { trigger: "#about", start: "top 75%", once: true },
      });
      gsap.to("[data-float-left]", {
        y: -18,
        ease: "none",
        scrollTrigger: { trigger: "#about", start: "top bottom", end: "bottom top", scrub: true },
      });
      gsap.to("[data-float-right]", {
        y: -30,
        ease: "none",
        scrollTrigger: { trigger: "#about", start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [ready]);
}
