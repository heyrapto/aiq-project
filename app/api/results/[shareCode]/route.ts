import { NextResponse } from "next/server";
import { getShareResultByCode } from "@/features/results/services/result-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ shareCode: string }> }
) {
  const { shareCode } = await context.params;
  const result = await getShareResultByCode(shareCode);
  if (!result) {
    return NextResponse.json({ error: "Result not found." }, { status: 404 });
  }
  return NextResponse.json(result);
}
