"use client";

import { useEffect } from "react";
import type { TinySliderInstance } from "tiny-slider/src/tiny-slider";

export function PropertyImageSliderInit() {
  useEffect(() => {
    let slider: TinySliderInstance | undefined;
    import("tiny-slider").then(({ tns }) => {
      if (document.querySelectorAll(".img-property-slide img").length === 0) return;
      slider = tns({
        container: ".img-property-slide",
        mode: "carousel",
        speed: 700,
        items: 1,
        gutter: 30,
        autoplay: true,
        controls: false,
        nav: true,
        autoplayButtonOutput: false,
      });
    });
    return () => {
      slider?.destroy?.();
    };
  }, []);
  return null;
}
