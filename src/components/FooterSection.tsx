"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTFOLIO } from "@/data/portfolio";
import { EditorialText } from "./EditorialText";
import { AnimatedRule } from "./AnimatedRule";

function createMonogramGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.24, -1.1);
  shape.lineTo(0.24, -1.1);
  shape.lineTo(0.24, -0.05);
  shape.lineTo(0.96, 1.1);
  shape.lineTo(0.48, 1.1);
  shape.lineTo(0.0, 0.25);
  shape.lineTo(-0.48, 1.1);
  shape.lineTo(-0.96, 1.1);
  shape.lineTo(-0.24, -0.05);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.45,
    bevelEnabled: true,
    bevelThickness: 0.11,
    bevelSize: 0.08,
    bevelSegments: 8,
    curveSegments: 16,
  });

  geometry.center();
  return geometry;
}

export function FooterSection() {
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const seamGroupRef = useRef<HTMLDivElement>(null);
  const contactGroupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const seamGroup = seamGroupRef.current;
    const contactGroup = contactGroupRef.current;
    const tweens: gsap.core.Tween[] = [];

    if (seamGroup) {
      const items = seamGroup.children;
      tweens.push(
        gsap.fromTo(
          items,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.14,
            ease: "power3.out",
            scrollTrigger: {
              trigger: seamGroup,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          }
        )
      );
    }

    if (contactGroup) {
      const cols = contactGroup.children;
      tweens.push(
        gsap.fromTo(
          cols,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.16,
            ease: "power3.out",
            scrollTrigger: {
              trigger: contactGroup,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          }
        )
      );
    }

    return () => {
      tweens.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
    };
  }, []);

  useEffect(() => {
    const container = cardRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 0, 5.1);

    const geometry = createMonogramGeometry();
    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#181818"),
      metalness: 0.88,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 1.0,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    // High-contrast studio rim lighting matching tomdekoning.work's glossy 3D center
    const ambient = new THREE.AmbientLight(0x3a322d, 2.2);
    scene.add(ambient);

    const warmSpotlight = new THREE.PointLight(0xf34213, 68, 16);
    warmSpotlight.position.set(-2.5, -1.6, 2.4);
    scene.add(warmSpotlight);

    const warmBevel = new THREE.DirectionalLight(0xffb27a, 3.6);
    warmBevel.position.set(-2.4, 0.5, 2.8);
    scene.add(warmBevel);

    const coolRim = new THREE.DirectionalLight(0x6fe3ff, 3.4);
    coolRim.position.set(2.8, 2.4, 1.2);
    scene.add(coolRim);

    const topRim = new THREE.DirectionalLight(0xe7e1d7, 1.3);
    topRim.position.set(0.2, 3.2, 2.2);
    scene.add(topRim);

    const resize = () => {
      const w = canvas.clientWidth || container.clientWidth;
      const h = canvas.clientHeight || container.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    };

    resize();

    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    };

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();
      const targetRotY = Math.sin(t * 0.45) * 0.34 + pointerX * 0.36;
      const targetRotX = Math.cos(t * 0.35) * 0.14 - pointerY * 0.24;
      mesh.rotation.y += (targetRotY - mesh.rotation.y) * 0.06;
      mesh.rotation.x += (targetRotX - mesh.rotation.x) * 0.06;
      renderer.render(scene, camera);
    };

    window.addEventListener("resize", resize);
    container.addEventListener("pointermove", onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      container.removeEventListener("pointermove", onPointerMove);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <footer id="contact" className="padding-global pt-6 pb-6">
      {/* Transition Micro-Header Seam */}
      <div
        ref={seamGroupRef}
        className="mb-4 flex items-center justify-between text-[1.05rem] leading-[1.2] tracking-normal font-display-sans text-[#E7E1D7]"
      >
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
      </div>

      {/* Rounded Atmospheric Footer Card */}
      <div
        ref={cardRef}
        className="relative flex min-h-[76vh] md:min-h-[720px] flex-col justify-end overflow-hidden rounded-2xl border border-[#E7E1D7]/10 bg-[#0C0C0C] pt-12 pb-6"
      >
        {/* Saturated Burnt-Orange Bottom-Left Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-36 -left-24 z-0 h-[30rem] w-[30rem] md:h-[46rem] md:w-[46rem] rounded-full opacity-75 blur-[5rem] md:blur-[10rem]"
          style={{
            background:
              "radial-gradient(circle, rgba(243, 66, 19, 0.92) 0%, rgba(243, 66, 19, 0.32) 52%, transparent 76%)",
          }}
        />

        {/* Glossy 3D Extruded Monogram Canvas IN FRONT OF hairline & marquee */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
        >
          <canvas
            ref={canvasRef}
            className="h-[88%] w-full md:w-[54vw]"
          />
        </div>

        {/* Contact & Address Grid (stacked cleanly on tiny screens, side-by-side sm+) */}
        <div
          ref={contactGroupRef}
          className="relative z-30 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 px-6 sm:px-10 mb-8"
        >
          {/* Left: Phone & Mail */}
          <div className="flex flex-col gap-5 font-display-sans tracking-wider">
            <div>
              <h6 className="text-xs text-[#E7E1D7]/55">
                <EditorialText text="PHONE" />
              </h6>
              <a
                href={PORTFOLIO.contact.phoneHref}
                className="mt-1 inline-block text-sm sm:text-base text-[#E7E1D7] transition hover:text-[#F34213]"
              >
                {PORTFOLIO.contact.phoneDisplay}
              </a>
            </div>

            <div>
              <h6 className="text-xs text-[#E7E1D7]/55">
                <EditorialText text="MAIL" />
              </h6>
              <a
                href={PORTFOLIO.contact.emailHref}
                className="mt-1 inline-block text-sm sm:text-base text-[#E7E1D7] transition hover:text-[#F34213]"
              >
                <EditorialText text={PORTFOLIO.contact.emailDisplay} />
              </a>
            </div>
          </div>

          {/* Right: Address */}
          <div className="flex flex-col sm:items-end gap-5 sm:text-right font-display-sans tracking-wider">
            <div>
              <h6 className="text-xs text-[#E7E1D7]/55">
                <EditorialText text={PORTFOLIO.contact.address.label} />
              </h6>
              <p className="mt-1 inline-block text-sm sm:text-base text-[#E7E1D7]">
                <EditorialText text={PORTFOLIO.contact.address.value} />
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Hairline + Continuous Marquee (behind 3D monogram) */}
        <div className="relative z-10 w-full">
          <div className="px-6 sm:px-10 mb-4">
            <AnimatedRule />
          </div>

          <div className="overflow-hidden w-full select-none" aria-hidden="true">
            <div className="marquee-track">
              {[0, 1, 2, 3].map((idx) => (
                <h3 key={idx} className="marquee-text mr-8">
                  <span className="text-[#E7E1D7]">
                    <EditorialText
                      text={PORTFOLIO.identity.brandName}
                      motifLetters={["o", "a", "u"]}
                      normalLetters={["d"]}
                    />
                  </span>
                  <span className="text-[#F34213]">
                    <EditorialText text={PORTFOLIO.identity.domainExt} />
                  </span>
                </h3>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
