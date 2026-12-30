"use client";
import { useEffect } from "react";

/** Un solo escuchador para toda la web: pasa la posición del ratón a CSS en cada marco. */
export function Raton() {
  useEffect(() => {
    const puede = matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
    function mover(e: PointerEvent) {
      if (!puede.matches || e.pointerType !== "mouse") return;
      const marco = (e.target as Element).closest?.<HTMLElement>("[data-inclina]");
      if (!marco) return;
      const r = marco.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      marco.style.setProperty("--x", x.toFixed(3));
      marco.style.setProperty("--y", y.toFixed(3));
    }
    document.addEventListener("pointermove", mover, { passive: true });
    return () => document.removeEventListener("pointermove", mover);
  }, []);
  return null;
}
