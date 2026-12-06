import { NextRequest, NextResponse } from "next/server";
import { getPublicPpidByTiket } from "@/lib/ppid";
import { isValidNomorTiketFormat, normalizeNomorTiket } from "@/lib/ppid-validation";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "@/lib/rate-limit";

const TRACK_LIMIT = 10;
const TRACK_WINDOW_MS = 60 * 1000; // 1 menit

interface RouteContext {
  params: Promise<{ tiket: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const clientIp = getClientIp(request);
  const rl = checkRateLimit("ppid-track", clientIp, TRACK_LIMIT, TRACK_WINDOW_MS);

  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan pelacakan dalam waktu singkat. Demi keamanan, silakan tunggu ${rl.retryAfterSeconds} detik sebelum melacak lagi.`,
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

  const { tiket } = await context.params;
  const normalized = normalizeNomorTiket(decodeURIComponent(tiket || ""));

  if (!normalized || !isValidNomorTiketFormat(normalized)) {
    return NextResponse.json(
      {
        error:
          "Format nomor tiket belum sesuai. Periksa kembali penulisan Anda: gunakan format PPID-TAHUN-NOMOR (contoh: PPID-2026-0001) tanpa spasi.",
      },
      {
        status: 400,
        headers: {
          ...rateLimitHeaders(rl),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const detail = getPublicPpidByTiket(normalized);
  if (!detail) {
    return NextResponse.json(
      {
        error: `Nomor tiket "${normalized}" tidak ditemukan. Pastikan penulisan sesuai format PPID-tahun-nomor (contoh: PPID-2026-0001), periksa angka nol di depan nomor urut, dan pastikan tidak ada spasi tambahan.`,
      },
      {
        status: 404,
        headers: {
          ...rateLimitHeaders(rl),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return NextResponse.json(
    { data: detail },
    {
      status: 200,
      headers: {
        ...rateLimitHeaders(rl),
        "Cache-Control": "no-store",
      },
    }
  );
}
