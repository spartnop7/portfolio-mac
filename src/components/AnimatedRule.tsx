"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface AnimatedRuleProps {
  className?: string;
  immediate?: boolean;
}

/**
 * 1px hairline rule (#E7E1D7 at 25% opacity) that draws horizontally on scroll.
 */
export function AnimatedRule({ className = "", immediate = false }: AnimatedRuleProps) {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;

    gsap.registerPlugin(ScrollTrigger);

    if (immediate) {
      const tween = gsap.fromTo(
        el,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.9, ease: "power3.out", delay: 0.15 }
      );
      return () => {
        tween.kill();
      };
    }

    const tween = gsap.fromTo(
      el,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 92%",
          toggleActions: "play none none reverse",
        },
      }
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [immediate]);

  return (
    <div
      ref={lineRef}
      aria-hidden="true"
      className={`h-px w-full origin-left bg-[#E7E1D7]/25 ${className}`}
    />
  );
}
