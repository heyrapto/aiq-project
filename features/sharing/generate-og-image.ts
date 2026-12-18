import { renderSharePageScreenshot } from "./browser-renderer";

/**
 * Renders the 1200x675 X/OpenGraph adaptation of the AIQResultCard React component
 * via headless Chromium.
 */
export async function generateOgImage(params: {
  origin: string;
  shareCode: string;
  hostLabel?: string;
}): Promise<Buffer> {
  return renderSharePageScreenshot({
    origin: params.origin,
    shareCode: params.shareCode,
    variant: "og",
    hostLabel: params.hostLabel,
  });
}
