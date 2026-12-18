import crypto from "node:crypto";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { players, type PlayerRow } from "@/drizzle/schema";

export const PLAYER_COOKIE_NAME = "aiq_pid";
export const PLAYER_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
export const E2E_TEST_ALIAS_PREFIX = "E2E-";

const ADJECTIVES = [
  "Sharp",
  "Neon",
  "Swift",
  "Pixel",
  "Lucid",
  "Mint",
  "Vivid",
  "Clever",
  "Bold",
  "Solar",
  "Hyper",
  "Crisp",
  "Cobalt",
  "Lunar",
  "Rogue",
  "Keen",
];

const NOUNS = [
  "Owl",
  "Lynx",
  "Fox",
  "Hawk",
  "Otter",
  "Raven",
  "Panda",
  "Tiger",
  "Falcon",
  "Badger",
  "Viper",
  "Gecko",
  "Crane",
  "Finch",
  "Wolf",
  "Koala",
];

function getCookieSecret(): string {
  return (
    process.env.AIQ_COOKIE_SECRET ??
    "aiq-dev-fallback-secret-change-in-production-min-32"
  );
}

export function generatePlayerAlias(isE2ETestProfile = false): string {
  const adj = ADJECTIVES[crypto.randomInt(0, ADJECTIVES.length)];
  const noun = NOUNS[crypto.randomInt(0, NOUNS.length)];
  const num = crypto.randomInt(10, 99);
  const prefix = isE2ETestProfile ? E2E_TEST_ALIAS_PREFIX : "";
  return `${prefix}${adj}-${noun}-${num}`;
}

export function signPlayerToken(playerId: string, secret = getCookieSecret()): string {
  const signature = crypto
    .createHmac("sha256", secret)
    .update(playerId)
    .digest("base64url");
  return `${playerId}.${signature}`;
}

export function verifyPlayerToken(
  token: string | undefined | null,
  secret = getCookieSecret()
): string | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [playerId, providedSig] = parts;
  if (!playerId || !providedSig || !/^[a-f0-9-]{16,64}$/i.test(playerId)) {
    return null;
  }

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(playerId)
    .digest("base64url");

  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (providedBuf.length !== expectedBuf.length) return null;

  return crypto.timingSafeEqual(providedBuf, expectedBuf) ? playerId : null;
}

export function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: PLAYER_COOKIE_MAX_AGE_SECONDS,
  };
}

export async function getPlayerFromCookies(): Promise<PlayerRow | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(PLAYER_COOKIE_NAME)?.value;
  const playerId = verifyPlayerToken(rawToken);
  if (!playerId) return null;

  const [player] = await db
    .select()
    .from(players)
    .where(eq(players.id, playerId))
    .limit(1);

  return player ?? null;
}

export async function ensureAnonymousPlayer(): Promise<{
  player: PlayerRow;
  isNew: boolean;
  cookieToken: string;
}> {
  const existing = await getPlayerFromCookies();
  if (existing) {
    return {
      player: existing,
      isNew: false,
      cookieToken: signPlayerToken(existing.id),
    };
  }

  const id = crypto.randomUUID();
  const displayAlias = generatePlayerAlias(
    process.env.AIQ_E2E_TEST_MODE === "true"
  );

  const [created] = await db
    .insert(players)
    .values({
      id,
      displayAlias,
    })
    .returning();

  return {
    player: created,
    isNew: true,
    cookieToken: signPlayerToken(created.id),
  };
}
