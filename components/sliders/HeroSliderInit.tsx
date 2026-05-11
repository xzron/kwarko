"use client";

import { useEffect } from "react";
import type { TinySliderInstance } from "tiny-slider/src/tiny-slider";

export function HeroSliderInit() {
  useEffect(() => {
    let slider: TinySliderInstance | undefined;
    import("tiny-slider").then(({ tns }) => {
      if (document.querySelectorAll(".hero-slide .img").length === 0) return;
      slider = tns({
        container: ".hero-slide",
        mode: "carousel",
        speed: 700,
        autoplay: true,
        controls: false,
        nav: false,
        autoplayButtonOutput: false,
        controlsContainer: "#hero-nav",
      });
    });
    return () => {
      slider?.destroy?.();
    };
  }, []);
  return null;
}
