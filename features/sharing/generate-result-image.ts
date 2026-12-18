import { renderSharePageScreenshot } from "./browser-renderer";

/**
 * Renders the portrait AIQResultCard React component via headless Chromium
 * at 512x768 @ 2x DPR = exact 1024x1536 PNG.
 */
export async function generateResultImage(params: {
  origin: string;
  shareCode: string;
  hostLabel?: string;
}): Promise<Buffer> {
  return renderSharePageScreenshot({
    origin: params.origin,
    shareCode: params.shareCode,
    variant: "portrait",
    hostLabel: params.hostLabel,
  });
}
