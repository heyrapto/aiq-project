import { NextResponse } from "next/server";
import { getShareResultByCode } from "@/features/results/services/result-service";
import { generateResultImage } from "@/features/sharing/generate-result-image";
import { generateOgImage } from "@/features/sharing/generate-og-image";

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
  const variant = url.searchParams.get("variant") === "og" ? "og" : "portrait";
  const download = url.searchParams.get("download") === "1";

  // Derive local loopback origin so headless browser always fetches from the running server
  const port = url.port || (url.protocol === "https:" ? "443" : "80");
  const localOrigin =
    url.hostname === "0.0.0.0" || url.hostname === "127.0.0.1" || url.hostname === "localhost"
      ? `http://127.0.0.1:${port}`
      : url.origin;

  const hostLabel = (
    process.env.NEXT_PUBLIC_SITE_URL ?? url.host
  ).replace(/^https?:\/\//, "");

  try {
    const pngBuffer =
      variant === "og"
        ? await generateOgImage({
            origin: localOrigin,
            shareCode: result.shareCode,
            hostLabel,
          })
        : await generateResultImage({
            origin: localOrigin,
            shareCode: result.shareCode,
            hostLabel,
          });

    const headers = new Headers({
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600",
    });

    if (download) {
      headers.set(
        "Content-Disposition",
        `attachment; filename="aiq-result-${result.shareCode}.png"`
      );
    }

    return new Response(new Uint8Array(pngBuffer), { status: 200, headers });
  } catch (err) {
    console.error("[GET /api/results/[shareCode]/card]", err);
    return NextResponse.json(
      { error: "Unable to render result image." },
      { status: 500 }
    );
  }
}
