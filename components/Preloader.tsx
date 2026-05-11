"use client";

import { useEffect } from "react";

export function Preloader() {
  useEffect(() => {
    const loader = document.querySelector(".loader");
    const overlay = document.getElementById("overlayer");
    if (!loader && !overlay) return;

    function fadeOut(el: HTMLElement) {
      let opacity = 1;
      function fade() {
        opacity -= 0.1;
        el.style.opacity = String(Math.max(opacity, 0));
        if (opacity <= 0) {
          el.style.display = "none";
        } else {
          requestAnimationFrame(fade);
        }
      }
      fade();
    }

    const t = window.setTimeout(() => {
      if (loader) fadeOut(loader as HTMLElement);
      if (overlay) fadeOut(overlay as HTMLElement);
    }, 200);

    return () => window.clearTimeout(t);
  }, []);

  return null;
}
