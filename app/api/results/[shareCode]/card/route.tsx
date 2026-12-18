import { NextResponse } from "next/server";
import { getShareResultByCode } from "@/features/results/services/result-service";
import {
  renderShareCardImage,
  type CardTheme,
  type CardVariant,
} from "@/lib/og/render-share-card";

export async function GET(
  request: Request,
  context: { params: Promise<{ shareCode: string }> }
) {
  const { shareCode } = await context.params;
  const result = await getShareResultByCode(shareCode);
  if (!result) {
    return NextResponse.json({ error: "Result not found." }, { status: 404 });
  }

  const url = new URL(request.url);
  const themeParam = url.searchParams.get("theme");
  const themeOverride: CardTheme | undefined =
    themeParam === "mint" || themeParam === "obsidian" || themeParam === "cobalt"
      ? themeParam
      : undefined;

  const variantParam = url.searchParams.get("variant");
  const variant: CardVariant = variantParam === "og" ? "og" : "portrait";

  const image = renderShareCardImage(result, themeOverride, variant);
  const download = url.searchParams.get("download") === "1";

  if (download) {
    const headers = new Headers(image.headers);
    headers.set(
      "Content-Disposition",
      `attachment; filename="aiq-result-${result.shareCode}.png"`
    );
    headers.set("Cache-Control", "public, max-age=3600");
    return new Response(image.body, { status: 200, headers });
  }

  return image;
}
