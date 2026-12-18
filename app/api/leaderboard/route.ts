import { NextResponse } from "next/server";
import { leaderboardQuerySchema } from "@/lib/validation/schemas";
import { getLeaderboardEntries } from "@/features/leaderboard/services/leaderboard-service";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = leaderboardQuerySchema.safeParse({
    tab: url.searchParams.get("tab") ?? undefined,
    page: url.searchParams.get("page") ?? undefined,
    pageSize: url.searchParams.get("pageSize") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid leaderboard parameters." },
      { status: 400 }
    );
  }

  const data = await getLeaderboardEntries(parsed.data);
  return NextResponse.json(data);
}
