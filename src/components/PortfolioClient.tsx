"use client";

import { useCallback, useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CursorCanvas } from "./CursorCanvas";
import { Navbar } from "./Navbar";
import { HeroAboutSection } from "./HeroAboutSection";
import { ManifestoSection } from "./ManifestoSection";
import { WorkCarouselSection } from "./WorkCarouselSection";
import { FooterSection } from "./FooterSection";

export function PortfolioClient() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Ensure ScrollTrigger recalculates exact trigger positions after children & fonts settle
    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      window.cancelAnimationFrame(refreshId);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = useCallback((targetHref: string) => {
    const targetEl = document.querySelector(targetHref);
    if (!targetEl) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetEl as HTMLElement, { offset: 0 });
    } else {
      targetEl.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleWorkCtaClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      handleNavigate("#work");
    },
    [handleNavigate]
  );

  return (
    <>
      <CursorCanvas />
      <Navbar onNavigate={handleNavigate} />
      <main>
        <HeroAboutSection onWorkClick={handleWorkCtaClick} />
        <ManifestoSection />
        <WorkCarouselSection />
      </main>
      <FooterSection />
    </>
  );
}
