"use client";

import React, { useEffect, useState } from "react";
import { PORTFOLIO } from "@/data/portfolio";
import { EditorialText } from "./EditorialText";

interface NavbarProps {
  onNavigate: (targetId: string) => void;
}

const NAV_LINKS = [
  { label: "INFO", href: "#info", opacityClass: "text-[#E7E1D7]" },
  { label: "ABOUT", href: "#about", opacityClass: "text-[#E7E1D7]/80" },
  { label: "WORK", href: "#work", opacityClass: "text-[#E7E1D7]/55" },
  { label: "CONTACT", href: "#contact", opacityClass: "text-[#E7E1D7]/38" },
];

export function Navbar({ onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 40);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(href);
  };

  // Pin to top when scrolled past hero or when menu is open; sit at bottom on initial hero load
  const pinnedTop = scrolledPastHero || menuOpen;

  return (
    <>
      <nav
        aria-label="Primary Navigation"
        className={`pointer-events-none fixed inset-x-0 z-[70] flex items-center justify-between px-2 sm:px-5 lg:px-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          pinnedTop ? "top-2 sm:top-5 lg:top-6" : "top-[calc(100dvh-5.15rem)] sm:top-[calc(100dvh-5.5rem)]"
        }`}
      >
        {/* Left Monogram Glass Pill */}
        <a
          href="#header"
          onClick={(e) => handleLinkClick(e, "#header")}
          aria-label="Back to top"
          className="nav-button pointer-events-auto flex h-[64px] w-[64px] items-center justify-center text-[#E7E1D7]"
        >
          <span className="font-display-sans text-2xl tracking-tight">
            {PORTFOLIO.identity.monogram}
          </span>
        </a>

        {/* Right Menu Glass Pill */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="fullscreen-nav-overlay"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="nav-button pointer-events-auto flex h-[64px] items-center gap-3 px-4 cursor-pointer"
        >
          {/* 4-dot diamond crosshair mark */}
          <span
            aria-hidden="true"
            className={`grid grid-cols-2 gap-1 transition-transform duration-300 ${
              menuOpen ? "rotate-45" : "rotate-0"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#F34213]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#F34213]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#F34213]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#F34213]" />
          </span>
          <span
            className={`font-display-sans text-sm tracking-wider transition-colors duration-200 ${
              menuOpen ? "text-[#F34213]" : "text-[#E7E1D7]"
            }`}
          >
            {menuOpen ? "CLOSE" : "MENU"}
          </span>
        </button>
      </nav>

      {/* Fullscreen Overlay */}
      <div
        id="fullscreen-nav-overlay"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#0B0B0B] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          menuOpen
            ? "pointer-events-auto opacity-100 visible"
            : "pointer-events-none opacity-0 invisible"
        }`}
      >
        <ul className="flex flex-col items-center gap-4 sm:gap-6">
          {NAV_LINKS.map((item, idx) => (
            <li
              key={item.href}
              style={{
                transitionDelay: menuOpen ? `${idx * 45}ms` : "0ms",
              }}
              className={`transition-all duration-500 ${
                menuOpen ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              }`}
            >
              <a
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                tabIndex={menuOpen ? 0 : -1}
                aria-label={item.label}
                className={`stagger-link font-display-sans text-[14vw] sm:text-[9vw] lg:text-[7.5rem] tracking-[-0.04em] ${item.opacityClass}`}
              >
                <span className="stagger-link__inner" aria-hidden="true">
                  <span className="stagger-link__layer stagger-link__layer--current">
                    {Array.from(item.label).map((char, charIdx) => {
                      const isMotif = char.toLowerCase() === "o";
                      const nudgeRight = isMotif && item.label !== "WORK";
                      return (
                        <span
                          key={charIdx}
                          style={
                            {
                              "--char-index": charIdx,
                              ...(nudgeRight ? { left: "calc(-0.075em + 5px)" } : {}),
                            } as React.CSSProperties
                          }
                          className={`stagger-link__char ${isMotif ? "playfair-o" : ""}`}
                        >
                          {char}
                        </span>
                      );
                    })}
                  </span>
                  <span className="stagger-link__layer stagger-link__layer--hover">
                    {Array.from(item.label).map((char, charIdx) => {
                      const isMotif = char.toLowerCase() === "o";
                      const nudgeRight = isMotif && item.label !== "WORK";
                      return (
                        <span
                          key={charIdx}
                          style={
                            {
                              "--char-index": charIdx,
                              ...(nudgeRight ? { left: "calc(-0.075em + 5px)" } : {}),
                            } as React.CSSProperties
                          }
                          className={`stagger-link__char ${isMotif ? "playfair-o" : ""}`}
                        >
                          {char}
                        </span>
                      );
                    })}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className="pointer-events-none absolute bottom-6 flex w-full items-center justify-between padding-global text-xs font-display-sans tracking-wider text-[#E7E1D7]/45">
          <EditorialText text={PORTFOLIO.identity.fullDomain} />
          <EditorialText text={PORTFOLIO.identity.portfolioYear} />
        </div>
      </div>
    </>
  );
}
