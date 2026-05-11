"use client";

import { useEffect } from "react";

const animationDuration = 2000;
const frameDuration = 1000 / 60;
const totalFrames = Math.round(animationDuration / frameDuration);
const easeOutQuad = (t: number) => t * (2 - t);

function numberWithCommas(n: number) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function animateCountUp(el: HTMLElement) {
  const countTo = parseInt(el.textContent ?? "0", 10);
  if (Number.isNaN(countTo)) return;

  let frame = 0;
  const counter = window.setInterval(() => {
    frame++;
    const progress = easeOutQuad(frame / totalFrames);
    const currentCount = Math.round(countTo * progress);
    const prev = parseInt(el.textContent?.replace(/,/g, "") ?? "0", 10);
    if (prev !== currentCount) {
      el.textContent = numberWithCommas(currentCount);
    }
    if (frame === totalFrames) {
      window.clearInterval(counter);
      el.textContent = numberWithCommas(countTo);
    }
  }, frameDuration);
}

export function CounterInit() {
  useEffect(() => {
    const runAnimations = () => {
      document.querySelectorAll<HTMLElement>(".countup").forEach(animateCountUp);
    };

    const elements = document.querySelectorAll<HTMLElement>(".section-counter");
    let windowHeight = window.innerHeight;

    function init() {
      windowHeight = window.innerHeight;
    }

    function checkPosition() {
      elements.forEach((element) => {
        const positionFromTop = element.getBoundingClientRect().top;
        if (positionFromTop - windowHeight <= 0 && !element.classList.contains("viewed")) {
          element.classList.add("viewed");
          runAnimations();
        }
      });
    }

    init();
    checkPosition();
    window.addEventListener("scroll", checkPosition);
    window.addEventListener("resize", init);
    return () => {
      window.removeEventListener("scroll", checkPosition);
      window.removeEventListener("resize", init);
    };
  }, []);

  return null;
}
