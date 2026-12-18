import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { PublicShareResultDTO } from "@/features/results/services/result-service";

export type CardTheme = "mint" | "obsidian" | "cobalt";
export type CardVariant = "portrait" | "og";

let cachedFonts: {
  bowlby: ArrayBuffer;
  jakartaBold: ArrayBuffer;
  jakartaMedium: ArrayBuffer;
} | null = null;

function toArrayBuffer(buf: Buffer): ArrayBuffer {
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}

function loadFonts() {
  if (cachedFonts) return cachedFonts;
  const fontsDir = path.join(process.cwd(), "lib", "fonts");
  const bowlbyBuf = fs.readFileSync(path.join(fontsDir, "BowlbyOne-Regular.ttf"));
  const jakartaBoldBuf = fs.readFileSync(
    path.join(fontsDir, "PlusJakartaSans-Bold.woff")
  );
  const jakartaMediumBuf = fs.readFileSync(
    path.join(fontsDir, "PlusJakartaSans-Medium.woff")
  );
  cachedFonts = {
    bowlby: toArrayBuffer(bowlbyBuf),
    jakartaBold: toArrayBuffer(jakartaBoldBuf),
    jakartaMedium: toArrayBuffer(jakartaMediumBuf),
  };
  return cachedFonts;
}

function getTierHex(rating: number): string {
  if (rating >= 180) return "#FACC15";
  if (rating >= 150) return "#72F2A1";
  if (rating >= 120) return "#9EEBFF";
  if (rating >= 95) return "#E5B8FF";
  return "#FF657A";
}

export function renderShareCardImage(
  result: PublicShareResultDTO,
  _themeOverride?: CardTheme,
  variant: CardVariant = "portrait"
): ImageResponse {
  const fonts = loadFonts();
  const accentColor = getTierHex(result.rating);
  const topStandText =
    result.topPercent !== null ? `Top ${result.topPercent}%` : "Ranked";

  const hostLabel = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://aiq.game"
  ).replace(/^https?:\/\//, "");

  const fontList = [
    { name: "BowlbyOne", data: fonts.bowlby, weight: 400 as const, style: "normal" as const },
    { name: "PlusJakarta", data: fonts.jakartaMedium, weight: 500 as const, style: "normal" as const },
    { name: "PlusJakarta", data: fonts.jakartaBold, weight: 700 as const, style: "normal" as const },
  ];

  const delta = result.rating - result.previousRating;
  const deltaText = delta >= 0 ? `+${delta}` : `${delta}`;
  const roundPct = `${result.accuracy}%`;
  const visualPct = `${result.visualAccuracy}%`;
  const textPct = `${result.textAccuracy}%`;
  const scoreRatio = `${result.correctCount}/${result.totalQuestions}`;
  const sharePath = `${hostLabel}/challenge/${result.shareCode}`;

  // OpenGraph social preview (1200x630) featuring the same dark card centered on mint
  if (variant === "og") {
    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "630px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#72F2A1",
            padding: "40px 72px",
            fontFamily: "PlusJakarta",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              backgroundColor: "#0A0B0F",
              color: "#F7F8FA",
              borderRadius: "36px",
              border: "3px solid rgba(255,255,255,0.12)",
              padding: "44px 56px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 20px",
                  borderRadius: "999px",
                  border: "2px solid rgba(255,255,255,0.15)",
                  backgroundColor: "rgba(255,255,255,0.06)",
                  fontSize: 22,
                  fontFamily: "BowlbyOne",
                  color: "#FFFFFF",
                }}
              >
                AIQ
              </div>
              <div style={{ display: "flex", fontSize: 20, fontWeight: 700, color: "#9CA3AF" }}>
                {result.statement}
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", gap: "12px", fontSize: 24, fontWeight: 700 }}>
                  <div style={{ display: "flex", color: accentColor }}>{topStandText}</div>
                  <div style={{ display: "flex", color: "rgba(255,255,255,0.3)" }}>·</div>
                  <div style={{ display: "flex", color: "#F5C542" }}>{result.rank}</div>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "12px", marginTop: "8px" }}>
                  <div
                    style={{
                      display: "flex",
                      fontSize: 136,
                      fontFamily: "BowlbyOne",
                      lineHeight: 0.9,
                      color: accentColor,
                    }}
                  >
                    {String(result.rating)}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      fontSize: 56,
                      fontFamily: "BowlbyOne",
                      color: "#5E6675",
                    }}
                  >
                    /200
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "36px" }}>
                {[
                  { label: "Round", val: roundPct },
                  { label: "Visual", val: visualPct },
                  { label: "Text", val: textPct },
                  { label: "Score", val: scoreRatio },
                ].map((s) => (
                  <div key={s.label} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{ display: "flex", fontSize: 18, fontWeight: 700, color: "#6E7687" }}>
                      {s.label}
                    </div>
                    <div style={{ display: "flex", fontSize: 38, fontWeight: 700, color: "#FFFFFF", marginTop: "6px" }}>
                      {s.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "2px solid rgba(255,255,255,0.12)",
                paddingTop: "20px",
              }}
            >
              <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: "#CBD5E1" }}>
                {`This brings ${result.playerAlias} to an AIQ of ${result.rating}`}
              </div>
              <div style={{ display: "flex", fontSize: 20, fontWeight: 700, color: accentColor }}>
                {sharePath}
              </div>
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630, fonts: fontList }
    );
  }

  // Portrait Download Card (900 x 1200 — 3:4 aspect matching popup & ref/)
  return new ImageResponse(
    (
      <div
        style={{
          width: "900px",
          height: "1200px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0A0B0F",
          color: "#F7F8FA",
          padding: "76px 68px",
          fontFamily: "PlusJakarta",
        }}
      >
        {/* Top Block */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* Watermark Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 26px",
                borderRadius: "999px",
                border: "2px solid rgba(255,255,255,0.16)",
                backgroundColor: "rgba(255,255,255,0.06)",
                fontSize: 28,
                fontFamily: "BowlbyOne",
                color: "#FFFFFF",
              }}
            >
              AIQ
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 20,
                fontWeight: 700,
                color: "rgba(255,255,255,0.38)",
                letterSpacing: "0.08em",
              }}
            >
              {`#${result.shareCode}`}
            </div>
          </div>

          {/* Statement */}
          <div
            style={{
              display: "flex",
              marginTop: "56px",
              fontSize: 34,
              fontWeight: 500,
              lineHeight: 1.32,
              color: "#9CA3AF",
            }}
          >
            {result.statement}
          </div>

          {/* Standing & Rank */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              marginTop: "52px",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            <div style={{ display: "flex", color: accentColor }}>{topStandText}</div>
            <div style={{ display: "flex", color: "rgba(255,255,255,0.3)" }}>·</div>
            <div style={{ display: "flex", color: "#F5C542" }}>{result.rank}</div>
          </div>

          {/* Giant Score */}
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              marginTop: "14px",
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 162,
                  fontFamily: "BowlbyOne",
                  lineHeight: 0.9,
                  color: accentColor,
                }}
              >
                {String(result.rating)}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 72,
                  fontFamily: "BowlbyOne",
                  color: "#5E6675",
                }}
              >
                /200
              </div>
            </div>

            <div
              style={{
                display: "flex",
                backgroundColor: "rgba(255,255,255,0.1)",
                color: delta >= 0 ? "#72F2A1" : "#FF657A",
                padding: "10px 22px",
                borderRadius: "999px",
                fontSize: 24,
                fontWeight: 700,
              }}
            >
              {deltaText}
            </div>
          </div>

          {/* 4-column breakdown */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "64px",
              paddingRight: "16px",
            }}
          >
            {[
              { label: "Round", val: roundPct },
              { label: "Visual", val: visualPct },
              { label: "Text", val: textPct },
              { label: "Score", val: scoreRatio },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: "#6E7687" }}>
                  {stat.label}
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 44,
                    fontWeight: 700,
                    color: "#FFFFFF",
                    marginTop: "10px",
                  }}
                >
                  {stat.val}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Block with generous ref/-style breathing room */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottom: "2px solid rgba(255,255,255,0.16)",
              paddingBottom: "26px",
            }}
          >
            <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#CBD5E1" }}>
              {`This brings you to an AIQ of ${result.rating}`}
            </div>
            <div style={{ display: "flex", fontSize: 24, fontWeight: 700, color: "#6E7687" }}>
              {result.playerAlias}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "24px",
              fontSize: 22,
              fontWeight: 700,
              color: "rgba(255,255,255,0.4)",
            }}
          >
            <div style={{ display: "flex" }}>CAN YOU TELL WHAT&apos;S REAL?</div>
            <div style={{ display: "flex", color: accentColor }}>{sharePath}</div>
          </div>
        </div>
      </div>
    ),
    { width: 900, height: 1200, fonts: fontList }
  );
}
