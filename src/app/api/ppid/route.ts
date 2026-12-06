import { NextRequest, NextResponse } from "next/server";
import { createPpidPermohonan } from "@/lib/ppid";
import { validatePpidInput } from "@/lib/ppid-validation";
import { checkRateLimit, getClientIp, rateLimitHeaders } from "@/lib/rate-limit";

const SUBMIT_LIMIT = 10;
const SUBMIT_WINDOW_MS = 5 * 60 * 1000; // 5 menit

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rl = checkRateLimit("ppid-submit", clientIp, SUBMIT_LIMIT, SUBMIT_WINDOW_MS);

  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: `Anda telah mengirim terlalu banyak permohonan dalam waktu singkat. Silakan tunggu ${rl.retryAfterSeconds} detik sebelum mencoba lagi.`,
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

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Format data permohonan tidak valid." },
        { status: 400, headers: { ...rateLimitHeaders(rl), "Cache-Control": "no-store" } }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Data permohonan tidak dapat dibaca. Pastikan formulir dikirim dengan benar." },
      { status: 400, headers: { ...rateLimitHeaders(rl), "Cache-Control": "no-store" } }
    );
  }

  const validation = validatePpidInput(body);
  if (!validation.ok) {
    return NextResponse.json(
      {
        error: "Beberapa kolom belum diisi dengan benar. Periksa pesan kesalahan pada tiap kolom.",
        errors: validation.errors,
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

  try {
    // validation.data sudah tidak mengandung NIK sama sekali
    const created = createPpidPermohonan(validation.data);
    return NextResponse.json(
      { data: created },
      {
        status: 201,
        headers: {
          ...rateLimitHeaders(rl),
          "Cache-Control": "no-store",
        },
      }
    );
  } catch {
    // Tidak mencatat body/payload ke log agar tidak ada kebocoran data sensitif
    return NextResponse.json(
      { error: "Terjadi gangguan pada server saat menyimpan permohonan. Silakan coba lagi." },
      {
        status: 500,
        headers: {
          ...rateLimitHeaders(rl),
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
