import { NextRequest, NextResponse } from "next/server";
import { authenticateAdmin, setAdminSessionCookie } from "@/lib/admin-auth";
import { createSessionToken } from "@/lib/session-token";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "@/lib/rate-limit";

const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 menit

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit("admin-login", ip, LOGIN_LIMIT, LOGIN_WINDOW_MS);

  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan masuk yang gagal. Demi keamanan, silakan tunggu ${rl.retryAfterSeconds} detik sebelum mencoba lagi.`,
        retryAfterSeconds: rl.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          ...rateLimitHeaders(rl),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  let username = "";
  let password = "";
  try {
    const body = (await request.json()) as { username?: unknown; password?: unknown };
    username = typeof body?.username === "string" ? body.username.trim() : "";
    password = typeof body?.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json(
      { error: "Format permintaan login tidak valid." },
      { status: 400, headers: { ...rateLimitHeaders(rl), "Cache-Control": "no-store" } }
    );
  }

  if (!username || !password) {
    return NextResponse.json(
      { error: "Username dan kata sandi wajib diisi." },
      { status: 400, headers: { ...rateLimitHeaders(rl), "Cache-Control": "no-store" } }
    );
  }

  const authenticatedUser = authenticateAdmin(username, password);
  if (!authenticatedUser) {
    return NextResponse.json(
      { error: "Username atau kata sandi tidak valid." },
      { status: 401, headers: { ...rateLimitHeaders(rl), "Cache-Control": "no-store" } }
    );
  }

  try {
    const token = await createSessionToken(authenticatedUser);
    const response = NextResponse.json(
      { ok: true, username: authenticatedUser },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
    setAdminSessionCookie(response, token);
    return response;
  } catch {
    return NextResponse.json(
      { error: "Konfigurasi sesi server belum lengkap. Periksa file .env." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
