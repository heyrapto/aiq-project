import { chromium, type Browser } from "playwright-core";

const globalForBrowser = globalThis as unknown as {
  aiqShareBrowserPromise?: Promise<Browser>;
};

async function getBrowser(): Promise<Browser> {
  if (!globalForBrowser.aiqShareBrowserPromise) {
    globalForBrowser.aiqShareBrowserPromise = chromium
      .launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
      })
      .then((browser) => {
        browser.on("disconnected", () => {
          globalForBrowser.aiqShareBrowserPromise = undefined;
        });
        return browser;
      })
      .catch((err) => {
        globalForBrowser.aiqShareBrowserPromise = undefined;
        throw err;
      });
  }
  return globalForBrowser.aiqShareBrowserPromise;
}

export async function renderSharePageScreenshot(params: {
  origin: string;
  shareCode: string;
  variant: "portrait" | "og";
  hostLabel?: string;
}): Promise<Buffer> {
  const { origin, shareCode, variant, hostLabel } = params;
  const isOg = variant === "og";

  const width = isOg ? 1200 : 512;
  const height = isOg ? 675 : 768;
  const deviceScaleFactor = isOg ? 1 : 2; // portrait outputs exact 1024 x 1536 PNG
  const selector = isOg ? "#aiq-og-card" : "#aiq-export-card";

  const query = new URLSearchParams({ variant });
  if (hostLabel) {
    query.set("host", hostLabel);
  }
  const targetUrl = `${origin}/share-render/${encodeURIComponent(shareCode)}?${query.toString()}`;

  const browser = await getBrowser();
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor,
  });

  try {
    const page = await context.newPage();
    await page.goto(targetUrl, { waitUntil: "networkidle", timeout: 20_000 });
    await page.waitForSelector(selector, { state: "visible", timeout: 10_000 });
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    });

    const locator = page.locator(selector);
    const pngBuffer = await locator.screenshot({ type: "png" });
    return Buffer.from(pngBuffer);
  } finally {
    await context.close();
  }
}
