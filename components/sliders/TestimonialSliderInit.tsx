"use client";

import { useEffect } from "react";
import type { TinySliderInstance } from "tiny-slider/src/tiny-slider";

export function TestimonialSliderInit() {
  useEffect(() => {
    let slider: TinySliderInstance | undefined;
    import("tiny-slider").then(({ tns }) => {
      if (document.querySelectorAll(".testimonial-slider .item").length === 0) return;
      slider = tns({
        container: ".testimonial-slider",
        mode: "carousel",
        speed: 700,
        items: 3,
        gutter: 50,
        autoplay: true,
        autoplayButtonOutput: false,
        controlsContainer: "#testimonial-nav",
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
