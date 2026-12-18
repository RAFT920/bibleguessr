import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { decodeHistory, encodeHistory } from "@/features/game/historyCookie";
import { isStoredGame, MAX_GAMES, mergeGameHistory } from "@/features/game/historyData";

const COOKIE_NAME = "bibleguessr-history-v1";
const COOKIE_PATH = "/api/game-history";
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60;
const MAX_REQUEST_LENGTH = 64 * 1024;
const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  const cookieStore = await cookies();
  return Response.json(decodeHistory(cookieStore.get(COOKIE_NAME)?.value), { headers });
}

export async function PUT(request: NextRequest) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return new Response(null, { status: 415 });
  }

  let received: unknown;
  try {
    if (Number(request.headers.get("content-length")) > MAX_REQUEST_LENGTH) {
      return new Response(null, { status: 413 });
    }
    const body = await request.text();
    if (body.length > MAX_REQUEST_LENGTH) return new Response(null, { status: 413 });
    received = JSON.parse(body);
  } catch {
    return new Response(null, { status: 400 });
  }

  if (!Array.isArray(received) || received.length > MAX_GAMES || !received.every(isStoredGame)) {
    return new Response(null, { status: 400 });
  }

  const cookieStore = await cookies();
  const current = decodeHistory(cookieStore.get(COOKIE_NAME)?.value);
  const games = mergeGameHistory(current, received);
  cookieStore.set(COOKIE_NAME, encodeHistory(games), {
    path: COOKIE_PATH,
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    maxAge: COOKIE_MAX_AGE,
  });
  return Response.json(games, { headers });
}
