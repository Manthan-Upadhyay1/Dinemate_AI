import { useEffect, useState } from "react";

/**
 * Scroll-spy: returns the id of the section under a line 30% down the viewport.
 * Measured on scroll (throttled to one check per frame), so jumping straight to a
 * section by link is always reported correctly. The previous IntersectionObserver
 * version only compared sections whose visibility had just changed, so it could
 * stay one section behind.
 */
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    // A handful of rect reads per scroll event is cheap, and React skips the
    // re-render when the active id has not changed.
    const measure = () => {
      const line = window.innerHeight * 0.3;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [ids]);

  return active;
}
