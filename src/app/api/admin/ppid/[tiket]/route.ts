import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminPpidByTiket, updateAdminPpidStatus } from "@/lib/admin-data";

interface RouteContext {
  params: Promise<{ tiket: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { tiket } = await context.params;
  const item = getAdminPpidByTiket(decodeURIComponent(tiket || ""));
  if (!item) {
    return NextResponse.json(
      { error: "Tiket PPID tidak ditemukan." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { data: item },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: "Akses ditolak. Silakan masuk sebagai admin terlebih dahulu." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: { status?: unknown; catatan?: unknown; konfirmasiMundur?: unknown };
  try {
    body = (await request.json()) as {
      status?: unknown;
      catatan?: unknown;
      konfirmasiMundur?: unknown;
    };
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { tiket } = await context.params;
  const nextStatus = typeof body.status === "string" ? body.status.trim() : "";
  const catatan = typeof body.catatan === "string" ? body.catatan : undefined;
  const konfirmasiMundur = body.konfirmasiMundur === true;

  const result = updateAdminPpidStatus(
    decodeURIComponent(tiket || ""),
    nextStatus,
    catatan,
    konfirmasiMundur
  );

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.statusCode, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { data: result.data },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
