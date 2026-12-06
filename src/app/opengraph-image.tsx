import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PORTFOLIO } from "@/data/portfolio";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const alt = `${PORTFOLIO.identity.fullDomain.toLowerCase()} — ${PORTFOLIO.identity.role}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

async function loadGoogleTtf(familyParam: string): Promise<ArrayBuffer | null> {
  try {
    const cssRes = await fetch(
      `https://fonts.googleapis.com/css2?family=${familyParam}&display=swap`,
      {
        headers: {
          "User-Agent": "Dalvik/2.1.0 (Linux; U; Android 11)",
        },
      }
    );
    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const match = css.match(/src:\s*url\(([^)]+\.ttf)\)/i);
    const fontUrl = match?.[1];
    if (!fontUrl) return null;
    const fontRes = await fetch(fontUrl);
    if (!fontRes.ok) return null;
    return await fontRes.arrayBuffer();
  } catch {
    return null;
  }
}

export default async function OpenGraphImage() {
  const portraitBuffer = await readFile(
    path.join(process.cwd(), "public", "images", "portrait.jpg")
  );
  const portraitDataUri = `data:image/jpeg;base64,${portraitBuffer.toString("base64")}`;

  const [spaceGroteskData, playfairItalicData] = await Promise.all([
    loadGoogleTtf("Space+Grotesk:wght@400;500"),
    loadGoogleTtf("Playfair+Display:ital,wght@1,400"),
  ]);

  const fonts: Array<{
    name: string;
    data: ArrayBuffer;
    weight: 400 | 500;
    style: "normal" | "italic";
  }> = [];

  if (spaceGroteskData) {
    fonts.push({
      name: "Space Grotesk",
      data: spaceGroteskData,
      weight: 400,
      style: "normal",
    });
  }
  if (playfairItalicData) {
    fonts.push({
      name: "Playfair Display",
      data: playfairItalicData,
      weight: 400,
      style: "italic",
    });
  }

  const displayFont = spaceGroteskData ? "Space Grotesk" : "sans-serif";
  const serifFont = playfairItalicData ? "Playfair Display" : "serif";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#0B0B0B",
          color: "#E7E1D7",
          padding: "44px 52px",
          fontFamily: displayFont,
          overflow: "hidden",
        }}
      >
        {/* Warm burnt-orange ambient glow matching footer & portrait */}
        <div
          style={{
            position: "absolute",
            bottom: "-180px",
            left: "-120px",
            width: "560px",
            height: "560px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(243, 66, 19, 0.42) 0%, rgba(243, 66, 19, 0.12) 45%, transparent 72%)",
          }}
        />

        {/* Subtle outer editorial frame */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            position: "relative",
          }}
        >
          {/* Top micro-header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              width: "100%",
              fontSize: "18px",
              letterSpacing: "0.02em",
              color: "#E7E1D7",
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <span>Y</span>
              <span style={{ fontFamily: serifFont, fontStyle: "italic" }}>A</span>
              <span>SH&nbsp;</span>
              <span>DESHM</span>
              <span style={{ fontFamily: serifFont, fontStyle: "italic" }}>U</span>
              <span>KH.W</span>
              <span style={{ fontFamily: serifFont, fontStyle: "italic" }}>O</span>
              <span>RK</span>
            </div>
            <div style={{ display: "flex", opacity: 0.78 }}>
              <span>P</span>
              <span style={{ fontFamily: serifFont, fontStyle: "italic" }}>O</span>
              <span>RTF</span>
              <span style={{ fontFamily: serifFont, fontStyle: "italic" }}>O</span>
              <span>LI</span>
              <span style={{ fontFamily: serifFont, fontStyle: "italic" }}>O</span>
              <span>&nbsp;2026</span>
            </div>
          </div>

          {/* Center split: Editorial headline + portrait card */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              width: "100%",
              gap: "44px",
              marginTop: "18px",
            }}
          >
            {/* Left column: Role, Hook & Wordmark */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                flex: 1,
                height: "450px",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "18px", marginTop: "36px" }}>
                {/* 8-ray starburst mark */}
                <svg width="38" height="38" viewBox="0 0 32 32" fill="#F34213">
                  <path d="M16 0L18.2 11.4L27.3 4.7L20.6 13.8L32 16L20.6 18.2L27.3 27.3L18.2 20.6L16 32L13.8 20.6L4.7 27.3L11.4 18.2L0 16L11.4 13.8L4.7 4.7L13.8 11.4Z" />
                </svg>
                <div
                  style={{
                    fontSize: "28px",
                    lineHeight: 1.25,
                    color: "#E7E1D7",
                    maxWidth: "660px",
                  }}
                >
                  I kill average brands and rebuild them, stronger, sharper, unforgettable.
                </div>
                <div
                  style={{
                    fontSize: "16px",
                    letterSpacing: "0.06em",
                    color: "rgba(231, 225, 215, 0.6)",
                  }}
                >
                  WEB DESIGN &amp; BRAND IDENTITY — PUNE, IN
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  borderTop: "1px solid rgba(231, 225, 215, 0.25)",
                  paddingTop: "18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    fontSize: "76px",
                    lineHeight: 0.92,
                    letterSpacing: "-0.04em",
                    color: "#E7E1D7",
                  }}
                >
                  <span>Y</span>
                  <span style={{ fontFamily: serifFont, fontStyle: "italic" }}>A</span>
                  <span>SH&nbsp;DESHM</span>
                  <span style={{ fontFamily: serifFont, fontStyle: "italic" }}>U</span>
                  <span>KH</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    fontSize: "62px",
                    lineHeight: 0.95,
                    letterSpacing: "-0.04em",
                    color: "#F34213",
                  }}
                >
                  <span>.W</span>
                  <span style={{ fontFamily: serifFont, fontStyle: "italic" }}>O</span>
                  <span>RK</span>
                </div>
              </div>
            </div>

            {/* Right column: Rim-lit Portrait */}
            <div
              style={{
                display: "flex",
                width: "290px",
                height: "450px",
                borderRadius: "14px",
                overflow: "hidden",
                border: "1px solid rgba(231, 225, 215, 0.14)",
                backgroundColor: "#0B0B0B",
                flexShrink: 0,
              }}
            >
              <img
                src={portraitDataUri}
                alt={PORTFOLIO.hero.portraitAlt}
                width={290}
                height={450}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "top",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      ...(fonts.length > 0 ? { fonts } : {}),
    }
  );
}
