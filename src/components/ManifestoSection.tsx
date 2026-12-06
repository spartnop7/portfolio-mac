"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTFOLIO } from "@/data/portfolio";
import { AnimatedRule } from "./AnimatedRule";

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixRgba(
  c1: [number, number, number, number],
  c2: [number, number, number, number],
  t: number
): string {
  const clamped = Math.max(0, Math.min(1, t));
  const r = Math.round(lerp(c1[0], c2[0], clamped));
  const g = Math.round(lerp(c1[1], c2[1], clamped));
  const b = Math.round(lerp(c1[2], c2[2], clamped));
  const a = lerp(c1[3], c2[3], clamped);
  return a >= 0.999 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
}

const DIM_GRAY: [number, number, number, number] = [255, 255, 255, 0.2];
const BLUSH_EDGE: [number, number, number, number] = [253, 220, 211, 0.45];
const VERMILION: [number, number, number, number] = [243, 66, 19, 1];
const PEACH: [number, number, number, number] = [235, 174, 152, 1];
const CREAM: [number, number, number, number] = [231, 225, 215, 1];

function getWaveColor(delta: number): string {
  if (delta <= -1.2) return "rgba(255, 255, 255, 0.2)";
  if (delta <= -0.5) return mixRgba(DIM_GRAY, BLUSH_EDGE, (delta + 1.2) / 0.7);
  if (delta <= 0) return mixRgba(BLUSH_EDGE, VERMILION, (delta + 0.5) / 0.5);
  if (delta <= 1.4) return mixRgba(VERMILION, PEACH, delta / 1.4);
  if (delta <= 2.6) return mixRgba(PEACH, CREAM, (delta - 1.4) / 1.2);
  return "rgb(231, 225, 215)";
}

export function ManifestoSection() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const revealGroupRef = useRef<HTMLDivElement>(null);
  const becauseLabelRef = useRef<HTMLHeadingElement>(null);
  const narrativeRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const heading = headingRef.current;
    if (!heading) return;

    const charEls = Array.from(
      heading.querySelectorAll<HTMLElement>("[data-wave-char]")
    );
    if (charEls.length === 0) return;

    const total = charEls.length;

    const updateWave = () => {
      const rect = heading.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Match tomdekoning.work trigger window: starts near bottom edge (0.85*vh), completes near top (0.17*vh)
      const progress = Math.max(
        0,
        Math.min(1, (vh * 0.85 - rect.top) / Math.max(vh * 0.68, 1))
      );

      const waveHead = progress * (total + 3.8) - 1.2;

      for (let i = 0; i < total; i++) {
        const delta = waveHead - i;
        charEls[i].style.color = getWaveColor(delta);
      }
    };

    updateWave();
    window.addEventListener("scroll", updateWave, { passive: true });
    window.addEventListener("resize", updateWave);

    gsap.registerPlugin(ScrollTrigger);
    const revealGroup = revealGroupRef.current;
    const targets = [becauseLabelRef.current, narrativeRef.current].filter(Boolean);
    let revealTween: gsap.core.Tween | null = null;

    if (revealGroup && targets.length > 0) {
      revealTween = gsap.fromTo(
        targets,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.16,
          ease: "power3.out",
          scrollTrigger: {
            trigger: revealGroup,
            start: "top 82%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }

    return () => {
      window.removeEventListener("scroll", updateWave);
      window.removeEventListener("resize", updateWave);
      revealTween?.scrollTrigger?.kill();
      revealTween?.kill();
    };
  }, []);

  const fullText = PORTFOLIO.manifesto.lines.join(" ");

  return (
    <section id="about" className="padding-global py-16 md:py-28">
      {/* Scroll-scrubbed character-by-character color wave (dim -> blush -> vermilion -> peach -> cream) */}
      <h2
        ref={headingRef}
        aria-label={fullText}
        className="manifesto-heading mb-10 md:mb-14"
      >
        {PORTFOLIO.manifesto.lines.map((line) => (
          <span key={line} className="block" aria-hidden="true">
            {line.split(/(\s+)/).map((token, tokenIdx) => {
              if (/^\s+$/.test(token)) {
                return <React.Fragment key={tokenIdx}>{token}</React.Fragment>;
              }
              return (
                <span key={tokenIdx} className="whitespace-nowrap">
                  {Array.from(token).map((char, charIdx) => {
                    const isMotif = char.toLowerCase() === "o";
                    return (
                      <span
                        key={charIdx}
                        data-wave-char=""
                        className={isMotif ? "playfair-o" : undefined}
                        style={{ color: "rgba(255, 255, 255, 0.2)" }}
                      >
                        {char}
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </span>
        ))}
      </h2>

      <AnimatedRule className="mb-8 md:mb-10" />

      {/* 3fr / 9fr Editorial Narrative */}
      <div ref={revealGroupRef} className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-3">
          <h6
            ref={becauseLabelRef}
            className="font-display-sans text-xs sm:text-sm tracking-wider text-[#E7E1D7]"
          >
            {PORTFOLIO.manifesto.label}
          </h6>
        </div>
        <div className="col-span-9">
          <p
            ref={narrativeRef}
            className="narrative-2col text-sm sm:text-base leading-relaxed text-[#E7E1D7]/55"
          >
            {PORTFOLIO.manifesto.narrative}
          </p>
        </div>
      </div>
    </section>
  );
}
