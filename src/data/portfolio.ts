export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBasePath(assetPath: string): string {
  if (!assetPath.startsWith("/")) return assetPath;
  return `${BASE_PATH}${assetPath}`;
}

export interface MetadataRow {
  key: string;
  value: string;
  isLiveClock?: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  year: string;
  client: string;
  accentColor: string;
  image: string;
  summary: string;
  deliverables: string[];
  liveUrl: string;
}

export interface PortfolioConfig {
  identity: {
    brandName: string;
    domainExt: string;
    fullDomain: string;
    portfolioYear: string;
    monogram: string;
    role: string;
    city: string;
    cityCode: string;
    timeZone: string;
  };
  hero: {
    eyebrow: string;
    hookLine1: string;
    hookLine2: string;
    portraitImage: string;
    portraitAlt: string;
  };
  about: {
    label: string;
    ctaLabel: string;
    ctaHoverLabel: string;
    rows: MetadataRow[];
  };
  manifesto: {
    lines: [string, string, string];
    label: string;
    narrative: string;
  };
  work: {
    eyebrow: string;
    heading: string;
    projects: ProjectItem[];
  };
  contact: {
    phoneDisplay: string;
    phoneHref: string;
    emailDisplay: string;
    emailHref: string;
    address: {
      label: string;
      value: string;
    };
  };
}

export const PORTFOLIO: PortfolioConfig = {
  identity: {
    brandName: "YASHDESHMUKH",
    domainExt: ".WORK",
    fullDomain: "YASHDESHMUKH.WORK",
    portfolioYear: "PORTFOLIO 2026",
    monogram: "Y",
    role: "Creative Director & WebGL Engineer",
    city: "New Delhi",
    cityCode: "NEW DELHI",
    timeZone: "Asia/Kolkata",
  },
  hero: {
    eyebrow: "HI THERE",
    hookLine1: "I kill average brands and rebuild them,",
    hookLine2: "stronger, sharper, unforgettable.",
    portraitImage: "/images/portrait.jpg?v=2",
    portraitAlt: "Studio portrait illuminated with burnt-orange rim light",
  },
  about: {
    label: "ABOUT",
    ctaLabel: "VIEW WORK",
    ctaHoverLabel: "CLICK HERE",
    rows: [
      {
        key: "SERVICES",
        value: "Web Design & Brand Identity/Design",
      },
      {
        key: "EXPERIENCE",
        value: "2+ YEARS",
      },
      {
        key: "TIMEZONE",
        value: "NEW DELHI",
        isLiveClock: true,
      },
      {
        key: "AVAILABILITY",
        value: "TAKING ON PROJECTS FROM Q1",
      },
      {
        key: "ESPRESSOS PULLED",
        value: "2,410+",
      },
    ],
  },
  manifesto: {
    lines: [
      "I BUILD BRANDS THAT",
      "TURN HEADS — ONLINE",
      "AND BEYOND",
    ],
    label: "BECAUSE",
    narrative:
      "Most digital products look like they came off the same template assembly line. Operating as a focused studio-of-one out of Pune, I partner directly with founders and design-forward teams from strategy through custom WebGL engineering—bringing in a vetted circle of motion, 3D, and sound specialists whenever the ambition demands it. No account managers, no bloated decks, just sharp identity systems and tactile interfaces built to outlast the feed.",
  },
  work: {
    eyebrow: "WHAT YOU’RE HERE FOR (I GUESS)",
    heading: "WORK",
    projects: [
      {
        id: "monolith",
        title: "MONOLITH AUDIO",
        category: "Identity / Flagship",
        year: "2026",
        client: "Monolith Instruments",
        accentColor: "#F34213",
        image: "/images/projects/monolith.jpg",
        summary:
          "Hardware launch identity and real-time audio-reactive product flagship for Berlin's flagship anodized analog synthesizer.",
        deliverables: ["Brand Identity", "WebGL Configurator", "Motion Direction"],
        liveUrl: "https://example.com/monolith",
      },
      {
        id: "solaris",
        title: "SOLARIS LABS",
        category: "WebGL / Direction",
        year: "2026",
        client: "Solaris Optics",
        accentColor: "#E77A34",
        image: "/images/projects/solaris.jpg",
        summary:
          "Refractive optical storytelling and custom GLSL prism simulations for an independent spatial-computing hardware lab.",
        deliverables: ["Creative Direction", "Custom GLSL Shaders", "Frontend Architecture"],
        liveUrl: "https://example.com/solaris",
      },
      {
        id: "nocturne",
        title: "NOCTURNE PRESS",
        category: "Editorial / Platform",
        year: "2025",
        client: "Nocturne Editions",
        accentColor: "#D8D0C5",
        image: "/images/projects/nocturne.jpg",
        summary:
          "Swiss-grid archival reader and limited-edition monograph store built around tactile page physics and chiaroscuro lighting.",
        deliverables: ["Art Direction", "Design System", "Headless Commerce"],
        liveUrl: "https://example.com/nocturne",
      },
      {
        id: "velo",
        title: "VELO STUDIO",
        category: "Brand / Motion",
        year: "2025",
        client: "Velo Mobility",
        accentColor: "#C84B24",
        image: "/images/projects/velo.jpg",
        summary:
          "Aerodynamic carbon-frame launch campaign combining wind-tunnel telemetry overlays with scroll-choreographed cinematography.",
        deliverables: ["Visual Identity", "Scroll Choreography", "3D Pipeline"],
        liveUrl: "https://example.com/velo",
      },
      {
        id: "aura",
        title: "AURA BOTANICALS",
        category: "Packaging / E-Commerce",
        year: "2025",
        client: "Aura Apothecary",
        accentColor: "#B56A3B",
        image: "/images/projects/aura.jpg",
        summary:
          "Sculptural smoked-amber packaging system and sensory digital flagship for a cold-pressed botanical fragrance house.",
        deliverables: ["Packaging Direction", "E-Commerce Experience", "Art Direction"],
        liveUrl: "https://example.com/aura",
      },
    ],
  },
  contact: {
    phoneDisplay: "+91 923-8854-388",
    phoneHref: "tel:+919238854388",
    emailDisplay: "REACHOUT@YASHDESHMUKH.WORK",
    emailHref: "mailto:reachout@yashdeshmukh.work",
    address: {
      label: "ADDRESS",
      value: "Pune, MH. In",
    },
  },
};
