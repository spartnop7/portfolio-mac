"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTFOLIO, ProjectItem, withBasePath } from "@/data/portfolio";
import { EditorialText } from "./EditorialText";

const VERTEX_SHADER = `
  uniform float uCurveDepth;
  uniform float uFlareAmount;
  varying vec2 vUv;
  varying float vScreenX;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);

    // Cylindrical depth curve + concave vertical flare toward outer edges
    float x = worldPosition.x;
    worldPosition.z -= (x * x) * uCurveDepth;
    worldPosition.y *= 1.0 + (x * x) * uFlareAmount;

    vec4 viewPosition = viewMatrix * worldPosition;
    vec4 projected = projectionMatrix * viewPosition;
    vScreenX = projected.x / max(projected.w, 0.0001);
    gl_Position = projected;
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform float uHover;
  uniform float uTime;
  uniform vec2 uImageRes;
  uniform vec2 uPlaneRes;
  varying vec2 vUv;
  varying float vScreenX;

  float roundedBoxSDF(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + vec2(r);
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  vec2 coverUv(vec2 uv, vec2 planeRes, vec2 imgRes) {
    float planeAspect = planeRes.x / max(planeRes.y, 0.001);
    float imgAspect = imgRes.x / max(imgRes.y, 0.001);
    vec2 scale = vec2(1.0);
    if (planeAspect > imgAspect) {
      scale.y = imgAspect / planeAspect;
    } else {
      scale.x = planeAspect / imgAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = roundedBoxSDF(centered, vec2(0.495), 0.032);
    if (dist > 0.0) discard;

    float edgeFactor = clamp(abs(vScreenX), 0.0, 1.5);
    vec2 baseUv = coverUv(vUv, uPlaneRes, uImageRes);

    // Subtle breath & zoom
    float zoom = 1.02 - uHover * 0.02 + sin(uTime * 0.55) * 0.004;
    vec2 uv = (baseUv - 0.5) / zoom + 0.5;

    // Pronounced RGB chromatic aberration along curved viewport edges
    float aberration = (0.0018 + pow(edgeFactor, 1.45) * 0.022) * sign(vScreenX);
    float r = texture2D(uTexture, clamp(uv + vec2(aberration, 0.0), 0.001, 0.999)).r;
    float g = texture2D(uTexture, clamp(uv, 0.001, 0.999)).g;
    float b = texture2D(uTexture, clamp(uv - vec2(aberration, 0.0), 0.001, 0.999)).b;

    vec3 color = vec3(r, g, b);

    // Keep centered card bright while flanking cards dim subtly
    float focusFade = mix(1.0, 0.62, clamp(edgeFactor * 0.7, 0.0, 1.0));
    color *= focusFade;

    float rim = smoothstep(-0.012, 0.0, dist);
    color += vec3(0.95, 0.35, 0.14) * rim * (0.08 + uHover * 0.12);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function WorkCarouselSection() {
  const projects = PORTFOLIO.work.projects;
  const sectionRef = useRef<HTMLElement>(null);
  const workHeadingRef = useRef<HTMLHeadingElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const scrollTargetRef = useRef(0);
  const scrollCurrentRef = useRef(0);
  const activeIndexRef = useRef(0);

  const snapToIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(projects.length - 1, index));
      scrollTargetRef.current = clamped;
      activeIndexRef.current = clamped;
      setActiveIndex(clamped);
    },
    [projects.length]
  );

  useEffect(() => {
    const container = canvasWrapRef.current;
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
      setWebglFallback(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      60
    );
    camera.position.set(0, 0, 5.4);

    // Wide 3:2 landscape frames with clear dark gaps matching tomdekoning.work
    const cardWidth = 4.65;
    const cardHeight = 3.1;
    const spacing = 5.35;
    const geometry = new THREE.PlaneGeometry(cardWidth, cardHeight, 48, 24);

    const loader = new THREE.TextureLoader();
    const meshes: Array<{
      mesh: THREE.Mesh;
      material: THREE.ShaderMaterial;
      index: number;
    }> = [];

    projects.forEach((project, idx) => {
      const texture = loader.load(withBasePath(project.image), (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        const img = tex.image as HTMLImageElement | undefined;
        if (img && img.width && img.height) {
          material.uniforms.uImageRes.value.set(img.width, img.height);
        }
      });
      texture.colorSpace = THREE.SRGBColorSpace;

      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms: {
          uTexture: { value: texture },
          uCurveDepth: { value: 0.036 },
          uFlareAmount: { value: 0.022 },
          uHover: { value: idx === 0 ? 1 : 0 },
          uTime: { value: 0 },
          uImageRes: { value: new THREE.Vector2(3, 4) },
          uPlaneRes: { value: new THREE.Vector2(cardWidth, cardHeight) },
        },
        transparent: true,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.userData = { index: idx };
      scene.add(mesh);
      meshes.push({ mesh, material, index: idx });
    });

    const resize = () => {
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Pull camera back on portrait mobile so wide 3:2 card fits cleanly
      camera.position.z = w < 640 ? 8.2 : 5.35;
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

    let pointerDown = false;
    let startX = 0;
    let startScroll = 0;
    let movedDistance = 0;
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = true;
      startX = e.clientX;
      startScroll = scrollTargetRef.current;
      movedDistance = 0;
      setIsDragging(true);
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDown) return;
      const dx = e.clientX - startX;
      movedDistance = Math.max(movedDistance, Math.abs(dx));
      const sensitivity = container.clientWidth < 640 ? 0.0045 : 0.0022;
      const next = startScroll - dx * sensitivity;
      scrollTargetRef.current = Math.max(
        -0.35,
        Math.min(projects.length - 1 + 0.35, next)
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown) return;
      pointerDown = false;
      setIsDragging(false);
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }

      if (movedDistance < 8) {
        const rect = canvas.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(meshes.map((m) => m.mesh));
        if (hits.length > 0) {
          const hitIndex = hits[0].object.userData.index as number;
          if (hitIndex === activeIndexRef.current) {
            setSelectedProject(projects[hitIndex]);
          } else {
            snapToIndex(hitIndex);
          }
          return;
        }
      }

      snapToIndex(Math.round(scrollTargetRef.current));
    };

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();
      scrollCurrentRef.current +=
        (scrollTargetRef.current - scrollCurrentRef.current) * 0.1;

      const nearest = Math.max(
        0,
        Math.min(projects.length - 1, Math.round(scrollCurrentRef.current))
      );
      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
      }

      meshes.forEach(({ mesh, material, index }) => {
        const offset = index - scrollCurrentRef.current;
        mesh.position.x = offset * spacing;
        mesh.rotation.y = -offset * 0.22;
        const isActive = Math.max(0, 1 - Math.abs(offset));
        material.uniforms.uHover.value = isActive;
        material.uniforms.uTime.value = elapsed;
      });

      renderer.render(scene, camera);
    };

    window.addEventListener("resize", resize);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      geometry.dispose();
      meshes.forEach(({ material }) => {
        const tex = material.uniforms.uTexture.value as THREE.Texture | undefined;
        tex?.dispose();
        material.dispose();
      });
      renderer.dispose();
    };
  }, [projects, snapToIndex]);

  useEffect(() => {
    const workHeading = workHeadingRef.current;
    if (!workHeading) return;

    gsap.registerPlugin(ScrollTrigger);
    const charEls = workHeading.querySelectorAll<HTMLElement>("[data-work-char]");
    if (charEls.length === 0) return;

    const tween = gsap.fromTo(
      charEls,
      { yPercent: 120 },
      {
        yPercent: 0,
        duration: 1.0,
        stagger: 0.085,
        ease: "power3.out",
        scrollTrigger: {
          trigger: workHeading,
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      }
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedProject && e.key === "Escape") {
        setSelectedProject(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject]);

  const activeProject = projects[activeIndex] ?? projects[0];
  const counterText = `${String(activeIndex + 1).padStart(2, "0")}/${String(
    projects.length
  ).padStart(2, "0")}`;

  return (
    <section ref={sectionRef} id="work" className="relative pt-14 pb-10 md:pt-24 md:pb-16 overflow-hidden">
      {/* Left-aligned Eyebrow + Giant Edge-to-Edge WORK overlapping WebGL top */}
      <div className="relative z-20 pointer-events-none padding-global">
        <p className="text-left font-display-sans text-xs sm:text-sm tracking-wider text-[#E7E1D7] mb-2">
          <EditorialText text={PORTFOLIO.work.eyebrow} />
        </p>
        <h2
          ref={workHeadingRef}
          aria-label={PORTFOLIO.work.heading}
          className="work-extreme-heading text-center text-[#E7E1D7]"
        >
          <span
            aria-hidden="true"
            className="relative block overflow-clip py-[0.04em] -my-[0.04em] text-center"
          >
            {Array.from(PORTFOLIO.work.heading).map((char, idx) => {
              const isMotif = char.toLowerCase() === "o";
              return (
                <span
                  key={idx}
                  data-work-char=""
                  className={isMotif ? "playfair-o" : "inline-block"}
                >
                  {char}
                </span>
              );
            })}
          </span>
        </h2>
      </div>

      {/* Interactive 3D Concave WebGL Carousel overlapping lower ~100px behind WORK */}
      {!webglFallback ? (
        <div
          ref={canvasWrapRef}
          className={`relative z-10 -mt-10 sm:-mt-16 md:-mt-28 h-[72vh] sm:h-[82vh] md:h-[96vh] w-full select-none touch-pan-y ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          data-cursor-interactive
        >
          {/* Centered Caption pinned at top 13% above concave card */}
          <div className="pointer-events-none absolute inset-x-0 top-[10%] md:top-[13%] z-20 text-center padding-global">
            <h3 className="carousel-title text-[#E7E1D7]">
              <EditorialText text={activeProject.title} />
            </h3>
            <p className="mt-1 font-display-sans text-xs sm:text-sm tracking-wider text-[#E7E1D7]/60">
              {activeProject.category}
            </p>
          </div>

          <canvas ref={canvasRef} className="h-full w-full block" />

          {/* Centered Counter Pill at bottom 13% */}
          <div className="absolute inset-x-0 bottom-[10%] md:bottom-[13%] z-20 flex justify-center">
            <button
              type="button"
              onClick={() => setSelectedProject(activeProject)}
              aria-label={`Open case study for ${activeProject.title}`}
              className="rounded-full border border-[#E7E1D7]/15 bg-[#141414]/90 px-5 py-2.5 font-display-sans text-xs tracking-widest text-[#E7E1D7] backdrop-blur-sm transition hover:border-[#F34213] hover:text-[#F34213] cursor-pointer"
            >
              {counterText}
            </button>
          </div>

          <ul className="sr-only">
            {projects.map((project, idx) => (
              <li key={project.id}>
                <button
                  type="button"
                  onClick={() => {
                    snapToIndex(idx);
                    setSelectedProject(project);
                  }}
                >
                  {project.title} — {project.category}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="relative z-10 mt-6 flex snap-x snap-mandatory gap-6 overflow-x-auto padding-global pb-4">
          {projects.map((project, idx) => (
            <button
              key={project.id}
              type="button"
              onClick={() => {
                snapToIndex(idx);
                setSelectedProject(project);
              }}
              className="snap-center shrink-0 w-[85vw] sm:w-[460px] aspect-[3/2] overflow-hidden rounded-xl border border-[#E7E1D7]/15 bg-[#121212] text-left"
            >
              <img
                src={withBasePath(project.image)}
                alt={project.title}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Slide-Over Case Study Drawer */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          className="fixed inset-0 z-[80] flex justify-end bg-black/75 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative h-full w-full max-w-xl overflow-y-auto border-l border-[#E7E1D7]/15 bg-[#0B0B0B] p-6 sm:p-10 text-[#E7E1D7]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E7E1D7]/20 pb-4">
              <span className="font-display-sans text-xs tracking-wider text-[#E7E1D7]/60">
                {selectedProject.client} — {selectedProject.year}
              </span>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="rounded-md border border-[#E7E1D7]/20 px-3 py-1 font-display-sans text-xs tracking-wider text-[#E7E1D7] hover:border-[#F34213] hover:text-[#F34213] cursor-pointer"
              >
                CLOSE
              </button>
            </div>

            <h3
              id="case-study-title"
              className="mt-6 font-display-sans text-3xl sm:text-5xl tracking-tight text-[#E7E1D7]"
            >
              <EditorialText text={selectedProject.title} />
            </h3>
            <p className="mt-2 font-display-sans text-xs tracking-wider text-[#F34213]">
              {selectedProject.category}
            </p>

            <div className="mt-6 overflow-hidden rounded-lg border border-[#E7E1D7]/15">
              <img
                src={withBasePath(selectedProject.image)}
                alt={selectedProject.title}
                className="aspect-[3/2] w-full object-cover"
              />
            </div>

            <p className="mt-6 text-sm sm:text-base leading-relaxed text-[#E7E1D7]/80">
              {selectedProject.summary}
            </p>

            <div className="mt-6 border-t border-[#E7E1D7]/20 pt-5">
              <h4 className="font-display-sans text-xs tracking-wider text-[#E7E1D7]/55">
                DELIVERABLES
              </h4>
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedProject.deliverables.map((item) => (
                  <span
                    key={item}
                    className="rounded-md border border-[#E7E1D7]/15 bg-[#141414] px-3 py-1.5 font-display-sans text-xs tracking-wider text-[#E7E1D7]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <a
                href={selectedProject.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-[#F34213] px-5 py-3 font-display-sans text-xs tracking-wider text-[#E7E1D7] transition hover:bg-[#E7E1D7] hover:text-[#0B0B0B]"
              >
                VISIT LIVE SITE ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
