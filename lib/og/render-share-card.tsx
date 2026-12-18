import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import type { PublicShareResultDTO } from "@/features/results/services/result-service";

export type CardTheme = "mint" | "obsidian" | "cobalt";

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

export function renderShareCardImage(
  result: PublicShareResultDTO,
  themeOverride?: CardTheme
): ImageResponse {
  const fonts = loadFonts();
  const theme = themeOverride ?? result.cardTheme;
  const percentileText =
    result.topPercent !== null
      ? `TOP ${result.topPercent}% OF PLAYERS`
      : result.rank.toUpperCase();

  const hostLabel = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://aiq.game"
  ).replace(/^https?:\/\//, "");

  const fontList = [
    { name: "BowlbyOne", data: fonts.bowlby, weight: 400 as const, style: "normal" as const },
    { name: "PlusJakarta", data: fonts.jakartaMedium, weight: 500 as const, style: "normal" as const },
    { name: "PlusJakarta", data: fonts.jakartaBold, weight: 700 as const, style: "normal" as const },
  ];

  const shareChallengeUrl = `${hostLabel}/challenge/${result.shareCode}`;
  const roundPct = `${result.accuracy}%`;
  const visualPct = `${result.visualAccuracy}%`;
  const textPct = `${result.textAccuracy}%`;
  const scoreRatio = `${result.correctCount}/${result.totalQuestions}`;

  if (theme === "obsidian") {
    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "675px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#0A0B0F",
            color: "#F7F8FA",
            padding: "56px 64px",
            fontFamily: "PlusJakarta",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", flexDirection: "column", maxWidth: "740px" }}>
              <div style={{ display: "flex", fontSize: 24, color: "#9BA3B4", fontWeight: 500 }}>
                {result.statement}
              </div>
              <div
                style={{
                  display: "flex",
                  marginTop: "20px",
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#F7D147",
                  letterSpacing: "0.04em",
                }}
              >
                {`${percentileText} · ${result.achievementLabel.toUpperCase()}`}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "10px 22px",
                borderRadius: "999px",
                border: "2px solid #2A2F3D",
                color: "#F7F8FA",
                fontSize: 22,
                fontFamily: "BowlbyOne",
              }}
            >
              AIQ
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "baseline", gap: "18px" }}>
            <div
              style={{
                display: "flex",
                fontSize: 164,
                fontFamily: "BowlbyOne",
                lineHeight: 0.9,
                color: "#FFFFFF",
              }}
            >
              {String(result.rating)}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 64,
                fontFamily: "BowlbyOne",
                color: "#5C6373",
              }}
            >
              /200
            </div>
            <div
              style={{
                marginLeft: "28px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <div style={{ display: "flex", fontSize: 38, fontFamily: "BowlbyOne", color: "#7BF1A8" }}>
                {result.rank.toUpperCase()}
              </div>
              <div style={{ display: "flex", fontSize: 20, color: "#9BA3B4" }}>
                {`${result.playerAlias} · ${result.mode.toUpperCase()} MODE`}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "2px solid #1E222D",
              paddingTop: "28px",
            }}
          >
            <div style={{ display: "flex", gap: "48px" }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontSize: 16, color: "#7E8799", fontWeight: 700 }}>ROUND</div>
                <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#FFFFFF" }}>
                  {roundPct}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontSize: 16, color: "#7E8799", fontWeight: 700 }}>VISUAL</div>
                <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#FFFFFF" }}>
                  {visualPct}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontSize: 16, color: "#7E8799", fontWeight: 700 }}>TEXT</div>
                <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#FFFFFF" }}>
                  {textPct}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontSize: 16, color: "#7E8799", fontWeight: 700 }}>SCORE</div>
                <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#FFFFFF" }}>
                  {scoreRatio}
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                backgroundColor: "#FFFFFF",
                color: "#0A0B0F",
                padding: "16px 32px",
                borderRadius: "999px",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              {`Beat me · ${shareChallengeUrl}`}
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 675, fonts: fontList }
    );
  }

  if (theme === "cobalt") {
    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "675px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: "linear-gradient(135deg, #092066 0%, #1542B8 55%, #0B2678 100%)",
            color: "#FFFFFF",
            padding: "48px 64px",
            fontFamily: "PlusJakarta",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: "#A9C2FF", letterSpacing: "0.1em" }}>
                {`${result.playerAlias.toUpperCase()} · ${percentileText}`}
              </div>
              <div style={{ display: "flex", fontSize: 64, fontFamily: "BowlbyOne", lineHeight: 1.0, marginTop: "6px" }}>
                {result.rank.toUpperCase()}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                backgroundColor: "#F8CE46",
                color: "#092066",
                padding: "16px 32px",
                borderRadius: "20px",
              }}
            >
              <div style={{ display: "flex", fontSize: 16, fontWeight: 700 }}>AIQ RATING</div>
              <div style={{ display: "flex", fontSize: 62, fontFamily: "BowlbyOne", lineHeight: 1.0 }}>
                {String(result.rating)}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {[
              { label: "ROUND ACCURACY", val: roundPct, sub: `${scoreRatio} CORRECT` },
              { label: "VISUAL DETECTION", val: visualPct, sub: "PHOTO & ART" },
              { label: "TEXT DETECTION", val: textPct, sub: "WRITING & PROSE" },
              { label: "TITLE EARNED", val: result.achievementLabel.toUpperCase(), sub: result.statement },
            ].map((row) => (
              <div
                key={row.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  backgroundColor: "rgba(255,255,255,0.11)",
                  borderRadius: "14px",
                  padding: "16px 28px",
                }}
              >
                <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: "#B8CEFF" }}>
                  {row.label}
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "16px" }}>
                  <div style={{ display: "flex", fontSize: 34, fontFamily: "BowlbyOne", color: "#F8CE46" }}>
                    {row.val}
                  </div>
                  <div style={{ display: "flex", fontSize: 20, fontWeight: 700, color: "#FFFFFF" }}>
                    {row.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", fontSize: 22, fontFamily: "BowlbyOne", color: "#FFFFFF" }}>
              AIQ · CAN YOU TELL WHAT&apos;S REAL?
            </div>
            <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: "#F8CE46" }}>
              {shareChallengeUrl}
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 675, fonts: fontList }
    );
  }

  // Mint/Cream Theme
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "675px",
          display: "flex",
          backgroundColor: "#72F2A1",
          padding: "36px",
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
            backgroundColor: "#FAF8F1",
            border: "4px solid #053D2E",
            borderRadius: "32px",
            boxShadow: "0 10px 0 #053D2E",
            padding: "42px 52px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <div
                style={{
                  display: "flex",
                  backgroundColor: "#E5B8FF",
                  border: "3px solid #053D2E",
                  borderRadius: "999px",
                  padding: "8px 22px",
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#053D2E",
                }}
              >
                {percentileText}
              </div>
              <div
                style={{
                  display: "flex",
                  backgroundColor: "#FFC9DB",
                  border: "3px solid #053D2E",
                  borderRadius: "999px",
                  padding: "8px 22px",
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#053D2E",
                }}
              >
                {result.achievementLabel.toUpperCase()}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                backgroundColor: "#9EEBFF",
                border: "3px solid #053D2E",
                borderRadius: "999px",
                padding: "8px 24px",
                fontSize: 24,
                fontFamily: "BowlbyOne",
                color: "#053D2E",
              }}
            >
              AIQ
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "36px" }}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#FAFF8B",
                  border: "4px solid #053D2E",
                  borderRadius: "28px",
                  boxShadow: "0 8px 0 #053D2E",
                  padding: "20px 38px",
                }}
              >
                <div style={{ display: "flex", fontSize: 18, fontWeight: 700, color: "#053D2E" }}>
                  YOUR AIQ
                </div>
                <div
                  style={{
                    display: "flex",
                    fontSize: 118,
                    fontFamily: "BowlbyOne",
                    color: "#053D2E",
                    lineHeight: 0.95,
                  }}
                >
                  {String(result.rating)}
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", maxWidth: "560px" }}>
                <div
                  style={{
                    display: "flex",
                    fontSize: 56,
                    fontFamily: "BowlbyOne",
                    color: "#053D2E",
                    lineHeight: 1.0,
                  }}
                >
                  {result.rank.toUpperCase()}
                </div>
                <div
                  style={{
                    display: "flex",
                    marginTop: "14px",
                    fontSize: 24,
                    fontWeight: 700,
                    color: "#053D2E",
                  }}
                >
                  {`"${result.statement}"`}
                </div>
                <div
                  style={{
                    display: "flex",
                    marginTop: "8px",
                    fontSize: 18,
                    fontWeight: 500,
                    color: "#2F6655",
                  }}
                >
                  {`Played by ${result.playerAlias} · ${result.mode.toUpperCase()} CHALLENGE`}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", gap: "18px" }}>
              {[
                { label: "ROUND", val: roundPct },
                { label: "VISUAL", val: visualPct },
                { label: "TEXT", val: textPct },
                { label: "SCORE", val: scoreRatio },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    backgroundColor: "#FFFFFF",
                    border: "3px solid #053D2E",
                    borderRadius: "16px",
                    padding: "10px 22px",
                  }}
                >
                  <div style={{ display: "flex", fontSize: 14, fontWeight: 700, color: "#2F6655" }}>
                    {stat.label}
                  </div>
                  <div style={{ display: "flex", fontSize: 30, fontFamily: "BowlbyOne", color: "#053D2E" }}>
                    {stat.val}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                backgroundColor: "#053D2E",
                color: "#FAF8F1",
                borderRadius: "999px",
                padding: "14px 28px",
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {shareChallengeUrl}
            </div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 675, fonts: fontList }
  );
}
