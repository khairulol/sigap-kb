import type { NextRequest } from "next/server";

export type WriteRequestCheckResult =
  | { ok: true }
  | { ok: false; status: number; error: string };

/**
 * Validasi keamanan dasar untuk endpoint tulis (POST/PATCH/DELETE):
 * 1. Untuk endpoint ber-body JSON (default), hanya menerima Content-Type application/json.
 * 2. Menolak permintaan lintas-asal (Origin berbeda dari Host).
 */
export function validateAdminWriteRequest(
  request: NextRequest,
  options?: { requireJson?: boolean }
): WriteRequestCheckResult {
  const requireJson = options?.requireJson ?? true;
  if (requireJson) {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return {
        ok: false,
        status: 415,
        error: "Permintaan harus menggunakan Content-Type application/json.",
      };
    }
  }

  const origin = request.headers.get("origin");
  if (origin) {
    const expectedHost =
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      request.nextUrl.host;

    try {
      const originHost = new URL(origin).host;
      if (expectedHost && originHost.toLowerCase() !== expectedHost.toLowerCase()) {
        return {
          ok: false,
          status: 403,
          error: "Permintaan dari asal (Origin) berbeda tidak diizinkan.",
        };
      }
    } catch {
      return {
        ok: false,
        status: 403,
        error: "Header Origin tidak valid.",
      };
    }
  }

  return { ok: true };
}
