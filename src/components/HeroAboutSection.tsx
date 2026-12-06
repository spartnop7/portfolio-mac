"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTFOLIO, withBasePath } from "@/data/portfolio";
import { EditorialText } from "./EditorialText";
import { AnimatedRule } from "./AnimatedRule";
import { DotExpandButton } from "./DotExpandButton";
import { LiveClock } from "./LiveClock";

interface HeroAboutSectionProps {
  onWorkClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export function HeroAboutSection({ onWorkClick }: HeroAboutSectionProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stickyPortraitRef = useRef<HTMLDivElement>(null);
  const stickyImgRef = useRef<HTMLImageElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const wordmarkWrapRef = useRef<HTMLHeadingElement>(null);
  const wordmarkLineRef = useRef<HTMLSpanElement>(null);
  const starburstRef = useRef<SVGSVGElement>(null);

  // Measure and scale the hero brandName line so it spans edge-to-edge with zero right gap
  useLayoutEffect(() => {
    const container = wordmarkWrapRef.current;
    const line = wordmarkLineRef.current;
    if (!container || !line) return;

    const fit = () => {
      const containerWidth = container.clientWidth;
      if (containerWidth <= 0) return;

      const targetWidth = containerWidth - 2;
      const baseSize = 100;
      line.style.fontSize = `${baseSize}px`;
      const measured1 = line.getBoundingClientRect().width;
      if (measured1 <= 0) return;

      let fitted = (targetWidth / measured1) * baseSize;
      line.style.fontSize = `${fitted.toFixed(2)}px`;

      // Second refinement pass accounts for non-linear font hinting / kerning at large scale
      const measured2 = line.getBoundingClientRect().width;
      if (measured2 > 0) {
        fitted = (targetWidth / measured2) * fitted;
        line.style.fontSize = `${Math.floor(fitted * 100) / 100}px`;
      }
    };

    fit();
    const rafId = window.requestAnimationFrame(fit);
    if (document.fonts?.ready) {
      document.fonts.ready.then(fit);
    }
    const ro = new ResizeObserver(fit);
    ro.observe(container);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const portraitBox = stickyPortraitRef.current;
    const portraitImg = stickyImgRef.current;
    const rowsContainer = rowsRef.current;
    const starburst = starburstRef.current;

    if (!wrapper) return;

    // Deterministic scroll-progress interpolation for the sticky portrait & starburst spin
    const updatePortraitScroll = () => {
      if (starburst) {
        starburst.style.transform = `rotate(${(window.scrollY * 0.45).toFixed(2)}deg)`;
      }

      if (!portraitBox || !portraitImg) return;

      const rect = wrapper.getBoundingClientRect();
      const totalScrollable = Math.max(wrapper.offsetHeight - window.innerHeight, 1);
      const progress = Math.max(0, Math.min(1, -rect.top / totalScrollable));
      const imgScale = 1.0 + progress * 0.08;

      if (window.innerWidth < 768) {
        // Mobile: centered top sticky portrait expanding 60vw x 50vh -> 89.6vw x 69.7vh
        const widthVw = 60 + progress * (89.6 - 60);
        const heightVh = 50 + progress * (69.7 - 50);
        portraitBox.style.width = `${widthVw.toFixed(2)}vw`;
        portraitBox.style.height = `${heightVh.toFixed(2)}vh`;
        portraitBox.style.transform = "translate3d(0, 0, 0)";
        portraitImg.style.transform = `scale(${imgScale.toFixed(3)})`;
        return;
      }

      const widthVw = 35 - progress * (35 - 25.5);
      const heightVh = 94 - progress * (94 - 66);
      const topOffsetPx = progress * 56;

      portraitBox.style.width = `${widthVw.toFixed(2)}vw`;
      portraitBox.style.height = `${heightVh.toFixed(2)}vh`;
      portraitBox.style.transform = `translate3d(0, ${topOffsetPx.toFixed(1)}px, 0)`;
      portraitImg.style.transform = `scale(${imgScale.toFixed(3)})`;
    };

    updatePortraitScroll();
    window.addEventListener("scroll", updatePortraitScroll, { passive: true });
    window.addEventListener("resize", updatePortraitScroll);

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Stagger reveal for About metadata rows
      if (rowsContainer) {
        const items = rowsContainer.querySelectorAll("[data-stat-row]");
        gsap.fromTo(
          items,
          { opacity: 0.15, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "power2.out",
            scrollTrigger: {
              trigger: rowsContainer,
              start: "top 86%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, wrapper);

    return () => {
      window.removeEventListener("scroll", updatePortraitScroll);
      window.removeEventListener("resize", updatePortraitScroll);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={wrapperRef} className="relative w-full">
      {/* Single Continuous Sticky Portrait Layer (behind typography on both mobile & desktop, z-0) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 padding-global"
      >
        <div className="sticky top-6 h-[calc(100vh-1.5rem)] w-full flex justify-center items-start md:block">
          <div
            ref={stickyPortraitRef}
            className="relative w-[60vw] h-[50vh] md:w-[35vw] md:h-[94vh] md:ml-[23.5%] overflow-hidden rounded-lg bg-[#0B0B0B]"
          >
            <div
              className="pointer-events-none absolute -inset-8 z-0 rounded-full opacity-55 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle at 65% 40%, rgba(243, 66, 19, 0.48), transparent 65%)",
              }}
            />
            <img
              ref={stickyImgRef}
              src={withBasePath(PORTFOLIO.hero.portraitImage)}
              alt={PORTFOLIO.hero.portraitAlt}
              className="relative z-10 h-full w-full object-cover object-top"
            />
            <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#0B0B0B]/85 via-[#0B0B0B]/25 to-transparent" />
          </div>
        </div>
      </div>

      {/* ================= HERO (#header) ================= */}
      <section
        id="header"
        className="relative z-10 min-h-[100dvh] padding-global pt-6 pb-24 flex flex-col justify-between"
      >
        {/* Top Micro-Header */}
        <header className="relative z-20 flex items-center justify-between text-[1.05rem] leading-[1.2] tracking-normal font-display-sans text-[#E7E1D7]">
          <h6>
            <EditorialText
              text={PORTFOLIO.identity.fullDomain}
              motifLetters={["o", "a", "u"]}
              normalLetters={["d"]}
            />
          </h6>
          <h6>
            <EditorialText text={PORTFOLIO.identity.portfolioYear} />
          </h6>
        </header>

        {/* Middle Row + Giant Display Wordmark */}
        <div className="relative z-20 mt-auto flex flex-col">
          {/* Middle Positioning Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center mb-5 md:mb-6">
            {/* Left eyebrow (hidden on mobile <= 767px) */}
            <div className="hidden md:block md:col-span-7">
              <h6 className="font-display-sans text-sm sm:text-base tracking-wider text-[#E7E1D7]">
                <EditorialText text={PORTFOLIO.hero.eyebrow} />
              </h6>
            </div>

            {/* Right: Starburst immediately outside portrait + right-aligned 2-line hook */}
            <div className="md:col-span-5 flex items-center justify-between gap-4">
              <svg
                ref={starburstRef}
                aria-hidden="true"
                viewBox="0 0 32 32"
                className="h-10 w-10 md:h-14 md:w-14 shrink-0 text-[#F34213] will-change-transform"
                fill="currentColor"
              >
                <path d="M16 0L18.2 11.4L27.3 4.7L20.6 13.8L32 16L20.6 18.2L27.3 27.3L18.2 20.6L16 32L13.8 20.6L4.7 27.3L11.4 18.2L0 16L11.4 13.8L4.7 4.7L13.8 11.4Z" />
              </svg>
              <p
                className="text-sm sm:text-base md:text-right leading-snug tracking-normal text-[#E7E1D7] max-w-[360px]"
                style={{ fontFamily: 'var(--font-display), "Space Grotesk", Arial, sans-serif' }}
              >
                {PORTFOLIO.hero.hookLine1}
                <br />
                {PORTFOLIO.hero.hookLine2}
              </p>
            </div>
          </div>

          <AnimatedRule immediate className="mb-3 md:mb-4" />

          {/* Edge-to-Edge Wordmark crossing lower dark portrait */}
          <h1 ref={wordmarkWrapRef} className="hero-wordmark select-text w-full">
            <span
              ref={wordmarkLineRef}
              className="inline-block whitespace-nowrap text-left text-[#E7E1D7]"
            >
              <EditorialText
                text={PORTFOLIO.identity.brandName}
                motifLetters={["o", "a", "u"]}
                normalLetters={["d"]}
              />
            </span>
            <span className="block text-right text-[#F34213]">
              <EditorialText text={PORTFOLIO.identity.domainExt} />
            </span>
          </h1>
        </div>
      </section>

      {/* ================= ABOUT & LIVE METADATA MATRIX (#info) ================= */}
      <section id="info" className="relative z-10 padding-global pt-20 pb-20 md:min-h-[82vh] md:pt-32 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 items-start">
          {/* Zone 1: Far-left ABOUT label */}
          <div className="md:col-span-3">
            <h6 className="font-display-sans text-sm sm:text-base tracking-wider text-[#E7E1D7]">
              <EditorialText text={PORTFOLIO.about.label} />
            </h6>
          </div>

          {/* Zone 2: Desktop spacer where the single sticky portrait sits */}
          <div className="hidden md:block md:col-span-4" aria-hidden="true" />

          {/* Zone 3: Stacked Metadata Rows + CTA */}
          <div className="md:col-span-5 flex flex-col justify-between">
            <div ref={rowsRef} className="w-full">
              {PORTFOLIO.about.rows.map((row) => (
                <div key={row.key} data-stat-row className="w-full">
                  <AnimatedRule />
                  <div className="flex items-start justify-between gap-4 py-4 font-display-sans text-[11px] sm:text-sm tracking-wider">
                    <h6 className="shrink-0 text-[#E7E1D7]/55">
                      <EditorialText text={row.key} />
                    </h6>
                    <h6 className="text-right text-[#E7E1D7] leading-snug">
                      {row.isLiveClock ? (
                        <LiveClock
                          cityCode={PORTFOLIO.identity.cityCode}
                          timeZone={PORTFOLIO.identity.timeZone}
                        />
                      ) : (
                        <EditorialText text={row.value} />
                      )}
                    </h6>
                  </div>
                </div>
              ))}
              <AnimatedRule />
            </div>

            <div className="mt-10 flex justify-start">
              <DotExpandButton
                label={PORTFOLIO.about.ctaLabel}
                hoverLabel={PORTFOLIO.about.ctaHoverLabel}
                href="#work"
                onClick={onWorkClick}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
