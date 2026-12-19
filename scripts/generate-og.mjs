import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const OUTPUT_FILES = [
  path.join(process.cwd(), "app", "opengraph-image.png"),
  path.join(process.cwd(), "app", "twitter-image.png"),
];

const ALT_TEXT =
  "AIQ — Can you tell what's real? 15 questions mixing photos and writing, human-made or AI-made. No sign-up.";

function toDataUri(relPath) {
  const abs = path.join(process.cwd(), relPath);
  const buf = fs.readFileSync(abs);
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

const sampleImgs = {
  humanPortrait: toDataUri("public/questions/human/human-004.jpg"),
  aiPortrait: toDataUri("public/questions/ai/ai-018.jpg"),
  humanCoffee: toDataUri("public/questions/human/human-011.jpg"),
  aiCafe: toDataUri("public/questions/ai/ai-015.jpg"),
  humanStreet: toDataUri("public/questions/human/human-005.jpg"),
  aiParis: toDataUri("public/questions/ai/ai-011.jpg"),
};

const HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Bowlby+One&family=Inter:wght@500;600&family=Plus+Jakarta+Sans:wght@700;800&display=swap"
      rel="stylesheet"
    />
    <style>
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      html,
      body {
        width: 1200px;
        height: 630px;
        overflow: hidden;
        font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
        background: #053d2e;
      }
      .canvas {
        position: relative;
        width: 1200px;
        height: 630px;
        padding: 62px 74px 58px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background:
          radial-gradient(ellipse 88% 76% at 50% 42%, #08513d 0%, #053d2e 68%, #042e22 100%);
      }
      .top-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        width: 1052px;
      }
      .headline {
        color: #faf8f1;
        font-weight: 800;
        font-size: 102px;
        line-height: 0.98;
        letter-spacing: -0.028em;
      }
      .mascot-badge {
        width: 78px;
        height: 78px;
        border-radius: 20px;
        background: #ffc9db;
        border: 3px solid #faf8f1;
        box-shadow: 0 5px 0 rgba(2, 22, 16, 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        transform: rotate(3deg);
        margin-top: 8px;
      }
      .strip {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 1052px;
      }
      .card {
        position: relative;
        width: 120px;
        height: 82px;
        border-radius: 12px;
        overflow: hidden;
        border: 2.5px solid rgba(250, 248, 241, 0.85);
        box-shadow: 0 4px 0 rgba(2, 22, 16, 0.6);
        background: #0b1512;
        flex-shrink: 0;
      }
      .card img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 22%;
        display: block;
      }
      .badge-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 5px;
        color: #053d2e;
      }
      .badge-label {
        font-family: "Bowlby One", "Plus Jakarta Sans", sans-serif;
        font-size: 15px;
        line-height: 1;
        letter-spacing: 0.02em;
        text-transform: uppercase;
      }
      .text-card {
        background: #faf8f1;
        padding: 9px 10px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }
      .text-meta {
        font-size: 8px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #245c4b;
      }
      .text-body {
        font-family: "Inter", sans-serif;
        font-size: 9px;
        line-height: 1.32;
        font-weight: 500;
        color: #111827;
      }
      .footer {
        width: 1052px;
        display: flex;
        align-items: baseline;
        justify-content: space-between;
      }
      .tagline {
        color: #faf8f1;
        font-weight: 700;
        font-size: 27px;
        letter-spacing: -0.015em;
        opacity: 0.96;
      }
      .domain {
        color: #faff8b;
        font-weight: 800;
        font-size: 28px;
        letter-spacing: -0.02em;
      }
    </style>
  </head>
  <body>
    <div id="og-root" class="canvas">
      <div class="top-row">
        <h1 class="headline">
          Can you tell<br />
          what&apos;s real?
        </h1>

        <div class="mascot-badge">
          <svg width="48" height="48" viewBox="0 0 64 64" fill="none">
            <path
              d="M14 56V28C14 16.9543 22.0589 8 32 8C41.9411 8 50 16.9543 50 28V56H37V40C37 37.2386 34.7614 35 32 35C29.2386 35 27 37.2386 27 40V56H14Z"
              fill="#053d2e"
              stroke="#053d2e"
              stroke-width="3"
              stroke-linejoin="round"
            />
            <circle cx="25.5" cy="24.5" r="2.8" fill="#72f2a1" />
            <circle cx="38.5" cy="24.5" r="2.8" fill="#72f2a1" />
            <path
              d="M28.5 28.2C29.9 30 34.1 30 35.5 28.2"
              stroke="#72f2a1"
              stroke-width="2.6"
              stroke-linecap="round"
            />
          </svg>
        </div>
      </div>

      <div class="strip">
        <!-- 1. Landing-page HUMAN pill card -->
        <div class="card badge-card" style="background: #faff8b;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#053d2e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <span class="badge-label">HUMAN</span>
        </div>

        <!-- 2. Real DSLR Portrait -->
        <div class="card">
          <img src="${sampleImgs.humanPortrait}" alt="Sample portrait 1" style="object-position: center 48%;" />
        </div>

        <!-- 3. AI Portrait -->
        <div class="card">
          <img src="${sampleImgs.aiPortrait}" alt="Sample portrait 2" />
        </div>

        <!-- 4. Writing Passage Card (cream card matching game UI) -->
        <div class="card text-card">
          <span class="text-meta">Passage</span>
          <p class="text-body">
            The kitchen smelled faintly of cedar as rain tapped the glass...
          </p>
        </div>

        <!-- 5. Real Cafe Coffee -->
        <div class="card">
          <img src="${sampleImgs.humanCoffee}" alt="Sample photo 3" style="object-position: center center;" />
        </div>

        <!-- 6. AI Cafe Bar Interior -->
        <div class="card">
          <img src="${sampleImgs.aiCafe}" alt="Sample photo 4" style="object-position: center center;" />
        </div>

        <!-- 7. Real Neon Night Street -->
        <div class="card">
          <img src="${sampleImgs.humanStreet}" alt="Sample photo 5" style="object-position: center center;" />
        </div>

        <!-- 8. Landing-page AI pill card -->
        <div class="card badge-card" style="background: #9eebff;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#053d2e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 8V4H8" />
            <rect width="16" height="12" x="4" y="8" rx="2" />
            <path d="M2 14h2" />
            <path d="M20 14h2" />
            <path d="M15 13v2" />
            <path d="M9 13v2" />
          </svg>
          <span class="badge-label">AI</span>
        </div>
      </div>

      <div class="footer">
        <p class="tagline">15 questions. Photos &amp; writing. No sign-up.</p>
        <p class="domain">aiq-test-dun.vercel.app</p>
      </div>
    </div>
  </body>
</html>`;

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.setContent(HTML, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    });

    const png = await page.locator("#og-root").screenshot({ type: "png" });
    for (const outPath of OUTPUT_FILES) {
      fs.writeFileSync(outPath, png);
      fs.writeFileSync(`${outPath.replace(/\.png$/, "")}.alt.txt`, `${ALT_TEXT}\n`);
      console.log(`Generated ${path.relative(process.cwd(), outPath)} (${png.length} bytes)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
