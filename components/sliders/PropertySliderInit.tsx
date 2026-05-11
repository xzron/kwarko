"use client";

import { useEffect } from "react";
import type { TinySliderInstance } from "tiny-slider/src/tiny-slider";

export function PropertySliderInit() {
  useEffect(() => {
    let slider: TinySliderInstance | undefined;
    import("tiny-slider").then(({ tns }) => {
      if (document.querySelectorAll(".property-slider .property-item").length === 0) return;
      slider = tns({
        container: ".property-slider",
        mode: "carousel",
        speed: 700,
        gutter: 30,
        items: 3,
        autoplay: true,
        autoplayButtonOutput: false,
        controlsContainer: "#property-nav",
        responsive: {
          0: { items: 1 },
          700: { items: 2 },
          900: { items: 3 },
        },
      });
    });
    return () => {
      slider?.destroy?.();
    };
  }, []);
  return null;
}
